param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("blue", "green")]
    [string]$Target
)

$ErrorActionPreference = "Stop"

$sourceFile = Join-Path $PSScriptRoot "..\nginx\upstream-$Target.conf"
$activeFile = Join-Path $PSScriptRoot "..\nginx\active-upstream.conf"

Write-Host "1. Verificando salud del contenedor mentalsync-backend-$Target..."
$health = docker exec "mentalsync-backend-$Target" wget -qO- http://127.0.0.1:4000/api/health
Write-Host "   Healthcheck OK: $health"

Write-Host "2. Cambiando upstream de Nginx hacia '$Target'..."
Copy-Item -Path $sourceFile -Destination $activeFile -Force

Write-Host "3. Recargando Nginx en caliente (sin corte de servicio)..."
docker exec mentalsync-gateway nginx -t
docker exec mentalsync-gateway nginx -s reload

Write-Host "4. Verificando respuesta a través del Gateway (http://localhost:8080/api/health)..."
$gatewayRes = Invoke-RestMethod -Uri "http://localhost:8080/api/health"
Write-Host "   Gateway respondiendo desde instancia=$($gatewayRes.instance), version=$($gatewayRes.version)"
