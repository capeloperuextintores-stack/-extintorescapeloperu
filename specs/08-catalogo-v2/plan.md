# Plan, fase 8

## Decisiones

### Árbol de categorías: dos categorías, no un campo `subtipo`
`extintores-portatiles` (orden 1), `extintores-rodantes` (2), `accesorios` (3), `senalizacion-y-emergencia` (4).
Motivo: el mega-menú, las URLs `/productos/<categoria>/<producto>/`, los listados y la relación del CMS ya funcionan por categoría. Con dos categorías no se toca código de catálogo y el cliente añade productos eligiendo la categoría en el CMS. Un `subtipo` obligaría a cambiar `megaMenuProductos`, las rutas y el CMS.
La etiqueta "Venta de extintores" va en las descripciones de las categorías y en la diapositiva 3 del héroe; el menú principal sigue diciendo "Productos" porque también agrupa accesorios y señalización (pregunta abierta al cliente).

### `certificados-ul` y `extintores` desaparecen
UL y origen ya son atributos (`certificacion`, `origen`) y la ficha ya los muestra. El sello de la tarjeta (`TarjetaDestacada.astro`) pasa a leer `d.certificacion === 'UL'`. Un filtro por certificación queda fuera de esta fase (el filtro actual es por clase de fuego).

### Los slugs no cambian
Solo cambia `categoria`. Así siguen valiendo `plan_riesgos`, `plan.ts` (`USO_GENERAL`), los tests y los carritos guardados en `localStorage` (que usan el slug). Cambian las URLs de categoría, por eso las 301.

### Tabla de migración (16 productos)

| Slug (no cambia) | Categoría vieja → nueva | en_menu | titulo_corto (menú) | presentaciones | 301 |
|---|---|---|---|---|---|
| pqs-abc | extintores → extintores-portatiles | true | PQS | Cargado, Vacío | sí |
| co2-bc | extintores → extintores-portatiles | true | Gas carbónico (CO2) | Cargado, Vacío | sí |
| automatico-pqs-abc | extintores → extintores-portatiles | false | (sin cambio) | — (pregunta) | sí |
| rodante | extintores → extintores-rodantes | true | (sin cambio) | Cargado, Vacío | sí |
| pqs-abc-ul | certificados-ul → extintores-portatiles | false | (sin cambio) | Cargado, Vacío | sí |
| co2-bc-ul | certificados-ul → extintores-portatiles | false | (sin cambio) | Cargado, Vacío | sí |
| halotron | certificados-ul → extintores-portatiles | false | (sin cambio) | Cargado, Vacío | sí |
| acetato-de-potasio-k | certificados-ul → extintores-portatiles | true | Acetato de potasio | Cargado, Vacío | sí |
| agua-presurizada | certificados-ul → extintores-portatiles | true | Agua | Cargado, Vacío | sí |
| agua-pulverizada | certificados-ul → extintores-portatiles | true | Agua desionizada | Cargado, Vacío | sí |
| espuma-quimica | certificados-ul → extintores-portatiles | false | (sin cambio) | Cargado, Vacío | sí |
| rodante-ul | certificados-ul → extintores-rodantes | true | (sin cambio) | Cargado, Vacío | sí |
| pedestales, gabinetes | accesorios (igual) | igual | igual | — | no |
| luces-de-emergencia, conos-de-seguridad | senalizacion-y-emergencia (igual) | igual | igual | — | no |

Si un producto ya tiene `titulo_corto`, se reemplaza por el de la tabla solo en los 5 portátiles del menú.

301 en `public/.htaccess`, con `RedirectMatch` (mod_alias, la primera regla que coincide gana), antes del bloque de mod_rewrite:
```
RedirectMatch 301 ^/productos/(?:extintores|certificados-ul)/(rodante|rodante-ul)/?$ /productos/extintores-rodantes/$1/
RedirectMatch 301 ^/productos/(?:extintores|certificados-ul)/([a-z0-9-]+)/?$ /productos/extintores-portatiles/$1/
RedirectMatch 301 ^/productos/(?:extintores|certificados-ul)/?$ /productos/extintores-portatiles/
RedirectMatch 301 ^/servicios/venta-de-extintores/?$ /productos/extintores-portatiles/
```
(`extintores-portatiles` no coincide con `extintores/` por la barra.)

### Productos nuevos
Portátiles: ninguno. Los 5 agentes pedidos ya existen (PQS `pqs-abc`, CO2 `co2-bc`, acetato `acetato-de-potasio-k`, agua desionizada `agua-pulverizada`, agua `agua-presurizada`).

Rodantes: **2 productos con 2 capacidades** (no 4): el tamaño es una opción al cotizar, igual que en los portátiles, y el menú queda corto.
- `rodante-presurizado`: "Extintor rodante presurizado", capacidades `25 kg`, `50 kg`.
- `rodante-con-botella-externa`: "Extintor rodante con botella externa", capacidades `25 kg`, `50 kg`.
- `rodante-acero-inoxidable-50-l`: "Extintor rodante de acero inoxidable de 50 L", capacidades `50 L · Acetato de potasio`, `50 L · Espuma`, `50 L · Agua` (el agente se elige como opción; `agente` queda vacío porque son tres).
Los tres: `tipo: Rodante`, `presentaciones: [Cargado, Vacío]`, `en_menu: true`, sin `agente` (salvo que el cliente lo diga), sin `clases_fuego`, sin `especificaciones`, sin imagen.

