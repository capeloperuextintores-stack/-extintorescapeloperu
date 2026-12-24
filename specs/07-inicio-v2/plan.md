# Plan, fase 7

Stack real: **Astro** + Tailwind + Sveltia CMS (no SvelteKit). Scripts del cliente en `<script>` de Astro, sin librerías nuevas.

## Archivos
| Archivo | Acción |
|---|---|
| `src/content.config.ts`, `src/content/paginas/inicio.json`, `public/admin/config.yml` | Esquema v2 del inicio; se borran `clientes*`, `cierre_*`, `credenciales_*`, `blog_*` y la banda |
| `src/content/ajustes/sitio.json` (+ esquema y config) | `horario[]` gana `dias_semana: number[]` (1=lunes), `desde` y `hasta` ("HH:MM"); `mensajes_barra: string[]` |
| `src/components/Icono.astro` | Iconos nuevos (estilo Lucide, trazo 2) |
| `src/lib/contacto.ts` (+ test) | `mensajeFormulario(saludo, campos, url)`; `mensajeContacto` la reutiliza |
| `src/lib/distritos.ts` | 43 distritos de Lima, 7 del Callao y "Fuera de Lima" (dato fijo, no CMS) |
| `src/lib/horario.ts` (+ test) | `estaAbierto(horario, fecha)` con `Intl` en `America/Lima`; `proximosDias(horario, desde, n)` para la agenda |
| `src/lib/pestanas.ts` | Comportamiento de tabs compartido (flechas, Home y End, roving tabindex) |
| `src/lib/plan.ts` (+ test) | `recomendar(lugar, riesgos, reglas)` → tipos de extintor y slugs de productos |
| `src/lib/seo.ts` (+ test) | `faqPage(preguntas)` |
| `src/components/BarraSuperior.astro` | Rotador y estado abierto |
| `src/components/HeroeSlider.astro` | Se reescribe como panel (conserva la lógica de intervalo y pausa) |
| `src/components/inicio/*.astro` | Uno por sección: `Beneficios`, `Perfiles`, `IndicePagina`, `Servicios`, `Productos`, `BandaPlan` (en `PlanProteccion`), `PlanProteccion`, `Marcas`, `Proceso`, `Opiniones`, `Franja`, `Nosotros`, `Preguntas`, `Contacto` |
| `src/content/servicios/venta-de-extintores.json`, `instalacion-de-senales-de-seguridad.json` | Servicios nuevos |
| `src/pages/index.astro` | Solo compone las secciones |
| `src/layouts/Base.astro` | Botón "subir" |

## Decisiones
- **D1. Un componente por sección**, con sus datos por props desde `index.astro`. Así cada sección se desarrolla y se revisa sola, y las tareas no chocan entre sí.
- **D2. Esquema del inicio en bloques con prefijo** (`heroe_*`, `beneficios`, `perfiles`, `servicios_*`, `productos_*`, `plan_*`, `marcas`, `proceso_*`, `opiniones`, `nosotros_*`, `faq`, `contacto_*`): JSON plano, el mismo estilo que ya existe, y una pestaña del CMS por bloque (`collapsed: true`).
  - Diapositiva: se mantienen los campos actuales y se añaden `icono` (select), `etiqueta` (texto del chip) y `fondo` + `fondo_alt` (opcionales).
  - `beneficios[]` y `perfiles[]`: `{icono, titulo, texto}`; los perfiles añaden `lugar`, que precarga el plan.
  - `plan_lugares[]`: `{id, nombre, icono}`. `plan_riesgos[]`: `{id, nombre, clase, productos: relation[]}` (relación a productos, multiple) y `plan_aviso`.
  - `proceso_pasos[]` `{titulo, texto}`; `opiniones[]` `{nombre, texto, fuente}` (vacío); `nosotros_pestanas[]` `{titulo, texto markdown}`; `faq[]` `{categoria, pregunta, respuesta}`.
- **D3. Iconos**: un select cerrado en el CMS con los nombres que existen en `Icono.astro`, para que el cliente no rompa el build.
- **D4. Fondo gráfico**: se reutiliza `ImagenTarjeta.astro` en las tarjetas. En el héroe, un degradado CSS más el icono de la diapositiva en tamaño muy grande y con baja opacidad. Las fotos reales (`fondo`) llevan velo `noche/70` para AA.
- **D5. Formularios**: `Contacto.astro` usa `mensajeFormulario` + `enlaceWhatsApp`, sin `window.open` (un enlace `location.href`, o `<a>` actualizado), para evitar bloqueadores. Los distritos se leen por `option.value`, no por índice: esa es la causa probable del error de Vigicam.
- **D6. Plan → carrito**: usa `agregar()`, `cargar()`, `guardar()` y el evento `EVENTO` de `carrito.ts`, con la primera opción del producto como capacidad, para que el contador del header se actualice solo.
- **D7. Hora de Lima**: `Intl.DateTimeFormat('es-PE', {timeZone: 'America/Lima'})` en el navegador; el HTML estático no trae estado, para no congelar "Abierto" en el build.
- **D8. Tipografía**: los títulos del héroe y de las secciones en Archivo 800 condensado (`font-stretch:75%`) en mayúsculas; cursiva solo si la fuente cargada trae el eje `ital` (si no, sin cursiva sintética). Antetítulo 14 px 700 en `tinta-suave`. Secciones alternas en `papel` como la `section--mist`.
- **D9. Índice pegado**: `IntersectionObserver`; `top` igual a la altura del header (variable CSS existente o medida una vez).

## Paralelismo
- **G0**: T1 → T2 en serie (tocan los mismos archivos). En paralelo con ellas: T3, T4, T5, T6 y T7.
- **G1** (en paralelo, después de G0): T8 a T19, cada una en sus propios archivos.
- **G2**: T20 compone `index.astro`. **G3**: T21 verificación.
