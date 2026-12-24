import assert from 'node:assert/strict';
import { test } from 'node:test';
import { estaAbierto, proximosDias } from './horario.ts';

const HORARIO = [
  { dias_semana: [1, 2, 3, 4, 5], desde: '08:30', hasta: '18:00' },
  { dias_semana: [6], desde: '08:30', hasta: '16:00' },
];
// 2026-12-26 es sábado. Las horas llevan el desfase de Lima.
const lima = (texto: string) => new Date(`${texto}:00-05:00`);
const dias = (fechas: Date[]) => fechas.map((f) => f.toLocaleDateString('en-CA', { timeZone: 'America/Lima' }));

test('bordes de apertura y cierre', () => {
  const casos: [string, boolean][] = [
    ['2026-12-24T08:29', false],
    ['2026-12-24T08:30', true],
    ['2026-12-24T17:59', true],
    ['2026-12-24T18:00', false],
    ['2026-12-26T15:59', true],
    ['2026-12-26T16:00', false],
    ['2026-12-27T10:00', false],
  ];
  for (const [momento, abierto] of casos) assert.equal(estaAbierto(HORARIO, lima(momento)), abierto, momento);
});

test('manda el día de Lima y no el de UTC', () => {
  // Domingo 02:00 UTC es sábado 21:00 en Lima; lunes 02:00 UTC es domingo.
  const sabadoNoche = new Date('2026-12-27T02:00:00Z');
  assert.equal(estaAbierto(HORARIO, sabadoNoche), false);
  assert.deepEqual(dias(proximosDias(HORARIO, sabadoNoche, 1)), ['2026-12-28']);
  // Sábado 00:30 UTC es viernes 19:30 en Lima: el sábado sigue por delante.
  assert.deepEqual(dias(proximosDias(HORARIO, new Date('2026-12-26T00:30:00Z'), 1)), ['2026-12-26']);
});

test('próximos días: salta el domingo y cuenta hoy solo antes del cierre', () => {
  assert.deepEqual(dias(proximosDias(HORARIO, lima('2026-12-26T15:59'), 3)), ['2026-12-26', '2026-12-28', '2026-12-29']);
  assert.deepEqual(dias(proximosDias(HORARIO, lima('2026-12-26T16:00'), 2)), ['2026-12-28', '2026-12-29']);
  assert.equal(proximosDias(HORARIO, lima('2026-12-31T09:00'), 10).length, 10);
});

test('horario vacío: cerrado y sin días', () => {
  assert.equal(estaAbierto([], lima('2026-12-24T10:00')), false);
  assert.deepEqual(proximosDias([], lima('2026-12-24T10:00'), 5), []);
});
