# Fase 0: Fundación (spec del sitio completo y de la fase 1)

Qué se construye y por qué. La verdad del producto está en `/PRODUCT.md`; las reglas, en `/specs/00-constitucion.md`.

## 1. Hoja de ruta
| Fase | Alcance |
|---|---|
| **1. Base** | Limpieza del scaffold de SvelteKit, `git init`, scaffold de Astro, tokens, layout (barra superior, header, mega-menú, menú móvil, footer, botón de WhatsApp), páginas mínimas, CMS con la colección Ajustes (modo local probado) y workflow de despliegue. **Plan en `plan.md`.** |
| 2. Catálogo | Colecciones de categorías, productos y servicios; listados, fichas, tarjetas y filtros; el mega-menú se genera desde el contenido. |
| 3. Cotización | Carrito, página `/cotizacion/` y mensaje de WhatsApp. |
| 4. Páginas | Inicio (según el Direction contract), Nosotros, Galería, Blog y Contacto. |
| 5. Publicación | Repo real en GitHub, secrets de FTP y primer despliegue del workflow de la fase 1; dominio y HTTPS; sitemap, `LocalBusiness` y Open Graph; prueba del CMS online (token) de punta a punta. |
| 6. Cierre | Auditoría de Impeccable (`audit.md`, `polish.md`) y redacción de `DESIGN.md` a partir de lo construido. |

## 2. Mapa del sitio
Todas las URLs terminan en `/` (`trailingSlash: 'always'`).

| URL | Página | Fuente |
|---|---|---|
| `/` | Inicio | `paginas/inicio.json` + destacados |
| `/nosotros/` | Nosotros | `paginas/nosotros.json` |
| `/productos/` | Todos los productos, con filtros | `productos/*` |
| `/productos/[categoria]/` | Categoría (p. ej. `/productos/certificados-ul/`) | `categorias/*` |
| `/productos/[categoria]/[producto]/` | Ficha del producto | `productos/*` |
| `/servicios/` | Todos los servicios, agrupados | `servicios/*` |
| `/servicios/[servicio]/` | Ficha del servicio (p. ej. `/servicios/recarga-de-extintores/`) | `servicios/*` |
| `/galeria/` y `/galeria/[album]/` | Álbumes y fotos | `albumes/*` |
| `/blog/` y `/blog/[slug]/` | Posts | `posts/*` |
| `/contacto/` | Datos, mapa y horario | `ajustes/sitio.json` |
| `/cotizacion/` | Carrito de cotización | navegador (localStorage) |
| `/404.html` | Error | `src/pages/404.astro` |
| `/admin/` | Sveltia CMS (en local: `/admin/index.html`) | `public/admin/` |

Cada URL es un archivo en `src/pages/` (p. ej. `nosotros.astro` → `dist/nosotros/index.html`); las dinámicas usan `[slug].astro` con `getStaticPaths()` sobre la colección.

## 3. Navegación
**Barra superior** (`marca-oscuro`, 36 px de alto visual; el área táctil de cada enlace llega a 44 px con padding o un pseudo-elemento que sobresale, sin tapar el header): a la izquierda, el correo de ventas y el teléfono principal (enlaces `mailto:` y `tel:`); a la derecha, el horario corto (solo en escritorio) e iconos de Facebook, Instagram, TikTok, YouTube y WhatsApp.

**Header** (`marca`, fijo con `position: sticky`): logo a la izquierda · Inicio · Productos ▾ · Servicios ▾ · Nosotros · Galería · Blog · Contacto · a la derecha, el icono del carrito con contador (enlace a `/cotizacion/`) y el botón rojo **"Cotizar"** (también a `/cotizacion/`). Sin iconos delante de cada opción: ruido sin información.

**Mega-menú** (panel de ancho completo, fondo `superficie` y texto `tinta`, debajo del header): se abre con clic, con Enter/Espacio o al pasar el ratón con 150 ms de retardo; se cierra con Esc, al hacer clic fuera, al salir el ratón (300 ms) o al navegar. Patrón *disclosure* (`button` con `aria-expanded` y `aria-controls`), no `role="menu"`. Cada columna tiene un título de grupo (`h2` visual, mínimo 1.0625rem / 17 px, semibold, en `marca`, con mayúscula inicial normal y sin versalitas) y una lista de enlaces. Son títulos de columna del menú, no etiquetas encima de un titular de sección. En **Productos**, el título enlaza a su categoría solo si esa ruta existe en el mapa del sitio: `/productos/[categoria]/` se construye en la fase 2, así que en la fase 1 el título es texto y desde la fase 2 es enlace. En **Servicios**, los títulos de grupo (Mantenimiento, Capacitaciones, Instalaciones) son siempre texto, nunca enlaces: no existe página de grupo. Las etiquetas de los enlaces también miden como mínimo 1.0625rem (17 px). El pie enlaza a "Ver todos los productos" o "Ver todos los servicios".

