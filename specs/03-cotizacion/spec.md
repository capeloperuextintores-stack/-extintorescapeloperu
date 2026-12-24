# Fase 3: lista de cotización enviada por WhatsApp

## Qué y por qué
Una tienda sin precios. El visitante agrega productos (con capacidad y cantidad) y servicios a una lista, la revisa en `/cotizacion/`, escribe sus datos y la envía por WhatsApp a la empresa (`ajustes.whatsapp`). WhatsApp es el canal de venta real; la web solo arma el pedido. No hay servidor: todo vive en el navegador.

Manda `specs/00-fundacion/spec.md` §5 (flujo, ítem, clave `capelo-cotizacion-v1` y **formato exacto del mensaje**). Esta spec lo concreta. Única desviación: el test es de `node --test` (el runner del proyecto), no de Vitest.

**Fuera de alcance:** precios, cuentas, envío a un servidor o correo, historial de pedidos, cambios en el botón flotante de WhatsApp.

## Comportamiento

**Agregar (tarjetas y fichas).** Con JS, el submit de `form[data-cotizar]` no navega: añade el ítem (mismo `tipo:slug:opcion` ⇒ suma cantidades, tope 999), el contador del header late una vez (nada con `prefers-reduced-motion`) y debajo del botón aparece, en una región `role="status"`, "Agregado: 2 × Extintor PQS-ABC (6 kg). **Ver cotización**". El aviso no desaparece solo; se reemplaza en el siguiente agregado. Sin modal.

**Respaldo por query.** Si el submit llega a `/cotizacion/?tipo=…` (el JS de la página de origen falló), el script de la página valida la query contra el índice del catálogo, añade el ítem, lo anuncia y limpia la URL con `history.replaceState` (recargar no lo duplica). Query inválida: se ignora y se limpia. Sin JS en absoluto no hay lista posible (es estático): `<noscript>` lo explica y ofrece WhatsApp directo.

**Contador del header.** Número de líneas (no la suma de cantidades), "99+" desde 100. Oculto con 0 ítems. El enlace dice "Lista de cotización, N ítems". Se sincroniza en la misma pestaña (evento `cotizacion:cambio`) y entre pestañas (evento `storage`).

**Página `/cotizacion/`.**
- Vacía: "Su lista está vacía", una línea de cómo funciona y enlaces a Productos, Servicios y WhatsApp.
- Con ítems: bloques **Productos** y **Servicios** (el mismo orden que el mensaje). Cada línea: título (enlace a su ficha si existe en el catálogo), opción (select si el catálogo tiene 2 o más; si no, texto), cantidad (− / campo / +, 1–999) y "Quitar". Cambiar la opción a una que ya está en la lista fusiona las líneas.
- Formulario: Nombre* (`autocomplete="name"`), Empresa o RUC (`organization`), Distrito (`address-level2`), Comentario (textarea). Los datos se guardan en el navegador mientras se escribe.
- "Enviar cotización por WhatsApp": valida; abre `wa.me` en una pestaña nueva; la lista **se conserva**. Aparece un panel con "Si WhatsApp no se abrió, use este enlace" y "¿Ya la envió? **Vaciar lista**". Vaciar borra ítems y datos del cliente y ofrece "Deshacer" mientras no se recargue.
- Línea de privacidad junto al botón: "Su lista y sus datos se guardan solo en este navegador. No se envían a ningún servidor; salen de aquí únicamente cuando usted pulsa Enviar."
- Ningún precio en ningún sitio.

**Límite de URL.** Si la URL de `wa.me` pasa de **4000 caracteres** (unos 60 ítems), no se recorta nada en silencio: se avisa en línea, se muestra el mensaje completo en un textarea de solo lectura con "Copiar mensaje", y el botón abre el chat con "Hola, Extintores Capelo. Les envío mi lista de cotización." para pegarla.

## Criterios de aceptación
1. `npm test` pasa e incluye `src/lib/carrito.test.ts`, que fija el mensaje del ejemplo de §5 carácter por carácter, la omisión de bloques y de campos vacíos, el ítem sin opción, la fusión de duplicados, los topes 1–999, la lectura tolerante de datos corruptos y el corte en 4000.
2. `npm run check` y `npm run build` (con el verificador de enlaces) pasan.
3. Con JS, "Agregar a cotización" en una tarjeta y en una ficha no cambia la URL, muestra el aviso con enlace y sube el contador.
4. Abrir `/cotizacion/?tipo=producto&slug=<real>&titulo=x&cantidad=2` añade el ítem con el título del catálogo (no "x"), y la URL queda en `/cotizacion/`. Con un slug inexistente no añade nada.
5. Editar cantidad, opción y quitar actualiza la lista, el contador y `localStorage`; recargar conserva todo, datos del cliente incluidos.
6. Con dos pestañas abiertas, un cambio en una se ve en la otra sin recargar (contador y lista).
7. Enviar sin nombre: mensaje de error junto al campo, `aria-invalid="true"`, foco en el campo y nada se abre.
8. La URL generada es `https://wa.me/51954150054?text=` + `encodeURIComponent(mensaje)` con el formato exacto de §5.
9. `localStorage['capelo-cotizacion-v1'] = '{roto'` no rompe nada: la página muestra la lista vacía.
10. Todos los controles miden al menos 44×44 px, tienen foco visible y nombre accesible; axe sin violaciones serias en `/cotizacion/` (vacía y con ítems).
