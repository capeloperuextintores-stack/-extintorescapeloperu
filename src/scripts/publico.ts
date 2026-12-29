import { CLAVE_PUBLICO, EVENTO_PUBLICO, fijarPublico, pintarPublico, publicoActual, type Publico } from '../lib/publico.ts';

const radios = () => document.querySelectorAll<HTMLInputElement>('[data-selector-publico] input[type=radio]');
const sincronizar = () => radios().forEach((r) => (r.checked = r.value === publicoActual()));

sincronizar();
window.addEventListener(EVENTO_PUBLICO, sincronizar);

/** Al cambiar de público, las tarjetas que se ven entran por turnos. */
function entrar() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [...document.querySelectorAll<HTMLElement>('[data-producto]')]
    .filter((t) => t.offsetHeight > 0 && t.getBoundingClientRect().top < innerHeight && t.getBoundingClientRect().bottom > 0)
    .forEach((t, i) =>
      t.animate(
        { opacity: [0, 1], transform: ['translateY(1.5rem) scale(0.97)', 'none'] },
        { duration: 450, delay: Math.min(i, 7) * 45, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
      ),
    );
}

document.addEventListener('change', (e) => {
  const r = e.target as HTMLInputElement;
  if (!r.matches('[data-selector-publico] input[type=radio]')) return;
  fijarPublico(r.value as Publico);
  entrar();
});

document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fijar-publico]');
  if (!b) return;
  const caja = b.closest('[data-cambio-publico]');
  fijarPublico(b.dataset.fijarPublico as Publico);
  // El botón pulsado se oculta: el foco pasa a su pareja.
  [...(caja?.querySelectorAll<HTMLElement>('[data-fijar-publico]') ?? [])].find((x) => x.offsetHeight > 0)?.focus();
  entrar();
});

// Otra pestaña cambió la elección, o se volvió atrás a una página guardada. La página de distribuidores no cambia.
function releer() {
  if (document.documentElement.hasAttribute('data-publico-fijo')) return;
  try {
    const elegido = localStorage.getItem(CLAVE_PUBLICO);
    document.documentElement.toggleAttribute('data-publico-elegido', !!elegido);
    pintarPublico(elegido === 'distribuidor' ? 'distribuidor' : 'final');
  } catch {
    // Sin almacenamiento no hay nada que releer.
  }
}
window.addEventListener('storage', (e) => e.key === CLAVE_PUBLICO && releer());
window.addEventListener('pageshow', (e) => e.persisted && releer());