| Productos | | | |
|---|---|---|---|
| **Extintores** `/productos/extintores/` | **Certificados UL** `/productos/certificados-ul/` | **Accesorios** `/productos/accesorios/` | **Señalización y emergencia** `/productos/senalizacion-y-emergencia/` |
| PQS-ABC | PQS-ABC UL | Válvulas y manómetros | Señales de seguridad |
| CO2-BC | CO2-BC UL | Mangueras | Luces de emergencia |
| Automático / Fire-Ball | Rodante UL | Pedestales | Conos de seguridad |
| Rodante | Halotron | Gabinetes | Cinta antideslizante |
| | Acetato de potasio K | | |
| | Agua y espuma | | |

| Servicios | | |
|---|---|---|
| **Mantenimiento** | **Capacitaciones** | **Instalaciones** |
| Recarga de extintores | Uso y manejo de extintores | Señalización de seguridad |
| Mantenimiento de extintores | Control e inspección de extintores | Luces de emergencia |
| | Primeros auxilios | |

En la fase 1 estos enlaces salen de `src/lib/navegacion.ts`; en la fase 2 se generan desde las colecciones (productos y servicios con `en_menu: true`, agrupados por categoría o grupo y ordenados por `orden`).

**Móvil (< 1024 px):** botón hamburguesa → panel lateral a pantalla completa con acordeones para Productos y Servicios (mismo patrón *disclosure*), foco atrapado mientras está abierto, Esc lo cierra y el foco vuelve al botón. El botón "Cotizar" sigue visible en el header.

**Footer** (`noche`): logo y lema · direcciones con enlace a Google Maps · teléfonos y correos · horario · redes · credenciales en texto (Inscrita en el Ministerio de la Producción, RNP, CCL, ASNEEX, NTP 350.043, NFPA 10) · razón social y año.

**Botón flotante de WhatsApp:** abajo a la derecha, 56 px, `aria-label="Escríbenos por WhatsApp"`, abre `https://wa.me/<whatsapp>?text=<saludo>` en una pestaña nueva (`rel="noopener"`). No tapa el contenido: el footer reserva espacio debajo.

## 4. Modelo de contenido (Astro Content Collections + Sveltia CMS)
Cada colección del CMS es una Content Collection de Astro declarada en `src/content.config.ts` con `glob({ pattern: '*.json', base: './src/content/<coleccion>' })` y un schema zod que replica los campos de abajo (obligatorios = `*`; el resto `.optional()`). El `id` de la entrada es el nombre del archivo y es el slug de la URL. En Sveltia: `format: json`, `extension: json`, `slug: '{{slug}}'` (del título). **Ningún modelo tiene campo de precio.**

Reglas de tipos en el schema:
- `image` y `file` del CMS → `z.string()` (ruta pública `/images/uploads/...`), no `image()` de Astro. Motivo en `plan.md`, decisión 4.
- `relation` → `reference('<coleccion>')`: el build falla si la categoría no existe. En Sveltia, `value_field: '{{slug}}'`.
- `datetime` / `date` → `z.coerce.date()`.
- `select` → `z.enum([...])` con las mismas opciones que el CMS.
- `ajustes.whatsapp` → `z.string().regex(/^51\d{9}$/)`.
- `posts.borrador: true` se filtra en `getCollection('posts', ({ data }) => !data.borrador)`.
- **ajustes** y **paginas** también son colecciones `glob()` (un archivo por entrada): se leen con `getEntry('ajustes', 'sitio')` o `getEntry('paginas', 'inicio')`. En Sveltia son colecciones de tipo `files`.

Media: `media_folder: public/images/uploads`, `public_folder: /images/uploads`.

**categorias** (folder `src/content/categorias`)
`titulo` string* · `descripcion` text · `imagen` image · `orden` number*

