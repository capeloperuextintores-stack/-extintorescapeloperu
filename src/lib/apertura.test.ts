import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fechaLima, proximaApertura } from './horario.ts';

const horario = [
  { dias_semana: [1, 2, 3, 4, 5], desde: '08:30', hasta: '18:00' },
  { dias_semana: [6], desde: '09:00', hasta: '16:00' },
];
const abre = (s: string, feriados: string[] = []) => {
  const r = proximaApertura(horario, new Date(`${s}:00-05:00`), feriados);
  return r && `${fechaLima(r.fecha)} ${r.desde}`;
};

test('próxima apertura: antes de abrir es hoy; después, el siguiente día con atención', () => {
  assert.equal(abre('2026-12-28T07:00'), '2026-12-28 08:30');
  assert.equal(abre('2026-12-28T20:00'), '2026-12-29 08:30');
  assert.equal(abre('2026-12-25T20:00'), '2026-12-26 09:00');
  assert.equal(abre('2026-12-27T11:00'), '2026-12-28 08:30');
  assert.equal(abre('2026-12-31T19:00', ['2027-01-01']), '2027-01-02 09:00');
  assert.equal(proximaApertura([], new Date()), undefined);
});
