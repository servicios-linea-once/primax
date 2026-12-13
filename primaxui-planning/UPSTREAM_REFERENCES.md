# PrimaxUI · Referencias y procedencia

12 de diciembre de 2026, hora de Perú · CFG.003

La comparación se realizó sobre el piloto existente. Las referencias históricas del ADR conservan su fecha y alcance. No había una revisión verificable asociada a cada consulta histórica.

| Referencia | Revisión y sección consultadas | Comportamiento documentado | Comprobación local |
| --- | --- | --- | --- |
| Nuxt UI | [v4.5.0, ejemplo de Theme](https://ui.nuxt.com/docs/releases/v4.5.0) | Color y variante del botón configurables de forma independiente. Uso funcional. | [PXButton.test.ts](../packages/ui/tests/PXButton.test.ts) |
| PrimeVue | [Documentación pública de DataTable, selección por casilla](https://primevue.dev/datatable/#checkbox). La página consultada es dinámica y su revisión exacta quedó sin confirmar. | Selección múltiple y casilla de encabezado para todo el conjunto de filas. Uso funcional. | [PXTable.test.ts](../packages/ui/tests/PXTable.test.ts) |

PrimeVue [4.5.3](https://github.com/primefaces/primevue/releases/tag/4.5.3) apunta al [commit 8600f6a3b2c0f3db78483026e31c3ef42cee8534](https://github.com/primefaces/primevue/commit/8600f6a3b2c0f3db78483026e31c3ef42cee8534). Se verificó el identificador como referencia de repositorio. La consulta del archivo histórico de DataTable falló, por lo que no se atribuye la documentación dinámica a ese commit.

Los manifiestos y el lockfile no declaran Nuxt UI ni PrimeVue. Las decisiones propias sobre el elemento nativo de PXButton y la selección persistente de PXTable se documentan en [ADR-0001](decisions/ADR-0001.md). PXInput y PXDialog se verifican mediante el flujo local de formulario, foco y teclado. No se registraron aportes upstream incorporados en esta fase.

Para una futura incorporación, registrar URL, commit, ruta, licencia, titularidad, avisos, cambios y aprobación. El control negativo reclasificó la fila de Nuxt UI como incorporación sin añadir sus datos de origen, licencia y aprobación. La comprobación la marcó incompleta.

La revisión de licencia y marca continúa en [CFG.002](phases/cfg/cfg.002-auditor-a-de-licencias-y-marcas.md). Git denegó crear la rama de CFG.003, así que el cierre formal sigue pendiente.

Verificación en la instalación local. Pasaron 80 pruebas unitarias y 24 comprobaciones en Chrome. `pnpm test:e2e` recompiló los paquetes y el playground antes de ejecutar el navegador.


## Comprobación funcional CFG.025

| Comportamiento | Evidencia local |
| --- | --- |
| Variantes, colores y tamaños | 147 combinaciones del mapa PXButton y controles de contraste en Chrome. |
| Botón de acción y enlace nativo | Pruebas de tipo, navegación, teclado y estados deshabilitados. |
| Selección de todo el conjunto | Pruebas de PXTable con navegación de página y conservación de selección. |
| Campo y diálogo accesibles | Pruebas de foco, Escape, nombres, hidratación y preferencia reducida. |

La tabla documenta criterios propios probados. La documentación pública de PrimeVue respalda el criterio de selección. Sigue pendiente asociar esa documentación al archivo histórico exacto de PrimeVue. No se instaló ninguno de los proyectos de referencia.
