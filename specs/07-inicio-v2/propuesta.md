# Propuesta: nuevo inicio de Extintores Capelo (al estilo Vigicam Perú)

Para aprobar antes de programar. Referencia: `referencias/ref-seguridad-diseno.md` y `referencias/capturas/ref-seg-*.png`.
Se copian el orden, el diseño, la estructura y la interactividad de Vigicam. Los textos son de extintores y de Capelo. **Sin precios, sin cifras inventadas y sin reseñas inventadas.**

## 1. Secciones, en el orden de Vigicam

| # | Vigicam | Capelo (qué muestra) | Interactividad | Decisión |
|---|---|---|---|---|
| 0 | Barra superior con teléfonos y mensajes que rotan | Teléfono, WhatsApp, "Abierto ahora / Cerrado" según el horario real (hora de Lima) y mensajes que rotan: "Desde 2007", "NTP 350.043 y NFPA 10", "Empresa formal: RNP, CCL, ASNEEX" | Rota cada 5 s, se pausa con el ratón | **Adaptar**: sin "Precios con IGV" porque Capelo no muestra precios |
| 1 | Héroe "monitor de cámaras" | Panel de 4 diapositivas con fondo a sangre e iconos (ver punto 2) | Miniaturas clicables, avance automático, pausa | **Adaptar**: el monitor de CCTV no tiene sentido en extintores; se conserva su forma |
| 2 | 4 tarjetas de beneficios | Normas NTP 350.043 y NFPA 10 · Empresa formal desde 2007 · Nacionales e importados UL e ISO · Cotización por WhatsApp | Ninguna | **Replicar** (todo es cierto) |
| 3 | "¿Para dónde necesitas cámaras?" | "¿Dónde necesita protección?": hogar, negocio, empresa e industria, vehículo | Cada tarjeta abre el plan de protección ya elegido | **Replicar** |
| 4 | Índice pegado "En esta página" | Servicios · Productos · Plan · Preguntas · Cotizar | Marca la sección visible al bajar | **Replicar** |
| 5 | Servicios con pestañas | Pestañas por grupo con tarjetas grandes de foto: recarga y mantenimiento, capacitación, primeros auxilios, venta de extintores, instalación de señales | Pestañas | **Replicar** (2 servicios nuevos que usted ya nombró) |
| 6 | Productos con filtros, precio y "Comparar" | Tarjetas con filtros por categoría, distintivo "Certificado UL" y botones "Agregar a cotización" y "Ver ficha" | Filtros | **Adaptar**: sin precio, sin "En stock" (no hay dato) y sin "Comparar" (poco útil con 16 productos) |
| 7 | Banda "Arma tu kit en 3 pasos" | Banda "Arme su plan de protección en 3 pasos" | Enlace | **Replicar** |
| 8 | Configurador "Arma tu kit" | **Plan de protección** (ver punto 3) | 3 pasos y resultado | **Adaptar** |
| 9 | Marcas (logos en movimiento y fichas) | Amerex, Buckeye y Badger como texto | Ninguna (con 3 marcas el carrusel no aporta) | **Adaptar** |
| 10 | "Cómo trabajamos" en 5 pasos + panel de WhatsApp | Los 5 pasos de Capelo (punto 4) + panel de WhatsApp con el horario real | Ninguna | **Replicar** |
| 11 | Opiniones de clientes | Solo aparece si usted nos da reseñas reales (por ejemplo, de Google) | Carrusel | **Omitir hasta tener reseñas** |
| 12 | Franja de métricas | Años desde 2007 (calculado), productos y servicios del catálogo (contados), normas | Ninguna | **Adaptar**: nada de "+100 instalaciones" sin dato |
| 13 | Sobre nosotros con pestañas | Pestañas: Qué hacemos · Nuestro compromiso · A quién atendemos, con las credenciales | Pestañas | **Replicar** |
| 14 | Preguntas frecuentes con buscador y categorías | FAQ de extintores (punto 4) | Buscador y categorías | **Replicar**, sin el "Asistente IA" |
| 15 | Contacto: Cotizar / Agendar visita | Las dos pestañas, con vista previa del mensaje y envío por WhatsApp (punto 5) | Pestañas, validación | **Replicar** |
| 16 | Footer | El footer actual de Capelo | — | **Se mantiene** |
| — | Chat con IA | — | — | **Omitir**: puede dar respuestas falsas sobre normas; WhatsApp ya cubre esa necesidad |
| — | Botones flotantes | WhatsApp (ya existe) y "subir" | — | **Replicar** |

