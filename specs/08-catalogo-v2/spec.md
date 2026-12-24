# Fase 8: catálogo v2 (venta de extintores portátiles y rodantes, accesorios, vacío o cargado) y feriados

## Por qué
El cliente lo dijo así: "venta de extintores es como si fuese productos", no un servicio, y se clasifica en **portátiles** y **rodantes**. "Somos importadores, vendemos extintores **vacíos y cargados**; los vacíos son para distribuidores." Cada accesorio tiene **su propia página y su tarjeta**. En **feriados** no atienden. El RUC llegará después.

## Qué
1. Categorías: `extintores-portatiles`, `extintores-rodantes`, `accesorios`, `senalizacion-y-emergencia`. Desaparecen `extintores` (asiáticos) y `certificados-ul`: el origen y la certificación UL quedan como atributos del producto (ya existen en el schema).
2. Los 16 productos conservan su slug y sus datos; solo cambia `categoria` (y `en_menu`, `titulo_corto`, `presentaciones` donde se indica en plan.md).
3. Productos nuevos: 3 rodantes y 9 accesorios, solo con los datos que dio el cliente (sin especificaciones inventadas, sin foto: respaldo gráfico).
4. Campo `presentaciones` (`Cargado`, `Vacío`) en el producto: al cotizar se combina con la capacidad en una sola opción (`"6 kg · Vacío"`) que llega al carrito y al mensaje de WhatsApp. La ficha avisa que la presentación vacía es para distribuidores.
5. Se borra el servicio `venta-de-extintores`.
6. 301 en `public/.htaccess` para toda URL que cambie.
7. `feriados: [{fecha, nombre}]` y `ruc` (opcional) en Ajustes, editables en el CMS. En feriado la barra dice "Cerrado hoy · feriado" y "Agendar visita" no ofrece esa fecha. El RUC se muestra en el footer solo si existe.
8. "Somos importadores" visible en el inicio y en Nosotros.

## Criterios de aceptación
- [ ] El mega-menú de Productos tiene 4 columnas: Extintores portátiles (PQS, CO2, Acetato de potasio, Agua desionizada, Agua), Extintores rodantes (5), Accesorios (8) y Señalización y emergencia; ninguna supera 8 enlaces.
- [ ] `/productos/extintores-portatiles/` lista 10 productos; `/productos/extintores-rodantes/` lista 5; `/productos/accesorios/` lista 11; cada accesorio nuevo tiene ficha en `/productos/accesorios/<slug>/`.
- [ ] No existen `/productos/extintores/`, `/productos/certificados-ul/` ni `/servicios/venta-de-extintores/` en `dist/`; `.htaccess` las redirige con 301 (incluidas las fichas `/productos/extintores/<slug>/` y `/productos/certificados-ul/<slug>/`).
- [ ] La tarjeta de un producto con `certificacion: UL` muestra el sello "Certificado UL" sin depender de la categoría.
- [ ] En la ficha de `pqs-abc` el selector ofrece `2 kg · Cargado`, `2 kg · Vacío`, `4 kg · Cargado`, `4 kg · Vacío`; al agregar `4 kg · Vacío`, el mensaje de WhatsApp contiene `- 1 × Extintor portátil asiático PQS-ABC (4 kg · Vacío)`. La ficha muestra "La presentación vacía se vende a distribuidores."
- [ ] Un producto sin capacidades pero con presentaciones ofrece solo `Cargado` y `Vacío`; uno sin ninguna de las dos no muestra selector (como hoy).
- [ ] `estaAbierto` devuelve `false` en un feriado dentro del horario; `proximosDias` salta los feriados; sin feriados todo se comporta como hoy (tests).
- [ ] Ajustes del CMS tiene la lista "Feriados" (fecha y nombre) y el campo "RUC"; con `ruc` vacío el footer no muestra la línea.
- [ ] `npm run build` pasa y `node --test` pasa (52 tests previos más los nuevos).
