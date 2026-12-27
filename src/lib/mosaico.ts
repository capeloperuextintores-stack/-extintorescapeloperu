/**
 * Columnas (de 6) que ocupa cada foto en pantallas anchas: filas de 2 y de 3 fotos, sin dejar huecos con ninguna cantidad.
 */
export function mosaico(total: number): number[] {
  if (total === 1) return [6];
  const dobles = total % 3 === 0 ? 0 : 3 - (total % 3);
  const filas: number[] = Array(Math.max(0, (total - dobles * 2) / 3)).fill(3);
  if (dobles > 0) filas.unshift(2);
  if (dobles > 1) filas.push(2);
  return filas.flatMap((n) => Array(n).fill(6 / n));
}
