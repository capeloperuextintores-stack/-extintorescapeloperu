# Fase 10: auditoría del inicio

Corrige fallos comprobados en el navegador el 2026-12-24. No se inventan datos del cliente.
Antes de tocar UI: `craft-floor.md` de Impeccable. Las tareas 1 a 4 no comparten archivos: van en paralelo.
Ninguna tarea ejecuta `astro build`, `astro check` ni `npm run build` (comparten `dist/` y `.astro/`): eso va en la 5.

## 1. Formularios, carrito y franjas
Archivos: `src/lib/{carrito,contacto,franjas}.ts` y sus tests, `src/scripts/inicio-contacto.ts`, `src/components/inicio/Contacto.astro`, `src/components/AgregarCotizacion.astro`.
- [x] `guardar()` devuelve `boolean`: `false` si `localStorage` falla. El evento se emite igual.
- [x] `AgregarCotizacion`: si `guardar()` da `false`, el aviso NO dice "Agregado"; dice "No se pudo guardar en este navegador. " y un enlace "Pedir por WhatsApp" (`https://wa.me/<número>?text=` con cantidad, título y opción; `target=_blank rel=noopener`). El número sale de `obtenerSitio()` en un `data-numero` del form. La cantidad no se reinicia.
- [x] `franjasDe`: hoy solo se ofrece una franja si queda al menos 1 hora para que termine. A las 17:58 no hay "Tarde"; a las 11:30 sí hay "Mañana"; a las 11:31 no. Actualizar el test existente y añadir estos límites.
- [x] `mensajeFormulario`: sin campos rellenos deja una sola línea en blanco entre el saludo y "Enviado desde", no tres. Test.
- [x] `telefonoValido(s)` en `contacto.ts`: vacío es válido (es opcional); si hay texto, solo dígitos, espacios, `+ - ( )` y de 7 a 15 dígitos. Test. En el formulario "Cotizar", un teléfono no válido ("abc") impide enviar, marca `aria-invalid`, muestra su error ("Escriba un teléfono válido, por ejemplo 954 150 054.") y lleva el foco al primer campo con error. El resumen no debe decir "Falta" por un dato mal escrito: "Revise los campos marcados.". El error desaparece al corregirlo o vaciarlo. `inputmode="tel"`.
- [x] El select "Servicio" empieza por "Compra de extintores" (promesa pendiente de la fase 7, T19).
- [x] Ancho alineado con las demás secciones: `section` con `px-4 sm:px-6 lg:px-8` y el panel con `max-w-[76rem]` en lugar de `max-w-6xl`.

## 2. Asistente "¿Qué extintor le conviene?"
Archivo: `src/components/inicio/PlanProteccion.astro`. Usa `guardar(): boolean` de la tarea 1.
- [x] No hay sugerencia antes de elegir. Mientras no haya lugar, riesgo ni tamaño elegidos y no se haya pulsado "Ver mi sugerencia": en `lg` el panel "Su sugerencia" muestra solo "Elija su lugar y sus riesgos: aquí verá qué extintores le convienen."; clases, productos, aviso y botones ocultos. Por debajo de `lg` el panel entero está oculto.
- [x] Al elegir algo, o al pulsar "Ver mi sugerencia", aparece el panel completo; el botón lo muestra antes de darle el foco.
- [x] Resumen con el lugar: "Hogar, sin riesgos marcados: uso general, polvo químico seco ABC." / "Hogar · cocina con aceites, combustibles:". Sin lugar, se omite sin dejar signos sueltos.
- [x] Si `guardar()` da `false`: "No se pudo guardar en este navegador. Envíe su plan por WhatsApp." en vez de "Productos agregados.".
- [x] Tras "Enviar por WhatsApp", el aviso muestra "Si WhatsApp no se abrió, use este enlace." con el mismo enlace (el navegador puede bloquear la ventana).
- [x] Las tarjetas de "¿Dónde necesita protección?" (`a[href^="?lugar="]`) no recargan la página (se perdía lo escrito en el formulario): el script intercepta el clic normal (no con Ctrl, Cmd, Mayús, Alt ni botón central), marca el lugar, va al paso 2, usa `history.replaceState` con su URL, desplaza a `#plan` y pone el foco en el primer riesgo con `preventScroll`. Entrar con `?lugar=…#plan` y sin JavaScript sigue funcionando.
- [x] Contenedor `px-4 sm:px-6 lg:px-8`.

