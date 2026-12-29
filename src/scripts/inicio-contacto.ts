import { mensajeFormulario, telefonoValido } from '../lib/contacto.ts';
import { franjasDe } from '../lib/franjas.ts';
import { iniciarPestanas } from '../lib/pestanas.ts';
import { estadoAtencion, fechaLima, proximosDias, type Tramo } from '../lib/horario.ts';
import { EVENTO_PUBLICO, publicoActual } from '../lib/publico.ts';

const raiz = document.querySelector<HTMLElement>('[data-contacto-inicio]')!;
const $ = <T extends HTMLElement = HTMLElement>(s: string, en: ParentNode = raiz) => en.querySelector<T>(s)!;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, en: ParentNode = raiz) => [...en.querySelectorAll<T>(s)];
const datos: { whatsapp: string; urlWeb: string; horario: Tramo[]; feriados: string[] } = JSON.parse($('[data-datos]').textContent!);

const forms = $$<HTMLFormElement>('form');
const visita = $<HTMLFormElement>('#inicio-agendar form');
const detalle = $<HTMLTextAreaElement>('#inicio-detalle');
const vista = $('[data-vista]');
const formatoDia = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', ...o });

/** Lo respondido en un bloque: lo marcado, lo elegido o lo escrito. */
const valor = (b: HTMLElement) => {
  const marcas = $$<HTMLInputElement>('input:is([type=radio], [type=checkbox])', b);
  if (b.matches('fieldset')) return marcas.filter((m) => m.checked).map((m) => m.dataset.texto ?? m.value).join(', ');
  const c = b.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')!;
  return c instanceof HTMLSelectElement ? (c.value ? c.selectedOptions[0].text : '') : c.value;
};
/** Sin las preguntas de los servicios que no se eligieron. */
const bloques = (form: HTMLElement) => $$('[data-etiqueta]', form).filter((b) => !b.closest('[data-preguntas][hidden]'));
const mensaje = (form: HTMLFormElement) =>
  mensajeFormulario(
    form.dataset.saludo!,
    [['Cliente', publicoActual() === 'distribuidor' ? 'Distribuidor' : ''], ...bloques(form).map((b): [string, string] => [b.dataset.etiqueta!, valor(b)])],
    datos.urlWeb,
  );
const pintarMensaje = () => {
  const form = forms.find((f) => !f.closest('[hidden]'))!;
  vista.textContent = mensaje(form);
  pintarAvance(form);
};

iniciarPestanas(raiz);
const pestanas = $('[data-pestanas]');
// Las pestañas van apiladas: arriba y abajo equivalen a izquierda y derecha.
pestanas.addEventListener('keydown', (e) => {
  const key = { ArrowUp: 'ArrowLeft', ArrowDown: 'ArrowRight' }[e.key];
  if (!key) return;
  e.preventDefault();
  e.target!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
});
new MutationObserver(pintarMensaje).observe(pestanas, { subtree: true, attributeFilter: ['aria-selected'] });

const dias = $('[data-dias]');
const franjas = $('[data-franjas]');
const elegido = (nombre: string) => visita.querySelector<HTMLInputElement>(`input[name="${nombre}"]:checked`)?.value;
function opcion(nombre: string, valor: string, contenido: (string | Node)[], marcada: boolean) {
  const l = document.createElement('label');
  const i = document.createElement('input');
  l.className = 'ficha-pedido';
  Object.assign(i, { type: 'radio', name: nombre, value: valor, checked: marcada, className: 'sr-only' });
  l.append(i, ...contenido);
  return l;
}
let fechas = new Map<string, Date>();
function pintarFranjas() {
  const antes = elegido('franja');
  const fecha = fechas.get(elegido('dia') ?? '');
  const libres = fecha ? franjasDe(datos.horario, fecha, new Date()) : [];
  franjas.replaceChildren(...libres.map((f) => opcion('franja', f, [f], f === antes)));
  $('[data-elija-dia]').hidden = !!fecha;
}
function pintarDias() {
  const ahora = new Date();
  const antes = elegido('dia');
  const hoy = fechaLima(ahora);
  const lista = proximosDias(datos.horario, ahora, 8, datos.feriados)
    .filter((f) => franjasDe(datos.horario, f, ahora).length)
    .slice(0, 6);
  fechas = new Map(lista.map((f) => [formatoDia({ weekday: 'long', day: 'numeric', month: 'long' }).format(f), f]));
  const pieza = (clase: string, t: string) => Object.assign(document.createElement('span'), { className: clase, textContent: t, ariaHidden: 'true' });
  dias.replaceChildren(
    ...[...fechas].map(([texto, f]) => {
      const semana = fechaLima(f) === hoy ? 'Hoy' : formatoDia({ weekday: 'short' }).format(f).replace('.', '');
      const l = opcion(
        'dia',
        texto,
        [
          Object.assign(document.createElement('span'), { className: 'sr-only', textContent: texto }),
          pieza('capitalize', semana),
          pieza('cifras text-xl leading-none font-bold', formatoDia({ day: 'numeric' }).format(f)),
          pieza('', formatoDia({ month: 'short' }).format(f).replace('.', '')),
        ],
        texto === antes,
      );
      l.classList.add('ficha-dia');
      return l;
    }),
  );
  pintarFranjas();
}

