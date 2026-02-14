import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class PropertyImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    file_name: str
    original_name: str
    file_size: int
    mime_type: str
    sort_order: int
    created_at: datetime


class PropertyBase(BaseModel):
    name: str
    address: str
    latitude: Decimal
    longitude: Decimal
    rent: int | None = None
    layout: str | None = None
    area_sqm: Decimal | None = None
    url: str | None = None
    status: str = "checking"
    memo: str | None = None


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    rent: int | None = None
    layout: str | None = None
    area_sqm: Decimal | None = None
    url: str | None = None
    status: str | None = None
    memo: str | None = None


class PropertyOut(PropertyBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    images: list[PropertyImageOut] = []
