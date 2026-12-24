# Tareas, fase 8 (ver plan.md para la tabla de migración y los datos)

Grupos: las tareas de un mismo grupo no comparten archivos y pueden ir en paralelo. Un grupo empieza cuando termina el anterior.

## Grupo A (base)

**T1. Schemas.** `src/content.config.ts`: `presentaciones` en productos; `feriados` (default `[]`) y `ruc` (opcional, 11 dígitos) en ajustes (ver plan.md).
Hecho cuando: `npm run build` pasa sin tocar el contenido.

**T2. CMS.** `public/admin/config.yml`: en productos, `presentaciones` (select múltiple `Cargado`/`Vacío`, opcional, con pista "Vacío: para distribuidores"); en Ajustes, lista `feriados` (`fecha`, `nombre`) y `ruc` (opcional, pattern `^\d{11}$`). Verificar en la documentación de Sveltia que `datetime` con `time_format: false` guarda `YYYY-MM-DD`; si no, `string` con pattern `^\d{4}-\d{2}-\d{2}$`.
Hecho cuando: el YAML es válido y los nombres de campo coinciden con T1.

**T3. Feriados en la lógica.** `src/lib/horario.ts` + `src/lib/horario.test.ts`: `fechaLima()` exportada; `estaAbierto(..., feriados = [])` y `proximosDias(..., feriados = [])`.
Hecho cuando: tests nuevos (feriado dentro del horario → cerrado; `proximosDias` salta un feriado; sin feriados, igual que antes) y los 52 previos pasan con `node --test`.

**T4. Opciones de cotización.** `src/lib/catalogo.ts` + `src/lib/catalogo.test.ts`: `opcionesProducto(capacidades, presentaciones)` e `indiceCotizacion` usándola.
Hecho cuando: tests cubren ambas listas (producto cruzado `"2 kg · Vacío"`), solo capacidades, solo presentaciones y ninguna; todos pasan.

## Grupo B (contenido; depende de T1)

**T5. Migración de categorías y de los 12 extintores (semilla de datos, atómica).** Crear `src/content/categorias/extintores-portatiles.json` y `extintores-rodantes.json` (títulos, descripciones y orden de plan.md), borrar `extintores.json` y `certificados-ul.json`, poner `orden` 3 y 4 a `accesorios` y `senalizacion-y-emergencia`, y editar los 12 productos de la tabla (`categoria`, `en_menu`, `titulo_corto`, `presentaciones`). Más de 3 archivos porque el build falla si una categoría desaparece antes de mover sus productos. No tocar ningún otro campo.
Hecho cuando: el build pasa; `grep -r "certificados-ul\|\"extintores\"" src/content` no da resultados.

**T6. Rodantes nuevos (semilla).** `src/content/productos/rodante-presurizado.json`, `rodante-con-botella-externa.json`, `rodante-acero-inoxidable-50-l.json` con los datos exactos de plan.md.
Hecho cuando: el build genera sus 3 fichas en `/productos/extintores-rodantes/`.

**T7. Accesorios nuevos (semilla).** Los 9 JSON de la tabla de plan.md en `src/content/productos/`, y `orden` 10 y 11 a `pedestales.json` y `gabinetes.json`. Más de 3 archivos porque son datos uniformes sin lógica.
Hecho cuando: el build genera 11 fichas en `/productos/accesorios/` y el mega-menú muestra 8 accesorios.

**T8. Servicio sobrante y redirecciones.** Borrar `src/content/servicios/venta-de-extintores.json`; añadir las 4 reglas `RedirectMatch` de plan.md a `public/.htaccess`, antes del bloque de mod_rewrite.
Hecho cuando: no existe `dist/servicios/venta-de-extintores/` y las reglas están en el orden de plan.md.

## Grupo C (depende de A y B)

**T9. Tarjetas.** `src/components/inicio/TarjetaDestacada.astro` (sello UL por `d.certificacion === 'UL'`; `opciones={opcionesProducto(d.capacidades, d.presentaciones)}`) y `src/components/TarjetaProducto.astro` (misma lista de opciones). Impeccable: `clarify.md`.
Hecho cuando: la tarjeta de `pqs-abc-ul` en el inicio y en su categoría muestra el sello; la de `pqs-abc` ofrece 4 opciones.

**T10. Ficha y plan de protección.** `src/pages/productos/[categoria]/[producto].astro` (opciones combinadas y la línea "La presentación vacía se vende a distribuidores." si hay `Vacío`) y `src/components/inicio/PlanProteccion.astro` (`data-opcion` = primer elemento de `opcionesProducto`). Impeccable: `clarify.md`, `harden.md`.
Hecho cuando: la ficha de `rodante-acero-inoxidable-50-l` ofrece 6 opciones y el aviso; la de `manometros` no muestra selector.

**T11. Feriados en pantalla.** `src/components/BarraSuperior.astro` (`data-feriados`; "Cerrado hoy · feriado"), `src/components/inicio/Contacto.astro` (feriados en `datos`) y `src/scripts/inicio-contacto.ts` (pasarlos a `proximosDias`). Impeccable: `clarify.md`.
Hecho cuando: con un feriado de prueba en la fecha de hoy, la barra dice "Cerrado hoy · feriado" y "Agendar visita" no ofrece hoy (quitar el feriado de prueba al terminar).

**T12. RUC en el footer.** `src/components/PiePagina.astro`: "RUC <ruc>" junto a la razón social, solo si `sitio.ruc`. Impeccable: `harden.md`.
Hecho cuando: con `ruc` vacío no aparece la línea; con `20123456789` de prueba aparece (y se quita la prueba).

**T13. Importadores y diapositiva.** `src/content/paginas/inicio.json` (diapositiva 3: botón "Ver extintores portátiles" → `/productos/extintores-portatiles/`, botón 2 "Ver extintores rodantes" → `/productos/extintores-rodantes/`; frase "Somos importadores: vendemos extintores cargados y vacíos, y accesorios" en un beneficio o pestaña existente; `productos_subtitulo`: "Extintores portátiles y rodantes, accesorios y señalización.") y `src/content/paginas/nosotros.json` (`presentacion` menciona que son importadores). Impeccable: `clarify.md`.
Hecho cuando: el build pasa sin enlaces rotos y no queda ninguna referencia a `certificados-ul` en `src/`.

**T14. Feriados oficiales.** `src/content/ajustes/sitio.json`: `feriados` 2026 y 2027 con las fechas que entrega el explorador (fuente oficial, citada en el commit). Sin `ruc` hasta que el cliente lo envíe.
Hecho cuando: el build pasa y las fechas coinciden con la lista del explorador.

## Grupo D

**T15. Verificación con navegador (revisor).** Sobre `npm run preview`: mega-menú (4 columnas, ≤ 8 enlaces, textos cortos), listados (10, 5, 11, 2), una ficha de cada tipo, cotizar `pqs-abc` 4 kg vacío y `rodante-acero-inoxidable-50-l` con espuma cargado, revisar el carrito y el mensaje de WhatsApp (`(4 kg · Vacío)`), cambiar la opción en `/cotizacion/`, sello UL, footer sin RUC, barra y agenda con un feriado simulado, y las 4 reglas 301 (lectura de `.htaccess`; preview no las aplica, probarlas en Hostinger tras publicar). `node --test` y `npm run build` en verde.
Hecho cuando: el revisor informa cada punto como OK o con el fallo concreto.
