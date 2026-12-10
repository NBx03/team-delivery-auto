from __future__ import annotations

import io
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy.orm import sessionmaker

from app.core.config import Settings, get_settings
from app.core.database import create_db_engine, get_db, init_db
from app.core.rate_limit import lead_rate_limiter
from app.main import create_app
from app.services.seed import seed_database


@pytest.fixture()
def client(tmp_path: Path) -> Generator[TestClient, None, None]:
    db_file = tmp_path / "test.db"
    upload_dir = tmp_path / "uploads"
    seed_dir = Path(__file__).resolve().parent.parent / "seed_assets"

    test_settings = Settings(
        SECRET_KEY="test-secret-key-for-jwt-validation-32bytes",
        ADMIN_USERNAME="admin",
        ADMIN_PASSWORD="secret-test-password",
        DATABASE_URL=f"sqlite:///{db_file.as_posix()}",
        UPLOAD_DIR=str(upload_dir),
        SEED_ASSETS_DIR=str(seed_dir),
        CORS_ORIGINS="http://localhost:5173",
        RATE_LIMIT_ENABLED=True,
        RATE_LIMIT_MAX_REQUESTS=5,
        RATE_LIMIT_WINDOW_SECONDS=600,
        SEED_ON_STARTUP=False,
    )

    test_engine = create_db_engine(test_settings.DATABASE_URL)
    TestingSessionLocal = sessionmaker(
        bind=test_engine, autoflush=False, autocommit=False
    )
    init_db(test_engine)

    with TestingSessionLocal() as db:
        seed_database(db, seed_assets_dir=seed_dir, upload_dir=upload_dir)

    lead_rate_limiter.reset()
    lead_rate_limiter.configure(
        max_requests=test_settings.RATE_LIMIT_MAX_REQUESTS,
        window_seconds=test_settings.RATE_LIMIT_WINDOW_SECONDS,
        enabled=True,
    )

    app = create_app(test_settings)

    def override_get_db() -> Generator:
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_settings] = lambda: test_settings

    with TestClient(app) as test_client:
        yield test_client

    test_engine.dispose()


def _auth_headers(client: TestClient) -> dict[str, str]:
    resp = client.post(
        "/api/auth/login",
        json={"username": "admin", "password": "secret-test-password"},
    )
    assert resp.status_code == 200
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health(client: TestClient) -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok", "database": "ok"}


def test_cars_seeded_filtering_sorting_and_detail(client: TestClient) -> None:
    resp = client.get("/api/cars", params={"limit": 100})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 21
    assert len(data["items"]) == 21
    assert set(data["filters"]["countries"]) == {"japan", "china", "korea"}

    # Check seeded image URL actually resolves with 200
    first_image = data["items"][0]["images"][0]
    assert first_image.startswith("/uploads/seed/")
    img_resp = client.get(first_image)
    assert img_resp.status_code == 200

    # Filter by country + price range + sort desc
    filtered = client.get(
        "/api/cars",
        params={
            "country": "japan",
            "price_from": 1_500_000,
            "price_to": 3_000_000,
            "sort": "price_desc",
        },
    )
    assert filtered.status_code == 200
    f_data = filtered.json()
    assert f_data["total"] >= 3
    prices = [c["price"] for c in f_data["items"]]
    assert prices == sorted(prices, reverse=True)
    assert all(c["country"] == "japan" for c in f_data["items"])
    assert all(1_500_000 <= c["price"] <= 3_000_000 for c in f_data["items"])

    # Filter by brand + drive
    subaru = client.get("/api/cars", params={"brand": "subaru", "drive": "4WD"})
    assert subaru.status_code == 200
    assert subaru.json()["total"] == 2

    # Detail by slug and by numeric ID
    car_id = subaru.json()["items"][0]["id"]
    car_slug = subaru.json()["items"][0]["slug"]
    assert client.get(f"/api/cars/{car_id}").status_code == 200
    assert client.get(f"/api/cars/{car_slug}").status_code == 200
    assert client.get("/api/cars/nonexistent-car-999").status_code == 404


