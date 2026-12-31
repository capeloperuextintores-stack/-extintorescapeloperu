import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import {
  agruparEspecificaciones,
  detallesProducto,
  agruparPorCategoria,
  fichaCorta,
  indiceCotizacion,
  megaMenuProductos,
  megaMenuServicios,
  lineaTarjeta,
  partesTitulo,
  seccionesDescripcion,
  modelosPorFamilia,
  opcionesProducto,
  tallas,
  ordenar,
  productosPortada,
  partesServicio,
  partirNombre,
  puntosIncluye,
  rotuloIncluye,
  relacionados,
  sinModelos,
} from './catalogo.ts';

const cat = (id: string, titulo: string, orden?: number) => ({ id, data: { titulo, orden } });
const prod = (id: string, categoria: string, extra = {}) => ({
  id,
  data: { titulo: `Prod ${id}`, categoria: { id: categoria }, ...extra },
});
const serv = (id: string, grupo: string, extra = {}) => ({ id, data: { titulo: `Serv ${id}`, grupo, ...extra } });

test('ordenar: por orden, sin orden al final, luego por título', () => {
  const r = ordenar([cat('d', 'Zeta'), cat('c', 'Ñu'), cat('b', 'Beta', 2), cat('a', 'Alfa', 1), cat('e', 'Ala')]);
  assert.deepEqual(r.map((e) => e.id), ['a', 'b', 'e', 'c', 'd']);
});

test('agruparPorCategoria: incluye categorías vacías y lanza si falta la categoría', () => {
  const cats = [cat('x', 'X', 1), cat('y', 'Y', 2)];
  const m = agruparPorCategoria(cats, [prod('p1', 'x')]);
  assert.deepEqual([...m.keys()], ['x', 'y']);
  assert.equal(m.get('y')!.length, 0);
  assert.throws(
    () => agruparPorCategoria(cats, [prod('p2', 'no-existe')]),
    { message: 'Producto "p2" apunta a la categoría "no-existe", que no existe' },
  );
});

test('megaMenuProductos: títulos enlazados, solo en_menu, titulo_corto como respaldo', () => {
  const m = megaMenuProductos(
    [cat('x', 'X', 1)],
    [prod('a', 'x', { en_menu: true, titulo_corto: 'A', orden: 1 }), prod('b', 'x', { en_menu: true, orden: 2 }), prod('c', 'x')],
  );
  assert.deepEqual(m.columnas, [
    {
      titulo: 'X',
      href: '/productos/x/',
      enlaces: [
        { texto: 'A', href: '/productos/x/a/' },
        { texto: 'Prod b', href: '/productos/x/b/' },
      ],
    },
  ]);
  assert.deepEqual(m.verTodos, { texto: 'Ver todos los productos', href: '/productos/' });
});

test('megaMenuProductos: como mucho 8 productos por columna', () => {
  const diez = Array.from({ length: 10 }, (_, i) => prod(`p${i}`, 'x', { en_menu: true, orden: i }));
  const enlaces = megaMenuProductos([cat('x', 'X')], diez).columnas[0].enlaces;
  assert.equal(enlaces.length, 8);
  assert.equal(enlaces[7].href, '/productos/x/p7/');
});

test('productosPortada: destacados primero por orden, sin repetir, tope n (12 por defecto)', () => {
  const lista = [
    prod('a', 'x', { orden: 1 }),
    prod('b', 'x', { orden: 2, destacado: false }),
    prod('c', 'x', { orden: 4, destacado: true }),
    prod('d', 'x', { orden: 3, destacado: true }),
  ];
  assert.deepEqual(productosPortada(lista).map((p) => p.id), ['d', 'c', 'a', 'b']);
  assert.deepEqual(productosPortada(lista, 3).map((p) => p.id), ['d', 'c', 'a']);
  assert.equal(productosPortada(Array.from({ length: 15 }, (_, i) => prod(`p${i}`, 'x'))).length, 12);
});

