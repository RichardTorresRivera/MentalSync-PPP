param(
    [ValidateSet("blue", "green")]
    [string]$Target = "green",
    [int]$RequestsBefore = 10,
    [int]$RequestsAfter = 10
)

$total = 0
$ok = 0
$failed = 0
$instances = @{}

function Send-Probe {
    $script:total++
    try {
        $res = Invoke-RestMethod -Uri "http://localhost:8080/api/health" -TimeoutSec 3
        $script:ok++
        $key = "$($res.instance) ($($res.version))"
        if (-not $script:instances.ContainsKey($key)) { $script:instances[$key] = 0 }
        $script:instances[$key]++
        Write-Host ("[{0:D2}] 200 OK -> {1}" -f $script:total, $key)
    } catch {
        $script:failed++
        Write-Host ("[{0:D2}] ERROR -> {1}" -f $script:total, $_.Exception.Message)
    }
}

Write-Host "=== Fase 1: Tráfico inicial antes del cambio ==="
for ($i = 0; $i -lt $RequestsBefore; $i++) {
    Send-Probe
    Start-Sleep -Milliseconds 150
}

Write-Host "`n=== Fase 2: Ejecutando cambio Blue-Green hacia '$Target' ==="
& (Join-Path $PSScriptRoot "deploy-blue-green.ps1") -Target $Target

Write-Host "`n=== Fase 3: Tráfico continuo tras el cambio ==="
for ($i = 0; $i -lt $RequestsAfter; $i++) {
    Send-Probe
    Start-Sleep -Milliseconds 150
}

Write-Host "`n=== Resumen Zero-Downtime ==="
Write-Host "Total peticiones : $total"
Write-Host "Exitosas (200)   : $ok"
Write-Host "Fallidas         : $failed"
Write-Host "Distribución     :"
$instances.GetEnumerator() | ForEach-Object { Write-Host "  - $($_.Key): $($_.Value) peticiones" }
