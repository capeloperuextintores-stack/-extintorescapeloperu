/** Botones de página: siempre la primera, la última y las vecinas de la actual; 0 es un salto («…»). */
export function numerosPagina(total: number, actual: number): number[] {
  const ver = [...new Set([1, actual - 1, actual, actual + 1, total])].filter((n) => n >= 1 && n <= total);
  // Un salto de una sola página se muestra: ocupa lo mismo que los puntos.
  return ver.flatMap((n, i) => {
    const falta = i ? n - ver[i - 1] - 1 : 0;
    return falta === 0 ? [n] : [falta === 1 ? n - 1 : 0, n];
  });
}
/** El número pedido en la dirección, dentro de lo que existe. */
export const paginaValida = (pedida: string | null, total: number) => Math.min(Math.max(1, Math.trunc(Number(pedida)) || 1), Math.max(1, total));
