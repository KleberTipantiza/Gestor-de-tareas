# Ejecutar desde la raiz del proyecto:
#   powershell -ExecutionPolicy Bypass -File scripts\experimento_concurrencia.ps1

$procesos = 2
$operaciones = 40
$rondas = 3
$esperadas = $procesos * $operaciones
$raiz = (Get-Location).Path
$archivo = Join-Path $env:TEMP 'experimento-concurrencia.json'
$env:TASKS_FILE = $archivo
$log = @()

function Registrar($texto) {
    Write-Host $texto
    $script:log += $texto
}

# Cada trabajo ejecuta N altas seguidas y devuelve cuantas terminaron con error
$trabajo = {
    param($dir, $prefijo, $n)
    Set-Location $dir
    $errores = 0
    for ($i = 1; $i -le $n; $i++) {
        node src/cli.js add "$prefijo-$i" 2>$null | Out-Null
        if ($LASTEXITCODE -ne 0) { $errores++ }
    }
    $errores
}

Registrar "=== Experimento de concurrencia (riesgo R-03) ==="
Registrar ("Node " + (node --version) + " | " + (Get-Date -Format 'yyyy-MM-dd'))
Registrar "Escenario: $procesos procesos simultaneos, cada uno ejecuta $operaciones altas ($esperadas esperadas por ronda)."
Registrar ""

for ($r = 1; $r -le $rondas; $r++) {
    Remove-Item $archivo -ErrorAction SilentlyContinue

    $a = Start-Job -ScriptBlock $trabajo -ArgumentList $raiz, 'A', $operaciones
    $b = Start-Job -ScriptBlock $trabajo -ArgumentList $raiz, 'B', $operaciones
    $resultados = Wait-Job $a, $b | Receive-Job
    $erroresVisibles = ($resultados | Measure-Object -Sum).Sum
    Remove-Job $a, $b

    $guardadas = 0
    $idsUnicos = 0
    if (Test-Path $archivo) {
        $datos = Get-Content $archivo -Raw | ConvertFrom-Json
        $guardadas = @($datos.tasks).Count
        $idsUnicos = @($datos.tasks | ForEach-Object { $_.id } | Sort-Object -Unique).Count
    }

    $exitos = $esperadas - $erroresVisibles
    $perdidas = $exitos - $guardadas
    Registrar "Ronda ${r}: esperadas $esperadas | terminaron con exito $exitos | con error visible $erroresVisibles | guardadas $guardadas (ids unicos: $idsUnicos) | perdidas en silencio: $perdidas"
}

Remove-Item $archivo -ErrorAction SilentlyContinue
Remove-Item Env:TASKS_FILE

$log | Out-File -Encoding utf8 docs\evidencias\experimento_concurrencia.txt
Write-Host ""
Write-Host "Evidencia guardada en docs\evidencias\experimento_concurrencia.txt"