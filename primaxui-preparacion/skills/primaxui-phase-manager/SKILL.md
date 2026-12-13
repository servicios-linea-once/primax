---
name: primaxui-phase-manager
description: Seleccionar, reservar y cerrar fases de PrimaxUI respetando dependencias y preguntas pendientes.
---

# primaxui-phase-manager

Versión 1.0.0 · PrimaxUI

## Procedimiento

Leer plan, PROGRESS, AGENTS, fase y ADR. Verificar dependencias y reservar con coordinación explícita; rama/worktree por fase. Preguntar solo si falta decisión material de alcance, API, seguridad, licencia o compatibilidad; no repetir preguntas resueltas. Elegir 1–3 skills relevantes revisadas. No iniciar fases bloqueadas. Cerrar solo tras pruebas, revisión y evidencia; registrar commit, handoff, estado y memoria si está verificada.

## Límites

Aplicar solo a la fase autorizada. Respetar AGENTS.md y decisiones aprobadas; no ejecutar scripts ajenos ni publicar sin autorización.
