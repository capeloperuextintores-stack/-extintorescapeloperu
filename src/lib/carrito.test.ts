import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  agregar,
  cambiarCantidad,
  cambiarOpcion,
  construirMensaje,
  enlaceCotizacion,
  erroresCliente,
  EVENTO,
  guardar,
  leer,
  limitar,
  quitar,
  rucValido,
  serializar,
  type Cliente,
  type Item,
} from './carrito.ts';

const URL_WEB = 'https://www.extintorescapeloperu.com.pe/cotizacion/';
const it = (tipo: Item['tipo'], slug: string, titulo: string, opcion: string, cantidad: number) =>
  ({ tipo, slug, titulo, opcion, cantidad }) as Omit<Item, 'id'>;
const lista = (...xs: Omit<Item, 'id'>[]) => xs.reduce<Item[]>((a, x) => agregar(a, x), []);
const cli = (extra: Partial<Cliente> = {}): Cliente => ({ nombre: '', telefono: '', correo: '', ruc: '', empresa: '', rubro: '', distrito: '', direccion: '', plazo: '', comentario: '', ...extra });

const EJEMPLO = lista(
  it('producto', 'pqs-abc', 'Extintor PQS-ABC', '6 kg', 4),
  it('producto', 'co2-bc', 'Extintor CO2-BC', '10 lb', 2),
  it('servicio', 'recarga', 'Recarga de extintores', 'PQS 6 kg', 10),
);

test('construirMensaje: ejemplo de §5 carácter por carácter', () => {
  const m = construirMensaje(
    EJEMPLO,
    cli({
      nombre: 'Juan Pérez',
      empresa: 'Ferretería Los Andes, 20123456789',
      distrito: 'Independencia',
      comentario: 'Necesitamos la visita esta semana.',
    }),
    URL_WEB,
  );
  assert.equal(
    m,
    [
      'Hola, Extintores Capelo. Quisiera una cotización:',
      '',
      'PRODUCTOS',
      '- 4 × Extintor PQS-ABC (6 kg)',
      '- 2 × Extintor CO2-BC (10 lb)',
      '',
      'SERVICIOS',
      '- 10 × Recarga de extintores (PQS 6 kg)',
      '',
      'Nombre: Juan Pérez',
      'Empresa/RUC: Ferretería Los Andes, 20123456789',
      'Distrito: Independencia',
      'Comentario: Necesitamos la visita esta semana.',
      '',
      'Enviado desde la web: https://www.extintorescapeloperu.com.pe/cotizacion/',
    ].join('\n'),
  );
  assert.ok(!/S\/|\$|precio/i.test(m));
});

test('construirMensaje: omite bloque vacío y su línea en blanco', () => {
  const solo = (t: Item['tipo']) => construirMensaje(EJEMPLO.filter((i) => i.tipo === t), cli({ nombre: 'Ana' }), URL_WEB);
  const s = solo('servicio');
  assert.ok(!s.includes('PRODUCTOS') && s.includes('SERVICIOS'));
  assert.ok(s.startsWith('Hola, Extintores Capelo. Quisiera una cotización:\n\nSERVICIOS\n'));
  const p = solo('producto');
  assert.ok(!p.includes('SERVICIOS') && !p.includes('\n\n\n'));
  assert.ok(p.includes('(10 lb)\n\nNombre: Ana\n\nEnviado'));
});

test('construirMensaje: campos opcionales vacíos o con espacios se omiten', () => {
  const m = construirMensaje(EJEMPLO, cli({ nombre: ' Ana ', empresa: '   ', distrito: '', comentario: ' \n ' }), URL_WEB);
  assert.ok(m.includes('Nombre: Ana\n\nEnviado'));
  assert.ok(!/Empresa|Distrito|Comentario/.test(m));
});

