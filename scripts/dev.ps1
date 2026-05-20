# Arranca un lab fuera de OneDrive (evita que Next.js se quede en "Starting...").
param(
  [ValidateSet("delivery", "voice")]
  [string]$Lab = "delivery"
)

$ErrorActionPreference = "Stop"

$SourceRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$LocalRoot = "C:\dev\Agentic-Labs"

$labConfig = @{
  delivery = @{
    AppDir     = "apps\web-delivery-squad"
    Port       = 3000
    Filter     = "web-delivery-squad"
    BuildCore  = $true
    Label      = "Lab 01 - AI Delivery Squad"
  }
  voice = @{
    AppDir     = "apps\web-voice-command-center"
    Port       = 3001
    Filter     = "web-voice-command-center"
    BuildCore  = $true
    CoreFilter = "@agentic-labs/voice-core"
    Label      = "Lab 02 - Voice Command Center"
  }
}

$config = $labConfig[$Lab]

Write-Host ">> $($config.Label)" -ForegroundColor Cyan
Write-Host ">> Sincronizando proyecto a $LocalRoot (sin node_modules/.next)..." -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path "C:\dev" | Out-Null

$excludeDirs = @("node_modules", ".next", ".turbo")
robocopy $SourceRoot $LocalRoot /MIR /XD $excludeDirs /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
if ($LASTEXITCODE -ge 8) {
  throw "robocopy falló con código $LASTEXITCODE"
}

$envLocal = Join-Path $SourceRoot "$($config.AppDir)\.env.local"
$envDest = Join-Path $LocalRoot "$($config.AppDir)\.env.local"
if (Test-Path $envLocal) {
  Copy-Item $envLocal $envDest -Force
  Write-Host ">> .env.local copiado" -ForegroundColor DarkGray
} else {
  Write-Host ">> AVISO: Crea $($config.AppDir)/.env.local con GEMINI_API_KEY" -ForegroundColor Yellow
}

Set-Location $LocalRoot

$pnpm = "npx"
$pnpmArgs = @("pnpm@9.15.0")

Write-Host ">> pnpm install..." -ForegroundColor Cyan
& $pnpm @pnpmArgs install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($config.BuildCore) {
  $coreFilter = if ($config.CoreFilter) { $config.CoreFilter } else { "@agentic-labs/agents-core" }
  Write-Host ">> Compilando $coreFilter ..." -ForegroundColor Cyan
  & $pnpm @pnpmArgs --filter $coreFilter build
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

$nextCache = Join-Path $LocalRoot "$($config.AppDir)\.next"
if (Test-Path $nextCache) {
  Write-Host ">> Limpiando caché .next..." -ForegroundColor DarkGray
  Remove-Item -Recurse -Force $nextCache
}

$env:WATCHPACK_POLLING = "1"
$env:CHOKIDAR_USEPOLLING = "1"

$port = $config.Port
$listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($listeners) {
  $pids = $listeners.OwningProcess | Sort-Object -Unique
  Write-Host ">> Puerto $port en uso (PID: $($pids -join ', ')). Liberando..." -ForegroundColor Yellow
  foreach ($procId in $pids) {
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Seconds 1
}

$url = "http://127.0.0.1:$port"
Write-Host ">> Iniciando Next.js en $url ..." -ForegroundColor Green
Write-Host "   (Edita en OneDrive; al reiniciar dev se re-sincroniza)" -ForegroundColor DarkGray

Set-Location (Join-Path $LocalRoot $config.AppDir)
& $pnpm @pnpmArgs exec next dev --port $port -H 127.0.0.1
