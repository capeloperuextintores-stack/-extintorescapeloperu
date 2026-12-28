export interface PiezaGaleria {
  tipo: 'foto' | 'video' | 'youtube';
  /** A qué filtro pertenece. */
  grupo: string;
  titulo?: string;
  imagen?: string;
  alt: string;
  /** Solo videos propios: archivo, enlace (#video-…) y duración. */
  video?: string;
  ancla?: string;
  duracion?: string;
  /** Solo YouTube: identificador del video. */
  youtube?: string;
}

/**
 * Mezcla los grupos: una pieza de cada uno por vuelta, y cada vuelta empieza por el grupo siguiente
 * para que en la cuadrícula no quede una columna entera del mismo tema.
 */
export function intercalar<T>(grupos: T[][]): T[] {
  const con = grupos.filter((g) => g.length > 0);
  const vueltas = Math.max(0, ...con.map((g) => g.length));
  return Array.from({ length: vueltas }, (_, v) => con.map((_, i) => con[(i + v) % con.length][v])).flat().filter((x) => x !== undefined);
}
