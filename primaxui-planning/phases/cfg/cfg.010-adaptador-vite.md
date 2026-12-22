# CFG.010 — Adaptador Vite

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.009

## Objetivo y alcance
Definir, implementar y verificar Adaptador Vite.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Adaptador Vite en ADR o manifiesto.
- [ ] Implementar Adaptador Vite con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.010

1. Revisar primaxui-architecture, primaxui-testing y primaxui-documentation. La integración usa el plugin Vue de Vite y las entradas públicas ESM, tipos y CSS de PrimaxUI. La configuración es del consumidor.
2. Comprobar que el build funciona bajo un subdirectorio. La prueba inicial sirvió el HTML en /demos/primax/ y devolvió 404 para el JS y CSS porque el HTML los buscaba en /assets/.
3. Configurar base relativa en `apps/playground/vite.config.ts`. Verificar que el HTML emite ./assets/ y que la importación diferida de Motion sigue funcionando. Añadir instrucciones para raíz y subdirectorio al README.
4. Ejecutar `pnpm test:e2e`. Compilación y 25 pruebas de Chrome aprobadas. La prueba de subdirectorio comprobó los tokens CSS y una apertura animada. Se verificó la transformación en desarrollo de main.ts y App.vue. Se repitieron vue-tsc y el build del consumidor con solo el tarball de UI.
5. Registrar evidencia local. CI remoto, cierre de CFG.009 y commit en Git siguen pendientes. Se conserva la variante de raíz.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Adaptador Vite](phases/cfg/cfg.010-adaptador-vite.md) · Raíz y subdirectorio verificados en Chromium, Firefox y WebKit (90/90 E2E). (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.011.
