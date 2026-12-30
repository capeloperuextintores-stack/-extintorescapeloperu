import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buscarEn, type Hallazgo } from './hallazgos.ts';

const lista: Hallazgo[] = [
  { t: 'Mangueras', h: '/a/', g: 'Producto', b: 'mangueras para valvula' },
  { t: 'Válvulas', h: '/b/', g: 'Producto', b: 'valvulas', p: 'distribuidor' },
  { t: 'Válvula angular', h: '/c/', g: 'Producto', b: 'valvula angular bronce' },
];

test('buscarEn: el nombre va primero y cada público ve lo suyo', () => {
  assert.deepEqual(buscarEn(lista, 'válvulas', 'final').map((x) => x.h), ['/c/', '/a/']);
  assert.deepEqual(buscarEn(lista, 'valvulas', 'distribuidor').map((x) => x.h), ['/b/', '/c/', '/a/']);
});

test('buscarEn: vacío no trae nada y respeta el tope', () => {
  assert.deepEqual(buscarEn(lista, '  ', 'final'), []);
  assert.equal(buscarEn(lista, 'valvula', 'distribuidor', 1).length, 1);
});
