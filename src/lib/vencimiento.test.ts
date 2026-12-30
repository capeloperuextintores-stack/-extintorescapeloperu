import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular, calendario, enGoogle, vence, haceMeses, enPalabras } from './vencimiento.ts';

test('vence: un año después, también el 29 de febrero', () => {
  assert.equal(vence('2026-03-10'), '2027-03-10');
  assert.equal(vence('2028-02-29'), '2029-02-28');
  assert.equal(vence('2024-02-29', 5), '2029-02-28');
});

test('calcular: al día, por vencer, vencido y fechas imposibles', () => {
  const hoy = '2026-12-28';
  assert.deepEqual(calcular('2026-06-20', hoy), { vence: '2027-06-20', vencido: false, aviso: '2027-06-05' });
  assert.deepEqual(calcular('2026-01-05', hoy), { vence: '2027-01-05', vencido: false, aviso: '2026-12-29' });
  assert.deepEqual(calcular('2025-12-28', hoy), { vence: hoy, vencido: false, aviso: hoy }); // vence hoy: aún vale
  assert.deepEqual(calcular('2025-12-27', hoy), { vence: '2026-12-27', vencido: true });
  for (const f of ['', '2027-01-01', '1999-01-01']) assert.ok('error' in calcular(f, hoy), f);
});

test('calcular: con cinco años, el plazo de la prueba hidrostática', () => {
  assert.deepEqual(calcular('2022-06-20', '2026-12-28', 5), { vence: '2027-06-20', vencido: false, aviso: '2027-06-05' });
  assert.deepEqual(calcular('2021-12-27', '2026-12-28', 5), { vence: '2026-12-27', vencido: true });
});

test('enPalabras: días hasta un año; después, años y meses', () => {
  assert.deepEqual([1, 45, 365, 366, 400, 731, 1460].map(enPalabras), ['1 día', '45 días', '365 días', '1 año', '1 año y 1 mes', '2 años', '3 años y 11 meses']);
});

test('calendario: evento de todo el día con las comas protegidas', () => {
  const c = calendario('2027-06-05', 'Extintor, por vencer', 'Uno\nDos');
  assert.match(c, /DTSTART;VALUE=DATE:20270605\r\nDTEND;VALUE=DATE:20270606\r\n/);
  assert.match(c, /SUMMARY:Extintor\\, por vencer\r\n/);
  assert.match(c, /DESCRIPTION:Uno\\nDos\r\n/);
  assert.match(enGoogle('2027-06-05', 'a', 'b'), /dates=20270605%2F20270606/);
});

test('haceMeses: cruza el año y se queda en el último día de los meses cortos', () => {
  assert.equal(haceMeses('2026-12-30', 6), '2026-06-30');
  assert.equal(haceMeses('2027-01-15', 3), '2026-10-15');
  assert.equal(haceMeses('2026-12-31', 6), '2026-06-30');
  assert.equal(haceMeses('2027-03-30', 13), '2026-02-28');
});
