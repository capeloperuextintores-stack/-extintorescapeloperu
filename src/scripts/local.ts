/** Botones de copiar y mapa del local: los usan Contacto y Nosotros. */
export function prepararLocal(raiz: HTMLElement) {
  const copiado = raiz.querySelector<HTMLElement>('[data-copiado]')!;
  let espera = 0;
  for (const b of raiz.querySelectorAll<HTMLButtonElement>('[data-copiar]')) {
    // Solo funciona en una dirección segura (https o esta computadora).
    b.hidden = !navigator.clipboard;
    b.addEventListener('click', async () => {
      const bien = await navigator.clipboard.writeText(b.dataset.copiar!).then(() => true, () => false);
      copiado.textContent = bien ? 'Copiado' : 'No se pudo copiar';
      clearTimeout(espera);
      espera = window.setTimeout(() => (copiado.textContent = ''), 2500);
    });
  }

  // El mapa solo se pide a Google cuando el visitante lo abre.
  const mapa = raiz.querySelector<HTMLElement>('[data-mapa]');
  if (mapa) {
    mapa.hidden = false;
    mapa.querySelector('button')!.addEventListener('click', () => {
      const marco = Object.assign(document.createElement('iframe'), {
        src: mapa.dataset.mapa!,
        title: 'Mapa del local de Extintores Capelo',
        className: 'block h-96 w-full lg:h-[28rem]',
        referrerPolicy: 'strict-origin-when-cross-origin',
        allowFullscreen: true,
      });
      mapa.replaceChildren(marco);
      marco.focus();
    });
  }
}
