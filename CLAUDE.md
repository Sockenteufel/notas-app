# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Ejecutar la aplicacion

**Para pruebas locales (Windows):**
```cmd
iniciar.bat
```
El script crea el entorno virtual `venv/` si no existe, sincroniza dependencias y lanza el servidor con hot-reload en `http://localhost:8000`.

**Manual (desde cualquier SO):**
```bash
cd backend
pip install -r requirements.txt
python main.py
```

**Docker (servidor Linux de produccion):**
```bash
docker compose up -d --build
```

**API interactiva:** `http://localhost:8000/docs`

No hay tests automatizados en este proyecto.

## Credenciales y configuracion

- **Pruebas locales**: crear `.env` en la raiz del proyecto; `config.py` lo carga con `python-dotenv`.
- **Docker**: las variables llegan del bloque `environment` en `docker-compose.yml`.

Variables requeridas:

| Variable | Uso |
|---|---|
| `APP_USER` | Nombre de usuario para el login |
| `APP_PASSWORD` | Contraseña para el login |
| `SECRET_KEY` | Firma la cookie de sesion de Starlette |

## Arquitectura

Un solo proceso FastAPI sirve la API REST, el frontend estático y la autenticacion. No hay build step ni bundler.

```
backend/main.py             ← entrada; agrega SessionMiddleware; GET / protegido por sesion
backend/config.py           ← carga .env o env vars; exporta APP_USER, APP_PASSWORD, SECRET_KEY
backend/routers/auth.py     ← GET /login, POST /login, POST /logout, funcion require_auth
backend/routers/notes.py    ← 6 endpoints bajo /api/notes; todos requieren Depends(require_auth)
backend/services/storage.py ← unica capa de persistencia; lee/escribe backend/data/notes.json
backend/models/note.py      ← modelos Pydantic: Note, NoteCreate, NoteUpdate

frontend/login.html         ← formulario de login; detecta error via header X-Login-Error: 1
frontend/index.html         ← shell HTML de la app; carga app.js como ES module
frontend/js/app.js          ← orquestador: estado global (notes[]), handlers de eventos
frontend/js/api.js          ← capa fetch; redirige a /login si recibe 401
frontend/js/render.js       ← crea DOM de tarjetas; separa fijadas / otras
frontend/js/modal.js        ← modal con modo lectura y modo edicion
```

### Routing de archivos estaticos

`frontend/` se monta en `/static`. Los archivos HTML (`index.html`, `login.html`) se sirven directamente via `FileResponse`, no a traves de `/static`. El JS y CSS se referencian como `/static/js/...` y `/static/css/...`.

### Endpoints de la API

```
GET    /api/notes/          → lista todas las notas (pinned primero, luego updated_at desc)
POST   /api/notes/          → crea nota; body: {title, content, color}
GET    /api/notes/{id}      → obtiene una nota
PUT    /api/notes/{id}      → actualiza nota; usa exclude_none=True (solo campos enviados se actualizan)
DELETE /api/notes/{id}      → elimina nota
PATCH  /api/notes/{id}/pin  → alterna pinned; actualiza updated_at
```

### Flujo de autenticacion

1. `GET /` → `main.py` verifica `request.session["logged_in"]`; si no existe redirige a `/login`
2. `POST /login` con form-data → `auth.py` compara credenciales con `secrets.compare_digest` → setea sesion y redirige a `/`
3. Login fallido → devuelve `login.html` con status 401 y header `X-Login-Error: 1`; el frontend detecta el header para mostrar el mensaje de error sin recargar
4. Todos los endpoints `/api/notes/*` tienen `Depends(require_auth)` que lanza 401 si no hay sesion
5. `api.js` intercepta cualquier 401 y redirige el navegador a `/login`

### Flujo de datos (notas)

1. `app.js` llama a `api.js` → FastAPI → `storage.py` → `notes.json`
2. La respuesta vuelve a `app.js` que llama a `render.js` para redibujar el board completo
3. El frontend no mantiene cache parcial: cada mutacion recarga toda la lista desde la API

### Modal: modo lectura y modo edicion

El modal tiene dos vistas dentro del mismo elemento (`#read-view` / `#edit-view`). `setMode('read'|'edit')` alterna su visibilidad:

- Abrir nota existente → modo lectura
- Click en "Editar" dentro del modal → `enterEditMode()` rellena los inputs y cambia a modo edicion
- Crear nota nueva → va directo a modo edicion
- El modal recibe `onSave` y `onDelete` como callbacks; no conoce la API directamente

### Persistencia

- `storage.py` usa un `threading.Lock` global para serializar lecturas/escrituras
- Antes de cada escritura se genera `notes.bak` como respaldo automatico
- El ordenamiento (fijadas primero → `updated_at` desc) ocurre en `get_all_notes()`, no en el frontend
- En Docker, `backend/data/` se monta como volumen nombrado `notas_data`
- Si `notes.json` no existe, `_ensure_file()` lo crea con `{"notes": []}`

### Frontend

- ES modules nativos (`type="module"`); no hay bundler ni dependencias npm
- `render.js` recorta el contenido a 7 lineas con `content.split('\n').slice(0, 7)`

## Modelo de datos

```json
{
  "id": "uuid4",
  "title": "",
  "content": "texto con \\n como saltos de linea",
  "created_at": "2026-03-24T10:30:00+00:00",
  "updated_at": "2026-03-24T11:00:00+00:00",
  "pinned": false,
  "color": "#ffffff"
}
```

`created_at` es inmutable. `updated_at` se actualiza en cada `PUT` y en `PATCH /{id}/pin`.
