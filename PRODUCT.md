# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegado: Astro (sitio 100 % estático, Content Collections), Tailwind 4, Sveltia CMS con el contenido en GitHub (editable en local o online) y publicación automática por GitHub Actions en el hosting compartido de Hostinger. Se eligió porque es estático (rápido, barato, seguro) y deja que el cliente edite sin tocar código. Detalle en `specs/00-constitucion.md`.

## Users

- **Principal:** empresas e industrias de Lima (jefes de mantenimiento, de seguridad o de logística, administradores de tiendas, restaurantes, oficinas y almacenes). Necesitan comprar extintores o recargar los que tienen, a menudo con una inspección de Defensa Civil o una auditoría cerca, y quieren un proveedor formal (RUC, RNP, norma técnica) que responda rápido.
- **Secundario:** hogares y conductores que buscan un extintor para la casa, el negocio pequeño o el vehículo.
- Entran sobre todo desde el móvil, buscando en Google ("recarga de extintores Lima", "extintor PQS 6 kg") o desde Facebook, Instagram y TikTok.

## Product Purpose

Que el visitante arme en pocos pasos una **lista de lo que necesita** (productos y servicios, con cantidades y capacidades) y la envíe por **WhatsApp** como pedido de cotización. La web es un catálogo **sin precios** con carrito de cotización. Éxito = cotizaciones por WhatsApp que llegan con el detalle completo (qué, cuánto y quién), sin que el vendedor tenga que preguntar.

## Positioning

Empresa limeña dedicada solo a extintores desde 2007, con local propio en la zona industrial de Independencia, que vende, recarga y mantiene según la NTP 350.043 y la NFPA 10, y que además capacita al personal. Ofrece extintores asiáticos y americanos con certificación UL, de modo que cubre desde el presupuesto ajustado hasta las exigencias de una auditoría.

## Operating Context

- Ciclo real del cliente: compra → recarga anual → mantenimiento → inspección (Defensa Civil/INDECI, aseguradoras, auditorías internas). Cada extintor lleva su tarjeta de control con la fecha de recarga.
- El cliente elige por clase de fuego (A, B, C, K), agente (PQS, CO2, agua, espuma, Halotron, acetato de potasio), capacidad (kg/lb) y formato (portátil, rodante, automático).
- La cotización se cierra por WhatsApp y teléfono; hoy la empresa recibe a sus clientes con el mensaje "Bienvenidos, gracias por comunicarte con Extintores Capelo. ¿En qué le podemos ayudar?".
- Horario: lunes a viernes de 8:30 a 18:00 y sábados de 8:30 a 16:00.

## Capabilities and Constraints

- Catálogo de productos y servicios en tarjetas, con mega-menú; carrito de cotización guardado en el navegador; envío por `wa.me`; botón flotante de WhatsApp.
- Páginas: Inicio, Nosotros, Productos, Servicios, Galería, Blog, Contacto y Cotización.
- **Nunca se muestran precios.**
- El cliente edita todo el contenido en Sveltia CMS (`/admin/`).
- Hosting compartido: no hay servidor de aplicación; todo es HTML estático.
- Abierto: fotos de los productos (hoy no hay) y login del CMS (token u OAuth).
- Dominio: https://www.extintorescapeloperu.com.pe (los correos siguen en @extintorescapeloperu.com).

## Brand Commitments

- Nombre: **Extintores Capelo Perú** (razón social EXTINTORES CAPELO PERU G&D E.I.R.L.). Lema: "Velando por su Seguridad".
- Valores: profesionalismo, puntualidad, seguridad y confianza.
- Logo: `referencias/capelo/logo-capelo.png`. Colores medidos: rojo `#E61B22`, azul `#0004A8`, índigo `#383086`, naranja `#F6980C`, amarillo ≈`#FFE201`. La paleta sale del logo.
- Voz: directa, técnica cuando hace falta y cercana; trato de usted; español de Perú. Explica la norma sin asustar. Nada de promesas absolutas ("100 % seguro") ni de superlativos sin pruebas.

## Evidence on Hand

- Desde 2007 (fundación).
- Inscrita en el Ministerio de la Producción; constancia RNP vigente; afiliada a la Cámara de Comercio de Lima; socia de ASNEEX.
- Recarga y mantenimiento según la NTP 350.043-1998 (Indecopi) y la NFPA 10.
- Dirección real: Av. Gerardo Unger 4511, Urb. Naranjal, Independencia (CC. Rodeo I), con sucursal en Calle Las Prensas 149. Teléfonos, correos y redes en `referencias/capelo/datos-empresa.md`.
- Textos de Nosotros, misión y visión (para reescribir): `referencias/capelo/datos-empresa.md`.
- **No existen y no se deben inventar:** testimonios, logos de clientes, número de clientes o de extintores recargados, años de garantía, certificados escaneados, fotos de productos o del local (hasta que el cliente las suba). Los logos de RNP, CCL y ASNEEX solo se usan si el cliente los entrega; mientras tanto, van como texto.

## Product Principles

1. **Cotizar es la única acción primaria.** Todo camino termina en el carrito o en WhatsApp, con el detalle ya escrito.
2. **Se compra por norma, no por catálogo.** Clase de fuego, capacidad y certificación se ven de un vistazo en cada tarjeta.
3. **Formalidad que se puede comprobar.** Credenciales reales, dirección física y horario visibles; nada que el cliente no pueda verificar.
4. **El cliente es el dueño del contenido.** Si un dato puede cambiar, se edita en el CMS.

## Accessibility & Inclusion

WCAG 2.2 AA. Público amplio (incluye personas mayores y conexiones móviles lentas): texto de 17 px como mínimo, objetivos táctiles de 44 px, todo usable con teclado y funcionamiento sin depender de animaciones.
