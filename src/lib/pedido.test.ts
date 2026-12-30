import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agregar, type Item } from './carrito.ts';
import { ajustarLista, enlaceLista, leerEnlace, nuevoNumero, paraEnviar, revisar, type Indice } from './pedido.ts';

const indice: Indice = {
  'producto:pqs': { titulo: 'PQS', href: '/p/', opciones: ['4 kg · Cargado', '6 kg · Cargado'], para: 'final' },
  'producto:vacio': { titulo: 'PQS vacío', href: '/v/', opciones: ['4 kg · Vacío'], para: 'distribuidor' },
  'producto:rodante': { titulo: 'Rodante', href: '/r/', opciones: ['25 kg · Cargado', '25 kg · Vacío'] },
  'producto:co2': { titulo: 'CO2', href: '/c/', opciones: ['2 kg · Cargado'] },
  'servicio:recarga': { titulo: 'Recarga', href: '/s/', opciones: [] },
};
const it = (slug: string, opcion = '', cantidad = 1, tipo: Item['tipo'] = 'producto') => ({ tipo, slug, titulo: 'viejo', opcion, cantidad });
const lista = (...x: ReturnType<typeof it>[]) => x.reduce<Item[]>((a, i) => agregar(a, i), []);

test('revisar: al distribuidor no se le envía el PQS cargado ni lo retirado', () => {
  const l = lista(it('pqs', '4 kg · Cargado'), it('co2', '2 kg · Cargado'), it('ya-no-esta'));
  assert.deepEqual(revisar(l, indice, 'distribuidor').map((r) => r.fuera), ['final', undefined, 'retirado']);
  assert.deepEqual(paraEnviar(revisar(l, indice, 'distribuidor')).map((i) => i.titulo), ['CO2']);
  assert.deepEqual(revisar(lista(it('vacio')), indice, 'final')[0].fuera, 'distribuidor');
});

test('ajustarLista: cambia cargado por vacío según quién compra, y suma si coinciden', () => {
  const l = lista(it('rodante', '25 kg · Cargado', 2), it('rodante', '25 kg · Vacío', 3), it('co2', '2 kg · Cargado'), it('pqs', '4 kg · Cargado'));
  const r = ajustarLista(l, indice, 'distribuidor');
  assert.deepEqual(r.map((i) => [i.slug, i.opcion, i.cantidad]), [['rodante', '25 kg · Vacío', 5], ['co2', '2 kg · Cargado', 1], ['pqs', '4 kg · Cargado', 1]]);
});

test('paraEnviar: avisa si falta la capacidad, no si no hay nada que elegir', () => {
  const r = paraEnviar(revisar(lista(it('pqs'), it('recarga', '', 1, 'servicio')), indice, 'final'));
  assert.deepEqual(r.map((i) => i.opcion), ['por definir', '']);
});

test('enlaceLista → leerEnlace: ida y vuelta, y descarta lo ajeno', () => {
  const l = lista(it('rodante', '25 kg · Vacío', 7), it('recarga', '', 2, 'servicio'));
  const url = enlaceLista('https://x.pe/cotizacion/', l, 'distribuidor');
  const r = leerEnlace(new URL(url).hash, indice)!;
  assert.equal(r.publico, 'distribuidor');
  assert.deepEqual(r.items.map((i) => [i.slug, i.opcion, i.cantidad]), [['rodante', '25 kg · Vacío', 7], ['recarga', '', 2]]);
  const malo = leerEnlace(`#lista&${new URLSearchParams([['i', 'producto:nada:1:'], ['i', 'x:constructor:1:'], ['i', 'producto:co2:99999:<b>hola</b>']])}`, indice)!;
  assert.deepEqual(malo.items.map((i) => [i.titulo, i.opcion, i.cantidad]), [['CO2', '', 999]]);
  for (const h of ['', '#cot-datos', '#lista&', '#lista&i=nada']) assert.equal(leerEnlace(h, indice), null);
});

test('nuevoNumero: día, mes y tres signos', () => {
  assert.equal(nuevoNumero(new Date(2026, 11, 5), () => 0), 'CP-0512-222');
  assert.match(nuevoNumero(), /^CP-\d{4}-[2-9A-HJKMNP-Z]{3}$/);
});

test('leerEnlace: acepta la opción que armó el cotizador del servicio y descarta otras palabras', () => {
  const indice = { 'servicio:recarga': { titulo: 'Recarga', href: '/', opciones: [], detalles: ['CO2', '5 kg', 'Se usaron'] } };
  const leer = (opcion: string) => leerEnlace(new URL(enlaceLista('https://x.pe/', [{ id: '', tipo: 'servicio', slug: 'recarga', titulo: '', opcion, cantidad: 3 }], 'final')).hash, indice)?.items[0].opcion;
  assert.equal(leer('CO2 · 5 kg · Se usaron'), 'CO2 · 5 kg · Se usaron');
  assert.equal(leer('CO2 · gratis'), '');
});