const errorDe = (b: HTMLElement) => b.querySelector<HTMLElement>('[data-error]');
const mal = (b: HTMLElement) => {
  const c = b.querySelector<HTMLInputElement>('input, select, textarea');
  if (c?.type === 'tel') return !telefonoValido(c.value);
  const obligatorio = b.matches('fieldset') ? !!errorDe(b) : c?.required;
  return !!obligatorio && !valor(b).trim();
};
const marcar = (b: HTMLElement, si: boolean) => {
  const e = errorDe(b);
  if (!e) return;
  e.hidden = !si;
  b.querySelector('input:not([type=radio], [type=checkbox]), select, textarea')?.setAttribute('aria-invalid', String(si));
};

const NOMBRES: Record<string, string> = { Servicio: 'qué quiere cotizar', Motivo: 'el motivo', Nombre: 'su nombre', Teléfono: 'corregir el teléfono', Distrito: 'el distrito', Detalle: 'su consulta', Día: 'el día', Horario: 'el horario' };
/** En /contacto/: qué falta para enviar, mientras se llena. */
function pintarAvance(form: HTMLElement) {
  const p = form.querySelector<HTMLElement>('[data-falta]');
  if (!p) return;
  for (const c of $$<HTMLInputElement>('input:is([type=text], [type=tel])', form)) c.toggleAttribute('data-bien', !!c.value.trim() && !mal(c.closest('[data-etiqueta]')!));
  const faltan = bloques(form).filter(mal).map((b) => NOMBRES[b.dataset.etiqueta!] ?? b.dataset.etiqueta!);
  p.textContent = faltan.length ? `Falta: ${new Intl.ListFormat('es').format(faltan)}.` : 'Todo listo: ya puede enviarlo.';
  p.toggleAttribute('data-listo', !faltan.length);
}

const rotuloDetalle = $('[data-rotulo-detalle]');
const rotuloNormal = rotuloDetalle.textContent;
function elegirServicio(clave: string) {
  $$('[data-preguntas]').forEach((d) => (d.hidden = d.dataset.preguntas !== clave));
  const otra = clave === 'otra';
  detalle.required = otra;
  $('[data-opcional]').hidden = otra;
  $<HTMLSelectElement>('#inicio-cotizar-distrito').required = !otra;
  $('[data-opcional-distrito]').hidden = !otra;
  rotuloDetalle.textContent = otra ? rotuloDetalle.dataset.otra! : rotuloNormal;
}

$$('[data-contador]').forEach((c) => {
  const i = $<HTMLInputElement>('input', c);
  const salto = Number(c.dataset.salto);
  const poner = (n: number) => {
    i.value = String(Math.min(9999, Math.max(1, Math.round(n) || 1)));
    i.dispatchEvent(new Event('input', { bubbles: true }));
  };
  // De 5 en 5 cae en múltiplos: 1, 5, 10…
  $$('[data-suma]', c).forEach((b) =>
    b.addEventListener('click', () => poner(b.dataset.suma === '1' ? (Math.floor(Number(i.value) / salto) + 1) * salto : (Math.ceil(Number(i.value) / salto) - 1) * salto)),
  );
  i.addEventListener('change', () => poner(Number(i.value)));
});

