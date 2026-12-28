import { avisoFeriado, estadoAtencion, horaCorta, horasTexto, semana, type Tramo } from '../lib/horario.ts';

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
  pintarSemana(ahora);
}

const dia = (o: Intl.DateTimeFormatOptions, f: Date) => new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', ...o }).format(f).replace('.', '');
const trozo = (clase: string, texto: string, oculto = true) => {
  const e = Object.assign(document.createElement('span'), { className: clase, textContent: texto });
  if (oculto) e.ariaHidden = 'true';
  return e;
};
/** Los próximos siete días: hoy resaltado y los cerrados apagados. */
function pintarSemana(ahora: Date) {
  const lista = $('[data-semana]');
  lista.replaceChildren(
    ...semana(horario, ahora, feriados.map((f) => f.fecha)).map(({ fecha, tramo }, i) => {
      const li = document.createElement('li');
      li.className = 'dia-atencion';
      li.toggleAttribute('data-hoy', i === 0);
      li.toggleAttribute('data-cerrado', !tramo);
      li.append(
        trozo('sr-only', `${i ? dia({ weekday: 'long', day: 'numeric' }, fecha) : 'Hoy'}: ${tramo ? horasTexto(tramo) : 'cerrado'}`, false),
        trozo('capitalize', i ? dia({ weekday: 'short' }, fecha) : 'Hoy'),
        trozo('numero cifras', dia({ day: 'numeric' }, fecha)),
        trozo('hora', tramo ? `hasta ${horaCorta(tramo.hasta)}` : 'Cerrado'),
      );
      return li;
    }),
  );
  lista.hidden = false;
}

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

pintar();
setInterval(pintar, 60_000);
