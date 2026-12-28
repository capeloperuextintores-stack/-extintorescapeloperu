// Pestañas ARIA compartidas (activación automática: la flecha mueve el foco y muestra el panel).
// Marcado dentro de `raiz`: <div data-pestanas aria-label="..." hidden> con un <button type="button"
// data-panel="id-del-panel"> por pestaña, y un elemento con ese id por panel.
// Sin JavaScript la lista queda oculta y todos los paneles se ven; los roles los pone este módulo.
// Estilo de la activa: selector [aria-selected="true"] (variante `aria-selected:` de Tailwind).

/** Índice al que lleva una tecla, o null si la tecla no es de navegación. */
export function destino(tecla: string, actual: number, total: number): number | null {
  if (tecla === 'ArrowRight') return (actual + 1) % total;
  if (tecla === 'ArrowLeft') return (actual - 1 + total) % total;
  if (tecla === 'Home') return 0;
  if (tecla === 'End') return total - 1;
  return null;
}

export function iniciarPestanas(raiz: HTMLElement): void {
  const lista = raiz.querySelector<HTMLElement>('[data-pestanas]');
  if (!lista) return;
  const pestanas = [...lista.querySelectorAll<HTMLButtonElement>('button[data-panel]')];
  const paneles = pestanas.map((p) => raiz.querySelector<HTMLElement>(`#${CSS.escape(p.dataset.panel!)}`)!);

  const activar = (indice: number) =>
    pestanas.forEach((pestana, i) => {
      pestana.setAttribute('aria-selected', String(i === indice));
      pestana.tabIndex = i === indice ? 0 : -1;
      paneles[i].hidden = i !== indice;
    });

  lista.setAttribute('role', 'tablist');
  pestanas.forEach((pestana, i) => {
    const panel = paneles[i];
    pestana.id ||= `${panel.id}-pestana`;
    pestana.setAttribute('role', 'tab');
    pestana.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', pestana.id);
    panel.tabIndex = 0;
    pestana.addEventListener('click', () => activar(i));
    pestana.addEventListener('keydown', (e) => {
      // Una pestaña puede estar oculta (p. ej. sin productos para ese público): se salta.
      const visibles = pestanas.filter((p) => p.checkVisibility?.() ?? true);
      const j = destino(e.key, visibles.indexOf(pestana), visibles.length);
      if (j === null || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      activar(pestanas.indexOf(visibles[j]));
      visibles[j].focus();
    });
  });
  activar(0);
  lista.hidden = false;
}

/**
 * Variante para paneles apilados en la misma celda (la página no salta al cambiar): los roles ya vienen en el
 * marcado y el panel elegido lleva data-activo. En las listas verticales valen también arriba y abajo.
 */
export function pestanasApiladas(raiz: HTMLElement, alCambiar?: (indice: number) => void) {
  const pestanas = [...raiz.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const paneles = pestanas.map((p) => document.getElementById(p.getAttribute('aria-controls')!)!);
  let actual = 0;
  const ir = (indice: number) => {
    if (!pestanas[indice]) return;
    actual = indice;
    pestanas.forEach((p, i) => {
      p.setAttribute('aria-selected', String(i === indice));
      p.tabIndex = i === indice ? 0 : -1;
      paneles[i].toggleAttribute('data-activo', i === indice);
    });
    alCambiar?.(indice);
  };
  pestanas.forEach((p, i) => {
    p.addEventListener('click', () => ir(i));
    p.addEventListener('keydown', (e) => {
      const tecla = { ArrowDown: 'ArrowRight', ArrowUp: 'ArrowLeft' }[e.key] ?? e.key;
      const j = destino(tecla, i, pestanas.length);
      if (j === null || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      ir(j);
      pestanas[j].focus();
    });
  });
  return { ir, mover: (paso: number) => ir(actual + paso) };
}

/** Caso que corresponde a lo que se ve en el extintor: el que coincide en todo o, si no hay, el primero con ese precinto en mal estado. */
export function casoPorEstado(casos: { aguja?: string; precinto?: string }[], aguja: string, precinto: string): number {
  const exacto = casos.findIndex((c) => c.aguja === aguja && c.precinto === precinto);
  if (exacto >= 0) return exacto;
  // Precinto roto manda: siempre va al taller. Con el precinto entero, una aguja fuera del verde es el mismo caso suba o baje.
  return casos.findIndex((c) => c.precinto === precinto && (precinto === 'roto' ? c.aguja === 'verde' : c.aguja !== 'verde'));
}
