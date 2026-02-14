from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@db:5432/property_map"
    upload_dir: str = "/workspace/uploads"
    # カンマ区切り文字列 または JSON 配列文字列を受け付ける
    # ローカル専用アプリのため localhost の主要ポートをデフォルトで許可
    allowed_origins: str = "http://localhost:3000,http://localhost:3001,http://localhost:3002"

    class Config:
        env_file = ".env"


settings = Settings()
