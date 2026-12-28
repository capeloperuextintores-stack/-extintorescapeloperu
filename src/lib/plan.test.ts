import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pesosPara, recomendar, type Pesos } from './plan.ts';

const json = (r: string) => JSON.parse(readFileSync(new URL(`../content/${r}.json`, import.meta.url), 'utf8'));
const inicio = json('paginas/inicio');
const caso = (lugar: string, area: number, clases: string[], cocina = 0) =>
  recomendar(clases, pesosPara(inicio.plan_kilos, lugar, area)!, inicio.plan_cocinas[cocina].peso).map((s) => `${s.papel} ${s.peso}`);

test('sin riesgos marcados: solo el del ambiente', () => assert.deepEqual(caso('oficina', 100, []), ['general 6 kg']));

test('almacén con cajas y tableros: PQS y CO2', () => assert.deepEqual(caso('industria', 400, ['A', 'C']), ['general 9 kg', 'electrico 5 kg']));

test('restaurante: PQS para comensales y clase K en la cocina, según su tamaño', () => {
  assert.deepEqual(caso('restaurante', 100, ['K']), ['general 6 kg', 'cocina 6 L']);
  assert.deepEqual(caso('restaurante', 100, ['K'], 1), ['general 6 kg', 'cocina 9 L']);
  assert.deepEqual(caso('restaurante', 100, ['A', 'C', 'K']), ['general 6 kg', 'electrico 2 kg', 'cocina 6 L']);
});

test('hogar: el PQS cubre también los electrodomésticos', () => assert.deepEqual(caso('hogar', 80, ['A', 'B', 'C']), ['general 4 kg']));

test('pesosPara: toma el tramo del área', () => {
  const t: Pesos[] = [{ lugar: 'a', desde: 300, general: '9 kg' }, { lugar: 'a', desde: 0, general: '6 kg' }];
  assert.equal(pesosPara(t, 'a', 299)?.general, '6 kg');
  assert.equal(pesosPara(t, 'a', 300)?.general, '9 kg');
  assert.equal(pesosPara(t, 'b', 300), undefined);
});

test('contenido: cada peso existe en el producto, cada lugar tiene su tramo desde 0 y cada botón su riesgo', () => {
  const caps = (rol: string) => json(`productos/${inicio.plan_productos[rol]}`).capacidades;
  for (const k of inicio.plan_kilos) {
    assert.ok(caps('general').includes(k.general), k.general);
    if (k.electrico) assert.ok(caps('electrico').includes(k.electrico), k.electrico);
  }
  for (const v of inicio.plan_vehiculos) assert.ok(caps('general').includes(v.kilos), v.kilos);
  for (const c of inicio.plan_cocinas) assert.ok(caps('cocina').includes(c.peso), c.peso);
  for (const l of inicio.plan_lugares) {
    if (l.id !== 'vehiculo') assert.ok(pesosPara(inicio.plan_kilos, l.id, 0), l.id);
    for (const p of l.puntos) assert.ok(inicio.plan_riesgos.some((r: { id: string }) => r.id === p.riesgo), p.riesgo);
  }
});