test('construirMensaje: ítem sin opción no lleva paréntesis; comentario conserva saltos', () => {
  const m = construirMensaje(
    lista(it('servicio', 'visita', 'Visita técnica', '', 1)),
    cli({ nombre: 'Ana', comentario: 'Línea 1\nLínea 2' }),
    URL_WEB,
  );
  assert.ok(m.includes('- 1 × Visita técnica\n'));
  assert.ok(!m.includes('()') && !m.includes('Visita técnica ('));
  assert.ok(m.includes('Comentario: Línea 1\nLínea 2\n'));
});

test('agregar: mismo id suma; tope 999; no muta', () => {
  const base = lista(it('producto', 'a', 'A', '6 kg', 2));
  const sumada = agregar(base, it('producto', 'a', 'A', '6 kg', 3));
  assert.equal(sumada.length, 1);
  assert.equal(sumada[0].cantidad, 5);
  assert.equal(base[0].cantidad, 2);
  assert.equal(agregar(lista(it('producto', 'a', 'A', '', 600)), it('producto', 'a', 'A', '', 600))[0].cantidad, 999);
  assert.equal(lista(it('producto', 'a', 'A', 'x', 1), it('producto', 'a', 'A', 'y', 1)).length, 2);
});

test('limitar: entero entre 1 y 999, NaN → 1', () => {
  assert.deepEqual([0, -5, 1000, 2.9, '7', 'abc', NaN, undefined].map(limitar), [1, 1, 999, 2, 7, 1, 1, 1]);
});

test('quitar y cambiarCantidad', () => {
  const l = lista(it('producto', 'a', 'A', '', 1), it('producto', 'b', 'B', '', 1));
  assert.deepEqual(quitar(l, 'producto:a:').map((i) => i.slug), ['b']);
  assert.equal(cambiarCantidad(l, 'producto:b:', 5000)[1].cantidad, 999);
});

test('cambiarOpcion: renombra, y fusiona si la opción ya existe', () => {
  const l = lista(it('producto', 'a', 'A', '6 kg', 2), it('producto', 'a', 'A', '10 kg', 3));
  const r = cambiarOpcion(l, 'producto:a:6 kg', '10 kg');
  assert.equal(r.length, 1);
  assert.deepEqual([r[0].id, r[0].cantidad], ['producto:a:10 kg', 5]);
  const s = cambiarOpcion(l, 'producto:a:6 kg', '20 kg');
  assert.deepEqual(s.map((i) => i.id), ['producto:a:20 kg', 'producto:a:10 kg']);
});

test('leer: datos corruptos o ajenos devuelven estado vacío sin lanzar', () => {
  for (const t of [null, '', '{roto', '[]', 'null', '42', '"x"', '{"items":5}']) {
    assert.deepEqual(leer(t).items, [], String(t));
    assert.equal(leer(t).cliente.nombre, '');
  }
});

test('leer: descarta ítems inválidos, limita cantidad y recorta cliente', () => {
  const e = leer(
    JSON.stringify({
      items: [
        { tipo: 'x', slug: 'a', titulo: 'A', opcion: '', cantidad: 1 },
        { tipo: 'producto', slug: 'Mal Slug', titulo: 'A', opcion: '', cantidad: 1 },
        { tipo: 'producto', slug: 'ok', titulo: '', opcion: '', cantidad: 1 },
        { tipo: 'producto', slug: 'ok', titulo: 'Ok', opcion: 5, cantidad: 1 },
        null,
        { tipo: 'producto', slug: 'ok', titulo: 'Ok', opcion: '6 kg', cantidad: 5000 },
      ],
      cliente: { nombre: 'n'.repeat(200), empresa: 7 },
    }),
  );
  assert.equal(e.items.length, 1);
  assert.deepEqual([e.items[0].id, e.items[0].cantidad], ['producto:ok:6 kg', 999]);
  assert.equal(e.cliente.nombre.length, 80);
  assert.equal(e.cliente.empresa, '');
});

test('serializar → leer es ida y vuelta', () => {
  const estado = { items: EJEMPLO, cliente: cli({ nombre: 'Ana' }) };
  assert.deepEqual(leer(serializar(estado)), estado);
});