test('megaMenuServicios: omite columnas vacías y sigue el orden del enum', () => {
  const m = megaMenuServicios([
    serv('c1', 'Capacitaciones', { en_menu: true }),
    serv('m1', 'Mantenimiento', { en_menu: true }),
    serv('i1', 'Instalaciones'),
  ]);
  assert.deepEqual(m.columnas.map((c) => c.titulo), ['Mantenimiento', 'Capacitaciones']);
  assert.equal(m.columnas[0].href, undefined);
  assert.equal(m.verTodos.href, '/servicios/');
});

test('relacionados: primero los de la misma clave, sin el actual', () => {
  const todos = [serv('a', 'M', { orden: 1 }), serv('b', 'C', { orden: 2 }), serv('c', 'M', { orden: 3 }), serv('d', 'C', { orden: 4 })];
  assert.deepEqual(relacionados(todos[0], todos).map((e) => e.id), ['c', 'b', 'd']);
  assert.deepEqual(relacionados(todos[0], todos, 1).map((e) => e.id), ['c']);
});

test('agruparEspecificaciones: sin grupo primero y luego grupos por aparición', () => {
  const f = (nombre: string, grupo?: string) => ({ nombre, valor: 'v', grupo });
  const r = agruparEspecificaciones([f('a', '4 kg'), f('b'), f('c', '2 kg'), f('d', '4 kg')]);
  assert.deepEqual(r.map((g) => [g.grupo, g.filas.map((x) => x.nombre)]), [
    [undefined, ['b']],
    ['4 kg', ['a', 'd']],
    ['2 kg', ['c']],
  ]);
});

test('detallesProducto: completa con los campos sin repetir lo que ya dicen las especificaciones', () => {
  const ver = (d: Parameters<typeof detallesProducto>[0]) => detallesProducto(d).map((f) => `${f.nombre}: ${f.valor}`);
  assert.deepEqual(ver({ tipo: 'Portátil', agente: 'PQS', origen: 'Americano', certificacion: 'UL' }), [
    'Tipo: Extintor portátil', 'Agente: Polvo químico seco (PQS)', 'Origen: Americano', 'Certificación: UL',
  ]);
  assert.deepEqual(
    ver({ tipo: 'Accesorio', agente: 'No aplica', origen: 'Asiático', certificacion: 'Sin certificación', especificaciones: [{ nombre: 'Procedencia', valor: 'China' }, { grupo: '2 kg', nombre: 'Peso', valor: '1 kg' }] }),
    ['Procedencia: China'],
  );
  assert.deepEqual(ver({ tipo: 'Señalización' }), []);
});

test('indiceCotizacion: producto con 2 capacidades y servicio sin opciones', () => {
  const idx = indiceCotizacion(
    [prod('pqs', 'extintores', { capacidades: ['6 kg', '10 kg'] }), prod('sin', 'extintores')],
    [serv('recarga', 'Mantenimiento')],
  );
  assert.deepEqual(idx['producto:pqs'], {
    titulo: 'Prod pqs',
    href: '/productos/extintores/pqs/',
    opciones: ['6 kg', '10 kg'],
  });
  assert.deepEqual(idx['producto:sin'].opciones, []);
  assert.deepEqual(idx['servicio:recarga'], { titulo: 'Serv recarga', href: '/servicios/recarga/', opciones: [] });
  assert.equal(Object.keys(idx).length, 3);
});

test('opcionesProducto: cruza ambas listas o devuelve la que haya', () => {
  const pres = ['Cargado', 'Vacío'];
  assert.deepEqual(opcionesProducto(['2 kg', '4 kg'], pres), ['2 kg · Cargado', '2 kg · Vacío', '4 kg · Cargado', '4 kg · Vacío']);
  assert.deepEqual(opcionesProducto(['2 kg']), ['2 kg']);
  assert.deepEqual(opcionesProducto(undefined, pres), pres);
  assert.deepEqual(opcionesProducto(), []);
  // Rodante de acero inoxidable: el agente va dentro de la capacidad.
  assert.deepEqual(opcionesProducto(['50 L · Espuma'], pres), ['50 L · Espuma · Cargado', '50 L · Espuma · Vacío']);
});