// Lo escrito se conserva en esta pestaña hasta que se abre WhatsApp: recargar o cambiar de página no lo borra.
const BORRADOR = 'capelo-consulta';
type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const campos = () => forms.flatMap((f) => $$<Campo>('input, select, textarea', f));
const esMarca = (c: Campo): c is HTMLInputElement => c.type === 'radio' || c.type === 'checkbox';
const clave = (c: Campo) => (esMarca(c) ? `${c.name}=${c.value}` : c.id);
function guardar() {
  const valores = Object.fromEntries(campos().flatMap((c) => (esMarca(c) ? (c.checked ? [[clave(c), '1']] : []) : [[clave(c), c.value]])));
  try {
    sessionStorage.setItem(BORRADOR, JSON.stringify({ visita: !visita.closest('[hidden]'), valores }));
  } catch {
    // Sin almacenamiento, el formulario funciona igual.
  }
}
function olvidar() {
  try {
    sessionStorage.removeItem(BORRADOR);
  } catch {
    // Nada que borrar.
  }
}
function recuperar(): { visita: boolean } | undefined {
  try {
    const b = JSON.parse(sessionStorage.getItem(BORRADOR) ?? 'null');
    if (!b) return;
    const poner = () =>
      campos().forEach((c) => {
        if (esMarca(c)) c.checked = clave(c) in b.valores;
        else if (clave(c) in b.valores) c.value = b.valores[clave(c)];
      });
    poner();
    // Los horarios dependen del día: salen recién cuando está marcado.
    pintarFranjas();
    poner();
    return b;
  } catch {
    return;
  }
}

for (const form of forms) {
  const enviado = $('[data-enviado]', form);
  const alCambiar = (e: Event) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'dia') pintarFranjas();
    if (t.name === 'servicio') elegirServicio(t.value);
    const b = t.closest<HTMLElement>('[data-etiqueta]');
    if (b && !mal(b)) marcar(b, false);
    enviado.hidden = true;
    pintarMensaje();
    guardar();
  };
  form.addEventListener('input', alCambiar);
  form.addEventListener('change', alCambiar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // La página pudo quedar abierta: se descartan los días y horarios ya pasados.
    if (form === visita) pintarDias();
    pintarMensaje();
    const todos = bloques(form);
    todos.forEach((b) => marcar(b, mal(b)));
    const primero = todos.find(mal);
    if (primero) {
      enviado.hidden = true;
      return primero.querySelector<HTMLElement>('input, select, textarea')?.focus();
    }
    const url = `https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(mensaje(form))}`;
    // Sin «noopener» para saber si el navegador bloqueó la ventana; el vínculo se corta después.
    const ventana = window.open(url, '_blank');
    if (ventana) ventana.opener = null;
    const enlace = $<HTMLAnchorElement>('a', enviado);
    enlace.href = url;
    $('[data-enviado-texto]', enviado).textContent = ventana
      ? 'Su mensaje se abrió en WhatsApp: solo falta que presione enviar. ¿No se abrió?'
      : 'Su navegador no dejó abrir WhatsApp. Toque el enlace para continuar:';
    enviado.hidden = false;
    if (ventana) olvidar();
    if (!ventana) enlace.focus();
  });
}

const pintarEstado = () => {
  const { abierto, texto, abre } = estadoAtencion(datos.horario, new Date(), datos.feriados);
  // En /contacto/ el estado va con el horario, fuera de este bloque.
  const estado = raiz.querySelector<HTMLElement>('[data-estado]');
  if (estado) {
    estado.toggleAttribute('data-abierto', abierto);
    $('[data-estado-texto]', estado).textContent = texto;
    estado.hidden = false;
  }
  for (const c of $$('[data-cerrado]')) {
    c.hidden = !abre;
    c.textContent = abre ? // La hora ya termina en punto.
      `Puede enviar su mensaje ahora. Abrimos ${abre}` : '';
  }
};
pintarEstado();
setInterval(pintarEstado, 60_000);

// Al cambiar de público, lo elegido puede dejar de estar en la lista.
function quitarAjeno() {
  const r = $$<HTMLInputElement>('[name=servicio]').find((x) => x.checked);
  if (r?.closest<HTMLElement>('[data-para]')?.dataset.para === (publicoActual() === 'final' ? 'distribuidor' : 'final')) {
    r.checked = false;
    elegirServicio('');
  }
}
addEventListener(EVENTO_PUBLICO, () => {
  quitarAjeno();
  pintarMensaje();
});

pintarDias();
const borrador = recuperar();
quitarAjeno();
// Un enlace puede traer el pedido elegido: /contacto/?pedido=recarga-de-extintores o ?pedido=visita.
const pedido = new URLSearchParams(location.search).get('pedido');
if (pedido === 'visita' || (!pedido && borrador?.visita)) $('[data-panel="inicio-agendar"]').click();
else if (pedido) {
  const r = $$<HTMLInputElement>('[name=servicio]').find((x) => x.value === pedido);
  if (r) r.checked = true;
}
if (pedido) raiz.scrollIntoView({ behavior: 'instant' });
// Al volver atrás, el navegador puede conservar lo elegido.
elegirServicio($$<HTMLInputElement>('[name=servicio]').find((r) => r.checked)?.value ?? '');
pintarMensaje();
forms.forEach((f) => ($<HTMLButtonElement>('button[type=submit]', f).disabled = false));