Accesorios (categoría `accesorios`, `tipo: Accesorio`, sin presentaciones, sin imagen):

| Slug | Título | en_menu |
|---|---|---|
| manometros | Manómetros para extintor | true |
| valvulas-para-extintor | Válvulas para extintor | true |
| manguera-para-extintor | Manguera para extintor | true |
| manguera-para-rodante | Manguera para extintor rodante contra incendio | true |
| manguera-contra-incendio | Manguera contra incendio | true |
| manguera-de-nitrilo | Manguera de nitrilo | true |
| valvula-para-extintor-pqs | Válvula para extintor de PQS | false |
| valvula-para-rodante-presurizado | Válvula para extintor rodante presurizado | false |
| valvula-co2-13-hilos | Válvula para extintor de gas carbónico (CO2) de 13 hilos | false |

Con `pedestales` y `gabinetes` (en_menu true) suman 8 en el menú. `resumen` (≤ 140): "Importamos y vendemos <nombre en minúscula>. Consulte modelos y disponibilidad por WhatsApp." `orden`: 1 a 9 en el orden de la tabla; `pedestales` y `gabinetes` pasan a 10 y 11.

### Vacío o cargado
- Schema: `presentaciones: z.array(z.enum(['Cargado', 'Vacío'])).optional()`.
- `catalogo.ts`: `opcionesProducto(capacidades = [], presentaciones = [])` devuelve el producto cruzado `"<capacidad> · <presentación>"` si hay ambas, y si no la que haya. `indiceCotizacion` la usa (el selector del carrito en `/cotizacion/` ofrece las mismas opciones).
- `AgregarCotizacion.astro` no cambia: recibe `opciones={opcionesProducto(d.capacidades, d.presentaciones)}` desde `TarjetaProducto`, `TarjetaDestacada` y la ficha. `PlanProteccion` usa el primer elemento de esa lista. `carrito.ts` no cambia (la opción ya es texto libre de ≤ 100 caracteres, que llega al mensaje).
- Ficha: si `presentaciones` incluye `Vacío`, una línea bajo el selector: "La presentación vacía se vende a distribuidores."
- Se descarta un segundo selector: dos campos obligarían a tocar el carrito, su validación y sus tests sin ganar nada para el usuario.

### Feriados y RUC
- Ajustes: `feriados: z.array(z.object({ fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), nombre: z.string() })).default([])`; `ruc: opc(z.string().regex(/^\d{11}$/))`.
- `horario.ts`: exporta `fechaLima(fecha): string` (YYYY-MM-DD, UTC-5, igual que ya hace `proximosDias`). `estaAbierto(horario, fecha, feriados: string[] = [])` y `proximosDias(horario, desde, n, feriados: string[] = [])` reciben solo las fechas. El parámetro por defecto mantiene a los llamadores y tests actuales.
- `BarraSuperior.astro`: `data-feriados` con las fechas; si hoy es feriado: "Cerrado hoy · feriado".
- `Contacto.astro` añade `feriados` a `datos`; `inicio-contacto.ts` los pasa a `proximosDias`. `franjasDe` no cambia (solo recibe días que ya salieron de `proximosDias`).
- CMS: lista "Feriados" con `fecha` (widget `datetime` con `time_format: false` y `format: 'YYYY-MM-DD'`; comprobar en la documentación de Sveltia, y si no guarda ese formato, `string` con `pattern`) y `nombre`. `ruc`: `string`, opcional, `pattern` de 11 dígitos.
- Footer (`PiePagina.astro`): "RUC <ruc>" junto a la razón social, solo si existe.

### "Somos importadores"
Texto en `inicio.json` (un beneficio existente o la pestaña de Nosotros que hable del negocio: "Somos importadores: vendemos extintores cargados y vacíos, y accesorios") y en `nosotros.json` (`presentacion`). Sin cifras ni marcas inventadas.

## Archivos
- Código: `src/content.config.ts`, `public/admin/config.yml`, `src/lib/horario.ts` (+test), `src/lib/catalogo.ts` (+test), `src/components/inicio/TarjetaDestacada.astro`, `src/components/TarjetaProducto.astro`, `src/pages/productos/[categoria]/[producto].astro`, `src/components/inicio/PlanProteccion.astro`, `src/components/BarraSuperior.astro`, `src/components/inicio/Contacto.astro`, `src/scripts/inicio-contacto.ts`, `src/components/PiePagina.astro`, `public/.htaccess`.
- Contenido: `src/content/categorias/*` (2 nuevas, 2 borradas, 2 con `orden`), 12 productos editados, 12 productos nuevos, `src/content/servicios/venta-de-extintores.json` (borrado), `src/content/paginas/inicio.json`, `src/content/paginas/nosotros.json`, `src/content/ajustes/sitio.json`.

## Referencias Impeccable
Sin pantallas nuevas: los componentes existentes ya siguen el sistema. Aplicar `reference/clarify.md` a los textos nuevos (aviso de distribuidores, "Cerrado hoy · feriado", resúmenes) y `reference/harden.md` a los estados vacíos (producto sin capacidades, RUC vacío, sin feriados).
