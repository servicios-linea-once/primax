---
name: primaxui-security
description: Revisar seguridad, procedencia, licencias, dependencias y secretos.
---

# primaxui-security

Versión 1.0.0 · PrimaxUI

## Procedimiento

No ejecutar scripts de skills externas sin revisión y autorización. Verificar procedencia, licencia, versión y cambios; no instalar nuevas dependencias sin aprobación/ADR según política. Revisar XSS, SVG/HTML no confiable, URLs, permisos, datos sensibles, exportaciones y abuso según superficie. No almacenar secretos en Git ni SLM. Registrar riesgos, evidencia y mitigación; bloquear publicación con fallos críticos.

## Límites

Aplicar solo a la fase autorizada. Respetar AGENTS.md y decisiones aprobadas; no ejecutar scripts ajenos ni publicar sin autorización.
