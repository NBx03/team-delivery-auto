from __future__ import annotations

import math

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rate_limit import extract_client_ip, lead_rate_limiter
from app.models.car import Car
from app.models.lead import Lead
from app.models.site_content import SiteContent
from app.schemas.car import (
    BodyType,
    CarFilterOptions,
    CarListResponse,
    CarOut,
    CountryType,
    SortOption,
)
from app.schemas.common import HealthResponse
from app.schemas.content import ContentPublicResponse, SiteContentOut
from app.schemas.lead import LeadCreate, LeadPublicResponse

router = APIRouter(prefix="/api", tags=["public"])


def _case_variants(value: str) -> set[str]:
    stripped = value.strip()
    return {stripped, stripped.lower(), stripped.upper(), stripped.capitalize(), stripped.title()}


@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)) -> HealthResponse:
    db.execute(text("SELECT 1"))
    return HealthResponse(status="ok", database="ok")


@router.get("/cars", response_model=CarListResponse)
def list_cars(
    country: CountryType | None = None,
    brand: str | None = None,
    model: str | None = None,
    body_type: BodyType | None = None,
    price_from: int | None = Query(default=None, ge=0),
    price_to: int | None = Query(default=None, ge=0),
    year_from: int | None = Query(default=None, ge=1980, le=2035),
    year_to: int | None = Query(default=None, ge=1980, le=2035),
    mileage_from: int | None = Query(default=None, ge=0),
    mileage_to: int | None = Query(default=None, ge=0),
    volume_from: float | None = Query(default=None, ge=0.0),
    volume_to: float | None = Query(default=None, ge=0.0),
    fuel: str | None = None,
    drive: str | None = None,
    transmission: str | None = None,
    color: str | None = None,
    is_popular: bool | None = None,
    sort: SortOption = "price_asc",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> CarListResponse:
    stmt = select(Car)

    if country is not None:
        stmt = stmt.where(Car.country == country)
    if brand is not None and brand.strip():
        stmt = stmt.where(func.lower(Car.brand) == brand.strip().lower())
    if model is not None and model.strip():
        stmt = stmt.where(func.lower(Car.model) == model.strip().lower())
    if body_type is not None:
        if body_type == "hybrid":
            stmt = stmt.where(
                (Car.body_type == "hybrid") | (Car.fuel.in_(["Гибрид", "Электро"]))
            )
        else:
            stmt = stmt.where(Car.body_type == body_type)
    if price_from is not None:
        stmt = stmt.where(Car.price >= price_from)
    if price_to is not None:
        stmt = stmt.where(Car.price <= price_to)
    if year_from is not None:
        stmt = stmt.where(Car.year >= year_from)
    if year_to is not None:
        stmt = stmt.where(Car.year <= year_to)
    if mileage_from is not None:
        stmt = stmt.where(Car.mileage >= mileage_from)
    if mileage_to is not None:
        stmt = stmt.where(Car.mileage <= mileage_to)
    if volume_from is not None:
        stmt = stmt.where(Car.engine_volume >= volume_from)
    if volume_to is not None:
        stmt = stmt.where(Car.engine_volume <= volume_to)
    if fuel is not None and fuel.strip():
        stmt = stmt.where(Car.fuel.in_(_case_variants(fuel)))
    if drive is not None and drive.strip():
        stmt = stmt.where(Car.drive.in_(_case_variants(drive)))
    if transmission is not None and transmission.strip():
        stmt = stmt.where(Car.transmission.in_(_case_variants(transmission)))
    if color is not None and color.strip():
        stmt = stmt.where(Car.color.in_(_case_variants(color)))
    if is_popular is not None:
        stmt = stmt.where(Car.is_popular == is_popular)

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    pages = math.ceil(total / limit) if total > 0 else 1

    if sort == "price_asc":
        stmt = stmt.order_by(Car.price.asc(), Car.id.asc())
    elif sort == "price_desc":
        stmt = stmt.order_by(Car.price.desc(), Car.id.asc())
    elif sort == "year_desc":
        stmt = stmt.order_by(Car.year.desc(), Car.price.asc())
    elif sort == "mileage_asc":
        stmt = stmt.order_by(Car.mileage.asc(), Car.id.asc())

    offset = (page - 1) * limit
    cars = list(db.scalars(stmt.offset(offset).limit(limit)).all())

    all_cars = list(db.scalars(select(Car)).all())
    filter_options = CarFilterOptions(
        countries=sorted({c.country for c in all_cars}),
        brands=sorted({c.brand for c in all_cars}),
        models=sorted({c.model for c in all_cars}),
        fuels=sorted({c.fuel for c in all_cars}),
        drives=sorted({c.drive for c in all_cars}),
        transmissions=sorted({c.transmission for c in all_cars}),
        colors=sorted({c.color for c in all_cars}),
        price_min=min((c.price for c in all_cars), default=None),
        price_max=max((c.price for c in all_cars), default=None),
        year_min=min((c.year for c in all_cars), default=None),
        year_max=max((c.year for c in all_cars), default=None),
        mileage_min=min((c.mileage for c in all_cars), default=None),
        mileage_max=max((c.mileage for c in all_cars), default=None),
        volume_min=min((c.engine_volume for c in all_cars), default=None),
        volume_max=max((c.engine_volume for c in all_cars), default=None),
    )

    return CarListResponse(
        items=[CarOut.model_validate(car) for car in cars],
        total=total,
        page=page,
        limit=limit,
        pages=pages,
        filters=filter_options,
    )


@router.get("/cars/{car_id}", response_model=CarOut)
def get_car(car_id: str, db: Session = Depends(get_db)) -> CarOut:
    car: Car | None = None
    if car_id.isdigit():
        car = db.get(Car, int(car_id))
    if car is None:
        car = db.scalar(select(Car).where(Car.slug == car_id))
    if car is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found",
        )
    return CarOut.model_validate(car)


@router.get("/content", response_model=ContentPublicResponse)
def get_site_content(db: Session = Depends(get_db)) -> ContentPublicResponse:
    rows = list(
        db.scalars(
            select(SiteContent).order_by(SiteContent.section.asc(), SiteContent.key.asc())
        ).all()
    )
    return ContentPublicResponse(
        values={row.key: row.value for row in rows},
        items=[SiteContentOut.model_validate(row) for row in rows],
    )


@router.post(
    "/leads",
    response_model=LeadPublicResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_lead(
    payload: LeadCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> LeadPublicResponse:
    client_ip = extract_client_ip(request)
    allowed, retry_after = lead_rate_limiter.check(client_ip)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Слишком много заявок. Попробуйте позже.",
            headers={"Retry-After": str(retry_after)},
        )

    # Silent honeypot acceptance: bots think it succeeded, nothing is persisted.
    if payload.website and payload.website.strip():
        return LeadPublicResponse(id=None, status="new", detail="Заявка принята")

    car_title = payload.car_title
    if payload.car_id is not None:
        car = db.get(Car, payload.car_id)
        if car is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Car not found",
            )
        if not car_title:
            car_title = car.title

    lead = Lead(
        name=payload.name,
        phone=payload.phone,
        message=payload.message.strip() if payload.message else None,
        source=payload.source,
        car_id=payload.car_id,
        car_title=car_title,
        status="new",
        ip_address=client_ip,
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)

    return LeadPublicResponse(id=lead.id, status="new", detail="Заявка принята")
