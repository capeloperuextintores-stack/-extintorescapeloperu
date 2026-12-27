import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marcasDelMes, mensajeRevision, mesDe } from './revision.ts';

const puntos = ['a', 'b', 'c'];
test('las marcas valen este mes y para puntos que existen', () => {
  const g = JSON.stringify({ mes: '2026-12', marcas: ['c', 'a', 'borrado'] });
  assert.equal(mesDe('2026-12-27'), '2026-12');
  assert.deepEqual(marcasDelMes(g, '2026-12', puntos), ['a', 'c']);
  assert.deepEqual(marcasDelMes(g, '2027-01', puntos), []);
  for (const malo of [null, '', '{', 'null', '{"mes":"2026-12"}']) assert.deepEqual(marcasDelMes(malo, '2026-12', puntos), []);
});
test('el mensaje nombra lo que falta solo si quedó a medias', () => {
  assert.match(mensajeRevision(puntos, ['a']), /ayuda con esto:\n- b\n- c$/);
  assert.match(mensajeRevision(puntos, []), /tengo una consulta/);
  assert.match(mensajeRevision(puntos, puntos), /tengo una consulta/);
});
