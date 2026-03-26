import secrets
from fastapi import APIRouter, Request, Form, Depends, HTTPException
from fastapi.responses import RedirectResponse, FileResponse
from pathlib import Path

from config import APP_USER, APP_PASSWORD

router = APIRouter(tags=["auth"])

FRONTEND_DIR = Path(__file__).parent.parent.parent / "frontend"


# ── Pagina de login ──────────────────────────────────────────────────────────

@router.get("/login")
def login_page(request: Request):
    if request.session.get("logged_in"):
        return RedirectResponse("/", status_code=302)
    return FileResponse(str(FRONTEND_DIR / "login.html"))


# ── Procesar formulario de login ─────────────────────────────────────────────

@router.post("/login")
def do_login(
    request: Request,
    username: str = Form(...),
    password: str = Form(...),
):
    user_ok = secrets.compare_digest(username, APP_USER)
    pass_ok = secrets.compare_digest(password, APP_PASSWORD)

    if user_ok and pass_ok:
        request.session["logged_in"] = True
        return RedirectResponse("/", status_code=302)

    return FileResponse(
        str(FRONTEND_DIR / "login.html"),
        status_code=401,
        headers={"X-Login-Error": "1"},
    )


# ── Cerrar sesion ─────────────────────────────────────────────────────────────

@router.post("/logout")
def logout(request: Request):
    request.session.clear()
    return RedirectResponse("/login", status_code=302)


# ── Dependencia reutilizable: protege rutas que requieren sesion ──────────────

def require_auth(request: Request):
    if not request.session.get("logged_in"):
        raise HTTPException(status_code=401, detail="No autenticado")
