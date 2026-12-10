from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Car(Base):
    """Vehicle listing model stored in SQLite."""

    __tablename__ = "cars"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    brand: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    model: Mapped[str] = mapped_column(String(120), nullable=False)
    country: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    trim: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    body_type: Mapped[str] = mapped_column(String(40), default="sedan", nullable=False)
    price: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    year: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    mileage: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    engine_volume: Mapped[float] = mapped_column(Float, nullable=False)
    power_hp: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fuel: Mapped[str] = mapped_column(String(40), nullable=False)
    transmission: Mapped[str] = mapped_column(String(40), nullable=False)
    drive: Mapped[str] = mapped_column(String(40), nullable=False)
    color: Mapped[str] = mapped_column(String(60), nullable=False)
    steering: Mapped[str] = mapped_column(String(40), default="Правый руль", nullable=False)
    source: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    delivery_days: Mapped[str] = mapped_column(
        String(120), default="2–3 недели после покупки", nullable=False
    )
    rating: Mapped[str] = mapped_column(String(20), default="4.8", nullable=False)
    is_popular: Mapped[bool] = mapped_column(Boolean, default=True, index=True, nullable=False)
    images: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, nullable=False
    )

    leads: Mapped[list["Lead"]] = relationship(  # type: ignore[name-defined]  # noqa: F821
        back_populates="car",
        passive_deletes=True,
    )
