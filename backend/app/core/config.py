"""
EFDMF Backend — Application Configuration
"""
import os
from pathlib import Path
from pydantic import BaseModel, Field

# Root directory for backend and unified project
BACKEND_ROOT = Path(__file__).resolve().parents[2]
UNIFIED_ROOT = BACKEND_ROOT.parent
FRONTEND_DIST = UNIFIED_ROOT / "frontend" / "dist"

# Find AdventureWorks dataset
POSSIBLE_DATA_PATHS = [
    UNIFIED_ROOT / "dataset",
    UNIFIED_ROOT.parent / "curse" / "Dataset" / "AdventureWorks" / "csv",
    Path(r"c:\obsidian\curse\curse\Dataset\AdventureWorks\csv"),
    Path(r"c:\obsidian\curse\Dataset\AdventureWorks\csv"),
]

CSV_DIR = next((p for p in POSSIBLE_DATA_PATHS if p.exists()), POSSIBLE_DATA_PATHS[1])


class Settings(BaseModel):
    APP_NAME: str = "EFDMF — Enterprise Financial Decision Making Platform"
    APP_VERSION: str = "2.4.1"
    DEBUG: bool = True

    # CORS origins
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*",
    ]

    # Directories
    UNIFIED_ROOT: Path = UNIFIED_ROOT
    BACKEND_ROOT: Path = BACKEND_ROOT
    FRONTEND_DIST_DIR: Path = FRONTEND_DIST
    CSV_DIR: Path = CSV_DIR
    CACHE_DIR: Path = BACKEND_ROOT / "data" / "cache"

    # Ollama settings (with automatic graceful fallback)
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_ROUTER_MODEL: str = os.getenv("OLLAMA_ROUTER_MODEL", "llama3.2:3b")
    OLLAMA_REASONING_MODEL: str = os.getenv("OLLAMA_REASONING_MODEL", "deepseek-r1:7b")
    OLLAMA_CYPHER_MODEL: str = os.getenv("OLLAMA_CYPHER_MODEL", "qwen3:8b")

    # Risk & confidence thresholds
    RISK_CONFIDENCE_THRESHOLD: float = 0.85


settings = Settings()
