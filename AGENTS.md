# PrimaxUI

Consulta [el plan de entrega](PLAN_DESARROLLO.md), las [reglas del proyecto](primaxui-planning/AGENTS.md), el [progreso](primaxui-planning/PROGRESS.md) y el [último relevo](primaxui-planning/context/HANDOFF.md). Interpreta las rutas relativas de las reglas del proyecto desde `primaxui-planning/`.

Para cada fase prepara un plan con sus dependencias, alcance, pruebas y skills. Sigue la [política aprobada](primaxui-preparacion/POLITICA_SKILLS.md). Las 15 fuentes propias se conservan en `primaxui-preparacion/skills/`. El [mapa preliminar](primaxui-preparacion/PLAN_SKILLS_PROPUESTO.md) permite elegir las instrucciones pertinentes. Las copias y enlaces locales pertenecen a cada equipo.

La aplicación de referencia consume el paquete compilado. Verifica con `pnpm test` y `pnpm test:e2e`. Antes de cerrar una fase registra resultados, cambios pendientes y commit. Consulta al usuario cuando haga falta decidir un contrato público o cambiar el alcance.
