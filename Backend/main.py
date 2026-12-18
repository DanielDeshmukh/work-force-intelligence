from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import applicants_router, screening_router, trades_router
from app.seed import seed_if_empty

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(applicants_router.router)
app.include_router(trades_router.router)
app.include_router(screening_router.router)


@app.on_event("startup")
def on_startup():
    init_db()
    seed_if_empty()


@app.get("/api/health")
def health():
    return {"status": "ok"}