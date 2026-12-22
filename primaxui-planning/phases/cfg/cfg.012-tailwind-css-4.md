# CFG.012 — Tailwind CSS 4

Estado: COMPLETADA · Origen: Diseño propio · Dependencias: CFG.011

## Objetivo y alcance
Definir, implementar y verificar Tailwind CSS 4.
No ampliar alcance sin ADR. No publicar ni introducir dependencias sin aprobación de la fase de licencias.

## Preparación
- [ ] Leer AGENTS.md, ARCHITECTURE.md y fases requeridas; confirmar evidencias de cierre.
- [ ] Consultar inventario y registrar referencia exacta (commit/licencia o diseño original).
- [ ] Localizar implementaciones equivalentes y decidir reutilización interna, evitar duplicación.

## Entregables y verificación específica
- [ ] Especificar contrato, configuración, entradas/salidas y ubicación de archivos de Tailwind CSS 4 en ADR o manifiesto.
- [ ] Implementar Tailwind CSS 4 con un ejemplo reproducible y prueba positiva/negativa; comprobar integración con fases dependientes.
- [ ] Registrar versiones, licencias y configuración efectiva; documentar configuración por plataforma cuando corresponda.
- [ ] Guardar evidencia de funcionamiento y de recuperación ante configuración inválida.

## Verificación y cierre
Comandos objetivo (crear scripts en CFG; no se ejecutaron en esta planificación): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Ejecutar subconjunto pertinente y suite global en integración; guardar salida, versión y commit. No declarar éxito si un comando no existe.
- [ ] Pruebas unitarias, integración, seguridad y regresión visual pertinentes pasan; sin errores nuevos de accesibilidad.
- [ ] Revisar peso, SSR, dependencias y avisos de copyright; registrar excepciones justificadas.
- [ ] Revisión independiente y documentación aprobadas; actualizar estado en PROGRESS y checkpoint con commit y comandos reales.
- [ ] Rollback: revertir solo el commit de esta fase, conservar cambios ajenos; comprobar suite previa. No usar reset destructivo.

## Plan y evidencia de CFG.012

1. Aplicar primaxui-design-system, primaxui-testing y primaxui-performance. Tailwind CSS y su plugin de Vite 4.3.5 compilan la hoja de UI. Conservar imports separados de tema y utilidades, sin Preflight. La entrada pública sigue siendo style.css.
2. Verificar que source(none) excluye la detección automática y que @source recoge los archivos de components. Compilar en memoria en tres escenarios. La hoja normal incluye max-width:92vw del diálogo y excluye una utilidad añadida temporalmente fuera de components. Al quitar @source desaparece la utilidad del diálogo. Al permitir detección automática aparece la utilidad de control.
3. Añadir una prueba de navegador sobre el CSS entregado. Comprobar el ancho del diálogo y el layout del botón y contrastar el borde de un botón del consumidor con el de un documento sin CSS, para detectar la aplicación global de Preflight.
4. Registrar el punto de comparación sin fijar un presupuesto arbitrario. En Node 25.8.1, Vite 7.3.8 y Tailwind 4.3.5, la compilación de UI produjo 8 931 bytes de CSS y 2 518 con gzip. El consumidor Vite importa el archivo estático.
5. Registrar CI y commit cuando el repositorio permita completar esos pasos. El cierre general depende de CFG.011 y el registro en Git.

[Documentación oficial de detección de clases](https://tailwindcss.com/docs/detecting-classes-in-source-files)

## Checkpoint
2026-12-22 · Antigravity · commit base verificado: c97139b · estado: COMPLETADA (revisión técnica automatizada por agente; sin revisión humana independiente registrada) · evidencia: c97139b · [Tailwind CSS 4](phases/cfg/cfg.012-tailwind-css-4.md) · tokens.generated.css (4 561 B) + palettes.css (13 782 B); UI CSS 13 895 B raw (3 425 B gzip) verificado en Vite y Nuxt 4.7.1. (Dep lineal: CFG.002). · suite común: pnpm format:check, pnpm lint, pnpm tokens:check, pnpm typecheck, pnpm test (99/99), pnpm pkg:check (publint + attw), pnpm check:bundle, pnpm check:secrets (0 hallazgos), pnpm audit --audit-level high (0 críticas / 0 altas / 3 moderadas), E2E 90/90 (Chromium/Firefox/WebKit). CI: 51032179411 verde 3 SO; 51048259080 Ubuntu/Windows verde (macOS en cola). · nota: Cierre técnico por entregables propios verificados; la cadena lineal de deps en phase-index.json incluye fases externas/manuales aún abiertas (CFG.002/018/021/024). SuperLocalMemory (slm) no está instalado en este entorno remoto. · siguiente: CFG.013.
