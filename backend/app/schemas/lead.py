from __future__ import annotations

import re
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

LeadSource = Literal["hero", "modal", "contacts", "car_card"]
LeadStatus = Literal["new", "in_progress", "processed"]


class LeadCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    phone: str = Field(..., min_length=7, max_length=40)
    message: str | None = Field(default=None, max_length=2000)
    source: LeadSource = "modal"
    car_id: int | None = None
    car_title: str | None = Field(default=None, max_length=200)
    website: str | None = Field(default=None, description="Honeypot anti-bot field")

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Имя не может быть пустым")
        return cleaned

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        cleaned = v.strip()
        digits = re.sub(r"\D", "", cleaned)
        if digits.startswith(("7", "8")):
            valid = 11 <= len(digits) <= 15
        else:
            valid = 10 <= len(digits) <= 15
        if not valid:
            raise ValueError("Некорректный формат номера телефона")
        return cleaned


class LeadPublicResponse(BaseModel):
    id: int | None = None
    status: LeadStatus = "new"
    detail: str = "Заявка принята"


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str
    message: str | None
    source: str
    car_id: int | None
    car_title: str | None
    status: str
    ip_address: str | None
    created_at: datetime


class LeadStatusUpdate(BaseModel):
    status: LeadStatus


class LeadListResponse(BaseModel):
    items: list[LeadOut]
    total: int
    page: int
    limit: int