## 2. Héroe: recomendación
**Panel al estilo Vigicam**, no el slider centrado actual:
- Izquierda, sobre un **fondo a sangre**: un chip con el icono del servicio y su nombre, un título grande en mayúsculas con la segunda línea en rojo, un texto corto y dos botones: "Cotizar por WhatsApp" (verde) y "Ver el servicio".
- Derecha: las 4 diapositivas como **miniaturas con icono** (recarga, capacitación, venta UL e ISO, señales). La activa lleva una barra que se llena con el tiempo, como en Vigicam. En el móvil van en una fila deslizable debajo.
- Se conservan el intervalo que usted elige en el CMS (6 s ahora), la pausa y el respeto a quien desactiva las animaciones.
- Se quitan el "REC" y el reloj "en vivo": en Vigicam son de cámaras, y aquí serían adorno falso.

## 3. Plan de protección (en lugar de "Arma tu kit")
Tres pasos: 1) tipo de lugar (hogar, oficina, tienda o restaurante, almacén o industria, vehículo); 2) qué hay en el lugar (cocina con aceites, tableros eléctricos o servidores, combustibles, papel y madera); 3) tamaño aproximado.
Resultado: **qué tipos de extintor le convienen** (por ejemplo, cocina con aceites → clase K; servidores → CO2; uso general → PQS ABC), con botones "Agregar todo a mi cotización" y "Enviar por WhatsApp".
**No calcula cuántos extintores hacen falta**: eso depende de la norma, del riesgo y de una visita técnica. El aviso lo dice claro. Si usted nos da una regla validada (por ejemplo, "1 cada X m²"), la añadimos después.

## 4. Contenido de extintores
**Servicios publicados**: recarga y mantenimiento, capacitación en uso y manejo de extintores, primeros auxilios (ya existen), venta de extintores nacionales e importados con certificación ISO y UL, e instalación de señales de seguridad (nuevos).
**Por confirmar** (no se publican hasta que usted diga que los ofrece): prueba hidrostática, inspección y mantenimiento preventivo por contrato, instalación de luces de emergencia, instalación de gabinetes contra incendio y recojo y entrega a domicilio.

**Marcas**: Amerex, Buckeye y Badger (ya están en el catálogo). Otras marcas, por confirmar.

**Cómo trabajamos**: 1) Cuéntenos qué necesita, por WhatsApp o con la cotización. 2) Revisamos su caso y, si hace falta, hacemos una visita técnica. 3) Le enviamos una cotización clara. 4) Entregamos, recargamos o instalamos, con tarjeta de control. 5) Seguimiento: le ayudamos con la próxima recarga y con lo que pida su inspección.

**Preguntas frecuentes** (respuestas generales y prudentes):
- *¿Cada cuánto se recarga un extintor?* Se recomienda mantenimiento al menos una vez al año, y recarga después de cada uso, aunque sea parcial, o si el manómetro sale del verde. La NTP 350.043-1 y la NFPA 10 piden además revisiones mensuales y pruebas periódicas según el tipo.
- *¿Qué extintor necesito?* PQS ABC para uso general; CO2 para equipos eléctricos y electrónicos; acetato de potasio (clase K) para cocinas con aceites; agua para fuegos de clase A. Si tiene dudas, le asesoramos.
- *¿Qué significan las letras A, B, C y K?* A: sólidos como papel o madera. B: líquidos inflamables. C: equipos eléctricos energizados. K: aceites y grasas de cocina.
- *¿Qué es la prueba hidrostática?* Un ensayo de presión del cilindro que comprueba que sigue siendo seguro. Su frecuencia depende del tipo: según la NFPA 10, cada 5 años para CO2 y agua y cada 12 para polvo químico.
- *¿Qué diferencia hay entre UL e ISO?* UL indica que ese modelo de extintor fue probado y listado por Underwriters Laboratories. ISO 9001 indica que el fabricante tiene un sistema de calidad certificado.
- *¿Por qué no hay precios?* Dependen de la cantidad, la capacidad y el servicio. Arme su lista y le cotizamos por WhatsApp.
- *¿Entregan tarjeta de control?* Sí, con cada recarga o mantenimiento.

