# PrimaxUI · Cómo cerrar los pendientes de CFG

Ejecuta estos pasos desde PowerShell en una copia de trabajo propia con Node 24 y pnpm 12.15.0. La sesión de Codex no puede escribir en el repositorio Git principal y sus consultas de red fallan antes de llegar a npm o GitHub.

## 1. Restaurar acceso y validar la instalación

```powershell
Resolve-DnsName registry.npmjs.org
Resolve-DnsName github.com
npm ping --registry=https://registry.npmjs.org
git ls-remote --refs --heads --tags origin
node --version
pnpm --version
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm check:bundle
pnpm check:secrets
pnpm check:secrets --history
pnpm audit --audit-level high
```

Si el DNS funciona en el equipo y falla solo en la sesión de Codex, ejecuta la validación desde tu terminal o desde CI. Si también falla fuera de Codex, revisa el DNS o proxy del equipo antes de repetir la instalación. El control de historial revisa objetos alcanzables desde las referencias locales y patrones conocidos. Para un análisis más amplio del remoto, primero consigue acceso, actualiza el conjunto de referencias y usa un escáner de historial de alcance documentado.

## 2. Instalar y validar las herramientas pendientes

Hazlo en una rama de verificación cuando la instalación congelada inicial ya funcione. Antes de añadir dependencias, comprueba sus licencias, peers y requisitos de Node. Las líneas de herramientas siguientes son candidatas compatibles con el diseño. `-E` deja la versión elegida exacta en el manifiesto. Revisa el diff del lockfile antes de integrarlo.

```powershell
git switch -c verification/cfg-tools
npm view eslint@9 engines license
npm view typescript-eslint@8 peerDependencies license
npm view eslint-plugin-vue@10 peerDependencies license
pnpm add -Dw -E eslint@9 @eslint/js@9 typescript-eslint@8 eslint-plugin-vue@10 globals prettier@3
pnpm exec eslint apps packages scripts
pnpm exec prettier --check "apps/**/*.{ts,mjs,vue}" "packages/**/*.{ts,mjs,vue}" "scripts/**/*.mjs"
```

Revisa el resultado del formato antes de aplicar cambios masivos. Para cobertura, el proveedor debe coincidir con Vitest 3.2.7. Mide primero la línea base de cada paquete y contrástala con el objetivo del 90 % del núcleo.

```powershell
pnpm --filter @primaxui/ui --filter @primaxui/motion --filter @primaxui/motion-presets add -D -E @vitest/coverage-v8@3.2.7
foreach ($pkg in '@primaxui/ui','@primaxui/motion','@primaxui/motion-presets') {
  pnpm --filter $pkg exec vitest run --coverage '--coverage.include=src/**'
  if ($LASTEXITCODE -ne 0) { throw "Falló cobertura en $pkg" }
}
```

Para Turborepo y Changesets, valida las versiones resueltas y registra sus resultados desde la rama de verificación. Repite el build de Turbo desde el mismo checkout para observar los aciertos y repite con un cambio en tsconfig.base.json para verificar la invalidación. Ejecuta Changesets después de que exista main en tu copia.

```powershell
npm view turbo@2 license
npm view @changesets/cli@2 license
pnpm add -Dw -E turbo@2 @changesets/cli@2
pnpm exec turbo run build --dry=json
pnpm exec turbo run build --cache=local:rw
pnpm exec turbo run build --cache=local:rw
pnpm exec changeset status
```

Para Storybook, comprueba los peers de la versión elegida y usa la misma versión exacta para el framework, el addon y la CLI. Conserva las historias del playground y el CSS del paquete UI.

```powershell
npm view @storybook/vue3-vite version peerDependencies
npm view @storybook/addon-a11y version peerDependencies
$storybookVersion = Read-Host 'Versión compatible comprobada'
pnpm --filter @primaxui/playground add -D -E "storybook@$storybookVersion" "@storybook/vue3-vite@$storybookVersion" "@storybook/addon-a11y@$storybookVersion"
pnpm build
pnpm --filter @primaxui/playground exec storybook build
pnpm --filter @primaxui/playground exec storybook dev -p 6006
```

Abre las historias de acción, enlace y deshabilitado. Revisa la pestaña de accesibilidad, el teclado y el foco. Para Nuxt, usa un proyecto Nuxt 4 aislado, instala los tarballs que necesite el ejemplo y sigue la [guía de integración](../apps/docs/content/es/integrations/Nuxt.md). Ejecuta `pnpm exec nuxt build` y `node .output/server/index.mjs` en ese proyecto. Comprueba HTML inicial e hidratación primero con UI sola y después con el plugin Motion.

## 3. Navegadores y CI

```powershell
pnpm --filter @primaxui/playground exec playwright-core install chromium firefox webkit
Remove-Item Env:PX_BROWSER_CHANNEL -ErrorAction SilentlyContinue
foreach ($engine in 'chromium','firefox','webkit') {
  $env:PX_BROWSER_ENGINE = $engine
  pnpm test:e2e
  if ($LASTEXITCODE -ne 0) { throw "Falló $engine" }
}
Remove-Item Env:PX_BROWSER_ENGINE -ErrorAction SilentlyContinue
```

Con los cambios guardados en una rama del repositorio, GitHub Actions ejecutará la matriz de Ubuntu, Windows y macOS. Comprueba cada trabajo y conserva el enlace de la ejecución. Si usas primero una rama de verificación, todavía puedes revisar sus resultados antes de reemplazar main.

