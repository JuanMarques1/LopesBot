from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field

class BarberOut(BaseModel):
    id: int
    name: str
    active: bool
    model_config = ConfigDict(from_attributes=True)

class ServiceOut(BaseModel):
    id: int
    name: str
    price: Decimal
    duration_minutes: int
    active: bool
    model_config = ConfigDict(from_attributes=True)

class AppointmentCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    customer_phone: str = Field(min_length=8, max_length=30)
    barber_id: int
    service_id: int
    starts_at: datetime
    notes: str | None = None

class AppointmentOut(BaseModel):
    id: int
    starts_at: datetime
    ends_at: datetime
    status: str
    pilot_only: bool
    customer_name: str
    customer_phone: str
    barber_name: str
    service_name: str
    service_price: Decimal
    duration_minutes: int
    model_config = ConfigDict(from_attributes=True)