## 3. Héroe y fotos
Archivos: `src/components/Foto.astro`, `src/components/HeroeSlider.astro`.
- [x] `Foto`: el `<source>` lleva `class="hidden"`. Dentro de `picture.contents` cuenta como hijo flex: descoloca el texto de la banda del plan (269 px en vez de 40) y los iconos de las miniaturas.
- [x] Pulsar "Reproducir" hace avanzar el carrusel aunque el botón tenga el foco o el puntero encima (hoy cambia a "Pausar" y no avanza). El foco solo pausa si es de teclado (`:focus-visible`) y no viene de pulsar "Reproducir"; salir y volver a entrar con el puntero o el teclado vuelve a pausar. Un clic de ratón en una miniatura no lo deja parado al sacar el puntero.
- [x] Con movimiento reducido arranca en pausa, y "Reproducir" funciona.
- [x] Las fotos se ven: velo de escritorio `from-noche/95 via-noche/80 via-88% to-noche/25`; móvil `bg-noche/80`; miniaturas con degradado `bg-linear-to-t from-noche/90 to-noche/35` en lugar de `bg-noche/75`. El texto mantiene AA.
- [x] Miniatura sin `fondo` pero con `imagen` ("Venta UL e ISO"): muestra esa imagen (`object-contain`, a la derecha, sin tapar icono ni texto, `alt=""`). En la diapositiva la imagen se ve desde `lg`, no solo desde `xl`, sin que el titular pase de 4 líneas a 1024.
- [x] Contenedor `px-4` en móvil (hoy `px-3`).

## 4. Secciones, navegación y contenido
Archivos: `src/components/inicio/{Productos,Servicios,Marcas,IndicePagina}.astro`, `src/pages/index.astro` (solo si hace falta pasar un dato), `src/components/{BarraSuperior,Cabecera,PiePagina}.astro`, `src/content.config.ts`, `src/content/productos/*.json`.
- [x] Márgenes: `px-4 sm:px-6 lg:px-8` en los contenedores `max-w-7xl` de Productos, IndicePagina, BarraSuperior y Cabecera.
- [x] Productos en móvil (< `sm`): 4 tarjetas por pestaña (hoy 8 o más: 5000 px). Cada pestaña de categoría termina con un enlace de 44 px "Ver los N de <categoría>" a `/productos/<id>/`.
- [x] Servicios: "Lo más pedido" no tiene datos que lo respalden: pasa a "Todos", con todos los servicios y su número. Pestañas en una fila con scroll horizontal en móvil, como las de Productos. Tarjetas `min-h-80 sm:min-h-[26rem]`.
- [x] Marcas: el CMS permite subir `logo` y la web lo ignoraba. Con logo, `<img>` con `alt` = nombre, altura fija y `object-contain`; sin logo, el texto de hoy.
- [x] Cabecera: "Contacto" usa el mismo icono que "Nosotros": cambiar a `mail`.
- [x] Pie: enlaces de 44 px también en tablet horizontal; compactos solo con `lg:pointer-fine:min-h-9`.
- [x] `content.config.ts`: `maps_url` y las redes con `opc(...)`: el CMS guarda "" al vaciarlos y rompía el build.
- [x] `manometros.json`: `imagen_alt` describe la foto real (manómetro rojo y su rosca de latón), `imagen_referencia: false`.
- [x] `pqs-abc.json`: `imagen_alt` "Extintor rojo de polvo químico seco con etiqueta de Extintores Capelo Perú y los símbolos A, B y C" (hoy dice 12 kg y pedestal; no es así).
- [x] Las 4 `valvula*.json` muestran mangueras: quitar `imagen`, `imagen_alt` e `imagen_referencia` para usar el respaldo gráfico hasta tener foto.
- [x] `luces-de-emergencia.json`: `tipo` "Señalización" (salía "Accesorio" dentro de "Señalización y emergencia").

## 5. Verificación
- [x] Tests, `astro check`, build, enlaces, 5 viewports en el inicio y los tipos de página que usan componentes compartidos, axe, e interacción de cada fallo.
- [x] «Marcas que trabajamos»: carrusel circular con 9 marcas (arrastre, flechas, teclado, pausa) y ficha por marca con enlace a sus productos y WhatsApp. Logos tomados de las webs oficiales (Ansul y Gloria, de publicaciones con el logo oficial en mayor tamaño), en `public/images/uploads/marcas/`; editables en el panel. Todos los logos a la vista en una fila y filtro por producto. Pewhuen y Chempro llevan un rótulo provisional (icono y nombre) hasta tener su logo original. Certificación ISO: dato del cliente, falta ver certificados.

