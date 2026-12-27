import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexar, minutosLectura, paraPortada, partirCuerpo, publicado, relacionadas, tieneMarca } from './blog.ts';

test('publicado: oculta borradores y fechas futuras, con la hora de Lima', () => {
  const fecha = new Date('2026-12-15');
  assert.equal(publicado({ fecha }, new Date('2026-12-15T05:00:00Z')), true);
  assert.equal(publicado({ fecha }, new Date('2026-12-15T04:59:00Z')), false); // en Lima aún es 14
  assert.equal(publicado({ fecha, borrador: true }, new Date('2027-01-01')), false);
});

test('la marca de pasos se reconoce con espacios, escapada y con CRLF', () => {
  for (const m of ['[[pasos]]', '  [[pasos]] ', '\\[\\[pasos\\]\\]', '\\[\\[pasos]]', '[[Pasos]]']) {
    for (const s of ['\n', '\r\n']) {
      const cuerpo = ['uno', '', m, '', 'dos'].join(s);
      assert.ok(tieneMarca(cuerpo, 'pasos'), m);
      const partes = partirCuerpo(cuerpo, ['pasos']).map((p) => ('texto' in p ? p.texto.trim() : `<${p.bloque}>`));
      assert.deepEqual(partes, ['uno', '<pasos>', 'dos']);
    }
  }
  assert.equal(tieneMarca('vea los [[pasos]] abajo', 'pasos'), false);
  assert.equal(tieneMarca('[[lista]]', 'pasos'), false);
  assert.deepEqual(partirCuerpo('solo texto', []), [{ texto: 'solo texto' }]);
  // Sin marca van al final; repetida o sin datos no sale.
  assert.deepEqual(partirCuerpo('a\n[[lista]]\n[[lista]]\n[[pasos]]', ['lista']).map((p) => ('texto' in p ? p.texto.trim() : p.bloque)), ['a', 'lista']);
  assert.deepEqual(partirCuerpo('a', ['pasos', 'lista']), [{ texto: 'a' }, { bloque: 'pasos' }, { bloque: 'lista' }]);
});

test('indexar: ids sin tildes, únicos y con el texto limpio', () => {
  const usados = new Set<string>();
  const r = indexar('<h2>¿A qué <em>distancia</em>?</h2><p>x</p><h2>Pasos</h2>', usados);
  assert.deepEqual(r.indice, [{ id: 'a-que-distancia', texto: '¿A qué distancia?' }, { id: 'pasos', texto: 'Pasos' }]);
  assert.match(r.html, /<h2 id="a-que-distancia">/);
  assert.equal(indexar('<h2>Pasos</h2>', usados).indice[0].id, 'pasos-2');
});

test('minutosLectura: nunca menos de 1', () => {
  assert.equal(minutosLectura('hola'), 1);
  assert.equal(minutosLectura('a '.repeat(600)), 3);
});

test('paraPortada: importantes primero, luego recientes, y no cambia la lista original', () => {
  const p = (id: string, dia: string, destacado?: boolean) => ({ id, data: { fecha: new Date(dia), destacado } });
  const lista = [p('viejo', '2026-01-01', true), p('medio', '2026-02-01'), p('nuevo', '2026-03-01', false)];
  assert.deepEqual(paraPortada(lista, 2).map((x) => x.id), ['viejo', 'nuevo']);
  assert.equal(lista[0].id, 'viejo');
  assert.equal(paraPortada(lista, 9).length, 3);
});

test('relacionadas: mismo tema primero, sin repetir la propia', () => {
  const p = (id: string, dia: string, tema?: string) => ({ id, data: { fecha: new Date(dia), tema } });
  const lista = [p('a', '2026-01-01', 'Uso'), p('b', '2026-04-01', 'Otro'), p('c', '2026-02-01', 'Uso'), p('d', '2026-03-01')];
  assert.deepEqual(relacionadas(lista[0], lista, 3).map((x) => x.id), ['c', 'b', 'd']);
  assert.deepEqual(relacionadas(lista[3], lista, 2).map((x) => x.id), ['b', 'c']); // sin tema: las recientes
});