## 5. Formularios a WhatsApp
Reutilizan lo que ya existe (el mensaje del formulario de contacto y el carrito). Muestran en vivo "Así llegará su mensaje" y marcan en rojo los datos que faltan.
- **Cotizar**: nombre*, teléfono, servicio o producto*, distrito* (los de Lima y Callao, más "Fuera de Lima") y detalle.
  ```
  Hola, Extintores Capelo. Quiero cotizar.
  Nombre: …
  Teléfono: …
  Servicio: …
  Distrito: …
  Detalle: …

  Enviado desde: https://…
  ```
- **Agendar visita**: nombre*, servicio*, día* (los próximos días de atención según el horario), franja* (mañana o tarde), distrito* y dirección o referencia. El mensaje empieza con "Quiero agendar una visita técnica." y sigue con los mismos campos.
- En Vigicam encontramos un posible error: el distrito que llegaba al mensaje no era el elegido. Aquí lo cubre una prueba automática.

## 6. Imágenes
Canva no tiene créditos de IA. Recomendación: **(b) fondos gráficos hechos por código** (degradado de azul noche a azul marca, una trama suave y un icono grande del servicio). Están listos hoy, pesan casi nada y se ven bien. Cada diapositiva y cada tarjeta tiene en el CMS un campo de imagen: cuando usted suba **fotos reales (a)**, reemplazan al fondo gráfico sin tocar código, con un velo oscuro para que el texto se siga leyendo.

## 7. Mejoras sobre la referencia
1. **Verdad**: beneficios y métricas solo reales o calculados; las reseñas aparecen solo si son reales; nada de "REC" ni reloj falso.
2. **Rendimiento**: los fondos por código cargan al instante y la primera diapositiva se ve sin JavaScript; las imágenes que no se ven se cargan después.
3. **Accesibilidad**: pestañas manejables con el teclado, botón de pausa, sin movimiento para quien lo desactiva y contraste AA sobre los fondos.
4. **Conversión**: el plan de protección termina en el mismo carrito de cotización, la vista previa evita mensajes incompletos y una prueba cubre el error del distrito.
5. **SEO local**: datos estructurados de preguntas frecuentes y de negocio local, un solo título principal y textos como "recarga de extintores en Lima".
6. **"Abierto ahora" con la hora de Lima**, no la del visitante, calculada desde el horario del CMS.

## 8. Qué cambia frente al inicio actual (estilo Sercom, aprobado hace poco)
- **Se mantienen**: el header, los mega-menús, el menú móvil, el footer, los colores y la fuente Archivo de Capelo.
- **Cambia** el héroe: de slider centrado a panel con miniaturas. Los títulos de sección pasan de centrados con raya roja a alineados a la izquierda con antetítulo, como en Vigicam.
- **Salen del inicio**: la banda de 4 categorías (la reemplazan los filtros de productos y el bloque "¿Dónde necesita protección?"), la sección separada de credenciales (pasa a Nosotros y a la franja), los 3 artículos del blog (el blog sigue en el menú) y la franja de cierre (el cierre pasa a ser la sección de contacto).
- Si prefiere conservar alguna de esas secciones, se puede: dígalo antes de empezar.

## 9. Preguntas para usted
1. ¿Aprueba el héroe en panel con miniaturas y los fondos gráficos hasta tener fotos reales?
2. ¿Cuáles de los servicios "por confirmar" ofrece (prueba hidrostática, mantenimiento por contrato, luces de emergencia, gabinetes, recojo a domicilio)?
3. ¿A qué distritos llega? ¿Hace envíos fuera de Lima?
4. ¿Recargan extintores que el cliente no compró con ustedes? ¿Cuánto tarda una recarga? ¿Emiten factura y boleta?
5. ¿Tiene reseñas reales (Google o Facebook) para la sección de opiniones? ¿Cuál es el enlace a su perfil de Google?
6. ¿Tiene RUC y Libro de Reclamaciones virtual para mostrarlos en la franja y en el footer?
7. ¿Quiere que el plan de protección sugiera también cantidades? Si es así, denos la regla que usan.
8. ¿Atienden por WhatsApp fuera del horario? Vigicam dice "24/7"; nosotros no lo pondremos sin su confirmación.
