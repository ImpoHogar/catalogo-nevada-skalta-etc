@echo off
rem Quita la revision mensual del catalogo Nevada.
powershell -NoProfile -ExecutionPolicy Bypass -Command "Unregister-ScheduledTask -TaskName 'ImpoHogar Nevada - Revision mensual del catalogo' -Confirm:$false; Write-Host 'Listo: se quito la revision mensual.'"
pause