**productos** (folder `src/content/productos`)
`titulo` string* · `categoria` relation→categorias* · `resumen` text* (≤ 140 caracteres; se usa en la tarjeta y en la meta descripción) · `imagen` image* · `imagen_alt` string* · `galeria` list de {`imagen` image, `alt` string} · `clases_fuego` select múltiple [A, B, C, D, K] · `agente` select [PQS, CO2, Agua, Agua pulverizada, Espuma, Halotron, Acetato de potasio, No aplica] · `tipo` select [Portátil, Rodante, Automático, Accesorio, Señalización] · `certificacion` select [Sin certificación, UL] · `origen` select [Asiático, Americano, Nacional, No aplica] · `capacidades` list de string (p. ej. "6 kg", "20 lb"; se elige en el carrito) · `descripcion` markdown · `ficha_tecnica` file (PDF, opcional) · `en_menu` boolean · `destacado` boolean · `orden` number

**servicios** (folder `src/content/servicios`)
`titulo` string* · `grupo` select* [Mantenimiento, Capacitaciones, Instalaciones] · `resumen` text* · `imagen` image · `imagen_alt` string · `opciones` list de string (p. ej. "PQS 6 kg", "Grupo de hasta 20 personas"; se elige en el carrito) · `descripcion` markdown · `norma` string (p. ej. "NTP 350.043-1998 y NFPA 10") · `en_menu` boolean · `orden` number

**posts** (folder `src/content/posts`)
`titulo` string* · `fecha` datetime* · `resumen` text* · `portada` image · `portada_alt` string · `etiquetas` list de string · `cuerpo` markdown* · `borrador` boolean (no se publica si es `true`)

**albumes** (folder `src/content/albumes`)
`titulo` string* · `fecha` date* · `descripcion` text · `portada` image* · `fotos` list de {`imagen` image*, `alt` string*, `pie` string}

**paginas** (files): `inicio.json` (`titulo_heroe`, `texto_heroe`, `imagen_heroe`, `imagen_heroe_alt`) y `nosotros.json` (`presentacion` markdown, `mision` text, `vision` text, `valores` list de string, `imagen`, `imagen_alt`). Se crean en la fase 4.

**ajustes** (files, `src/content/ajustes/sitio.json`), **fase 1**
`nombre_comercial` · `razon_social` · `lema` · `whatsapp` (solo dígitos con código de país, patrón `^51\d{9}$`) · `saludo_whatsapp` (text) · `telefonos` list de string · `correos` list de string · `direcciones` list de {`nombre`, `direccion`, `maps_url`} · `horario` list de {`dias`, `horas`} · `redes` object {`facebook`, `instagram`, `tiktok`, `youtube`} · `credenciales` list de string · `seo_titulo` · `seo_descripcion`

Si en la fase 2 Sveltia no admite `list` de `image`, la galería del producto se reduce a la `imagen` principal (la doc no lo confirmó).

### 4.1 Cómo se edita: dos flujos con el mismo `config.yml`
El CMS es una página estática (`public/admin/index.html` carga Sveltia desde unpkg y lee `config.yml`). No se monta en una página `.astro`: el live reload de Astro interrumpe el guardado.

**Local (mientras se desarrolla)**
1. Requisitos: carpeta con `.git` (T0), `npm run dev` corriendo y Chrome o Edge (Brave solo con el flag de File System Access activado; Firefox y Safari no sirven).
2. Abrir `http://localhost:4321/admin/index.html` → **"Work with Local Repository"** → elegir la carpeta del proyecto.
3. Cada guardado escribe el JSON en `src/content/...` (y las imágenes en `public/images/uploads/`); Astro recarga la vista previa del sitio en la otra pestaña.
4. Sveltia no hace commit por defecto: el usuario hace `git commit` y `git push`, o activa "Commit Changes to Git" en Settings > Developer (requiere `user.name` y `user.email` en la config de git).
5. No hace falta proxy ni `local_backend`.

**Online (web publicada en Hostinger)**
1. Abrir `https://extintorescapeloperu.com/admin/` → **"Sign In with Token"** → pegar un token fine-grained de GitHub limitado al repo, con permiso Contents de lectura y escritura (queda guardado en el localStorage de ese navegador).
2. Cada guardado es un commit en `main` del repo `OWNER/REPO`.
3. El push dispara `.github/workflows/deploy.yml`: `npm ci` → `npm run build` → sube `dist/` por FTP(S) a `public_html/`. El cambio se ve en la web en unos minutos. Si el build falla (p. ej. un dato que no cumple el schema), la web sigue con la versión anterior y GitHub avisa por correo.
4. Apto para uno o pocos editores. Para más editores, OAuth con sveltia-cms-auth (supuesto S1).

