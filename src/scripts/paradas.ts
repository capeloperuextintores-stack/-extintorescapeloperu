// Pestañas de Nosotros, el Blog y la Galería que avanzan solas: al llenarse el indicador `.avance` pasan a la siguiente.
// El CSS de cada sección pone la duración y decide cuándo se detiene.
export function iniciarParadas(raiz: HTMLElement) {
  const paradas = [...raiz.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const detalles = [...raiz.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const vertical = raiz.querySelector('[role="tablist"]')?.getAttribute('aria-orientation') === 'vertical';
  let actual = 0;
  const ir = (n: number, enfocar = false) => {
    if (n === actual) return;
    raiz.setAttribute('data-movido', '');
    raiz.style.setProperty('--paso', String(n));
    paradas.forEach((p, i) => {
      p.setAttribute('aria-selected', String(i === n));
      p.tabIndex = i === n ? 0 : -1;
      p.toggleAttribute('data-hecha', i < n);
    });
    detalles.forEach((d, i) => {
      d.toggleAttribute('data-sale', i === actual);
      d.toggleAttribute('data-activo', i === n);
    });
    actual = n;
    raiz.dispatchEvent(new CustomEvent('parada', { detail: n }));
    // El botón «Siguiente» desaparece al pulsarlo: el foco pasa a la parada para no perderse.
    if (enfocar) paradas[n].focus({ preventScroll: true });
  };
  paradas.forEach((p, i) => {
    p.addEventListener('click', () => ir(i));
    p.addEventListener('keydown', (e) => {
      const [sigue, vuelve] = vertical ? ['ArrowDown', 'ArrowUp'] : ['ArrowRight', 'ArrowLeft'];
      const a = { [sigue]: i + 1, [vuelve]: i - 1, Home: 0, End: paradas.length - 1 }[e.key];
      if (a === undefined) return;
      e.preventDefault();
      ir((a + paradas.length) % paradas.length, true);
    });
  });
  raiz.querySelectorAll<HTMLElement>('[data-siguiente]').forEach((b) => b.addEventListener('click', () => ir(Number(b.dataset.siguiente), true)));

  // Después de la última vuelve a la primera.
  raiz.addEventListener('animationend', (e) => {
    if ((e.target as Element).matches('.avance')) ir((actual + 1) % paradas.length);
  });
  const pausa = raiz.querySelector<HTMLButtonElement>('[data-pausa]')!;
  pausa.addEventListener('click', () => {
    const detenido = raiz.toggleAttribute('data-detenido');
    pausa.querySelector('[data-pausa-texto]')!.textContent = detenido ? 'Seguir' : 'Pausar';
  });
  new IntersectionObserver(([e]) => raiz.toggleAttribute('data-corre', e.isIntersecting), { threshold: 0.35 }).observe(raiz);
}
