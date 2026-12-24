import type { Tramo } from './horario.ts';

const FRANJAS = [
  { nombre: 'Mañana', desde: '08:30', hasta: '12:30' },
  { nombre: 'Tarde', desde: '14:00', hasta: '18:00' },
];
// Perú no cambia de hora: Lima es siempre UTC-5.
const enLima = (f: Date) => new Date(f.getTime() - 5 * 3_600_000).toISOString();
const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));

/** Franjas de visita de un día, recortadas al horario de atención; hoy, solo las que terminan dentro de 1 hora o más. */
export function franjasDe(horario: Tramo[], dia: Date, ahora: Date): string[] {
  const semana = new Date(enLima(dia)).getUTCDay() || 7;
  const tramo = horario.find((t) => t.dias_semana.includes(semana));
  if (!tramo) return [];
  const esHoy = enLima(dia).slice(0, 10) === enLima(ahora).slice(0, 10);
  return FRANJAS.flatMap((f) => {
    const desde = f.desde > tramo.desde ? f.desde : tramo.desde;
    const hasta = f.hasta < tramo.hasta ? f.hasta : tramo.hasta;
    if (desde >= hasta || (esHoy && minutos(hasta) - minutos(enLima(ahora).slice(11, 16)) < 60)) return [];
    return [`${f.nombre} (${desde.replace(/^0/, '')} a ${hasta.replace(/^0/, '')})`];
  });
}
