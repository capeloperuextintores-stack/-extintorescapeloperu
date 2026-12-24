import { mensajeFormulario, telefonoValido } from '../lib/contacto.ts';
import { franjasDe } from '../lib/franjas.ts';
import { proximosDias, type Tramo } from '../lib/horario.ts';
import { iniciarPestanas } from '../lib/pestanas.ts';

type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const raiz = document.querySelector<HTMLElement>('[data-contacto-inicio]')!;
const datos: { whatsapp: string; urlWeb: string; horario: Tramo[]; feriados: string[] } = JSON.parse(
  raiz.querySelector('[data-datos]')!.textContent!,
);

iniciarPestanas(raiz);
// Las pestañas van apiladas: arriba y abajo equivalen a izquierda y derecha.
const lista = raiz.querySelector<HTMLElement>('[data-pestanas]')!;
lista.addEventListener('keydown', (e) => {
  const key = { ArrowUp: 'ArrowLeft', ArrowDown: 'ArrowRight' }[e.key];
  if (!key) return;
  e.preventDefault();
  e.target!.dispatchEvent(new KeyboardEvent('keydown', { key }));
});

const dia = raiz.querySelector<HTMLSelectElement>('select[name="dia"]')!;
const franja = raiz.querySelector<HTMLSelectElement>('select[name="franja"]')!;
const formatoDia = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
let fechas = new Map<string, Date>();

// Rellena un select conservando lo elegido; si ya no está disponible, queda sin elegir.
function rellenar(select: HTMLSelectElement, opciones: string[]) {
  const elegido = select.value;
  select.length = 1;
  for (const o of opciones) select.add(new Option(o));
  select.value = opciones.includes(elegido) ? elegido : '';
}

function actualizarDias() {
  const ahora = new Date();
  fechas = new Map(
    proximosDias(datos.horario, ahora, 10, datos.feriados)
      .filter((f) => franjasDe(datos.horario, f, ahora).length)
      .map((f) => [formatoDia.format(f), f]),
  );
  rellenar(dia, [...fechas.keys()]);
  actualizarFranjas();
}

function actualizarFranjas() {
  const fecha = fechas.get(dia.value);
  rellenar(franja, fecha ? franjasDe(datos.horario, fecha, new Date()) : []);
}

dia.addEventListener('change', actualizarFranjas);
actualizarDias();

for (const form of raiz.querySelectorAll('form')) {
  const campos = [...form.querySelectorAll<Campo>('[data-etiqueta]')];
  const vista = form.querySelector('[data-vista]')!;
  const resumen = form.querySelector<HTMLElement>('[data-resumen]')!;
  const enviado = form.querySelector<HTMLElement>('[data-enviado]')!;
  const boton = form.querySelector('button')!;

  const mensaje = () =>
    mensajeFormulario(
      form.dataset.saludo!,
      campos.map((c): [string, string] => [c.dataset.etiqueta!, c.value]),
      datos.urlWeb,
    );
  const faltan = () => campos.filter((c) => c.required && !c.value.trim());
  const malEscrito = (c: Campo) => c.type === 'tel' && !telefonoValido(c.value);
  // En el orden del formulario, para llevar el foco al primero.
  const conError = () => campos.filter((c) => (c.required && !c.value.trim()) || malEscrito(c));
  const marcar = (c: Campo, mal: boolean) => {
    const error = form.querySelector<HTMLElement>(`#${c.id}-error`);
    if (!error) return;
    error.hidden = !mal;
    c.setAttribute('aria-invalid', String(mal));
  };
  const resumir = () => {
    const n = faltan().length;
    const mal = campos.some(malEscrito);
    resumen.hidden = n === 0 && !mal;
    resumen.textContent = mal
      ? 'Revise los campos marcados.'
      : `${n === 1 ? 'Falta 1 dato' : `Faltan ${n} datos`} para enviar. Revise los campos marcados.`;
  };

  const alCambiar = (e: Event) => {
    const c = e.target as Campo;
    vista.textContent = mensaje();
    enviado.hidden = true;
    if (!conError().includes(c)) marcar(c, false);
    if (!resumen.hidden) resumir();
  };
  form.addEventListener('input', alCambiar);
  form.addEventListener('change', alCambiar);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // La página pudo quedar abierta: se descartan los días y franjas ya pasados.
    if (form.contains(dia)) actualizarDias();
    const errores = conError();
    for (const c of campos) marcar(c, errores.includes(c));
    vista.textContent = mensaje();
    resumir();
    if (errores.length) {
      enviado.hidden = true;
      return errores[0].focus();
    }
    const url = `https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(mensaje())}`;
    window.open(url, '_blank', 'noopener');
    enviado.querySelector('a')!.href = url;
    enviado.hidden = false;
  });

  vista.textContent = mensaje();
  boton.disabled = false;
}