test('enlaceCotizacion: wa.me, codificación y límite de 4000', () => {
  const c = cli({ nombre: 'Juan Pérez', comentario: 'a\nb' });
  const ok = enlaceCotizacion('51954150054', EJEMPLO, c, URL_WEB);
  assert.equal(ok.excede, false);
  assert.ok(ok.url.startsWith('https://wa.me/51954150054?text='));
  assert.equal(ok.url, 'https://wa.me/51954150054?text=' + encodeURIComponent(ok.mensaje));
  assert.ok(ok.url.includes('%C3%B3') && ok.url.includes('%0A') && ok.url.includes('%C3%97'));

  const muchos = Array.from({ length: 80 }, (_, i) =>
    it('producto', `producto-${i}`, 'Extintor de polvo químico seco ABC con soporte', '6 kg', 10),
  );
  const largo = enlaceCotizacion('51954150054', lista(...muchos), c, URL_WEB);
  assert.equal(largo.excede, true);
  assert.ok(largo.url.startsWith('https://wa.me/51954150054?text='));
  assert.ok(largo.url.length < 4000 && largo.mensaje.includes('producto-79') === false && largo.mensaje.includes('- 10 ×'));
});

test('guardar: false si localStorage falla, y el evento se emite igual', () => {
  const g = globalThis as Record<string, any>;
  const eventos: string[] = [];
  g.window = { dispatchEvent: (e: Event) => eventos.push(e.type) };
  g.localStorage = { setItem() {} };
  assert.equal(guardar({ items: [], cliente: cli() }), true);
  g.localStorage = { setItem() { throw new Error('lleno'); } };
  assert.equal(guardar({ items: [], cliente: cli() }), false);
  assert.deepEqual(eventos, [EVENTO, EVENTO]);
});

test('construirMensaje: dice quién compra si se indica', () => {
  const item = { id: 'producto:pqs:4 kg · Vacío', tipo: 'producto' as const, slug: 'pqs', titulo: 'PQS', opcion: '4 kg · Vacío', cantidad: 20 };
  const cliente = cli({ nombre: 'Ana' });
  assert.match(construirMensaje([item], cliente, 'https://x.pe/', 'distribuidor'), /\nCompra como: Distribuidor\nNombre: Ana\n/);
  assert.ok(!construirMensaje([item], cliente, 'https://x.pe/').includes('Compra como'));
});

test('rucValido: 11 dígitos, prefijo y dígito de control', () => {
  for (const r of ['20131312955', '20100017491', ' 20 131312955 ', '20-13131295-5']) assert.ok(rucValido(r), r);
  for (const r of ['', '2013131295', '201313129555', '20131312954', '30131312955', '11111111111', 'abcdefghijk']) assert.ok(!rucValido(r), r);
});

test('erroresCliente: al cliente final solo el nombre; al distribuidor, los datos de su empresa', () => {
  assert.deepEqual(erroresCliente(cli({ nombre: 'Ana' }), 'final', true), {});
  assert.deepEqual(Object.keys(erroresCliente(cli(), 'final', true)), ['nombre']);
  // Sin lista, el pedido va escrito en el comentario.
  assert.deepEqual(Object.keys(erroresCliente(cli({ nombre: 'Ana', comentario: ' ' }), 'final', false)), ['comentario']);
  assert.deepEqual(erroresCliente(cli({ nombre: 'Ana', comentario: '3 de 6 kg' }), 'final', false), {});
  assert.deepEqual(Object.keys(erroresCliente(cli(), 'distribuidor', true)), ['nombre', 'ruc', 'empresa', 'rubro', 'distrito']);
  const bueno = cli({ nombre: 'Ana', ruc: '20131312955', empresa: 'Taller SAC', rubro: 'Ferretería', distrito: 'Ica' });
  assert.deepEqual(erroresCliente(bueno, 'distribuidor', true), {});
  assert.deepEqual(Object.keys(erroresCliente(bueno, 'distribuidor', false)), ['comentario']);
  assert.deepEqual(Object.keys(erroresCliente({ ...bueno, rubro: 'Otro' }, 'distribuidor', true)), ['comentario']);
  assert.deepEqual(Object.keys(erroresCliente({ ...bueno, rubro: 'inventado', ruc: '20131312954' }, 'distribuidor', true)), ['ruc', 'rubro']);
});

