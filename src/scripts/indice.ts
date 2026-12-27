/** Índice del artículo: marca la sección que se está leyendo y las que ya quedaron atrás. */
const enlaces = [...document.querySelectorAll<HTMLAnchorElement>('[data-indice] a')];
const ids = [...new Set(enlaces.map((a) => a.hash.slice(1)))];
const titulos = ids.map((id) => document.getElementById(id)).filter((t) => t !== null);
const fin = document.querySelector<HTMLElement>('[data-compartir]');

if (titulos.length) {
  let pendiente = false;
  let anterior = '';
  const marcar = () => {
    pendiente = false;
    // Una sección empieza a leerse cuando su título pasa el primer tercio de la pantalla.
    const linea = innerHeight / 3;
    const empezadas = titulos.filter((t) => t.getBoundingClientRect().top <= linea).length;
    const acabado = !!fin && fin.getBoundingClientRect().top <= innerHeight * 0.6;
    const estado = `${empezadas}${acabado}`;
    if (estado === anterior) return;
    anterior = estado;
    for (const a of enlaces) {
      const i = ids.indexOf(a.hash.slice(1));
      const actual = !acabado && i === empezadas - 1;
      if (actual) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
      const leida = acabado || i < empezadas - 1;
      a.toggleAttribute('data-leida', leida);
      a.querySelector<HTMLElement>('[data-estado-lectura]')!.textContent = leida ? ' (leída)' : '';
    }
    // Con un índice largo, la sección actual se mantiene a la vista dentro de su caja.
    const caja = document.querySelector<HTMLElement>('aside nav');
    const actual = caja?.querySelector<HTMLElement>('[aria-current]');
    if (caja && actual && caja.scrollHeight > caja.clientHeight) caja.scrollTop = actual.offsetTop - caja.clientHeight / 2;
  };
  const pedir = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(marcar);
  };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  marcar();
}
