@echo off
setlocal enabledelayedexpansion

title Notas App - Inicializador

echo.
echo ============================================
echo   Notas App - Inicializador de pruebas
echo ============================================
echo.

:: Ubicarse en la carpeta del script
cd /d "%~dp0"

:: Verificar que Python esta instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python no encontrado. Instala Python 3.12 o superior.
    echo         https://www.python.org/downloads/
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('python --version 2^>^&1') do set PY_VER=%%v
echo [OK] %PY_VER% detectado.

:: Verificar que existe el backend
if not exist "backend\main.py" (
    echo [ERROR] No se encontro backend\main.py
    echo         Asegurate de ejecutar este script desde la carpeta del proyecto.
    pause
    exit /b 1
)

:: Crear entorno virtual si no existe
if not exist "venv" (
    echo.
    echo [INFO] Creando entorno virtual...
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] No se pudo crear el entorno virtual.
        pause
        exit /b 1
    )
    echo [OK] Entorno virtual creado.
) else (
    echo [OK] Entorno virtual existente encontrado.
)

:: Activar entorno virtual
call venv\Scripts\activate.bat

:: Sincronizar dependencias (pip omite las que ya estan al dia)
echo.
echo [INFO] Verificando dependencias...
pip install -q -r backend\requirements.txt
if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de dependencias.
    pause
    exit /b 1
)
echo [OK] Dependencias listas.

:: Crear carpeta de datos si no existe
if not exist "backend\data" (
    mkdir backend\data
    echo [OK] Carpeta de datos creada.
)

:: Iniciar la aplicacion
echo.
echo ============================================
echo   Iniciando servidor en http://localhost:8000
echo   Presiona Ctrl+C para detener
echo ============================================
echo.

cd backend
python main.py

:: Si el servidor se detiene
echo.
echo [INFO] Servidor detenido.
pause
