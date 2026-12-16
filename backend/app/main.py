from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import Base, SessionLocal, engine
from .seed import seed_catalog
from .routers import catalog, appointments, whatsapp

Base.metadata.create_all(bind=engine)
with SessionLocal() as session:
    seed_catalog(session)

app = FastAPI(title=settings.app_name, version="0.3.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(catalog.router, prefix="/api")
app.include_router(appointments.router, prefix="/api")
app.include_router(whatsapp.router, prefix="/api")

@app.get("/")
def root():
    return {"name": settings.app_name, "status": "running", "stage": "MVP"}

@app.get("/health")
def health():
    return {"status": "ok"}
