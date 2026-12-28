/** Filas de 2 y de 3 fotos (de 6 columnas), sin huecos con ninguna cantidad. */
function filas(total: number): number[] {
  if (total === 1) return [6];
  const dobles = total % 3 === 0 ? 0 : 3 - (total % 3);
  const lista: number[] = Array(Math.max(0, (total - dobles * 2) / 3)).fill(3);
  if (dobles > 0) lista.unshift(2);
  if (dobles > 1) lista.push(2);
  return lista.flatMap((n) => Array(n).fill(6 / n));
}

/**
 * Columnas (de 6) que ocupa cada foto en pantallas anchas. La que ocupa 4 abre el álbum:
 * es de doble alto y lleva dos fotos apiladas a su lado.
 */
export function mosaico(total: number): number[] {
  return total === 3 || total > 4 ? [4, 2, 2, ...filas(total - 3)] : filas(total);
}

/** En celular van de dos en dos. Ocupan todo el ancho la primera y, si quedaría sola, la última. */
export const anchaEnCelular = (i: number, total: number) => total !== 2 && (i === 0 || (i === total - 1 && total % 2 === 0));

/** Fotos que se ven en celular antes de tocar «Ver las N fotos»: la grande y dos más. */
export const VISIBLES = 3;