def test_site_content_public_and_admin_update(client: TestClient) -> None:
    resp = client.get("/api/content")
    assert resp.status_code == 200
    payload = resp.json()
    assert payload["values"]["email"] == "tda0400@mail.ru"
    assert len(payload["items"]) > 5

    headers = _auth_headers(client)
    upd = client.put(
        "/api/admin/content",
        headers=headers,
        json={"items": {"email": "new@tda-auto.ru", "stats_cars": "4 500 +"}},
    )
    assert upd.status_code == 200
    assert upd.json()["values"]["email"] == "new@tda-auto.ru"
    assert upd.json()["values"]["stats_cars"] == "4 500 +"


def test_lead_creation_validation_honeypot_and_rate_limit(client: TestClient) -> None:
    headers = _auth_headers(client)

    # Invalid phone fails Pydantic validation
    bad_phone = client.post(
        "/api/leads",
        json={"name": "Иван", "phone": "123", "source": "hero"},
    )
    assert bad_phone.status_code == 422

    # Honeypot filled -> returns 201 silently without persisting to DB
    honeypot_resp = client.post(
        "/api/leads",
        json={
            "name": "Bot User",
            "phone": "+7 (924) 111-22-33",
            "source": "modal",
            "website": "https://spam.example.com",
        },
    )
    assert honeypot_resp.status_code == 201
    assert honeypot_resp.json()["id"] is None

    leads_after_honeypot = client.get("/api/admin/leads", headers=headers).json()
    assert leads_after_honeypot["total"] == 0

    # Reset limiter to test exact 5-request rate limit window
    lead_rate_limiter.reset()
    for idx in range(5):
        ok_resp = client.post(
            "/api/leads",
            json={
                "name": f"Клиент {idx}",
                "phone": "+7 (924) 441-41-44",
                "message": "Нужен расчёт",
                "source": "contacts",
            },
        )
        assert ok_resp.status_code == 201
        assert isinstance(ok_resp.json()["id"], int)

    # 6th request from same IP must hit 429 Too Many Requests
    limited_resp = client.post(
        "/api/leads",
        json={
            "name": "Клиент 6",
            "phone": "+7 (924) 441-41-44",
            "source": "contacts",
        },
    )
    assert limited_resp.status_code == 429

    leads_list = client.get("/api/admin/leads", headers=headers).json()
    assert leads_list["total"] == 5


