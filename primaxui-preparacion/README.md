# Preparación de PrimaxUI — v1.0.0

Paquete de arranque aprobado. Contiene 15 skills propias, política de trabajo, plan preliminar de 700 fases y un instalador local. Las 86 fases de Primax Motion cuentan con una asignación explícita en sus fichas.

## Windows / PowerShell

1. Extraer esta carpeta en una ubicación local. Abrir PowerShell en la raíz real de PrimaxUI (donde está `PRIMAXUI_MASTER_PLAN.md`). Ajustar la ruta al instalador si se extrajo fuera del proyecto.
2. Verificar Python 3.12 o superior con `python --version`.
3. Si se extrajo la carpeta `primaxui-preparacion` dentro de la raíz del proyecto:

```powershell
python .\primaxui-preparacion\preparar.py
```

La vista previa no modifica el proyecto. Revisar orígenes, huellas y colisiones; no ejecutar scripts de skills externas.

```powershell
python .\primaxui-preparacion\preparar.py --apply
```

El instalador crea copias propias en `.agents/skills` y `.claude/skills`, enlaza las skills globales sin conflicto mediante junctions en Windows (symlinks en Linux/macOS), registra un manifiesto local de huellas y genera `PLAN_SKILLS.md` a partir del índice real. Copia la política aprobada si no existe. No descarga skills, no ejecuta scripts de skills, no activa hooks, no modifica PROGRESS.md y no cambia archivos propios ya existentes con contenido distinto. Las reglas `.gitignore` excluyen los enlaces nuevos y el manifiesto local. Revisar `git status` antes del commit; no incluir junctions ni manifiestos locales. Si se guardó la carpeta del instalador dentro del repo, decidir si se versiona o se conserva fuera.

4. Reiniciar Codex, Claude Code y Antigravity y verificar que detecten las skills. Revisar la configuración de cada versión; rutas globales no estándar se pueden añadir con `--extra-root "ruta"`. No se garantizan skills internas de plugins ni raíces no detectadas.
5. Si se detecta una colisión, resolver manualmente qué origen debe prevalecer (no se elige automáticamente). Los archivos o enlaces existentes no se sustituyen. Código de salida 2: revisar incidencias; una ejecución parcial no equivale a instalación completa. Si no hay skills globales detectadas, sí se preparan las 15 propias y la matriz, pero la importación global queda pendiente.
6. Antes de cada fase, repetir la vista previa para detectar cambios en versiones globales. Si han cambiado, revisar el diff y procedencia; después de aprobar, usar `--apply --accept-changes`. Las huellas detectan cambios, no congelan enlaces ni certifican seguridad. No elimina enlaces antiguos automáticamente. Revisar las skills antes de activarlas.

## Archivos

- `skills/`: 15 skills propias, versión 1.0.0.
- `POLITICA_SKILLS.md`: decisiones aprobadas; agregar una referencia a este archivo y a `PLAN_SKILLS.md` en AGENTS.md tras revisión (el instalador no modifica AGENTS.md).
- `PLAN_SKILLS_PROPUESTO.md`: asignación de las 700 fases. Para los 14 bloques de Motion, consultar las fichas individuales antes de usar las sugerencias genéricas del instalador.
- `preparar.py`: instalador y generador del plan local efectivo. Python estándar, sin dependencias adicionales.

## Primera fase

Comprobar reconocimiento de skills y disponibilidad de SLM en cada agente; si SLM no funciona, usar Git y HANDOFF. Leer CFG.001, arquitectura, licencias y progreso. Resolver únicamente decisiones pendientes y producir el ADR de alcance. No empezar componentes hasta cerrar las dependencias pertinentes. No realizar commits ni publicar automáticamente con este instalador.
