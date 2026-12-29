import { latir } from './barra.ts';
import { prepararLocal } from './local.ts';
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
  const portada = document.querySelector<HTMLElement>('[data-portada-estado]')!;
  portada.toggleAttribute('data-abierto', abierto);
  portada.toggleAttribute('data-listo', true);
  portada.querySelector('[data-portada-estado-texto]')!.textContent = texto;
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
      li.style.setProperty('--n', String(i));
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

prepararLocal(raiz);

pintar();
setInterval(pintar, 60_000);

// Cada respuesta se nota en el mensaje que se va armando.
document.querySelector('[data-contacto-inicio]')!.addEventListener('change', () => latir(document.querySelector<HTMLElement>('[data-vista]')!));
