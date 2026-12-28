import { avisoFeriado, estadoAtencion, type Tramo } from '../lib/horario.ts';

/** Datos de /contacto/: si está abierto, el próximo feriado y copiar con un toque. */
const raiz = document.querySelector<HTMLElement>('[data-datos-contacto]')!;
const $ = (s: string) => raiz.querySelector<HTMLElement>(s)!;
const horario: Tramo[] = JSON.parse(raiz.dataset.horario!);
const feriados: { fecha: string; nombre: string }[] = JSON.parse(raiz.dataset.feriados!);

function pintar() {
  const ahora = new Date();
  const { abierto, texto } = estadoAtencion(horario, ahora, feriados.map((f) => f.fecha));
  const estado = $('[data-estado]');
  estado.toggleAttribute('data-abierto', abierto);
  $('[data-estado-texto]').textContent = texto;
  estado.hidden = false;
  const aviso = avisoFeriado(horario, feriados, ahora);
  $('[data-feriado]').hidden = !aviso;
  $('[data-feriado]').textContent = aviso ?? '';
}
pintar();
setInterval(pintar, 60_000);

const copiado = $('[data-copiado]');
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
