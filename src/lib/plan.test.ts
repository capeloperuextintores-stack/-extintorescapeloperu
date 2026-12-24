import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { AVISO_PLAN, recomendar } from './plan.ts';

const catalogo = readdirSync(new URL('../content/productos/', import.meta.url)).map((f) => f.replace('.json', ''));
const reglas = [
  { id: 'cocina', clase: 'K', productos: ['acetato-de-potasio-k'] },
  { id: 'electricos', clase: 'C', productos: ['co2-bc', 'co2-bc-ul'] },
  { id: 'combustibles', clase: 'B', productos: ['pqs-abc', 'co2-bc'] },
  { id: 'metales', clase: 'D', productos: ['pqs-abc'] },
];

test('cocina y eléctricos: K y CO2', () => {
  const r = recomendar(['cocina', 'electricos'], reglas, catalogo);
  assert.deepEqual(r.clases, ['K', 'C']);
  assert.deepEqual(r.productos, ['acetato-de-potasio-k', 'co2-bc', 'co2-bc-ul']);
  assert.equal(r.usoGeneral, false);
  assert.equal(r.aviso, AVISO_PLAN);
});

test('sin riesgos: uso general PQS ABC', () => {
  const r = recomendar([], reglas, catalogo);
  assert.equal(r.usoGeneral, true);
  assert.deepEqual(r.clases, ['A', 'B', 'C']);
  assert.deepEqual(r.productos, ['pqs-abc', 'pqs-abc-ul']);
  assert.equal(r.aviso, AVISO_PLAN);
});

test('sin duplicados ni slugs fuera del catálogo', () => {
  const r = recomendar(['electricos', 'combustibles'], reglas, ['co2-bc', 'pqs-abc']);
  assert.deepEqual(r.productos, ['co2-bc', 'pqs-abc']);
});

test('clase D: solo consultar a un técnico', () => {
  const r = recomendar(['metales'], reglas, catalogo);
  assert.deepEqual(r.productos, []);
  assert.equal(r.consultarTecnico, true);
});
