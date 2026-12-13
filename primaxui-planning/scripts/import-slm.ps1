param([switch]$SeedOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if (-not (Get-Command slm -ErrorAction SilentlyContinue)) { throw 'SLM no disponible en PATH.' }
& slm status
if ($LASTEXITCODE -ne 0) { throw 'SLM status falló.' }
$journal = Join-Path $root '.slm-imported.txt'
$completed = @()
if (Test-Path $journal) { $completed = @(Get-Content $journal) }
function Save-Entry([string]$id, [string]$body) {
  if ($completed -contains $id) { return }
  $result = & slm remember $body --tags "primaxui,$id" --json --sync
  if ($LASTEXITCODE -ne 0) { throw "Error al guardar $id. Revisar SLM antes de repetir." }
  $receipt = ($result -join "`n") | ConvertFrom-Json
  if ($receipt.success -ne $true) { throw "SLM no confirmó $id." }
  Add-Content -Path $journal -Value $id -Encoding UTF8
  Write-Host "Guardado: $id"
}
Save-Entry 'master-plan' (Get-Content (Join-Path $root 'context/SLM_SEED.md') -Raw -Encoding UTF8)
if (-not $SeedOnly) {
  $manifest = Get-Content (Join-Path $root 'phase-index.json') -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($p in $manifest) {
    $body = "PrimaxUI fase $($p.id): $($p.name). Objetivo: $($p.goal) Dependencias: $($p.deps -join ', '). Archivo relativo al plan: $($p.path). Consultar PROGRESS.md para estado vigente."
    Save-Entry $p.id $body
  }
}
& slm recall 'PrimaxUI master plan PX icon engine'
if ($LASTEXITCODE -ne 0) { throw 'Recall falló; revisar doctor y perfil.' }