## Pendiente del cliente (no se toca)
Certificados ISO y productos nacionales; capacidad del PQS (ficha 2/4 kg, foto de 9 kg); edición de la NTP 350.043 (sitio.json dice 1998; la FAQ, "350.043-1"); marcas y logos; RUC; reseñas; fotos propias.
- [x] Servicios del inicio: tarjetas verticales 4:5 (campo `imagen_vertical` en el CMS; sin él se recorta `imagen`). Al pasar el ratón, tocar + o llegar con el teclado se abre el detalle con Cotizar y Ver servicio. Fotos que se destapan al bajar, fila deslizable en celular y filtro animado. Falta la foto vertical de Primeros auxilios.
- [x] Servicios del inicio: título centrado en dos colores, dato corto por servicio (campo `dato` en el CMS) y fotos que se acercan y se alejan, con botón para pausarlas.
- [x] Servicios del inicio: título más pequeño en rojo fuego (#ec3f0c), con entrada letra por letra y ola de calor cada 6 s (se detiene con el botón de pausa y con movimiento reducido).
- [x] Productos del inicio: mismo título en rojo fuego con entrada animada (`TituloFuego.astro`, compartido con Servicios) y pestañas centradas; las tarjetas no cambian. La ola de calor continua queda solo en Servicios, que tiene botón de pausa.
- [x] Tarjetas de producto (inicio, catálogo, categoría y relacionados): producto más grande, foto de escena a marco completo (`esRecorte` mira las esquinas), título condensado, capacidad y presentación elegibles en la tarjeta, significado de las clases al señalar o tocar sus símbolos y vuelo a la cotización.
- [x] Dos públicos: campo `publico` por producto, selector "¿Para quién es la compra?" en inicio, catálogo y categorías (se recuerda), presentación automática (cargado o vacío), página `/distribuidores/` editable en el panel y "Compra como" en el mensaje de WhatsApp. Pendiente: confirmar qué se vende solo cargado y si hay cantidad mínima.
- [x] Catálogo por familias: campo `familia` (un producto es modelo de otro). Las listas generales muestran la familia; su página, los modelos, cada uno con ficha propia. 50 fichas nuevas, tarjeta 4:5 sin efectos (solo un acercamiento suave), botón "Ampliar" en la ficha y CO2 cargado aparte en `/distribuidores/`. Las fotos con `imagen_referencia: true` son provisionales. Sin foto: pitón de policarbonato.
- [x] Títulos y resúmenes por público (`titulo_cliente`, `titulo_distribuidor`, `resumen_*`): cargado o "vacío, incluye accesorios". Franja al entrar "¿Para quién es la compra?" hasta que se elige, botón Cargado/Vacío en la ficha, rodantes con botella de 25 y 50 kg y 50 L separado en vacío y cargado con espuma química.
- [x] Señales de seguridad por familia: seis tipos con ficha, opciones elegibles e imagen dibujada de referencia. Pendiente del cliente: medidas, material y lista exacta de señales.
- [x] Filtro de distribuidores: para cotizar por mayor, `/cotizacion/` exige RUC (con dígito de control), razón social, rubro y ciudad; se puede pedir por escrito sin armar la lista. El catálogo sigue visible. El dueño confirma en SUNAT que el RUC esté activo, habido y sea del rubro. Los botones "Cotizar por mayor" pasan por ahí.
- [x] Símbolos de clase de fuego rellenos, con forma y color normalizados (A verde, B rojo, C azul, D amarillo, K negro) y más grandes en tarjetas (42 px), ficha (46 px) y filtro (34 px).
- [x] Tarjetas de producto: 3 por fila en escritorio, foto de al menos el 70 % (sin texto encima), símbolos de clase de 32 px en columna y sello propio de certificación abajo a la derecha. No se usa el logotipo de ISO (iso.org solo lo permite a sus miembros); el de UL, solo con el archivo oficial del proveedor.
- [x] Botiquines: familia con 7 modelos (cinco cajas por medida y dos maletines), foto del cliente y ficha propia. Pendiente del cliente: contenido, material exacto y medidas de los maletines.
- [x] Tarjeta con "Ver detalles" junto a "Cotizar"; en la ficha, "Detalles del producto" junto a la foto (completa con tipo, agente, origen y certificación) y enlace para preguntar por WhatsApp.
- [x] Conos, barras y barreras: familia con 9 modelos, foto del cliente y ficha propia. Por confirmar: qué cono retráctil es de 45 y cuál de 60 cm, medidas de la barrera, y si el portacono (45 y 70 cm, para vehículos) incluye cono.
- [x] Camilla rígida: producto nuevo con foto del cliente. Por confirmar: medidas, carga máxima y material.
- [x] Tarjetas de producto premium: en la línea de las de servicios (panel noche que sube con los datos, título en mayúsculas, un solo color fuerte) y foto que viaja a la ficha (view transitions). La foto de la tarjeta ya abre la ficha: antes solo respondía el panel azul.
- [x] Fotos parejas en el catálogo: mismo fondo blanco, base, alto y sombra (`pareja-*.jpg`); los originales se conservan. Sin emparejar por falta de una foto útil: luces de emergencia, mangueras de nitrilo, manguera para rodante y rodante UL. Sello ISO/UL arriba a la derecha.
- [x] Tamaños a la vista bajo el título de cada tarjeta (`tallas()` los lee de las capacidades o de los modelos de la familia).
- [x] Nombres cortos en las tarjetas (`titulo_tarjeta`, editable en el panel); origen, carga y tamaños pasan a la línea pequeña (`lineaTarjeta()`). El título completo sigue en la ficha.
- [x] Cuatro productos nuevos en la familia de conos: lámpara para cono, esquineros reflectivos y dos triángulos de seguridad. Medidas y material, por confirmar con el cliente.
- [x] «¿Qué extintor le conviene?»: una sola pantalla en vivo. Se toca sobre la foto lo que hay, se mueve la barra de m² (o se elige el vehículo) y sale un extintor por zona con su peso: PQS para el ambiente, CO2 si hay tableros o equipos (menos en hogar) y clase K de 6 o 9 L si hay cocina industrial. Lógica en `src/lib/plan.ts`; kilos, fotos y botones editables en el panel. Kilos de vehículos: NTP 833.032 (SUTRAN). Kilos por área: orientativos, los debe validar el cliente.
- [x] Título único en todas las secciones del inicio (`TituloFuego.astro`): centrado, misma letra, última palabra en rojo con trazo, versión para fondo oscuro; subtítulos nuevos editables en perfiles, cómo trabajamos, nosotros y preguntas.
- [x] «Marcas que trabajamos» compacta: carrusel con flechas a los lados y datos en una línea; desde lg, los 9 logos en cuadrícula a la derecha.
- [x] Secciones del inicio más bajas: márgenes `py-10 lg:py-12`; en celular y tablet los productos van en fila deslizable; perfiles 2×2; foto del plan 16:9 (los puntos se recolocan solos).
- [x] Productos del inicio: 4 por fila desde xl (hasta 8), 3 por fila en lg (hasta 6); el resto, en la categoría.
- [x] «Marcas que trabajamos» rediseñada: un solo panel con la marca elegida y su producto (foto editable, «Foto referencial») y el muro con los 9 logos; avanza sola, se desliza y se maneja con teclado.
- [x] Fotos reales de producto en «Marcas que trabajamos», tomadas de la web a pedido del cliente y provisionales (derechos de sus autores; las cambia por las suyas desde el CMS): Ansul Sentry (lncurtis.com), Amerex B456 (fireextinguisherdepot.com), Buckeye (Amazon B0D45KW6NN), Pyro-Chem ABC 75 y 90 % en bolsa (trifuego.com; la de 90 % y el logo, de extintorbadger.com), Gloria (feuerloescher24.com), Kidde (lifting.com), 5ELEM (en.5elem.com). Chempro: sin foto en la web, sigue el saco sin marca.
- [x] Productos Pyro-Chem al 75 y 90 % (bolsa de 25 kg) en la familia de polvo químico; los de Chempro llevan ahora la marca en el nombre. Fotos provisionales de trifuego.com y damajer.com.
- [x] Marcas: 12 en total. Nuevas: Capelo Perú (primera; texto dictado por el cliente), Opalux (logo y foto de opalux.com.pe) y Schubert (logo y foto de schubert.com.pe). Pyro-Chem vuelve a su logo azul anterior, a pedido. ISO declarado solo para extintores, polvo, mangueras y manómetros: falta confirmarlo para las lámparas. Familias con modelos de un solo público: ahora los ven todos (antes «Ver 0 modelos»).
- [x] Lámparas Opalux (9101SMD) y Schubert como productos de la familia `luces-de-emergencia`. Datos y fotos: opalux.com.pe y ficha técnica de schubert.com.pe (provisionales; el cliente debe confirmar que vende esos modelos).
- [x] Manómetros: solo 100, 195 y 240 PSI (dato del cliente). Se quitaron 140 y 190 PSI; el de 195 PSI y 30 mm pasó a ser una opción del de 195. La guía de uso va junto a la foto en la página de la familia. Falta: foto propia de los de 100 y 240 PSI, rosca y esfera del de 240.
- [x] Manómetros: 9 productos, uno por foto del cliente, con el título de su imagen (las fotos van sin título ni marco rojo, a pedido del cliente). Reemplazan a los generales de 100 y 195 PSI. El de 240 PSI lleva la foto del cliente, marcada como referencial: la carátula dice 1345 kPa (195 PSI) junto a 240 PSI (serían 1655 kPa); confirmar con el producto real. Pewhuen solo en los tres de 13.7 kg/cm².
- [x] Marca Capelo Perú: logo nuevo del cliente, puntos destacados (campo `puntos`, editable). Dato del cliente: se manda a fabricar en China, se importa y distribuye; por lo general sin costura (confirmar en cuáles).
- [x] Logo nuevo del cliente (Capelo Perú, vertical) en encabezado, pie, vista previa al compartir y datos estructurados (`public/logo-capelo.png`).
- [x] Productos del inicio en celular: rejilla de 2 por fila (4 en tablet) en vez de fila deslizante; tarjeta compacta por debajo de 15.5rem y pestañas en varias líneas, sin nada cortado.
- [x] Pedido del cliente: productos 4 por fila en computadora (desde 1024 px), 3 en tablet (desde 640 px) y 2 en celular, en toda la web (`rejilla-productos`); tarjetas angostas con foto, título y botón a la misma altura.
- [x] Gabinetes metálicos de 6 kg, 12 kg y para manguera: foto y nombre del cliente (los productos ya existían con foto prestada). El archivo del de 12 kg decía "pqs-bs"; se puso PQS-ABC, confirmar.
- [x] Tarjetas angostas: vuelven los datos al pasar el ratón (se habían quitado por debajo de 17rem); un dato corto ya no se recorta.
- [x] Logo para fondo oscuro (CAPELO en blanco; hoy en `public/logo-capelo-capas.webp`) sin recuadro en encabezado y pie; el original queda en marcas, vista previa y datos estructurados.
- [x] Logo animado (`LogoAnimado.astro`): entrada de unos 2 s una vez por visita en el encabezado y al llegar al pie; brillo al pasar el ratón; la llama del encabezado arde siempre, despacio (pedido del cliente). Sin JavaScript o con movimiento reducido, quieto.
- [x] Pedestales: seis modelos con sus datos de antes. Cinco llevan foto y nombre del cliente; el 2 en 1, un recorte de la foto de conjunto.
- [x] Esquineros: nombre del archivo del cliente, foto rehecha desde su original y detalles de cada modelo. Faltan las medidas.
- [x] Bola AFO: nombre y foto del cliente; datos en que coinciden dos fichas técnicas (imimg.com y awarefire.com). Cobertura, decibeles, origen y certificación, por confirmar: las fuentes no coinciden.
- [x] PQS ABC americano UL: foto del cliente (Amerex). Los textos pequeños de la etiqueta salen deformados: conviene una foto real.
- [x] Galería opcional en la ficha de producto (`GaleriaProducto.astro`): fotos 4:5, miniaturas, flechas, deslizar y ampliar. Estrenada en la bola AFO. Fuera: la foto con marca de agua de otra empresa. La del lanzamiento se quitó por borrosa (273×185).
- [x] Anuncio de la bola AFO rehecho en español, con la letra de la web y sin la nube «BOOM»; la cara de la bola es la de su foto principal.
- [x] «Cómo trabajamos» en 7 pasos interactivos con foto (`Proceso.astro`) y bloque nuevo «¿Recarga, mantenimiento o garantía?» con manómetro (`Casos.astro`), según la explicación del cliente. Todo editable en el panel. Por confirmar: intervalo de la prueba hidrostática (él dice 5 años; las preguntas frecuentes dicen 12 para polvo) y si el préstamo exige garantía al cliente.
- [x] Fotos de los 7 pasos de «Cómo trabajamos» generadas en Canva (IA) con el extintor de 12 kg, el logo y la etiqueta Control de Servicio de Capelo, con el vencimiento marcado (fechas ilustrativas: dic. 2026 antes del servicio, dic. 2027 después). Son de referencia (`imagen_referencia: true`): cambiarlas por fotos reales del taller cuando las haya.
