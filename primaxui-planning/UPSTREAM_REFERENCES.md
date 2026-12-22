# PrimaxUI · Referencias y procedencia

12 de diciembre de 2026, hora de Perú · CFG.003

La comparación se realizó sobre el piloto existente. Las referencias históricas del ADR conservan su fecha y alcance. No había una revisión verificable asociada a cada consulta histórica.

| Referencia | Revisión y sección consultadas | Comportamiento documentado | Comprobación local |
| --- | --- | --- | --- |
| Nuxt UI | [v4.5.0, ejemplo de Theme](https://ui.nuxt.com/docs/releases/v4.5.0) | Color y variante del botón configurables de forma independiente. Uso funcional. | [PXButton.test.ts](../packages/ui/tests/PXButton.test.ts) |
| PrimeVue | [v4.5.3 · CheckboxRowSelectionDoc.vue](https://github.com/primefaces/primevue/blob/8600f6a3b2c0f3db78483026e31c3ef42cee8534/apps/showcase/doc/datatable/rowselection/CheckboxRowSelectionDoc.vue) (verificado HTTP 200 el 22 de diciembre de 2026) | Selección múltiple con casilla; el encabezado controla todo el dataset por defecto cuando no se restringe con `selectAll`. Uso funcional. | [PXTable.test.ts](../packages/ui/tests/PXTable.test.ts) |

PrimeVue [4.5.3](https://github.com/primefaces/primevue/releases/tag/4.5.3) apunta al [commit 8600f6a3b2c0f3db78483026e31c3ef42cee8534](https://github.com/primefaces/primevue/commit/8600f6a3b2c0f3db78483026e31c3ef42cee8534). El 22 de diciembre de 2026 se verificó directamente el archivo histórico `apps/showcase/doc/datatable/rowselection/CheckboxRowSelectionDoc.vue` (HTTP 200), cerrando la trazabilidad documental pendiente en `CFG.003` y `CFG.025`.

Los manifiestos y el lockfile no declaran Nuxt UI ni PrimeVue. Las decisiones propias sobre el elemento nativo de PXButton y la selección persistente de PXTable se documentan en [ADR-0001](decisions/ADR-0001.md). PXInput y PXDialog se verifican mediante el flujo local de formulario, foco y teclado. No se registraron aportes upstream incorporados en esta fase.

Para una futura incorporación, registrar URL, commit, ruta, licencia, titularidad, avisos, cambios y aprobación. El control negativo reclasificó la fila de Nuxt UI como incorporación sin añadir sus datos de origen, licencia y aprobación. La comprobación la marcó incompleta.

La revisión de licencia y marca continúa en [CFG.002](phases/cfg/cfg.002-auditor-a-de-licencias-y-marcas.md).

Verificación actualizada el 22 de diciembre de 2026: 86 pruebas unitarias en Vitest 4.1.12, ESLint 10 sin errores, 30/30 en Chromium 161, 30/30 en Firefox 162 y 29/30 en WebKit 27.2.


## Comprobación funcional CFG.025

| Comportamiento | Evidencia local |
| --- | --- |
| Variantes, colores y tamaños | 147 combinaciones del mapa PXButton y controles de contraste en navegador. |
| Botón de acción y enlace nativo | Pruebas de tipo, navegación, teclado y estados deshabilitados. |
| Selección de todo el conjunto | Pruebas de PXTable con navegación de página y conservación de selección. |
| Campo y diálogo accesibles | Pruebas de foco, Escape, nombres, hidratación y preferencia reducida. |

La tabla documenta criterios propios probados. La referencia histórica exacta de PrimeVue 4.5.3 (`8600f6a3b2c0f3db78483026e31c3ef42cee8534`, `CheckboxRowSelectionDoc.vue`) respalda el criterio de selección. No se instaló ninguno de los proyectos de referencia.
