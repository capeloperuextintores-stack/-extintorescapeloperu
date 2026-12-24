// UTC: z.coerce.date('2026-12-24') es medianoche UTC; en Lima saldría el día anterior.
const formato = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' });

export function fechaLarga(d: Date): string {
  return formato.format(d);
}
