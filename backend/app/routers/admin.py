from __future__ import annotations

import csv
import io
import re
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import StreamingResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.core.security import get_current_admin
from app.models.car import Car
from app.models.lead import Lead
from app.models.site_content import SiteContent
from app.schemas.car import CarCreate, CarOut, CarUpdate
from app.schemas.common import DeleteResponse, UploadResponse
from app.schemas.content import ContentBulkUpdate, ContentPublicResponse, SiteContentOut
from app.schemas.lead import (
    LeadListResponse,
    LeadOut,
    LeadSource,
    LeadStatus,
    LeadStatusUpdate,
)
from app.services.images import save_uploaded_image

router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(get_current_admin)],
)


def _slugify(brand: str, model: str, year: int) -> str:
    raw = f"{brand}-{model}-{year}".lower()
    cleaned = re.sub(r"[^a-z0-9]+", "-", raw).strip("-")
    base = cleaned or "car"
    return f"{base}-{uuid.uuid4().hex[:6]}"


@router.get("/leads", response_model=LeadListResponse)
def list_leads(
    status_filter: LeadStatus | None = Query(default=None, alias="status"),
    source: LeadSource | None = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> LeadListResponse:
    stmt = select(Lead)
    if status_filter is not None:
        stmt = stmt.where(Lead.status == status_filter)
    if source is not None:
        stmt = stmt.where(Lead.source == source)

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    offset = (page - 1) * limit
    leads = list(
        db.scalars(
            stmt.order_by(Lead.created_at.desc(), Lead.id.desc())
            .offset(offset)
            .limit(limit)
        ).all()
    )
    return LeadListResponse(
        items=[LeadOut.model_validate(lead) for lead in leads],
        total=total,
        page=page,
        limit=limit,
    )


@router.patch("/leads/{lead_id}", response_model=LeadOut)
def update_lead_status(
    lead_id: int,
    payload: LeadStatusUpdate,
    db: Session = Depends(get_db),
) -> LeadOut:
    lead = db.get(Lead, lead_id)
    if lead is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )
    lead.status = payload.status
    db.commit()
    db.refresh(lead)
    return LeadOut.model_validate(lead)


@router.delete("/leads/{lead_id}", response_model=DeleteResponse)
def delete_lead(lead_id: int, db: Session = Depends(get_db)) -> DeleteResponse:
    lead = db.get(Lead, lead_id)
    if lead is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )
    db.delete(lead)
    db.commit()
    return DeleteResponse(deleted=True, id=lead_id)


@router.get("/leads/export")
def export_leads_csv(db: Session = Depends(get_db)) -> StreamingResponse:
    leads = list(
        db.scalars(select(Lead).order_by(Lead.created_at.desc(), Lead.id.desc())).all()
    )
    buffer = io.StringIO()
    writer = csv.writer(buffer, delimiter=";", quoting=csv.QUOTE_MINIMAL)
    writer.writerow(
        [
            "ID",
            "Имя",
            "Телефон",
            "Сообщение",
            "Источник",
            "ID авто",
            "Автомобиль",
            "Статус",
            "IP",
            "Дата создания",
        ]
    )
    for lead in leads:
        writer.writerow(
            [
                lead.id,
                lead.name,
                lead.phone,
                lead.message or "",
                lead.source,
                lead.car_id or "",
                lead.car_title or "",
                lead.status,
                lead.ip_address or "",
                lead.created_at.isoformat() if lead.created_at else "",
            ]
        )

    csv_bytes = buffer.getvalue().encode("utf-8-sig")
    return StreamingResponse(
        iter([csv_bytes]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="leads.csv"'},
    )


@router.post("/cars", response_model=CarOut, status_code=status.HTTP_201_CREATED)
def create_car(payload: CarCreate, db: Session = Depends(get_db)) -> CarOut:
    data = payload.model_dump()
    slug = (data.get("slug") or "").strip() or _slugify(
        payload.brand, payload.model, payload.year
    )
    existing = db.scalar(select(Car).where(Car.slug == slug))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Car with this slug already exists",
        )
    data["slug"] = slug

    car = Car(**data)
    db.add(car)
    db.commit()
    db.refresh(car)
    return CarOut.model_validate(car)


@router.put("/cars/{car_id}", response_model=CarOut)
def update_car(
    car_id: int,
    payload: CarUpdate,
    db: Session = Depends(get_db),
) -> CarOut:
    car = db.get(Car, car_id)
    if car is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found",
        )

    updates = payload.model_dump(exclude_unset=True)
    if "slug" in updates and updates["slug"]:
        new_slug = updates["slug"].strip()
        duplicate = db.scalar(
            select(Car).where(Car.slug == new_slug, Car.id != car_id)
        )
        if duplicate is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Car with this slug already exists",
            )
        updates["slug"] = new_slug
    elif "slug" in updates and not updates["slug"]:
        updates.pop("slug")

    for field, value in updates.items():
        setattr(car, field, value)

    db.commit()
    db.refresh(car)
    return CarOut.model_validate(car)


@router.delete("/cars/{car_id}", response_model=DeleteResponse)
def delete_car(car_id: int, db: Session = Depends(get_db)) -> DeleteResponse:
    car = db.get(Car, car_id)
    if car is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found",
        )
    db.delete(car)
    db.commit()
    return DeleteResponse(deleted=True, id=car_id)


@router.post("/upload", response_model=UploadResponse)
async def upload_image(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
) -> UploadResponse:
    url = await save_uploaded_image(file, settings.upload_path)
    return UploadResponse(url=url)


@router.put("/content", response_model=ContentPublicResponse)
def update_site_content(
    payload: ContentBulkUpdate,
    db: Session = Depends(get_db),
) -> ContentPublicResponse:
    existing_map = {
        row.key: row
        for row in db.scalars(select(SiteContent)).all()
    }
    for key, value in payload.items.items():
        cleaned_key = key.strip()
        if not cleaned_key:
            continue
        if cleaned_key in existing_map:
            existing_map[cleaned_key].value = value
        else:
            db.add(
                SiteContent(
                    key=cleaned_key,
                    value=value,
                    section="general",
                    label=cleaned_key,
                )
            )
    db.commit()

    rows = list(
        db.scalars(
            select(SiteContent).order_by(SiteContent.section.asc(), SiteContent.key.asc())
        ).all()
    )
    return ContentPublicResponse(
        values={row.key: row.value for row in rows},
        items=[SiteContentOut.model_validate(row) for row in rows],
    )