test('indiceCotizacion: las opciones incluyen la presentación', () => {
  const idx = indiceCotizacion([prod('pqs', 'x', { capacidades: ['6 kg'], presentaciones: ['Vacío'] })], []);
  assert.deepEqual(idx['producto:pqs'].opciones, ['6 kg · Vacío']);
});

const json = (ruta: string) => JSON.parse(readFileSync(new URL(`../content/${ruta}.json`, import.meta.url), 'utf8'));

test('tallas: medidas únicas y ordenadas, con la unidad una sola vez', () => {
  assert.equal(tallas(['12 kg', '1 kg', '2 kg']), '1 · 2 · 12 kg');
  assert.equal(tallas(['6 L (1.5 gal)', '9 L (2.5 gal)']), '6 · 9 L');
  assert.equal(tallas(['Cono de PVC de 45 cm (18")', 'Cono retráctil de 45 cm', 'Cono de PVC de 90 cm (36")', 'Barra, de 1.30 a 2.30 m']), '45 · 90 cm');
  assert.equal(tallas(['Gabinete para extintor de 9 y 12 kg', 'Gabinete para extintor de 6 kg']), '6 · 9 · 12 kg');
  assert.equal(tallas(['Botiquín de 20 × 30 cm', 'Botiquín de 18 × 24 cm']), '18 × 24 · 20 × 30 cm');
  assert.equal(tallas(['Manguera de 2.5" × 30 m', 'Manguera de 1.5" × 30 m']), '1.5" · 2.5"');
  assert.equal(tallas(['De piso', 'Rosca M10 con O-ring']), '');
  assert.equal(tallas([]), '');
});

test('lineaTarjeta: solo lo que el nombre no dice', () => {
  const pqs = { nombre: 'Extintor PQS ABC asiático', origen: 'Asiático', agente: 'PQS', medidas: '1 · 2 · 4 · 6 · 9 · 12 kg', accesorios: true };
  assert.equal(lineaTarjeta({ ...pqs, presentacion: 'Cargado' }), 'Cargado · 1 a 12 kg');
  assert.equal(lineaTarjeta({ ...pqs, presentacion: 'Vacío' }), 'Vacío, con accesorios · 1 a 12 kg');
  assert.equal(lineaTarjeta({ nombre: 'Extintor clase K', origen: 'Americano', agente: 'Acetato de potasio', presentacion: 'Cargado' }), 'Acetato de potasio · Americano · Cargado');
  const botella = { nombre: 'Rodante con botella impulsora', origen: 'Asiático', agente: 'PQS', medidas: '25 · 50 kg', accesorios: true };
  assert.equal(lineaTarjeta({ ...botella, presentacion: 'Cargado' }), 'Asiático · Cargado con PQS ABC · 25 y 50 kg');
  assert.equal(lineaTarjeta({ ...botella, presentacion: 'Vacío' }), 'Asiático · Vacío, con accesorios · 25 y 50 kg');
  assert.equal(lineaTarjeta({ nombre: 'Extintor de halotrón', origen: 'Americano', agente: 'Halotron', presentacion: 'Cargado' }), 'Americano · Cargado');
  assert.equal(lineaTarjeta({ nombre: 'Bola' }), '');
});

