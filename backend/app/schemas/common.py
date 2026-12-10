from __future__ import annotations

from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    database: str


class DeleteResponse(BaseModel):
    deleted: bool
    id: int


class UploadResponse(BaseModel):
    url: str
