import assert from 'node:assert/strict';
import { test } from 'node:test';
import { enlaceWhatsApp } from './sitio.ts';

test('enlaceWhatsApp codifica el texto', () => {
  assert.equal(
    enlaceWhatsApp('51954150054', 'Hola, Extintores Capelo. Quisiera información.'),
    'https://wa.me/51954150054?text=Hola%2C%20Extintores%20Capelo.%20Quisiera%20informaci%C3%B3n.',
  );
});