Los dos flujos escriben en los mismos archivos; si se edita online, hacer `git pull` antes de volver a editar en local.

### 4.2 Despliegue
- Disparadores: `push` a `main` y `workflow_dispatch` (botón manual).
- `concurrency: { group: deploy, cancel-in-progress: false }`: si el CMS hace varios commits seguidos, los despliegues se encolan y nunca se pisan a mitad de subida.
- Secrets del repo: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` (de hPanel → Cuentas FTP). Destino `server-dir: public_html/`.
- La acción guarda en el servidor un archivo de estado y solo sube lo que cambió; borra lo que ya no está en `dist/`. Nada fuera de `dist/` debe vivir en `public_html/`.
- `public/.htaccess` (copiado a `dist/`): `ErrorDocument 404 /404.html` y `DirectoryIndex index.html`. La redirección a HTTPS se añade en la fase 5.

## 5. Carrito de cotización y mensaje de WhatsApp (fase 3)
**Flujo:** en la tarjeta o la ficha, el visitante elige la capacidad u opción (select; si hay una sola, va fija), ajusta la cantidad (1–999) y pulsa "Agregar a cotización". Se confirma con un aviso en línea (`aria-live="polite"`) y el contador del header sube. En `/cotizacion/` ve la lista y puede cambiar cantidades o quitar ítems. Rellena **Nombre** (obligatorio), **Empresa o RUC** (opcional), **Distrito** (opcional) y **Comentario** (opcional), y pulsa **"Enviar cotización por WhatsApp"**, que abre `wa.me`. El carrito **no** se vacía solo: aparece "¿Ya la envió? Vaciar lista".

**Estado:** `src/lib/carrito.ts` (TS sin framework, usado desde los `<script>` de los componentes; los cambios se avisan con un `CustomEvent` en `window` para que el contador y la página se actualicen) guardado en `localStorage` con la clave `capelo-cotizacion-v1`. Ítem: `{ id: "<tipo>:<slug>:<opcion>", tipo: "producto" | "servicio", slug, titulo, opcion, cantidad }`. Agregar un ítem con el mismo `id` suma la cantidad.

**Estados de la página:** vacío (texto y enlaces a Productos y Servicios, más un enlace directo a WhatsApp) · con ítems · error de validación (nombre vacío: mensaje junto al campo y foco en él).

**Formato exacto del mensaje** (texto plano, saltos `\n`, todo pasado por `encodeURIComponent`):
```
Hola, Extintores Capelo. Quisiera una cotización:

PRODUCTOS
- 4 × Extintor PQS-ABC (6 kg)
- 2 × Extintor CO2-BC (10 lb)

SERVICIOS
- 10 × Recarga de extintores (PQS 6 kg)

Nombre: Juan Pérez
Empresa/RUC: Ferretería Los Andes, 20123456789
Distrito: Independencia
Comentario: Necesitamos la visita esta semana.

Enviado desde la web: https://extintorescapeloperu.com/cotizacion/
```
Reglas: se omite el bloque PRODUCTOS o SERVICIOS si está vacío; se omiten las líneas de los campos opcionales vacíos; si un ítem no tiene opción, se quita el paréntesis; URL `https://wa.me/${ajustes.whatsapp}?text=${encodeURIComponent(mensaje)}`. La función `construirMensaje()` lleva un test de Vitest que fija este formato.

