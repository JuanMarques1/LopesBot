from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Barber, Service
from ..schemas import BarberOut, ServiceOut

router = APIRouter(prefix="/catalog", tags=["Catálogo"])

@router.get("/barbers", response_model=list[BarberOut])
def list_barbers(db: Session = Depends(get_db)):
    return db.query(Barber).filter(Barber.active.is_(True)).order_by(Barber.name).all()

@router.get("/services", response_model=list[ServiceOut])
def list_services(db: Session = Depends(get_db)):
    return db.query(Service).filter(Service.active.is_(True)).order_by(Service.name).all()
