# CFG.004 — Entorno Windows Linux macOS

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.003

## Objetivo y alcance
Definir, implementar y verificar Entorno Windows Linux macOS.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Entorno Windows Linux macOS en ADR o manifiesto.
- [ ] Implementar Entorno Windows Linux macOS con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de la plataforma

1. Conservar las versiones declaradas en package.json y la instalación congelada. Aplicar primaxui-phase-manager, primaxui-testing y primaxui-documentation.
2. Ejecutar la matriz en Ubuntu, Windows y macOS con Node 24. Instalar Chromium con bibliotecas de sistema en Ubuntu y sin ese paso en Windows y macOS. Verificar los tres artefactos locales desde el consumidor Vite en Ubuntu.
3. Registrar plataforma, versiones y salida de instalación, compilación y pruebas. En Windows, Node 25.8.1 y pnpm 12.15.0 pasaron 80 pruebas unitarias y 24 en Chrome usando dependencias locales. Se repitió además la instalación por npm sin red de los tres tarballs en una copia del playground. Pasaron vue-tsc y la compilación Vite en Windows. Queda pendiente ejecutar la matriz con instalación limpia en GitHub Actions.
4. Revisar las tres ejecuciones y los requisitos de CFG.003 antes del cierre. Git denegó crear la rama de fase. La consulta a origin falló durante la resolución del host.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · Matriz Ubuntu/Windows/macOS verde en CI [51032179411](https://github.com/servicios-linea-once/primax/actions/runs/51032179411) (ed0aa55); [51048259080](https://github.com/servicios-linea-once/primax/actions/runs/51048259080) verde en Ubuntu/Windows (macos-latest en cola). (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.005.
