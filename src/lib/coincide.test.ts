import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coincide, llano, palabrasDe } from './coincide.ts';

const hay = (texto: string, consulta: string) => coincide(llano(texto), palabrasDe(consulta));

test('coincide: sin tildes, en plural y con números enteros', () => {
  assert.ok(hay('Válvula de bronce', 'VALVULAS'));
  assert.ok(hay('Extintor PQS de 6\u00a0kg', 'pqs 6 kg'));
  assert.ok(!hay('Extintor de 16 kg', '6 kg'));
  assert.ok(!hay('Extintor de CO2', 'co2 cono'));
  assert.ok(hay('Cualquiera', '  '));
});
