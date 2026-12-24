---
name: orquestador
description: Flujo de trabajo multi-modelo y de bajo costo de este proyecto (web Extintores Capelo). Opus orquesta, planifica y desbloquea; Sonnet escribe el código; Haiku lee, navega y revisa. Úsalo en CADA orden del usuario en este proyecto que implique crear, cambiar, investigar o revisar algo (páginas, componentes, specs, CMS, deploy, contenido, diseño), aunque el usuario no lo nombre. Solo una pregunta de una línea que se responde sin herramientas puede saltárselo.
---

# Orquestador multi-modelo (spec-driven development)

El objetivo es **gastar poco**: cada modelo hace solo lo que hace mejor. Opus dirige, pero no lee archivos a mano ni escribe código: eso lo hacen Haiku y Sonnet, que son más baratos.

| Rol | Agente | Modelo | Hace |
|---|---|---|---|
| Orquestador | sesión principal | **Opus** | Recibe la orden, reparte el trabajo, junta los resultados y responde al usuario |
| Planificador | `planificador` | **Opus** | Spec, plan y tareas; desbloquea cuando Sonnet falla |
| Programador | `programador` | **Sonnet** | Escribe todo el código |
| Revisor | `revisor` | **Haiku** | Build, tests y revisión del código contra la spec |
| Explorador | `explorador` | **Haiku** | Lee archivos, busca, investiga webs, usa el navegador |

El orquestador **no escribe código ni explora archivos por su cuenta**: delega. Las lecturas las hace Haiku, el código Sonnet, y los planes largos el `planificador` (Opus, con su contexto limpio).

## Flujo por cada orden

1. **Clasificar la orden**
   - Pregunta o lectura → paso 2 y responder.
   - Cambio pequeño (1 archivo, sin decisiones de diseño) → saltar al paso 4 con una tarea escrita por ti.
   - Funcionalidad o fase nueva → pasos 2 a 6 completos.

2. **Explorar (Haiku)**: lanza `explorador` con una pregunta concreta. Pide un resumen, no archivos enteros. Si necesitas varias cosas independientes, lanza varios exploradores en paralelo en el mismo mensaje.

3. **Planificar (Opus)**: lanza `planificador` en modo PLAN con la orden del usuario y el resumen del explorador. Escribirá `specs/NN-<fase>/{spec,plan,tasks}.md`. Si la orden cambia decisiones grandes (stack, paleta, estructura), enséñale el plan al usuario antes de seguir.

4. **Programar (Sonnet)**: lanza `programador` con **una tarea por llamada** (o varias en paralelo si no tocan los mismos archivos). Pásale la ruta de `tasks.md` y el número de la tarea.

5. **Revisar (Haiku)**: después de cada tarea, lanza `revisor`.
   - `APROBADO` → siguiente tarea.
   - `CAMBIOS` → devuelve los problemas al `programador` (1 reintento).

6. **Escalar (Opus) solo si hace falta**: si el programador responde `BLOQUEADO`, o el revisor rechaza la misma tarea 2 veces, lanza `planificador` en modo DESBLOQUEO con el informe. Luego vuelve al paso 4.

7. **Cerrar**: marca las tareas hechas en `tasks.md` y responde al usuario en pocas líneas: qué se hizo, qué se verificó y qué falta.

## Reglas de costo
- Opus orquesta y entra como `planificador` solo en los pasos 3 y 6. Nunca lee archivos a mano, ni revisa, ni escribe código rutinario.
- Pasa contexto en resúmenes: ningún agente debe releer lo que otro ya resumió.
- Los subagentes no pueden lanzar otros subagentes: toda la coordinación pasa por el orquestador.

## Reglas de diseño (en este orden de prioridad)
1. **Impeccable** (pbakaus/impeccable): es la regla principal para todo lo visual. Es el SKILL en `~/.claude/plugins/marketplaces/impeccable/plugin/skills/impeccable/SKILL.md`; antes de editar cualquier UI hay que leer su `reference/craft-floor.md`. Para empezar un diseño nuevo, `reference/new-work.md`; para revisar, `reference/audit.md`. Si está activado como plugin, cárgalo con la herramienta Skill (`impeccable`); si no, lee esos archivos directamente.
2. `ui-ux-pro-max` → accesibilidad, patrones de UX, responsive; checklist antes de entregar.
3. `design-system` → tokens (colores, espaciados, tipografía) en `specs/00-constitucion.md` y CSS.
4. `frontend-design` → dirección visual cuando Impeccable no cubra algo.
5. `site-architecture` → mapa del sitio, menús y URLs (fase 0).

Quién usa cada una: el `planificador` aplica Impeccable (shape/new-work) y design-system al escribir la spec visual; el `programador` lee `craft-floor.md` antes de cada tarea de UI; el `revisor` pasa el checklist de Impeccable `audit.md` y `ui-ux-pro-max`. Cada tarea de UI en `tasks.md` dice qué regla aplicar.

## Archivos del proyecto
- `referencias/` → datos de Capelo, logo, menú y tarjetas de referencia.
- `specs/00-constitucion.md` → stack, paleta y reglas (la escribe el planificador en la fase 0).
- `specs/NN-<fase>/` → spec, plan y tasks de cada fase.
