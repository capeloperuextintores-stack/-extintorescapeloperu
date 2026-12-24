import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agregarSugeridos } from './plan-envio.ts';

test('agrega con una unidad y no duplica ni incrementa', () => {
  const k = { slug: 'acetato-de-potasio-k', titulo: 'Acetato K', opcion: '6 L' };
  const una = agregarSugeridos([], [k]);
  assert.equal(una.length, 1);
  assert.equal(una[0].cantidad, 1);
  assert.deepEqual(agregarSugeridos(una, [k]), una);
});