test('fichaCorta: hasta 3 datos reales; lo que falta no sale', () => {
  assert.deepEqual(fichaCorta(json('productos/pqs-abc')), [
    { nombre: 'Capacidad', valor: '1 kg · 2 kg · 4 kg · 6 kg · 9 kg · 12 kg' },
    { nombre: 'Agente', valor: 'PQS' },
    { nombre: 'Presentación', valor: 'Cargado' },
  ]);
  assert.deepEqual(fichaCorta({ presentaciones: ['Cargado', 'Vacío'] }), [{ nombre: 'Presentación', valor: 'Cargado / Vacío' }]);
  assert.deepEqual(fichaCorta(json('productos/manometros')), []);
  assert.deepEqual(fichaCorta({ agente: 'No aplica', origen: 'Nacional', capacidades: [] }), [
    { nombre: 'Origen', valor: 'Nacional' },
  ]);
  assert.deepEqual(fichaCorta({ tipo: 'Accesorio', capacidades: ['De piso'], origen: 'No aplica' }), []);
});

test('puntosIncluye: primeros ítems de la primera lista, sin inventar', () => {
  assert.deepEqual(puntosIncluye(json('servicios/instalacion-de-senales-de-seguridad').descripcion), [
    'Ubicación de extintores y equipos contra incendio',
    'Evacuación y salida',
    'Advertencia de riesgos',
  ]);
  assert.deepEqual(puntosIncluye('Sin lista.\n\n**Duración:** 1 h.'), []);
  assert.deepEqual(puntosIncluye(undefined), []);
  assert.deepEqual(puntosIncluye('- **Uno**.\r\n- Dos\r\n\r\n- Otra lista'), ['Uno', 'Dos']);
});

test('rotuloIncluye: el título de la primera lista', () => {
  assert.equal(rotuloIncluye(json('servicios/recarga-de-extintores').descripcion), 'Incluye');
  assert.equal(rotuloIncluye(json('servicios/primeros-auxilios').descripcion), 'Temas');
  assert.equal(rotuloIncluye('## Tipos:\r\n\r\n- Uno'), 'Tipos');
  assert.equal(rotuloIncluye('Texto suelto.\n\n- Uno'), 'Incluye');
  assert.equal(rotuloIncluye(undefined), 'Incluye');
});

test('familias: los modelos salen del catálogo general y la familia la ve quien compra alguno', () => {
  const lista = [
    prod('madre', 'x', { publico: ['Cliente final'] }),
    prod('m1', 'x', { familia: { id: 'madre' }, publico: ['Distribuidor'], orden: 2 }),
    prod('m2', 'x', { familia: { id: 'madre' }, publico: ['Cliente final'], orden: 1 }),
    prod('solo', 'x', { publico: ['Distribuidor'] }),
  ];
  assert.deepEqual(modelosPorFamilia(lista).get('madre')!.map((p) => p.id), ['m2', 'm1']);
  const generales = sinModelos(lista);
  assert.deepEqual(generales.map((p) => p.id), ['madre', 'solo']);
  assert.deepEqual([...(generales[0].data as { publico?: string[] }).publico!].sort(), ['Cliente final', 'Distribuidor']);
  assert.deepEqual(relacionados(lista[1], lista, 1).map((p) => p.id), ['m2']);
});

test('familias: una elección equivocada en el panel no detiene la web', () => {
  const f = (id: string, familia?: string) => prod(id, 'x', familia ? { familia: { id: familia } } : {});
  const lista = [f('a'), f('b', 'a'), f('nieto', 'b'), f('huerfano', 'borrado'), f('solo', 'solo'), f('c1', 'c2'), f('c2', 'c1')];
  assert.deepEqual(modelosPorFamilia(lista).get('a')!.map((p) => p.id), ['b', 'nieto']);
  assert.deepEqual(sinModelos(lista).map((p) => p.id), ['a', 'huerfano', 'solo', 'c1', 'c2']);
});

