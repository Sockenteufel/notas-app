import os
from pathlib import Path

# Carga .env solo si existe (modo prueba local).
# En Docker las variables llegan directamente del entorno del contenedor.
_env_file = Path(__file__).parent.parent / ".env"
if _env_file.exists():
    from dotenv import load_dotenv
    load_dotenv(_env_file)

APP_USER     = os.environ.get("APP_USER",     "admin")
APP_PASSWORD = os.environ.get("APP_PASSWORD", "admin")
SECRET_KEY   = os.environ.get("SECRET_KEY",   "dev-secret-inseguro")
