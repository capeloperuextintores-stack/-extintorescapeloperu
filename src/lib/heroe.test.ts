import assert from 'node:assert/strict';
import { test } from 'node:test';
import { direccionDeslizo, mensajeOpcion } from './heroe.ts';

test('el mensaje lleva el tema y la opción', () => {
  assert.equal(mensajeOpcion('Hola.', 'Recarga', 'Ya lo usé'), 'Hola. Recarga: ya lo usé');
});

test('deslizar: umbral de 48 px y solo en horizontal', () => {
  assert.equal(direccionDeslizo(-60, 10), 1);
  assert.equal(direccionDeslizo(60, 10), -1);
  assert.equal(direccionDeslizo(-47, 0), 0);
  assert.equal(direccionDeslizo(-60, 90), 0);
});
