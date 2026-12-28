import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numerosPagina, paginaValida } from './paginas.ts';

test('numerosPagina', () => {
  assert.deepEqual(numerosPagina(1, 1), [1]);
  assert.deepEqual(numerosPagina(3, 2), [1, 2, 3]);
  assert.deepEqual(numerosPagina(10, 1), [1, 2, 0, 10]);
  assert.deepEqual(numerosPagina(10, 5), [1, 0, 4, 5, 6, 0, 10]);
  assert.deepEqual(numerosPagina(10, 4), [1, 2, 3, 4, 5, 0, 10]);
  assert.deepEqual(numerosPagina(10, 10), [1, 0, 9, 10]);
});
test('paginaValida: una dirección mal escrita no rompe la lista', () => {
  for (const [p, r] of [[null, 1], ['abc', 1], ['-3', 1], ['2', 2], ['99', 4], ['2.7', 2]] as const) assert.equal(paginaValida(p, 4), r);
  assert.equal(paginaValida('3', 0), 1);
});