## 6. Direction contract (Inicio, fase 4; no se copia al HTML)
- **THESIS:** "Su extintor listo para la inspección, cotizado por WhatsApp." Un proveedor formal de Independencia que vende, recarga y certifica según la norma, y al que se le pide todo por WhatsApp.
- **OWN-WORLD:** el mundo físico del extintor: los pictogramas de clase de fuego (A triángulo, B cuadrado, C círculo, K octógono) como sistema de iconos propio en tarjetas y filtros; la tarjeta de control de recarga (mes y año perforados) como referencia formal para los bloques de datos (horario, norma, credenciales): rejilla fina de 1px, etiquetas de al menos 1.0625rem (17 px) con mayúscula inicial normal, semibold y en `marca`, y datos en tabular-nums; el rombo del logo solo en el logo. Nada de llamas decorativas ni fotos de stock de incendios.
- **STORY:** (1) Héroe: qué es, para quién y Cotizar. (2) Franja de prueba: desde 2007, Inscrita en el Ministerio de la Producción, RNP, CCL, ASNEEX, NTP 350.043 y NFPA 10, en texto con el formato de la tarjeta de control. (3) "¿Qué extintor necesita?": entrada por clase de fuego (A/B/C/K) → categoría filtrada; es útil, no decorativa. (4) Productos destacados (tarjetas reales del catálogo, rejilla asimétrica: uno grande y el resto en lista, no 4 iguales). (5) Recarga y mantenimiento: un bloque editorial con la norma y el ciclo anual, más el CTA "Programar recarga". (6) Cómo se cotiza: frase corta con tres verbos (Elija · Agregue · Envíe), sin números grandes. (7) Dónde estamos: dirección, horario y mapa (enlace). (8) Cierre: CTA a WhatsApp.
- **FIRST VIEWPORT:** banda `marca` a toda la anchura; a la izquierda, el H1 en display condensado ("Extintores, recarga y mantenimiento en Lima"), una línea de apoyo con "desde 2007 · NTP 350.043 · NFPA 10" y dos acciones: **"Cotizar por WhatsApp"** (rojo `accion`, la mayor de la pantalla) y "Ver extintores" (secundaria, borde blanco). A la derecha, la foto de producto que suba el cliente sobre fondo claro; mientras no haya foto, una composición tipográfica de los pictogramas de clase de fuego, nunca una imagen de stock. En móvil (360×640), el H1 y el botón rojo se ven sin hacer scroll.
- **FORM:** base `papel`, regiones enteras de `marca` (header, héroe, banda de recarga) y `noche` (footer); el rojo aparece solo en las acciones. Tipografía Archivo: display condensado en peso 800 frente a cuerpo de ancho normal; el contraste viene del ancho y el peso, no de una segunda familia. Rejilla de 12 columnas, con bloques asimétricos.
- **FINISH:** bordes de 1px `linea`, una sola sombra suave y radios de 8px. Los datos (teléfonos, horas, capacidades) en `tabular-nums`. Microinteracción solo en "Agregar a cotización" (el contador late una vez; nada si `prefers-reduced-motion`). Selección en `chispa`, caret `accion`, scrollbar y foco tematizados.

## 7. Criterios de aceptación de la fase 1
1. `npm run build` termina sin errores y genera `dist/index.html`, `dist/404.html`, `dist/.htaccess`, `dist/admin/index.html`, `dist/admin/config.yml` y un `index.html` por cada ruta de primer nivel (`dist/nosotros/index.html`, `productos`, `servicios`, `galeria`, `blog`, `contacto`, `cotizacion`).
2. `npm run check` (`astro check`) pasa sin errores.
3. El HTML de `dist/index.html` ya trae el header, el footer y los datos de `sitio.json` (HTML estático, no renderizado en el cliente). No hay restos de SvelteKit en el repo (`grep -ri svelte` fuera de `specs/` y de la URL de Sveltia: vacío).
4. Al cambiar el teléfono en `src/content/ajustes/sitio.json` y recompilar, cambia en la barra superior, el footer y el botón de WhatsApp, sin tocar componentes. Con un `whatsapp` inválido (p. ej. `"123"`) el build falla con un error de schema.
5. El enlace del botón flotante es exactamente `https://wa.me/51954150054?text=` seguido del saludo codificado.
6. El mega-menú de Productos y el de Servicios se abren y se cierran con ratón, con teclado (Tab, Enter, Esc) y por toque; `aria-expanded` refleja el estado; Esc devuelve el foco al botón.
7. En 375 px de ancho: no hay scroll horizontal, el menú móvil abre los acordeones y el botón "Cotizar" está visible.
8. Contraste AA en todos los pares de texto de los tokens; foco visible en todo elemento interactivo (también sobre fondo azul, con `llama`).
9. **CMS local:** con `npm run dev`, `http://localhost:4321/admin/index.html` muestra el login de Sveltia sin errores de config en la consola; en Chrome o Edge, "Work with Local Repository" → editar el teléfono en **Ajustes** → guardar cambia `src/content/ajustes/sitio.json` en disco y la página de inicio del dev muestra el teléfono nuevo. `config.yml` declara la colección Ajustes con todos los campos del schema. (Prueba manual: el diálogo de carpeta exige a una persona.) El flujo online se prueba en la fase 5, con el repo real.
10. No aparecen precios, emojis ni fuentes prohibidas (búsqueda en `src/`).
11. `.github/workflows/deploy.yml` es YAML válido, se dispara con `push` a `main` y `workflow_dispatch`, usa Node 22, `npm ci`, `npm run build` y sube `./dist/` con los tres secrets FTP; no contiene credenciales en claro.
