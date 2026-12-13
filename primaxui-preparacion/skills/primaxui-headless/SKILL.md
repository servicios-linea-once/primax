---
name: primaxui-headless
description: Desarrollar primitivas sin estilos, foco, overlays, teclado, estado y motores internos.
---

# primaxui-headless

Versión 1.0.0 · PrimaxUI

## Procedimiento

Definir contrato independiente de estilos. Implementar comportamiento de forma incremental con pruebas de teclado, foco inicial/restaurado, Escape, montaje/desmontaje, eventos, composición y SSR. Validar colisiones de capas, cleanup y ausencia de acceso a DOM en servidor. Seguir patrones ARIA aplicables; no improvisar semántica. Documentar limitaciones y dependencias justificadas.

## Límites

Aplicar solo a la fase autorizada. Respetar AGENTS.md y decisiones aprobadas; no ejecutar scripts ajenos ni publicar sin autorización.
