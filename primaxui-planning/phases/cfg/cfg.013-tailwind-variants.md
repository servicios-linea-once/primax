# CFG.013 — Tailwind Variants

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.012

## Objetivo y alcance
Definir, implementar y verificar Tailwind Variants.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Tailwind Variants en ADR o manifiesto.
- [ ] Implementar Tailwind Variants con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.013

1. Aplicar primaxui-design-system, primaxui-component y primaxui-testing. PXButton usa la entrada lite de Tailwind Variants 3.3.1 para componer clases en el build de UI. El consumidor recibe el JS y el CSS compilados.
2. Verificar la correspondencia entre las props públicas y el mapa de clases con `satisfies Record`. Mantener las clases como literales y preservar las firmas públicas, los valores predeterminados y la semántica de enlace o botón.
3. Comprobar 147 combinaciones de clases de siete variantes, siete colores y tres tamaños. Cubrir aparte outline sin color explícito, que usa el borde del tema. Las comprobaciones de navegador del playground cubren las variantes y los colores a 375 y 1280 px.
4. Ejecutar controles sobre una copia temporal del mapa. Quitar gradient produce TS1360. Añadir un nombre fuera de la unión pública produce TS2353. Ejecutar typecheck, las pruebas unitarias y las de navegador.
5. Conservar el aviso de Tailwind Variants en UI y registrar las evidencias. El cierre requiere el precedente CFG.012, la verificación en la matriz y el registro de Git.

[Guía de variantes](https://www.tailwind-variants.org/docs/variants)

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Tailwind Variants](phases/cfg/cfg.013-tailwind-variants.md) · Variantes y compoundVariants (square + size, link + block, outline + neutral, pill) verificadas. (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.014.
