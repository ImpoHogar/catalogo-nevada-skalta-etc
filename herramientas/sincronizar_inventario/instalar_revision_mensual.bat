@echo off
rem Instala la revision mensual del catalogo Nevada (Excel de pendientes el dia 1 de cada mes).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar_revision_mensual.ps1"
pause
