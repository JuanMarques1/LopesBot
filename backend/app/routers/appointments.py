from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from ..models import Appointment, Barber, Customer, Service
from ..schemas import AppointmentCreate, AppointmentOut

router = APIRouter(prefix="/appointments", tags=["Agendamentos"])

def serialize(item: Appointment):
    return {
        "id": item.id, "starts_at": item.starts_at, "ends_at": item.ends_at,
        "status": item.status, "pilot_only": item.pilot_only,
        "customer_name": item.customer.name, "customer_phone": item.customer.phone,
        "barber_name": item.barber.name, "service_name": item.service.name,
        "service_price": item.service.price, "duration_minutes": item.service.duration_minutes,
    }

@router.get("", response_model=list[AppointmentOut])
def list_appointments(db: Session = Depends(get_db)):
    items = (db.query(Appointment).options(joinedload(Appointment.customer), joinedload(Appointment.barber), joinedload(Appointment.service))
             .order_by(Appointment.starts_at.desc()).all())
    return [serialize(item) for item in items]

@router.post("", response_model=AppointmentOut, status_code=201)
def create_appointment(payload: AppointmentCreate, db: Session = Depends(get_db)):
    barber = db.get(Barber, payload.barber_id)
    service = db.get(Service, payload.service_id)
    if not barber or not barber.active:
        raise HTTPException(404, "Barbeiro não encontrado ou inativo.")
    if not service or not service.active:
        raise HTTPException(404, "Serviço não encontrado ou inativo.")
    end = payload.starts_at + timedelta(minutes=service.duration_minutes)
    conflict = db.query(Appointment).filter(
        Appointment.barber_id == barber.id,
        Appointment.status != "cancelled",
        Appointment.starts_at < end,
        Appointment.ends_at > payload.starts_at
    ).first()
    if conflict:
        raise HTTPException(409, "Este barbeiro já possui um agendamento nesse intervalo.")
    customer = db.query(Customer).filter(Customer.phone == payload.customer_phone).first()
    if customer:
        customer.name = payload.customer_name
    else:
        customer = Customer(name=payload.customer_name, phone=payload.customer_phone)
        db.add(customer)
        db.flush()
    item = Appointment(customer_id=customer.id, barber_id=barber.id, service_id=service.id,
        starts_at=payload.starts_at, ends_at=end, status="pending", pilot_only=True, notes=payload.notes)
    db.add(item)
    db.commit()
    item = db.query(Appointment).options(joinedload(Appointment.customer), joinedload(Appointment.barber), joinedload(Appointment.service)).get(item.id)
    return serialize(item)

@router.patch("/{appointment_id}/cancel", response_model=AppointmentOut)
def cancel_appointment(appointment_id: int, db: Session = Depends(get_db)):
    item = db.query(Appointment).options(joinedload(Appointment.customer), joinedload(Appointment.barber), joinedload(Appointment.service)).filter(Appointment.id == appointment_id).first()
    if not item:
        raise HTTPException(404, "Agendamento não encontrado.")
    item.status = "cancelled"
    db.commit()
    return serialize(item)
