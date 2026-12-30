/** Aviso de vencimiento del mantenimiento anual. Fechas AAAA-MM-DD; se calcula en UTC para que no cambie el día. */
const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`);
const aIso = (d: Date) => d.toISOString().slice(0, 10);
export const sumarDias = (iso: string, n: number) => aIso(new Date(aFecha(iso).getTime() + n * 86_400_000));

/** Un año después; el 29 de febrero pasa al 28. */
export function vence(ultima: string): string {
  const d = aFecha(ultima);
  const dia = d.getUTCDate();
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  if (d.getUTCDate() !== dia) d.setUTCDate(0);
  return aIso(d);
}

/** La misma fecha, `n` meses antes; si ese mes es más corto, su último día. */
export function haceMeses(iso: string, n: number): string {
  const d = aFecha(iso);
  const dia = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() - n);
  if (d.getUTCDate() !== dia) d.setUTCDate(0);
  return aIso(d);
}

export type Estado = { error: string } | { vence: string; vencido: true } | { vence: string; vencido: false; aviso: string };

export function calcular(ultima: string, hoy: string): Estado {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ultima)) return { error: 'Elija la fecha de la última recarga o mantenimiento.' };
  if (ultima > hoy) return { error: 'Esa fecha todavía no llega. Revise el año.' };
  if (ultima < '2000-01-01') return { error: 'Revise el año de la fecha.' };
  const fin = vence(ultima);
  if (fin < hoy) return { vence: fin, vencido: true };
  // Quince días antes; si ya pasaron, mañana, o el mismo día si vence hoy.
  const antes = sumarDias(fin, -15);
  const manana = sumarDias(hoy, 1);
  return { vence: fin, vencido: false, aviso: antes > hoy ? antes : manana < fin ? manana : fin };
}

const junto = (iso: string) => iso.replaceAll('-', '');
const escapar = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** Archivo de calendario con un evento de todo el día. */
export const calendario = (aviso: string, titulo: string, detalle: string) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Extintores Capelo Peru//Aviso de vencimiento//ES',
    'BEGIN:VEVENT',
    `UID:extintor-${junto(aviso)}@extintorescapeloperu.com.pe`,
    `DTSTAMP:${junto(aviso)}T000000Z`,
    `DTSTART;VALUE=DATE:${junto(aviso)}`,
    `DTEND;VALUE=DATE:${junto(sumarDias(aviso, 1))}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(detalle)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapar(titulo)}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');

export const enGoogle = (aviso: string, titulo: string, detalle: string) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: titulo, dates: `${junto(aviso)}/${junto(sumarDias(aviso, 1))}`, details: detalle })}`;
