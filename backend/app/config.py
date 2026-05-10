from __future__ import annotations

from pathlib import Path
import os

from dotenv import load_dotenv

# Load environment variables from backend/.env if present.
ROOT_DIR = Path(__file__).resolve().parents[1]
ENV_PATH = ROOT_DIR / ".env"
load_dotenv(dotenv_path=ENV_PATH)


def _load_env_value(key: str, default: str) -> str:
    """Return an environment value or the provided default."""
    value = os.getenv(key)
    return value if value else default


def _load_env_int(key: str, default: int) -> int:
    """Return an integer environment value or the provided default."""
    value = os.getenv(key)
    if not value:
        return default
    try:
        return int(value)
    except ValueError:
        return default


DB_USER = _load_env_value("DB_USER", "YOUR_DB_USER")
DB_PASSWORD = _load_env_value("DB_PASSWORD", "YOUR_DB_PASSWORD")
DB_HOST = _load_env_value("DB_HOST", "localhost")
DB_PORT = _load_env_value("DB_PORT", "5432")
DB_NAME = _load_env_value("DB_NAME", "filmdb")

DATABASE_URL = _load_env_value(
    "DATABASE_URL",
    f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}",
)

SECRET_KEY = _load_env_value("SECRET_KEY", "YOUR_SECRET_KEY")
ALGORITHM = _load_env_value("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = _load_env_int("ACCESS_TOKEN_EXPIRE_MINUTES", 30)
