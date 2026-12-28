/** Marcas de una lista de revisión. Valen solo para el mes en que se pusieron. */
export const mesDe = (fechaLima: string) => fechaLima.slice(0, 7);

/** Lo guardado que todavía sirve: de este mes y de puntos que siguen en la lista. */
export function marcasDelMes(guardado: string | null, mes: string, puntos: string[]): string[] {
  try {
    const d = JSON.parse(guardado ?? '');
    return d.mes === mes && Array.isArray(d.marcas) ? puntos.filter((p) => d.marcas.includes(p)) : [];
  } catch {
    return [];
  }
}

/** Lo que falta marcar se consulta solo si la revisión quedó a medias; si no, un mensaje general. */
export function mensajeRevision(puntos: string[], marcas: string[]): string {
  const faltan = puntos.filter((p) => !marcas.includes(p));
  return marcas.length && faltan.length
    ? `Hola, revisé mi extintor y necesito ayuda con esto:\n${faltan.map((p) => `- ${p}`).join('\n')}`
    : 'Hola, revisé mi extintor y tengo una consulta.';
}