test('partirNombre: el último nombre lleva su enlace', () => {
  assert.deepEqual(partirNombre('Luces de emergencia'), ['Luces', 'de emergencia']);
  assert.deepEqual(partirNombre('Mantenimiento y recarga'), ['Mantenimiento', 'y recarga']);
  assert.deepEqual(partirNombre('Uso y manejo de extintores'), ['Uso y manejo', 'de extintores']);
  assert.deepEqual(partirNombre('Recarga'), ['', 'Recarga']);
});

test('partesServicio: no pierde nada de la descripción', () => {
  const r = partesServicio(json('servicios/recarga-de-extintores').descripcion);
  assert.deepEqual(r.datos.map((d) => d.titulo), ['Plazo']);
  const u = partesServicio('Curso.\n\n**Temas**\n\n- Uno\n\n![Práctica](/x.jpg)\n\n**Objetivos**\n\n- Prevenir incendios.');
  assert.deepEqual(u.datos.map((d) => d.titulo), ['Objetivos']);
  assert.match(u.datos[0].texto, /^- Prevenir incendios/);
  assert.equal(r.datos[0].texto, 'De 30 min a 1 h de trabajo por extintor. Con el recojo y la entrega, 1 o 2 días hábiles.');
  assert.ok(u.foto?.imagen);
  assert.deepEqual(r.sueltos, []);
  const g = partesServicio('Entrada.\n\n**Tipos**\n\n- Uno\n\n**Costo:** aparte.\n\nVea [algo](/x/).\n\n**Nota** en negrita.');
  assert.deepEqual(g, { intro: 'Entrada.', foto: undefined, datos: [{ titulo: 'Costo', texto: 'Aparte.' }], sueltos: ['Vea [algo](/x/).', '**Nota** en negrita.'] });
  assert.deepEqual(partesServicio('Solo un párrafo.').sueltos, ['Solo un párrafo.']);
  assert.deepEqual(partesServicio(undefined), { intro: '', foto: undefined, datos: [], sueltos: [] });
});

test('partesTitulo: no pierde palabras y resalta cuál es', () => {
  const p = (t: string) => Object.values(partesTitulo(t));
  assert.deepEqual(p('Extintor Amerex de CO2 de 10 libras, con certificación UL'), ['Extintor Amerex de CO2', 'de 10 libras', 'con certificación UL']);
  assert.deepEqual(p('Extintor portátil asiático cargado con polvo químico seco ABC'), ['Extintor portátil', 'asiático', 'cargado con polvo químico seco ABC']);
  assert.deepEqual(p('Extintor portátil de acero inoxidable vacío, incluye accesorios'), ['Extintor portátil', 'de acero inoxidable', 'vacío, incluye accesorios']);
  assert.deepEqual(p('Extintores PQS vacíos para distribuidores'), ['Extintores PQS vacíos', 'para distribuidores', '']);
  assert.deepEqual(p('Extintor PQS vacío de 1 kg, con soporte de pared'), ['Extintor PQS vacío', 'de 1 kg', 'con soporte de pared']);
  assert.deepEqual(p('Manta ignífuga'), ['Manta', 'ignífuga', '']);
  for (const f of readdirSync('src/content/productos')) {
    const d = json(`productos/${f.slice(0, -5)}`);
    for (const t of [d.titulo, d.titulo_cliente, d.titulo_distribuidor].filter(Boolean)) {
      const r = partesTitulo(t);
      assert.equal(Object.values(r).filter(Boolean).join(' '), t.replace(', ' + r.cola, ' ' + r.cola), t);
      assert.ok(r.inicio && r.acento, t);
    }
  }
});

test('seccionesDescripcion: separa la entrada de cada subtítulo', () => {
  assert.deepEqual(seccionesDescripcion('Entrada.\n\n## Usos\n\n- Uno\n\n## Cuidado\n\nTexto.'), { intro: 'Entrada.', secciones: [{ titulo: 'Usos', texto: '- Uno' }, { titulo: 'Cuidado', texto: 'Texto.' }] });
  assert.deepEqual(seccionesDescripcion(), { intro: '', secciones: [] });
});
