/** Encabezado: sólido al bajar, se esconde bajando y vuelve subiendo; la línea roja corre al enlace que se mira. */
export function vigilarCabecera() {
  const raiz = document.documentElement;
  const cab = document.querySelector<HTMLElement>('header.cab')!;
  const nav = cab.querySelector<HTMLElement>('[data-nav]')!;
  const tinta = nav.querySelector<HTMLElement>('[data-tinta]')!;

  let antes = scrollY;
  let pedido = false;
  function mirar() {
    pedido = false;
    const y = Math.max(0, scrollY);
    raiz.classList.toggle('cab-baja', y > 60);
    if (y < 240 || cab.querySelector('[aria-expanded="true"]')) raiz.classList.remove('cab-oculta');
    // Unos píxeles de margen: el rebote del dedo no lo hace parpadear.
    else if (Math.abs(y - antes) < 8) return;
    else raiz.classList.toggle('cab-oculta', y > antes);
    antes = y;
  }
  addEventListener('scroll', () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(mirar);
  }, { passive: true });
  mirar();

  const fija = nav.querySelector<HTMLElement>('.cab-enlace[aria-current]');
  function llevar(a: HTMLElement | null) {
    if (!tinta.offsetParent) return; // celular y tablet: este menú no se ve
    if (a) {
      const caja = a.getBoundingClientRect();
      const base = tinta.offsetParent.getBoundingClientRect();
      tinta.style.setProperty('--desde', `${caja.left - base.left}px`);
      tinta.style.setProperty('--piso', `${caja.bottom - base.top - 3}px`);
      tinta.style.setProperty('--largo', String(caja.width));
    }
    tinta.toggleAttribute('data-va', !!a);
  }
  const reposo = () => llevar(nav.querySelector<HTMLElement>('.cab-enlace[aria-expanded="true"]') ?? fija);
  const alcanzar = (e: Event) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('.cab-enlace');
    if (a) llevar(a);
  };
  nav.toggleAttribute('data-con-tinta', true);
  nav.addEventListener('pointerover', alcanzar);
  nav.addEventListener('focusin', alcanzar);
  nav.addEventListener('pointerleave', reposo);
  nav.addEventListener('focusout', reposo);
  // Al cerrarse un desplegable la línea vuelve a su sitio.
  new MutationObserver(() => !nav.matches(':hover') && reposo()).observe(nav, { subtree: true, attributeFilter: ['aria-expanded'] });
  addEventListener('resize', reposo);
  document.fonts.ready.then(reposo);
}
