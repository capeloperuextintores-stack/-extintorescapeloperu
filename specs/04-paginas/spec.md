# Fase 4: Inicio, Nosotros, Galería, Blog y Contacto

Manda `specs/00-constitucion.md`. Verdad del producto: `/PRODUCT.md`. Esta spec **sustituye** en `specs/00-fundacion/spec.md` los nombres de colección `posts` → `blog` y `albumes` → `galeria`, la ruta `/galeria/[album]/` (no se crea: un álbum es una sección de `/galeria/`) y los campos de `paginas` de §4.

## Qué y por qué
Las cinco páginas que hoy son mínimas pasan a ser reales y editables en el CMS. El home vende (modo Persuade): en el primer vistazo dice qué es, demuestra lo que solo Capelo puede probar (desde 2007, credenciales, norma) y pone la acción en su forma de trabajo: elegir el extintor por clase de fuego y cotizar por WhatsApp. Contacto manda el mensaje por WhatsApp, como el formulario actual de Capelo.

## Contenido (colecciones nuevas, 1:1 en Sveltia)
- **inicio** (`src/content/paginas/inicio.json`): textos del héroe, de la banda de recarga, de "cómo se cotiza" y del cierre; SEO opcional; imagen opcional (va en la banda de recarga).
- **nosotros** (`src/content/paginas/nosotros.json`): título, presentación (markdown), misión, visión, valores, imagen opcional, SEO opcional.
- **blog** (`src/content/blog/*.json`): título, fecha, resumen, imagen + alt opcionales, autor opcional, cuerpo markdown, borrador.
- **galeria** (`src/content/galeria/*.json`): álbum con título, fecha, descripción, fotos (`imagen` + `alt` obligatorio + `pie`) y videos de YouTube (`titulo` + `url`). Al menos una foto o un video.
- **ajustes** gana `fundacion` (número, 2007).
- Lo demás (categorías, productos destacados, servicios, credenciales, dirección, horario, redes) se lee de lo que ya existe: no se duplica.

## Criterios de aceptación
1. `npm test`, `npm run check` y `npm run build` (con el verificador de enlaces) pasan.
2. **Home, 360×640:** el H1 y el botón rojo "Cotizar por WhatsApp" se ven sin scroll. En 1280×800 se ven además el selector de clase de fuego y la franja de credenciales.
3. **Home, bloques en este orden:** héroe (H1, línea de apoyo, Cotizar por WhatsApp, Ver extintores, selector A/B/C/K que enlaza a `/productos/?clase=X`) · franja de prueba (año de fundación y `credenciales` de ajustes, con enlace a Nosotros) · categorías y productos destacados (uno grande + el resto en lista; con `TarjetaProducto` y `AgregarCotizacion` funcionando) · banda de recarga en `marca` con el CTA "Programar recarga" que agrega el servicio a la lista · resto de servicios como lista de enlaces por grupo · cómo se cotiza · blog (solo si hay posts publicados) · galería (solo si hay fotos) · dónde estamos (dirección, horario, enlace a Maps) · cierre con WhatsApp. Sin eyebrows, sin métrica-héroe, sin numeración 01/02/03, sin rejilla de icono+título+texto.
4. Cambiar `heroe_titulo` en `inicio.json` o una credencial en `sitio.json` y recompilar cambia el home sin tocar código.
5. **Nosotros:** muestra título, presentación, misión, visión, valores y las credenciales de ajustes (en el bloque de datos con formato de tarjeta de control). Ningún dato que no esté en `referencias/capelo/datos-empresa.md`.
6. **Contacto:** teléfonos (`tel:`), WhatsApp, correos (`mailto:`), direcciones con enlace a Google Maps, horario y redes, todo desde ajustes. El formulario (Nombre obligatorio; Teléfono, Interés y Mensaje opcionales) con Nombre vacío muestra el error junto al campo, pone `aria-invalid` y el foco en él y no abre nada; con datos abre `https://wa.me/<whatsapp>?text=` con el formato exacto de abajo. "Interés" lista las categorías y los servicios del catálogo, más "Otro".
7. **Blog:** `/blog/` lista los posts publicados por fecha descendente; `/blog/<slug>/` muestra el post con migas, fecha legible en es-PE (sin desfase de un día) y JSON-LD `BlogPosting` válido. Un post con `borrador: true` no genera página ni aparece en listados.
8. **Galería:** `/galeria/` muestra los álbumes por fecha descendente; cada foto tiene `alt`, `loading="lazy"`, `width`/`height` y abre la imagen original con un enlace (sin modal). Un video no carga nada de YouTube hasta el clic; tras el clic se ve un `iframe` de `youtube-nocookie.com` con el foco dentro; sin JS, el enlace abre YouTube. Sin álbumes, un estado vacío con enlaces a las redes.
9. **SEO:** cada página tiene `title` y `description` propios, `link rel="canonical"` y Open Graph básico (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`, `og:locale`). Home y Contacto llevan JSON-LD `LocalBusiness` con nombre, dirección, teléfono, horario estructurado (`openingHoursSpecification`) y `sameAs` de las redes.
10. Un dato inválido rompe el build: blog sin `titulo`, foto de galería sin `alt`, video con URL que no es de YouTube, imagen sin `imagen_alt`.
11. axe sin violaciones en las cinco páginas; todo usable con teclado; sin scroll horizontal a 360 px; ningún precio ni emoji.

## Formato exacto del mensaje de contacto
```
Hola, Extintores Capelo. Les escribo desde la web.

Nombre: Juan Pérez
Teléfono: 987 654 321
Interés: Recarga de extintores
Mensaje: ¿Atienden los sábados?

Enviado desde: https://extintorescapeloperu.com/contacto/
```
Se omiten las líneas de los campos opcionales vacíos o con solo espacios; los valores van recortados (`trim`); el mensaje conserva sus saltos de línea.

## Fuera de alcance
RSS, paginación del blog, etiquetas, visor de fotos (lightbox), mapa embebido, sitemap (fase 5), formulario con envío por correo.
