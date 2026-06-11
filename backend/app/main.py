import logging
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .database import engine
from .models import Base
from .routers.auth import router as auth_router
from .routers.incidents import router as incidents_router
from .routers.comments import router as comments_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("api")

# Создаёт таблицы по моделям, если их ещё нет.
# Для учебного проекта этого достаточно; в проде используют миграции (Alembic).
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Telecom Security Incidents API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(incidents_router)
app.include_router(comments_router)


@app.exception_handler(HTTPException)
async def http_exc_handler(request: Request, exc: HTTPException):
    logger.warning("%s %s -> %s: %s", request.method, request.url,
                   exc.status_code, exc.detail)
    return JSONResponse(status_code=exc.status_code,
                        content={"detail": exc.detail})


@app.exception_handler(Exception)
async def unhandled_handler(request: Request, exc: Exception):
    logger.exception("Необработанная ошибка: %s %s",
                     request.method, request.url)
    return JSONResponse(status_code=500,
                        content={"detail": "Внутренняя ошибка сервера"})
