from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

CountryType = Literal["japan", "china", "korea"]
BodyType = Literal["sedan", "suv", "minivan", "hybrid", "special"]
SortOption = Literal["price_asc", "price_desc", "year_desc", "mileage_asc"]


class CarBase(BaseModel):
    slug: str | None = Field(default=None, max_length=160)
    title: str = Field(..., min_length=2, max_length=200)
    brand: str = Field(..., min_length=1, max_length=100)
    model: str = Field(..., min_length=1, max_length=120)
    country: CountryType
    trim: str = Field(default="", max_length=200)
    body_type: BodyType = "sedan"
    price: int = Field(..., ge=0)
    year: int = Field(..., ge=1980, le=2035)
    mileage: int = Field(..., ge=0)
    engine_volume: float = Field(..., ge=0.0, le=15.0)
    power_hp: int = Field(default=0, ge=0, le=3000)
    fuel: str = Field(..., min_length=1, max_length=40)
    transmission: str = Field(..., min_length=1, max_length=40)
    drive: str = Field(..., min_length=1, max_length=40)
    color: str = Field(..., min_length=1, max_length=60)
    steering: str = Field(default="Правый руль", max_length=40)
    source: str = Field(default="", max_length=100)
    delivery_days: str = Field(default="2–3 недели после покупки", max_length=120)
    rating: str = Field(default="4.8", max_length=20)
    is_popular: bool = True
    images: list[str] = Field(default_factory=list)

    @field_validator("images")
    @classmethod
    def validate_images(cls, v: list[str]) -> list[str]:
        return [item.strip() for item in v if item and item.strip()]


class CarCreate(CarBase):
    pass


class CarUpdate(BaseModel):
    slug: str | None = Field(default=None, max_length=160)
    title: str | None = Field(default=None, min_length=2, max_length=200)
    brand: str | None = Field(default=None, min_length=1, max_length=100)
    model: str | None = Field(default=None, min_length=1, max_length=120)
    country: CountryType | None = None
    trim: str | None = Field(default=None, max_length=200)
    body_type: BodyType | None = None
    price: int | None = Field(default=None, ge=0)
    year: int | None = Field(default=None, ge=1980, le=2035)
    mileage: int | None = Field(default=None, ge=0)
    engine_volume: float | None = Field(default=None, ge=0.0, le=15.0)
    power_hp: int | None = Field(default=None, ge=0, le=3000)
    fuel: str | None = Field(default=None, min_length=1, max_length=40)
    transmission: str | None = Field(default=None, min_length=1, max_length=40)
    drive: str | None = Field(default=None, min_length=1, max_length=40)
    color: str | None = Field(default=None, min_length=1, max_length=60)
    steering: str | None = Field(default=None, max_length=40)
    source: str | None = Field(default=None, max_length=100)
    delivery_days: str | None = Field(default=None, max_length=120)
    rating: str | None = Field(default=None, max_length=20)
    is_popular: bool | None = None
    images: list[str] | None = None


class CarOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    brand: str
    model: str
    country: str
    trim: str
    body_type: str
    price: int
    year: int
    mileage: int
    engine_volume: float
    power_hp: int
    fuel: str
    transmission: str
    drive: str
    color: str
    steering: str
    source: str
    delivery_days: str
    rating: str
    is_popular: bool
    images: list[str]
    created_at: datetime


class CarFilterOptions(BaseModel):
    countries: list[str]
    brands: list[str]
    models: list[str]
    fuels: list[str]
    drives: list[str]
    transmissions: list[str]
    colors: list[str]
    price_min: int | None = None
    price_max: int | None = None
    year_min: int | None = None
    year_max: int | None = None
    mileage_min: int | None = None
    mileage_max: int | None = None
    volume_min: float | None = None
    volume_max: float | None = None


class CarListResponse(BaseModel):
    items: list[CarOut]
    total: int
    page: int
    limit: int
    pages: int
    filters: CarFilterOptions