## 4. Reinicio autorizado del historial

Conserva la carpeta de trabajo actual. Crea un nuevo clon del último bundle verificado en otra carpeta y trabaja allí. Confirma que el repositorio sea `servicios-linea-once/primax`. Esta operación sustituye main y elimina las demás ramas y etiquetas de origin. La precedencia importa: primero guarda el respaldo y verifica los identificadores, después ejecuta el push.

```powershell
$bundle = Read-Host 'Ruta del último bundle verificado'
$origin = 'https://github.com/servicios-linea-once/primax.git'
git clone --branch main $bundle primax-nuevo
if ($LASTEXITCODE -ne 0) { throw 'No se pudo clonar el bundle' }
git clone --mirror $origin primax-respaldo.git
if ($LASTEXITCODE -ne 0) { throw 'No se pudo copiar origin para el respaldo' }
git -C primax-respaldo.git bundle create ../primax-antes-del-reinicio.bundle --all
if ($LASTEXITCODE -ne 0) { throw 'No se pudo generar el respaldo' }
git -C primax-respaldo.git bundle verify ../primax-antes-del-reinicio.bundle
if ($LASTEXITCODE -ne 0) { throw 'No se pudo verificar el respaldo' }
git -C primax-nuevo remote set-url origin $origin
git -C primax-nuevo log -1 --oneline
git -C primax-nuevo rev-list --count main
git -C primax-nuevo ls-remote --refs --heads --tags origin
```

En la carpeta que contiene ambos clones, el siguiente bloque compara las referencias del respaldo con las de origin y conserva un lease explícito para cada actualización o eliminación. Una protección de GitHub o cualquier referencia cambiada debe producir un rechazo. Si eso ocurre, conserva el respaldo y revisa el motivo antes de continuar.

```powershell
$backupRefs = @(git -C primax-respaldo.git for-each-ref "--format=%(objectname) %(refname)" refs/heads refs/tags)
if ($LASTEXITCODE -ne 0) { throw 'No se pudieron leer las referencias respaldadas' }
$liveRefs = @(git -C primax-nuevo ls-remote --refs --heads --tags origin)
if ($LASTEXITCODE -ne 0) { throw 'No se pudo leer origin' }
$liveRefs = @($liveRefs | ForEach-Object { $_ -replace '\s+', ' ' })
if ($backupRefs.Count -ne $liveRefs.Count -or (Compare-Object $backupRefs $liveRefs)) {
  throw 'Origin cambió desde el respaldo'
}
if ((git -C primax-nuevo rev-list --count main) -ne '1') { throw 'Main debe tener un único commit' }
$leases = @()
$refspecs = @('refs/heads/main:refs/heads/main')
$seenMain = $false
foreach ($line in $liveRefs) {
  $oid, $ref = $line -split ' ', 2
  $leases += "--force-with-lease=${ref}:$oid"
  if ($ref -eq 'refs/heads/main') { $seenMain = $true }
  else { $refspecs += ":${ref}" }
}
if (-not $seenMain) { throw 'Falta main en origin. Revisa el destinatario.' }
git -C primax-nuevo push --atomic @leases origin @refspecs
if ($LASTEXITCODE -ne 0) { throw 'GitHub rechazó la actualización' }
$expected = git -C primax-nuevo rev-parse main
$finalRefs = @(git -C primax-nuevo ls-remote --refs --heads --tags origin)
if ($LASTEXITCODE -ne 0 -or $finalRefs.Count -ne 1 -or ($finalRefs[0] -replace '\s+', ' ') -ne "$expected refs/heads/main") {
  throw 'No se pudo verificar el main único en origin'
}
git -C primax-nuevo fetch --prune origin
git -C primax-nuevo branch --set-upstream-to=origin/main main
```

La carpeta `primax-nuevo` pasa a ser la copia activa. Conserva la carpeta original y el respaldo mientras verificas CI y las referencias. Si una validación previa en una rama creó commits que deben formar parte del nuevo inicio, prepara y verifica un nuevo bundle raíz antes de este paso.

## 5. SBOM, licencias, marca y memoria

- Valida el [SBOM](sbom.cdx.json) con CycloneDX CLI. Regenera el inventario tras cambios de dependencias y revisa cada licencia aplicable al contenido real de los tarballs.
- Completa el [registro mundial de marca](TRADEMARK_SEARCH.md). Empieza por OMPI y TMview y cubre sus huecos con los registros nacionales y regionales. Registra resultados por jurisdicción, clase y fecha. Comprueba `npm view @primaxui/ui name` por separado y confirma el acceso al ámbito npm.
- En una terminal de usuario ejecuta `slm doctor` y `slm status`. Verifica el perfil previsto antes de guardar una prueba con `slm remember "PrimaxUI CFG verificación local" --tags "primaxui,cfg"` y recupérala con `slm recall "PrimaxUI CFG verificación local"`. Comprueba la recuperación desde cada agente antes de declarar la sincronización operativa.

```powershell
cyclonedx-cli validate --input-file primaxui-planning/sbom.cdx.json --input-version v1_6 --fail-on-errors
npm view @primaxui/ui name
```

Referencias: [Git push](https://git-scm.com/docs/git-push) · [Playwright Browsers](https://playwright.dev/docs/browsers) · [CycloneDX CLI](https://github.com/CycloneDX/cyclonedx-cli) · [SuperLocalMemory](https://github.com/qualixar/superlocalmemory/blob/main/SETUP_FOR_AGENTS.md).
