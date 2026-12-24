import { test } from 'node:test';
import assert from 'node:assert/strict';
import { horaCorta } from './horario.ts';

test('horaCorta: formato de 12 horas', () => {
  const casos = { '18:00': '6 p. m.', '08:30': '8:30 a. m.', '12:00': '12 p. m.', '00:00': '12 a. m.' };
  for (const [hora, esperado] of Object.entries(casos)) assert.equal(horaCorta(hora).replaceAll('\u00a0', ' '), esperado);
});
