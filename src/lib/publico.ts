// Dos públicos: cliente final (compra cargado) y distribuidor (compra vacío y repuestos).
// <html data-publico="distribuidor"> manda; sin ese atributo, la web es la del cliente final.
// En el HTML, data-para="final|distribuidor" marca lo que solo ve uno de los dos (reglas en global.css).

export type Publico = 'final' | 'distribuidor';
export const PUBLICOS: Publico[] = ['final', 'distribuidor'];
export const CLAVE_PUBLICO = 'capelo-publico';
export const EVENTO_PUBLICO = 'publico:cambio';

const NOMBRES: Record<string, Publico> = { 'Cliente final': 'final', Distribuidor: 'distribuidor' };

/** A quién se le muestra un producto; sin marcar, a los dos. */
export function publicosDe(d: { publico?: string[] }): Publico[] {
  const lista = PUBLICOS.filter((p) => d.publico?.some((n) => NOMBRES[n] === p));
  return lista.length ? lista : PUBLICOS;
}

/** Valor de data-para: undefined si lo ven los dos. */
export const paraDe = (publicos: Publico[]): Publico | undefined => (publicos.length === 1 ? publicos[0] : undefined);

/** El cliente final compra cargado; el distribuidor, vacío. Si no existe esa presentación, queda lo que haya. */
export function opcionesDePublico(opciones: string[], publico: Publico): string[] {
  const suyas = opciones.filter((o) => /(^|· )Vacío$/.test(o) === (publico === 'distribuidor'));
  return suyas.length ? suyas : opciones;
}

export const unirOpcion = (...partes: (string | undefined)[]): string => partes.filter(Boolean).join(' · ');

/** Los `n` primeros de cada público, en el orden de la lista. */
export function primerosPorPublico<T extends { data: { publico?: string[] } }>(lista: T[], n: number): { item: T; para?: Publico }[] {
  const cuenta = { final: 0, distribuidor: 0 };
  return lista.flatMap((item) => {
    const caben = publicosDe(item.data).filter((p) => cuenta[p]++ < n);
    return caben.length ? [{ item, para: paraDe(caben) }] : [];
  });
}

export const contarPublico = (lista: { data: { publico?: string[] } }[], publico: Publico): number =>
  lista.filter((p) => publicosDe(p.data).includes(publico)).length;

// ---- Navegador ----

export const publicoActual = (): Publico =>
  document.documentElement.dataset.publico === 'distribuidor' ? 'distribuidor' : 'final';

export function pintarPublico(publico: Publico): void {
  if (publico === publicoActual()) return;
  if (publico === 'distribuidor') document.documentElement.dataset.publico = publico;
  else delete document.documentElement.dataset.publico;
  window.dispatchEvent(new CustomEvent(EVENTO_PUBLICO));
}

export function fijarPublico(publico: Publico): void {
  try {
    localStorage.setItem(CLAVE_PUBLICO, publico);
  } catch {
    // Sin almacenamiento, la elección dura lo que dure la página.
  }
  pintarPublico(publico);
}
