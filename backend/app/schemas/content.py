from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SiteContentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    key: str
    value: str
    section: str
    label: str
    updated_at: datetime


class ContentPublicResponse(BaseModel):
    values: dict[str, str]
    items: list[SiteContentOut]


class ContentBulkUpdate(BaseModel):
    items: dict[str, str] = Field(..., min_length=1)
