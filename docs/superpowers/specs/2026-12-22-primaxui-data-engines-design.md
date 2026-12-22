# Diseño de validación y motores de datos · ENG.006–ENG.010

Estado del diseño: propuesto para revisión. Base: `feat/core` en `9f726bd`. El objetivo es validar entradas y obtener vistas de una colección local que puedan consumir aplicaciones Vue y código SSR.

## Alternativas y alcance

1. Ampliar `formEngine` y `PXTable` con el comportamiento nuevo. Reutilizaría sus puntos de entrada, pero acoplaría la validación a un formulario y las transformaciones de datos al renderizado de una tabla.
2. Adaptar Standard Schema v1 a las reglas existentes y exponer utilidades de datos en un módulo independiente. Permite probar cada operación en Node, mantener el comportamiento de `PXTable` y medir el tamaño de ambos puntos de entrada por separado. Es la propuesta de este diseño.

La propuesta conserva TypeScript estricto, Node 24 para CI y las dependencias actuales. Se implementará código propio a partir del [contrato Standard Schema v1](https://standardschema.dev/), sin copiar su implementación. No incluye API remota, migración de `PXTable`, selección ni virtualización. El proyecto ya tiene fases propias para esas capacidades.

## Contratos propuestos

### ENG.006 · Validación

Un adaptador estructural de Standard Schema v1 expone `validateStandardSchema<T>(schema, input)` y `standardSchemaFieldRule<V>(schema)` por `@primaxui/ui/core`. La primera función devuelve una promesa con `{ ok: true, value }` o `{ ok: false, issues }`. Conserva la salida transformada, el orden de incidencias y sus rutas, con cada segmento normalizado a `PropertyKey`. Una ruta ausente equivale a una ruta vacía.

La segunda función devuelve un `PXFieldRule<V>` compatible con `createFormEngine`. Devuelve `null` si el esquema acepta el valor y el primer mensaje no vacío si lo rechaza. Para una lista de incidencias sin mensaje utilizable devuelve `Valor inválido`. Las excepciones del proveedor y las versiones incompatibles se propagan como errores de ejecución. El adaptador no escribe en `values`, incluso cuando la salida se transforma. El versionado de validaciones y el descarte después de `reset()` siguen a cargo de `formEngine`.

### ENG.007–ENG.010 · Colecciones locales

Los módulos de `packages/ui/src/data/` se publicarán en el paquete privado mediante `@primaxui/ui/data`. Cada operación devuelve una lista nueva y conserva las referencias originales a las filas. Las listas de entrada admiten `readonly`; los motores no modifican las filas. Las dependencias del catálogo marcan el orden de cierre. Las operaciones puras de datos funcionan en Node sin DOM.

- **ENG.007** recibe filas y una función `getKey` que devuelve un número finito o una cadena no vacía. Produce una copia superficial de las filas y un método `getRow(key)` respaldado por `Map`. Rechaza claves repetidas o inválidas con `TypeError`, conserva el tipo de la clave y devuelve `undefined` para claves ausentes.
- **ENG.008** selecciona filas que cumplen todos los predicados. Cero predicados devuelve todas las filas en su orden original. Cada predicado recibe la fila; la evaluación corta al primer `false`.
- **ENG.009** ordena por una lista de criterios con comparador y dirección. El primer resultado distinto de cero decide, los empates preservan el orden de entrada y un resultado no finito del comparador lanza `TypeError`. Cero criterios devuelve una copia en el orden original.
- **ENG.010** pagina una vista ya filtrada y ordenada. Las páginas se numeran desde 1. Solo se aceptan enteros seguros para ambos parámetros, con tamaño positivo. Las páginas válidas como entero se ajustan al intervalo disponible. Una colección vacía devuelve página 1, cero páginas y cero filas. Los metadatos incluyen `totalRows`, `pageCount`, `page` y `pageSize`.

## Evidencia de cierre

Cada fase requiere prueba RED y GREEN, revisión, registro de resultado y commit propio antes de comenzar la siguiente. La integración verifica filtrar → ordenar → paginar, SSR, exportaciones ESM y tipos desde un consumidor de tarball. Se mide el tamaño con el script existente y se conserva el presupuesto de core de 16 KiB raw y 5 KiB gzip. El presupuesto de la nueva entrada debe justificarse con la medición del primer build y quedar registrado al incorporar esa entrada.
