FROM python:3.12-slim

WORKDIR /app

# Dependencias
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Código
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Directorio de datos (sobreescrito por volumen en producción)
RUN mkdir -p /app/backend/data

WORKDIR /app/backend

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
