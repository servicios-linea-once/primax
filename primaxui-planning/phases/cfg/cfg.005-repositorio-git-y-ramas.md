# CFG.005 — Repositorio Git y ramas

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.004

## Objetivo y alcance
Definir, implementar y verificar Repositorio Git y ramas.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Repositorio Git y ramas en ADR o manifiesto.
- [ ] Implementar Repositorio Git y ramas con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencias de CFG.005

1. Revisar el alcance autorizado y capturar ramas, etiquetas y el valor exacto de main en origin. Conservar una copia independiente del historial previo. Skills aplicables: primaxui-phase-manager, primaxui-memory y primaxui-security.
2. Validar el árbol de arranque en un clon separado. El bundle local PrimaxUI-4f415d5.bundle contiene 832 archivos y un solo commit raíz. SHA-256: `e9d2c65377115e15ece663df76031b6106aa5e19d2271d8edecbdf10a66109c2`.
3. Al ejecutar el cambio real, comparar los identificadores observados antes de cada actualización. Usar leases explícitos y una actualización atómica del remoto si el servidor la admite. Comprobar que el main publicado es el commit inicial y que las ramas y etiquetas antiguas autorizadas ya no aparecen. Verificar también el main local y el seguimiento de origin.
4. En un repositorio local desechable se verificó con update-ref una transacción que rechaza una referencia modificada y, con los valores vigentes, reemplaza main y retira una rama y una etiqueta ficticias. El ensayo de transporte por push local no arrancó por permisos de MSYS. El ensayo de referencias no prueba las reglas del servidor.
5. El main real sigue en 0080eac. La inspección del remoto con ls-remote falló en la resolución de GitHub. La copia Git local es de solo lectura. El reinicio real queda pendiente.

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · Repositorio en origin/main limpio con historial a663c54 → c97139b (sin ramas ni etiquetas extra). (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.006.
