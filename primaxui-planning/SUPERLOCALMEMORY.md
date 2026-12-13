# Registrar el plan en SuperLocalMemory

Desde PowerShell en la carpeta `primaxui-planning` extraída dentro del proyecto, ejecutar `slm --version`, `slm doctor`, `slm status`. Si falta, consultar https://github.com/qualixar/superlocalmemory/blob/main/SETUP_FOR_AGENTS.md ; no reinstalar ni cambiar perfil existente automáticamente.

```powershell
slm remember (Get-Content .\context\SLM_SEED.md -Raw -Encoding UTF8) --tags primaxui,master-plan --json --sync
slm recall "PrimaxUI master plan PX icon engine"
```

El script `scripts/import-slm.ps1` registra la memoria inicial y un resumen por fase con ruta relativa, ID y dependencias. Ejecutar `powershell -ExecutionPolicy Bypass -File .\scripts\import-slm.ps1` desde esta carpeta (solo si revisaste el script); `-SeedOnly` registra únicamente el resumen. Usa el perfil activo: verificar que sea el deseado antes de ejecutarlo. Las memorias no son copia de seguridad de archivos y la CLI puede variar por versión; comprobar `slm remember --help`. Si falla a mitad, el script guarda un registro local por fase para reanudar; ante fallo ambiguo consultar SLM antes de repetir para evitar duplicados. No borrar memorias automáticamente.

Conectar agentes: `slm connect --list`, `slm connect codex`, `slm connect claude-code`; para Antigravity usar el identificador exacto que devuelve la lista. Si soporta configuración por proyecto, usar `--here` desde la raíz real del proyecto. Abrir sesión `slm session open --project-path .` si está disponible. En cada sesión pedir recuperar PrimaxUI y leer AGENTS.md/PROGRESS.md antes de implementar. Si el proyecto contiene la carpeta planning, indicar esa ruta a los agentes. No copiar toda la memoria en cada prompt.

No se ha escrito en la memoria del equipo del usuario desde ChatGPT: ejecutar localmente y verificar recall. Fuentes: https://github.com/qualixar/superlocalmemory/blob/main/docs/getting-started.md y https://github.com/qualixar/superlocalmemory/blob/main/SETUP_FOR_AGENTS.md .


## Estado verificado en CFG.024

La CLI respondió con la versión 4.2.36. La consulta de estado leyó el perfil activo y notificó acceso denegado al archivo de bloqueo del daemon. No se verificó una escritura ni la recuperación desde los tres agentes. Para coordinar mientras tanto, registrar la reserva, los archivos, las evidencias y el siguiente paso en PROGRESS y HANDOFF. Antes de sincronizar, verificar el perfil previsto y excluir secretos.
