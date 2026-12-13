# PrimaxUI — Política aprobada de skills y agentes

Decisión aprobada por el usuario: integrar las skills globales existentes por enlaces locales, crear 15 skills propias, mantener versiones controladas, pedir aprobación antes de instalar nuevas skills y ejecutar scripts externos solo después de revisión y autorización. Esta política complementa AGENTS.md y el plan maestro; no cambia estados de fases ni autoriza publicaciones.

## Antes de trabajar

1. Consultar Git, PROGRESS.md, fase activa y sus dependencias. Recuperar únicamente el contexto pertinente de SuperLocalMemory si la conexión está verificada.
2. Preguntar cuando existan decisiones materiales pendientes. No repetir preguntas resueltas ni bloquear tareas mecánicas con consultas innecesarias.
3. Elegir de una a tres skills revisadas según PLAN_SKILLS.md. Las candidatas externas son sugerencias; comprobar su contenido, procedencia, versión y compatibilidad. Si una skill no es necesaria, no cargarla.
4. Reservar fase, rama y worktree; paralelizar únicamente si las dependencias y los archivos compartidos lo permiten.
5. TDD cuando corresponda. Revisar seguridad, accesibilidad y rendimiento según alcance; exigir pruebas y revisión de código antes de cerrar.
6. Registrar commit, evidencias, riesgos, PROGRESS y HANDOFF. Guardar decisiones, errores y avances en SLM solo si se verificó su funcionamiento. Git es la fuente de verdad. No guardar secretos.

## Versiones y ejecución

Las 15 skills propias se versionan en Git. Las externas siguen en su instalación global; el manifiesto local registra su ruta y huella SHA-256. Un enlace no congela el contenido: comprobar el inventario antes de iniciar una fase y no aprobar cambios sin revisarlos. No editar una skill a través de un enlace local. No ejecutar scripts externos ni instalar nuevas skills automáticamente. No publicar paquetes ni cambiar permisos sin autorización.

## Inicio

No marcar CFG.001 completada por haber instalado skills. Resolver en CFG.001 las decisiones de arquitectura pendientes, especialmente la estrategia de implementación propia frente al eventual fork, y documentarlas en ADR. No incorporar código de terceros antes de la revisión de licencias.
