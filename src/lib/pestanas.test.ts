import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destino } from './pestanas.ts';

test('flechas dan la vuelta, Home y End van a los extremos', () => {
  assert.equal(destino('ArrowRight', 2, 3), 0);
  assert.equal(destino('ArrowLeft', 0, 3), 2);
  assert.equal(destino('Home', 2, 3), 0);
  assert.equal(destino('End', 0, 3), 2);
  assert.equal(destino('Enter', 1, 3), null);
});