test('construirMensaje: el distribuidor manda RUC y rubro; el cliente final no', () => {
  const c = cli({ nombre: 'Ana', ruc: '20 131312955', empresa: 'Taller SAC', rubro: 'Ferretería', distrito: 'Ica', comentario: '50 de 6 kg' });
  assert.equal(
    construirMensaje([], c, 'https://x.pe/', 'distribuidor', 'Hola, soy distribuidor: '),
    'Hola, soy distribuidor:\n\nCompra como: Distribuidor\nNombre: Ana\nRazón social: Taller SAC\nRUC: 20131312955\nRubro: Ferretería\nCiudad: Ica\nComentario: 50 de 6 kg\n\nEnviado desde la web: https://x.pe/',
  );
  assert.ok(!/\nRUC|Rubro|Razón/.test(construirMensaje(EJEMPLO, c, URL_WEB, 'final')));
});

test('agregar: pedir dos veces el mismo servicio no lo duplica', () => {
  const l = lista(it('servicio', 'recarga', 'Recarga', '', 1), it('servicio', 'recarga', 'Recarga', '', 1));
  assert.deepEqual(l.map((i) => i.cantidad), [1]);
  assert.equal(agregar(l, it('servicio', 'recarga', 'Recarga', '', 5))[0].cantidad, 5);
});

test('leer: los datos de la persona se olvidan a los 30 días; la lista no', () => {
  const t = JSON.stringify({ items: EJEMPLO, cliente: cli({ nombre: 'Ana' }), numero: 'CP-2812-7KX', guardado: 0 });
  assert.equal(leer(t, 29 * 864e5).cliente.nombre, 'Ana');
  const r = leer(t, 31 * 864e5);
  assert.deepEqual([r.cliente.nombre, r.items.length, r.numero], ['', 3, 'CP-2812-7KX']);
  assert.equal(leer('{"items":[],"numero":"<b>"}').numero, undefined);
});

test('construirMensaje: número de pedido y plazo', () => {
  const m = construirMensaje([], cli({ nombre: 'Ana', plazo: 'Este mes' }), URL_WEB, 'final', undefined, 'CP-2812-7KX');
  assert.ok(m.includes('Pedido: CP-2812-7KX\nCompra como: Cliente final\nNombre: Ana\nLo necesita: Este mes\n'));
});

test('erroresCliente: teléfono y correo son opcionales, pero si se escriben se revisan', () => {
  const con = (x: Partial<Cliente>) => Object.keys(erroresCliente(cli({ nombre: 'Ana', ...x }), 'final', true));
  for (const telefono of ['', '954150054', '954 150 054', '+51 954-150-054', '(01) 5231234', '5231234']) assert.deepEqual(con({ telefono }), [], telefono);
  for (const telefono of ['12345', 'mi número', '95415005499999']) assert.deepEqual(con({ telefono }), ['telefono'], telefono);
  assert.deepEqual(con({ correo: ' ana@empresa.com.pe ' }), []);
  for (const correo of ['ana', 'ana@', 'ana@empresa', 'ana @empresa.com']) assert.deepEqual(con({ correo }), ['correo'], correo);
  const m = construirMensaje([], cli({ nombre: 'Ana', telefono: '954 150 054', correo: 'a@b.pe', direccion: 'Av. Uno 123' }), URL_WEB);
  assert.ok(m.includes('Nombre: Ana\nTeléfono: 954 150 054\nCorreo: a@b.pe\nDirección: Av. Uno 123\n'));
});