def test_auth_and_admin_protection(client: TestClient) -> None:
    # Unauthenticated calls must return 401
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/admin/leads").status_code == 401
    assert client.get("/api/admin/leads/export").status_code == 401
    assert (
        client.post(
            "/api/admin/cars",
            json={
                "title": "Test",
                "brand": "Test",
                "model": "Test",
                "country": "japan",
                "price": 1000,
                "year": 2022,
                "mileage": 1000,
                "engine_volume": 1.5,
                "fuel": "Бензин",
                "transmission": "Автомат",
                "drive": "4WD",
                "color": "Белый",
            },
        ).status_code
        == 401
    )

    # Wrong credentials
    bad_login = client.post(
        "/api/auth/login",
        json={"username": "admin", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # Valid credentials
    headers = _auth_headers(client)
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json() == {"username": "admin", "role": "admin"}


def test_admin_car_crud(client: TestClient) -> None:
    headers = _auth_headers(client)

    create_resp = client.post(
        "/api/admin/cars",
        headers=headers,
        json={
            "title": "Toyota Crown Crossover 2023",
            "brand": "Toyota",
            "model": "Crown",
            "country": "japan",
            "trim": "RS Advanced 2.4T Hybrid",
            "body_type": "sedan",
            "price": 4_200_000,
            "year": 2023,
            "mileage": 4_500,
            "engine_volume": 2.4,
            "power_hp": 349,
            "fuel": "Гибрид",
            "transmission": "Автомат",
            "drive": "4WD",
            "color": "Чёрный",
            "source": "USS Tokyo",
            "is_popular": True,
            "images": ["/uploads/seed/levorg-dark.png"],
        },
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    car_id = created["id"]

    # Update
    update_resp = client.put(
        f"/api/admin/cars/{car_id}",
        headers=headers,
        json={"price": 4_100_000, "is_popular": False},
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["price"] == 4_100_000
    assert update_resp.json()["is_popular"] is False

    # Delete
    del_resp = client.delete(f"/api/admin/cars/{car_id}", headers=headers)
    assert del_resp.status_code == 200
    assert del_resp.json() == {"deleted": True, "id": car_id}
    assert client.get(f"/api/cars/{car_id}").status_code == 404


def test_admin_lead_status_delete_and_csv_export(client: TestClient) -> None:
    headers = _auth_headers(client)

    lead_resp = client.post(
        "/api/leads",
        json={
            "name": "Анна Смирнова",
            "phone": "8 (924) 555-66-77",
            "message": "Интересует Palisade",
            "source": "car_card",
        },
    )
    assert lead_resp.status_code == 201
    lead_id = lead_resp.json()["id"]

    patch_resp = client.patch(
        f"/api/admin/leads/{lead_id}",
        headers=headers,
        json={"status": "in_progress"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["status"] == "in_progress"

    export_resp = client.get("/api/admin/leads/export", headers=headers)
    assert export_resp.status_code == 200
    assert "text/csv" in export_resp.headers["content-type"]
    # Verify UTF-8 BOM + Cyrillic content
    assert export_resp.content.startswith(b"\xef\xbb\xbf")
    decoded = export_resp.content.decode("utf-8-sig")
    assert "Анна Смирнова" in decoded
    assert "in_progress" in decoded

    del_resp = client.delete(f"/api/admin/leads/{lead_id}", headers=headers)
    assert del_resp.status_code == 200
    assert client.get("/api/admin/leads", headers=headers).json()["total"] == 0


def test_admin_upload_webp_conversion_and_reject_non_image(client: TestClient) -> None:
    headers = _auth_headers(client)

    # Non-image disguised as .png must be rejected
    bad_upload = client.post(
        "/api/admin/upload",
        headers=headers,
        files={"file": ("evil.png", b"not-a-real-image-payload", "image/png")},
    )
    assert bad_upload.status_code == 400

    # Valid oversized PNG (2000x1000) -> resized to <= 1600px width & converted to WebP
    buf = io.BytesIO()
    img = Image.new("RGB", (2000, 1000), color=(20, 120, 220))
    img.save(buf, format="PNG")
    buf.seek(0)

    good_upload = client.post(
        "/api/admin/upload",
        headers=headers,
        files={"file": ("../../etc/passwd.png", buf.getvalue(), "image/png")},
    )
    assert good_upload.status_code == 200
    url = good_upload.json()["url"]
    assert url.startswith("/uploads/")
    assert url.endswith(".webp")
    assert "passwd" not in url

    # Fetch uploaded WebP via static route and verify dimensions
    served = client.get(url)
    assert served.status_code == 200
    with Image.open(io.BytesIO(served.content)) as out_img:
        assert out_img.format == "WEBP"
        assert out_img.width == 1600
        assert out_img.height == 800


def test_bcrypt_password_hash_and_lifespan_idempotent_seed(tmp_path: Path) -> None:
    from app.core.security import (
        hash_password,
        verify_admin_credentials,
        verify_password,
    )

    pw_hash = hash_password("my-strong-pass")
    assert verify_password("my-strong-pass", pw_hash) is True
    assert verify_password("wrong", pw_hash) is False

    hashed_settings = Settings(
        ADMIN_USERNAME="admin",
        ADMIN_PASSWORD="ignored",
        ADMIN_PASSWORD_HASH=pw_hash,
    )
    assert verify_admin_credentials("admin", "my-strong-pass", hashed_settings) is True
    assert verify_admin_credentials("admin", "ignored", hashed_settings) is False

    # Verify lifespan creates tables, sets WAL mode, and seeds idempotently
    db_file = tmp_path / "lifespan.db"
    upload_dir = tmp_path / "lifespan_uploads"
    seed_dir = Path(__file__).resolve().parent.parent / "seed_assets"

    lifespan_settings = Settings(
        DATABASE_URL=f"sqlite:///{db_file.as_posix()}",
        UPLOAD_DIR=str(upload_dir),
        SEED_ASSETS_DIR=str(seed_dir),
        SEED_ON_STARTUP=True,
    )
    lifespan_engine = create_db_engine(lifespan_settings.DATABASE_URL)
    init_db(lifespan_engine)

    with sessionmaker(bind=lifespan_engine)() as db:
        seed_database(db, seed_assets_dir=seed_dir, upload_dir=upload_dir)
        seed_database(db, seed_assets_dir=seed_dir, upload_dir=upload_dir)
        from sqlalchemy import func, select, text
        from app.models.car import Car

        assert db.scalar(select(func.count(Car.id))) == 21
        mode = db.execute(text("PRAGMA journal_mode")).scalar_one()
        assert str(mode).lower() == "wal"

    lifespan_engine.dispose()


def test_extract_client_ip_and_proxy_rate_limiting(client: TestClient) -> None:
    from starlette.requests import Request
    from app.core.rate_limit import extract_client_ip

    def _make_request(client_host: str | None, headers: list[tuple[bytes, bytes]]) -> Request:
        scope = {
            "type": "http",
            "method": "POST",
            "path": "/api/leads",
            "headers": [(k.lower(), v) for k, v in headers],
            "client": (client_host, 12345) if client_host else None,
        }
        return Request(scope)

    # 1) Uvicorn --proxy-headers already rewrote client.host to a real public IP
    req_uvicorn_proxied = _make_request(
        "198.51.100.42",
        [(b"x-forwarded-for", b"9.9.9.9, 198.51.100.42")],
    )
    assert extract_client_ip(req_uvicorn_proxied) == "198.51.100.42"

    # 2) Behind local proxy without --proxy-headers: X-Real-IP takes precedence
    req_real_ip = _make_request(
        "127.0.0.1",
        [
            (b"x-real-ip", b"203.0.113.10"),
            (b"x-forwarded-for", b"1.1.1.1, 203.0.113.10"),
        ],
    )
    assert extract_client_ip(req_real_ip) == "203.0.113.10"

    # 3) Behind local proxy with X-Forwarded-For only: rightmost non-proxy hop wins
    req_xff = _make_request(
        "127.0.0.1",
        [(b"x-forwarded-for", b"1.1.1.1, 203.0.113.77, 127.0.0.1")],
    )
    assert extract_client_ip(req_xff) == "203.0.113.77"

    # 4) Rate limiter isolates buckets per real client IP behind proxy
    headers = _auth_headers(client)
    lead_rate_limiter.reset()
    for idx in range(5):
        r = client.post(
            "/api/leads",
            headers={"X-Forwarded-For": "203.0.113.11"},
            json={
                "name": f"User A {idx}",
                "phone": "+7 (924) 441-41-44",
                "source": "hero",
            },
        )
        assert r.status_code == 201

    # 6th request from same X-Forwarded-For IP is rate-limited
    blocked = client.post(
        "/api/leads",
        headers={"X-Forwarded-For": "203.0.113.11"},
        json={"name": "User A 6", "phone": "+7 (924) 441-41-44", "source": "hero"},
    )
    assert blocked.status_code == 429

    # Different client IP behind Caddy still succeeds and stores its IP
    other_ip = client.post(
        "/api/leads",
        headers={"X-Real-IP": "203.0.113.22"},
        json={"name": "User B", "phone": "+7 (924) 441-41-44", "source": "hero"},
    )
    assert other_ip.status_code == 201

    leads = client.get("/api/admin/leads", headers=headers).json()["items"]
    ips = {lead["ip_address"] for lead in leads}
    assert {"203.0.113.11", "203.0.113.22"}.issubset(ips)

