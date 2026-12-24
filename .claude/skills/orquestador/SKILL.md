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

## Verificación obligatoria: toda la web, en todos los tamaños
Ninguna tarea de UI se da por terminada, ni se hace commit, sin esto. Lo hace el revisor o el explorador con navegador sobre `npx astro preview`:
- **Viewports**: 360×800 (móvil), 768×1024 (tablet vertical), 1024×768 (tablet horizontal), 1366×800 (escritorio) y 1920×1080 (escritorio grande).
- **Páginas**: el inicio y **una de cada tipo**: listado de productos, categoría, ficha de producto, listado de servicios, ficha de servicio, nosotros, contacto, cotización, blog, artículo, galería y 404. Si el cambio toca un componente compartido (header, footer, tarjetas o Base), **todas** las páginas que lo usan.
- **Qué se comprueba en cada combinación**: sin scroll horizontal (`scrollWidth === clientWidth`), nada cortado ni solapado (los botones flotantes no tapan controles), áreas táctiles de 44 px como mínimo en móvil y tablet, texto legible (16 px o más en el cuerpo), imágenes que no se deforman ni se recortan mal, el menú adecuado a cada ancho (móvil por debajo del corte y mega-menú por encima), y tarjetas en una rejilla que se adapta (1 columna en móvil, 2 en tablet, 3 o 4 en escritorio).
- **Pruebas de herramientas**: axe sin violaciones serias o críticas, y Lighthouse móvil ≥ 90 en rendimiento, accesibilidad y SEO en el inicio y en una ficha.
- **Evidencia**: capturas por viewport (fuera del proyecto), que se miran con Read antes de aprobar.

## Imágenes
- **Toda imagen visible debe poder cambiarse desde el CMS** (Sveltia): héroe, secciones del inicio, categorías, productos, servicios, nosotros, blog, galería y fondos. Ninguna imagen queda fija en el código, salvo el logo y los iconos.
- Mientras no haya fotos reales, se usan **imágenes de referencia relacionadas con extintores y seguridad**, de bancos con licencia libre para uso comercial (Pexels, Unsplash o Wikimedia CC0). Se marcan con `imagen_referencia: true` y se anota su origen en `referencias/imagenes-referencia.md`. Antes de usar una imagen, hay que mirarla con Read; nunca se usan fotos con marcas o logos de terceros visibles.
- **Todo producto y todo servicio tiene tarjeta con imagen** (foto o respaldo gráfico con la misma proporción).

## Skills instaladas que hay que usar (inventario)
Antes de cada fase, el orquestador comprueba qué skills aplican y las nombra en el prompt de cada agente. Las del proyecto:

| Skill | Quién la usa | Para qué |
|---|---|---|
| Impeccable (`craft-floor`, `new-work`, `adapt`, `audit`, `polish`, `harden`, `optimize`) | planificador, programador, revisor | diseño, responsive (`adapt`), revisión (`audit`), rendimiento (`optimize`) |
| `ui-ux-pro-max` | programador, revisor | accesibilidad, responsive y checklist antes de entregar |
| `frontend-design` | programador | dirección visual |
| `design-system` | planificador | tokens |
| `site-architecture` | planificador | menús, URLs y mapa del sitio |
| `webapp-testing` / `agent-browser` | revisor, explorador | pruebas en navegador en varios viewports |
| `seo-audit`, `schema`, `ai-seo` | revisor (por fase) | SEO técnico, datos estructurados y SEO para IA |
| `cro`, `copywriting`, `copy-editing` | planificador | conversión a cotización y textos |
| `image`, `banner-design` | explorador | imágenes de referencia y banners |
| `code-review` | revisor | revisar los cambios antes del commit |
Si aparece una skill nueva útil para la web, se añade a esta tabla.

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
