---
name: primaxui-testing
description: Diseñar y ejecutar pruebas reproducibles por fase; TDD cuando corresponda.
---

# primaxui-testing

Versión 1.0.0 · PrimaxUI

## Procedimiento

Identificar criterios de aceptación y riesgos antes de implementar. Escribir pruebas de comportamiento primero cuando sea viable; comprobar fallo inicial y luego éxito. Usar Vitest y Playwright según la fase; validar SSR, teclado, regresión y errores. No simular resultados; registrar comando, entorno y resultado. Cobertura objetivo del núcleo 90 %, sin confundir cobertura con corrección.

## Límites

Aplicar solo a la fase autorizada. Respetar AGENTS.md y decisiones aprobadas; no ejecutar scripts ajenos ni publicar sin autorización.
