import os
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import Base, engine
from app.routes import auth, patients, doctors, appointments, dashboard, settings, contact

# Create all database tables from models
# In production you would use Alembic migrations instead
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VYDHYA 2.0 API",
    description="Hospital Management System — Backend API",
    version="2.0.0",
)

# CORS middleware - only these websites may call the API.
# Set ALLOWED_ORIGINS on the server, e.g. "https://vydhya.netlify.app"
# (several values can be separated by commas).
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all route modules
app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(dashboard.router)
app.include_router(settings.router)
app.include_router(contact.router)


@app.get("/")
def root():
    return {
        "message": "VYDHYA 2.0 API is running",
        "docs": "/docs",
        "version": "2.0.0",
    }


@app.get("/health")
def health():
    """Checks the database too - ideal for a free uptime pinger."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=503, detail="Database unreachable")
    return {"status": "ok"}


from app.routes import workspaces  # noqa: E402
app.include_router(workspaces.router)
app.include_router(workspaces.spaces)
