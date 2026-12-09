# ============================================================
#  INSTALAR LA REVISION MENSUAL - Catalogo Nevada
# ============================================================
#  Crea una tarea en el Programador de tareas de Windows que, el dia 1
#  de cada mes a las 9:00 a. m., genera el Excel de articulos con
#  existencia que todavia no estan en el catalogo y lo abre:
#
#    Escritorio\Catalogo Nevada - pendientes\pendientes_AAAA-MM-DD.xlsx
#
#  Si ese dia la computadora estaba apagada, corre apenas se encienda.
#  Corre con la sesion de este usuario (necesita ver \\Servidor\interakzion).
#  No lee costos ni precios y no sube nada a internet.
#
#  Al instalar, genera tambien el primer Excel en ese momento.
#  Para quitarla: quitar_revision_mensual.bat
# ============================================================
$ErrorActionPreference = 'Stop'
$aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
$script = Join-Path $aqui 'exportar_no_catalogo.ps1'
$nombre = 'ImpoHogar Nevada - Revision mensual del catalogo'
if (-not (Test-Path $script)) { throw "No se encuentra exportar_no_catalogo.ps1 en esta carpeta." }

function X($s) { return [Security.SecurityElement]::Escape([string]$s) }
$usuario = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$inicio = (Get-Date).Date.AddHours(9).ToString('yyyy-MM-ddTHH:mm:ss')
$argumentos = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $script + '" -Mensual'
$meses = ('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' | ForEach-Object { "<$_/>" }) -join ''

$xml = @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Description>Genera el dia 1 de cada mes el Excel de articulos con existencia que no estan en el catalogo Nevada (Escritorio, carpeta Catalogo Nevada - pendientes). Sin costos ni precios.</Description>
  </RegistrationInfo>
  <Triggers>
    <CalendarTrigger>
      <StartBoundary>$inicio</StartBoundary>
      <Enabled>true</Enabled>
      <ScheduleByMonth>
        <DaysOfMonth><Day>1</Day></DaysOfMonth>
        <Months>$meses</Months>
      </ScheduleByMonth>
    </CalendarTrigger>
  </Triggers>
  <Principals>
    <Principal id="Author">
      <UserId>$(X $usuario)</UserId>
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <ExecutionTimeLimit>PT30M</ExecutionTimeLimit>
    <Enabled>true</Enabled>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>powershell.exe</Command>
      <Arguments>$(X $argumentos)</Arguments>
      <WorkingDirectory>$(X $aqui)</WorkingDirectory>
    </Exec>
  </Actions>
</Task>
"@

Register-ScheduledTask -TaskName $nombre -Xml $xml -Force | Out-Null
Write-Host ''
Write-Host "Listo: la tarea '$nombre' corre el dia 1 de cada mes a las 9:00 a. m." -ForegroundColor Green
Write-Host 'Se puede ver en el Programador de tareas de Windows.'
Write-Host ''
Write-Host 'Generando el primer Excel ahora...'
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $script -Mensual
