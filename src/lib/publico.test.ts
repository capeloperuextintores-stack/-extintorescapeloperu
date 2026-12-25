import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contarPublico, opcionesDePublico, paraDe, primerosPorPublico, publicosDe, unirOpcion } from './publico.ts';

const p = (id: string, publico?: string[]) => ({ id, data: { publico } });

test('publicosDe: sin marcar lo ven los dos', () => {
  assert.deepEqual(publicosDe({}), ['final', 'distribuidor']);
  assert.deepEqual(publicosDe({ publico: [] }), ['final', 'distribuidor']);
  assert.deepEqual(publicosDe({ publico: ['Distribuidor'] }), ['distribuidor']);
  assert.equal(paraDe(['final']), 'final');
  assert.equal(paraDe(['final', 'distribuidor']), undefined);
});

test('opcionesDePublico: cargado para el cliente final, vacío para el distribuidor', () => {
  const o = ['2 kg · Cargado', '2 kg · Vacío', '4 kg · Cargado', '4 kg · Vacío'];
  assert.deepEqual(opcionesDePublico(o, 'final'), ['2 kg · Cargado', '4 kg · Cargado']);
  assert.deepEqual(opcionesDePublico(o, 'distribuidor'), ['2 kg · Vacío', '4 kg · Vacío']);
  assert.deepEqual(opcionesDePublico(['Cargado'], 'distribuidor'), ['Cargado']);
  assert.deepEqual(opcionesDePublico(['Vacío'], 'final'), ['Vacío']);
  assert.deepEqual(opcionesDePublico([], 'final'), []);
});

test('primerosPorPublico: cuenta aparte para cada público', () => {
  const lista = [p('a', ['Cliente final']), p('b'), p('c', ['Cliente final']), p('d', ['Distribuidor']), p('e')];
  assert.deepEqual(
    primerosPorPublico(lista, 2).map((x) => [x.item.id, x.para]),
    [['a', 'final'], ['b', undefined], ['d', 'distribuidor']],
  );
  assert.equal(contarPublico(lista, 'distribuidor'), 3);
});

test('unirOpcion omite lo vacío', () => {
  assert.equal(unirOpcion('4 kg', 'Vacío'), '4 kg · Vacío');
  assert.equal(unirOpcion('', 'Vacío'), 'Vacío');
});
