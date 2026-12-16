from decimal import Decimal
from sqlalchemy.orm import Session
from .models import Barber, Service

BARBERS = ["C. Eduardo", "Nycolas", "Orlando", "Pedro"]
SERVICES = [
    ("Acabamento", "15.00", 15),
    ("Barba", "35.00", 30),
    ("Barboterapia", "55.00", 45),
    ("Cabelo Social", "35.00", 30),
    ("Degrade", "35.00", 45),
    ("Degrade + Barba", "70.00", 60),
    ("Raspar", "35.00", 30),
    ("Risquinho", "10.00", 15),
    ("Sobrancelha", "10.00", 15),
    ("Social + Barba", "70.00", 60),
]

def seed_catalog(db: Session):
    if db.query(Barber).count() == 0:
        db.add_all([Barber(name=name) for name in BARBERS])
    if db.query(Service).count() == 0:
        db.add_all([Service(name=name, price=Decimal(price), duration_minutes=duration) for name, price, duration in SERVICES])
    db.commit()
