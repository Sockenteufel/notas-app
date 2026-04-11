# 📜 Gandalf's Scroll

Una aplicación web para tomar y organizar notas personales. Interfaz tipo tablero con soporte para fijar notas, colores y acceso protegido por contraseña.

---

## ¿Por qué se llama así?

Gandalf era un caniche poodle blanco. O al menos, se suponía que lo era.

El problema era que Gandalf pasaba más tiempo siendo gris que blanco — entre el polvo del jardín, el barro de sus aventuras cotidianas y el misterio de cómo conseguía ensuciarse dentro de casa — así que el nombre de Gandalf el Blanco nunca terminó de convencer del todo. Gandalf el Gris le quedaba mucho mejor.

Esta app lleva su nombre. No porque sea especialmente poderosa ni antigua, sino porque él se merecía un monumento, y un bloc de notas es lo más cercano a un grimorio que se podía hacer en un fin de semana.

---

## Características

- Crear, editar y eliminar notas
- Fijar notas para que aparezcan siempre al principio del tablero
- Asignar colores a las notas para organizarlas visualmente
- Acceso protegido por usuario y contraseña
- Respaldo automático antes de cada escritura (`notes.bak`)
- Sin dependencias de frontend: HTML, CSS y JS nativos

---

## Requisitos

- Python 3.12 o superior
- (Opcional) Docker y Docker Compose para despliegue en servidor

---

## Instalación y uso

### Local — Windows

```cmd
iniciar.bat
```

El script crea el entorno virtual, instala dependencias y arranca el servidor en `http://localhost:8000` con hot-reload.

### Local — cualquier SO

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Docker (producción)

```bash
docker compose up -d --build
```

---

## Configuración

Crear un archivo `.env` en la raíz del proyecto (solo para uso local):

```env
APP_USER=tu_usuario
APP_PASSWORD=tu_contraseña
SECRET_KEY=una-clave-secreta-larga-y-aleatoria
```

En Docker las mismas variables se configuran en el bloque `environment` de `docker-compose.yml`.

---

## Cómo usar la aplicación

### Iniciar sesión

Al abrir `http://localhost:8000` se redirige automáticamente a la pantalla de login si no hay sesión activa. Ingresar el usuario y contraseña configurados en `.env`.

### Crear una nota

Hacer clic en el botón **＋ Nueva nota** (esquina superior derecha). Se abre un modal con campos para:

- **Título** — opcional, hasta 200 caracteres
- **Contenido** — el cuerpo de la nota, hasta 10 000 caracteres

Hacer clic en **Guardar** para confirmar.

### Ver y editar una nota

Hacer clic sobre cualquier tarjeta del tablero para abrirla en modo lectura. Desde ahí, hacer clic en **Editar** para modificar el título o el contenido. Confirmar con **Guardar**.

### Fijar una nota

Desde el modal de cualquier nota, hacer clic en **📌 Fijar**. Las notas fijadas aparecen siempre en la parte superior del tablero, ordenadas por fecha de modificación.

También se puede fijar/desfijar directamente desde la tarjeta en el tablero sin necesidad de abrir el modal.

### Cambiar el color de una nota

Dentro del modal de edición hay un selector de color. El color se aplica como fondo de la tarjeta para identificación visual.

### Eliminar una nota

Abrir la nota y hacer clic en **Eliminar** en el modal. La eliminación es inmediata y no tiene confirmación adicional.

### Cerrar sesión

Hacer clic en **Salir** en la esquina superior derecha del header.

---

## Stack

| Capa | Tecnología |
|---|---|
| Backend | FastAPI + Uvicorn |
| Frontend | HTML / CSS / JS (ES modules, sin bundler) |
| Persistencia | JSON en disco (`backend/data/notes.json`) |
| Auth | Cookie de sesión firmada (Starlette SessionMiddleware) |
| Contenedor | Docker + Docker Compose |
