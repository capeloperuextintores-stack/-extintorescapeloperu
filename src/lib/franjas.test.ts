import { test } from 'node:test';
import assert from 'node:assert/strict';
import { franjasDe } from './franjas.ts';

const horario = [
  { dias_semana: [1, 2, 3, 4, 5], desde: '08:30', hasta: '18:00' },
  { dias_semana: [6], desde: '08:30', hasta: '16:00' },
];
const f = (s: string) => new Date(`${s}:00-05:00`);

test('franjas: hoy omite las pasadas y el sábado recorta al cierre', () => {
  const jueves = f('2026-12-24T12:00');
  const manana = 'Mañana (8:30 a 12:30)';
  const tarde = 'Tarde (14:00 a 18:00)';
  // Hoy: se ofrece solo si queda al menos 1 hora para que la franja termine.
  assert.deepEqual(franjasDe(horario, jueves, f('2026-12-24T11:30')), [manana, tarde]);
  assert.deepEqual(franjasDe(horario, jueves, f('2026-12-24T11:31')), [tarde]);
  assert.deepEqual(franjasDe(horario, jueves, f('2026-12-24T17:00')), [tarde]);
  assert.deepEqual(franjasDe(horario, jueves, f('2026-12-24T17:58')), []);
  assert.deepEqual(franjasDe(horario, f('2026-12-26T12:00'), jueves), ['Mañana (8:30 a 12:30)', 'Tarde (14:00 a 16:00)']);
  assert.deepEqual(franjasDe(horario, f('2026-12-27T12:00'), jueves), []);
});
