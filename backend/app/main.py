import json
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.routers import geocode, images, properties


def parse_origins(origins_str: str) -> list[str]:
    """カンマ区切り文字列またはJSON配列文字列をリストに変換する"""
    origins_str = origins_str.strip()
    if origins_str.startswith("["):
        return json.loads(origins_str)
    return [o.strip() for o in origins_str.split(",") if o.strip()]


app = FastAPI(title="物件マッピング API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=parse_origins(settings.allowed_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(properties.router)
app.include_router(images.router)
app.include_router(geocode.router)

# アップロード画像を静的ファイルとして配信
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")


@app.get("/health")
def health():
    return {"status": "ok"}
