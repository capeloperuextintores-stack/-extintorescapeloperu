import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conFichas, direccionDeslizo, mensajeOpcion, textoClases } from './heroe.ts';

test('el mensaje lleva el tema y la opción', () => {
  assert.equal(mensajeOpcion('Hola.', 'Recarga', 'Ya lo usé'), 'Hola. Recarga: ya lo usé');
});

test('deslizar: umbral de 48 px y solo en horizontal', () => {
  assert.equal(direccionDeslizo(-60, 10), 1);
  assert.equal(direccionDeslizo(60, 10), -1);
  assert.equal(direccionDeslizo(-47, 0), 0);
  assert.equal(direccionDeslizo(-60, 90), 0);
});

test('fichas: solo con dos o más opciones y todas con foto', () => {
  assert.equal(conFichas([{ imagen: 'a' }, { imagen: 'b' }]), true);
  assert.equal(conFichas([{ imagen: 'a' }]), false);
  assert.equal(conFichas([{ imagen: 'a' }, {}]), false);
  assert.equal(conFichas([]), false);
});

test('texto accesible de las clases de fuego', () => {
  assert.equal(textoClases(['A', 'B', 'C']), 'Clases de fuego A, B y C');
  assert.equal(textoClases(['K']), 'Clase de fuego K');
  assert.equal(textoClases([]), '');
});
