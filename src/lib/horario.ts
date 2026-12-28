/** `dias_semana`: 1 = lunes … 7 = domingo. `desde` y `hasta`: "HH:MM" con cero inicial, hora de Lima. */
export interface Tramo { dias_semana: number[]; desde: string; hasta: string }

const formato = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Lima',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const DIAS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const UN_DIA = 86_400_000;

function enLima(fecha: Date) {
  const p = Object.fromEntries(formato.formatToParts(fecha).map((x) => [x.type, x.value]));
  return { dia: DIAS.indexOf(p.weekday) + 1, hora: `${p.hour}:${p.minute}` };
}

/** "AAAA-MM-DD" del día en Lima. Perú no cambia de hora: Lima es siempre UTC-5. */
export function fechaLima(fecha: Date): string {
  return new Date(fecha.getTime() - 5 * 3_600_000).toISOString().slice(0, 10);
}

/** Abierto desde la hora de apertura (incluida) hasta la de cierre (excluida). `feriados`: "AAAA-MM-DD", cerrado todo el día. */
export function estaAbierto(horario: Tramo[], fecha: Date, feriados: string[] = []): boolean {
  if (feriados.includes(fechaLima(fecha))) return false;
  const { dia, hora } = enLima(fecha);
  return horario.some((t) => t.dias_semana.includes(dia) && hora >= t.desde && hora < t.hasta);
}

/**
 * Los próximos `n` días con atención; hoy cuenta solo si aún no se ha cerrado.
 * Cada fecha cae a mediodía de Lima: formatéela con `timeZone: 'America/Lima'`.
 */
export function proximosDias(horario: Tramo[], desde: Date, n: number, feriados: string[] = []): Date[] {
  const ahora = enLima(desde);
  const mediodia = Date.parse(`${fechaLima(desde)}T12:00:00-05:00`);
  const dias: Date[] = [];
  // El tope evita un bucle sin fin si el horario no tiene días.
  for (let i = 0; dias.length < n && i <= (n + feriados.length) * 7; i++) {
    const fecha = new Date(mediodia + i * UN_DIA);
    if (feriados.includes(fechaLima(fecha))) continue;
    const { dia } = enLima(fecha);
    if (horario.some((t) => t.dias_semana.includes(dia) && (i > 0 || ahora.hora < t.hasta))) dias.push(fecha);
  }
  return dias;
}

/** Cuándo se vuelve a abrir si ahora está cerrado: la fecha y la hora de apertura. */
export function proximaApertura(horario: Tramo[], ahora: Date, feriados: string[] = []): { fecha: Date; desde: string } | undefined {
  const [fecha] = proximosDias(horario, ahora, 1, feriados);
  if (!fecha) return;
  const { dia } = enLima(fecha);
  return { fecha, desde: horario.find((t) => t.dias_semana.includes(dia))!.desde };
}

/** "18:00" → "6 p. m." (con espacios duros, para que no se parta). */
export function horaCorta(hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return `${Number(h) % 12 || 12}${m === '00' ? '' : `:${m}`}\u00a0${Number(h) < 12 ? 'a.' : 'p.'}\u00a0m.`;
}

/** "08:30"–"18:00" → "8:30 a. m. a 6 p. m.". */
export const horasTexto = (t: { desde: string; hasta: string }): string => `${horaCorta(t.desde)} a ${horaCorta(t.hasta)}`;

const formatoDia = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', ...o });

/** Si se atiende ahora y, si no, cuándo se vuelve a abrir. */
export function estadoAtencion(horario: Tramo[], ahora: Date, feriados: string[] = []): { abierto: boolean; texto: string; abre?: string } {
  if (estaAbierto(horario, ahora, feriados)) return { abierto: true, texto: 'Estamos atendiendo' };
  const p = proximaApertura(horario, ahora, feriados);
  if (!p) return { abierto: false, texto: 'Cerrado' };
  const cuando = fechaLima(p.fecha) === fechaLima(ahora) ? 'hoy' : `el ${formatoDia({ weekday: 'long' }).format(p.fecha)}`;
  const abre = `${cuando} a las ${horaCorta(p.desde)}`;
  return { abierto: false, texto: `Cerrado. Abrimos ${abre}`, abre };
}

/** Aviso del próximo feriado que cae en día de atención, dentro de `dias` días (hoy incluido). */
export function avisoFeriado(horario: Tramo[], feriados: { fecha: string; nombre: string }[], ahora: Date, dias = 7): string | undefined {
  const hoy = fechaLima(ahora);
  const limite = fechaLima(new Date(ahora.getTime() + dias * UN_DIA));
  const f = [...feriados]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .find((x) => x.fecha >= hoy && x.fecha <= limite && horario.some((t) => t.dias_semana.includes(new Date(x.fecha).getUTCDay() || 7)));
  if (!f) return;
  const dia = formatoDia({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${f.fecha}T12:00:00-05:00`)).replace(',', '');
  return `${f.fecha === hoy ? 'Hoy' : `El ${dia}`} no atendemos por feriado: ${f.nombre}.`;
}

/** Los próximos siete días desde hoy, con su tramo de atención (sin tramo: cerrado). Cada fecha cae a mediodía de Lima. */
export function semana(horario: Tramo[], ahora: Date, feriados: string[] = []): { fecha: Date; tramo?: Tramo }[] {
  const mediodia = Date.parse(`${fechaLima(ahora)}T12:00:00-05:00`);
  return Array.from({ length: 7 }, (_, i) => {
    const fecha = new Date(mediodia + i * UN_DIA);
    const { dia } = enLima(fecha);
    return { fecha, tramo: feriados.includes(fechaLima(fecha)) ? undefined : horario.find((t) => t.dias_semana.includes(dia)) };
  });
}
