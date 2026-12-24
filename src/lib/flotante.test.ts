import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mostrarFlotante } from './flotante.ts';

test('se oculta al bajar y vuelve al subir, arriba y cerca del final', () => {
  assert.equal(mostrarFlotante(500, 400, 3000, true), false);
  assert.equal(mostrarFlotante(400, 500, 3000, false), true);
  assert.equal(mostrarFlotante(500, 500, 3000, false), false);
  assert.equal(mostrarFlotante(2950, 2800, 3000, false), true);
  assert.equal(mostrarFlotante(0, 0, 3000, false), true);
});
