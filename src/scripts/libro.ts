
const form = document.querySelector<HTMLFormElement>('[data-libro]')!;
const $ = <T extends HTMLElement = HTMLElement>(s: string, en: ParentNode = document) => en.querySelector<T>(s)!;
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const control = (nombre: string) => form.querySelector<Control>(`[name="${nombre}"]:not([type=hidden])`);
const fallo = $('[data-fallo]', form);
const boton = $<HTMLButtonElement>('[type=submit]', form);
const rotulo = $('[data-enviar]', form);
const menor = $<HTMLInputElement>('[name=menor]', form);

// Los errores salen junto a cada campo, no en los globos del navegador.
form.noValidate = true;
// Si la conexión se corta y se reintenta, el servidor reconoce el mismo envío y no lo registra dos veces.
const envio = $<HTMLInputElement>('[name=envio]', form);
envio.value = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join('');

function marcar(nombre: string, texto: string) {
  const c = control(nombre);
  if (!c) return;
  const caja = c.closest<HTMLElement>('[data-grupo]') ?? c.parentElement!;
  const id = `lr-${nombre}-error`;
  let p = document.getElementById(id);
  if (!p && !texto) return;
  if (!p) {
    p = Object.assign(document.createElement('p'), { id, className: 'mt-1 text-base font-semibold text-error' });
    caja.append(p);
  }
  p.textContent = texto;
  p.hidden = !texto;
  for (const i of form.querySelectorAll<Control>(`[name="${nombre}"]`)) {
    i.setAttribute('aria-invalid', String(!!texto));
    const otros = (i.getAttribute('aria-describedby') ?? '').split(' ').filter((x) => x && x !== id);
    i.setAttribute('aria-describedby', [...otros, ...(texto ? [id] : [])].join(' '));
  }
}

const MENSAJES: Record<string, string> = {
  nombre: 'Escriba su nombre completo.',
  documento: 'Escriba su número de documento.',
  correo: 'Escriba un correo válido: ahí le llegará su copia.',
  bien: 'Elija producto o servicio.',
  descripcion: 'Diga qué producto o servicio fue.',
  tipo: 'Elija reclamo o queja.',
  detalle: 'Cuente qué pasó.',
  pedido: 'Diga qué solución pide.',
  conforme: 'Marque que está conforme con lo escrito.',
};
const DOCUMENTOS: Record<string, [RegExp, string]> = {
  DNI: [/^\d{8}$/, 'El DNI tiene 8 números.'],
  RUC: [/^\d{11}$/, 'El RUC tiene 11 números.'],
  CE: [/^[a-z\d]{6,12}$/i, 'Revise el número del carné.'],
  Pasaporte: [/^[a-z\d]{5,15}$/i, 'Revise el número del pasaporte.'],
};

/** Lo que falta o está mal, en el orden del formulario. El servidor lo revisa otra vez. */
function revisar(): [string, string][] {
  const d = new FormData(form);
  const v = (n: string) => String(d.get(n) ?? '').trim();
  const mal: Record<string, string> = {};
  for (const [n, t] of Object.entries(MENSAJES)) if (!v(n)) mal[n] = t;
  if (!mal.correo && !control('correo')!.checkValidity()) mal.correo = MENSAJES.correo;
  const [formato, aviso] = DOCUMENTOS[v('documento_tipo')];
  if (!mal.documento && !formato.test(v('documento').replace(/[\s.-]/g, ''))) mal.documento = aviso;
  if (v('respuesta') === 'carta' && !v('domicilio')) mal.domicilio = 'Escriba su domicilio para enviarle la carta.';
  if (v('monto') && !/^\d{1,9}(\.\d{1,2})?$/.test(v('monto').replace(/,/g, ''))) mal.monto = 'Escriba solo el monto, por ejemplo 120.50.';
  if (menor.checked) {
    if (!v('padre_nombre')) mal.padre_nombre = 'Escriba el nombre del padre, la madre o el representante.';
    if (!v('padre_telefono') && !v('padre_correo')) mal.padre_telefono = 'Escriba un teléfono o un correo.';
    if (!control('padre_correo')!.checkValidity()) mal.padre_correo = 'Revise el correo.';
  }
  return ordenar(mal);
}
const ordenar = (mal: Record<string, string>) => {
  const nombres = [...new Set([...form.elements].map((c) => (c as Control).name))];
  return Object.entries(mal).sort(([a], [b]) => nombres.indexOf(a) - nombres.indexOf(b));
};

let revisado = false;
function pintar(errores: [string, string][]) {
  const mal = new Map(errores);
  for (const n of new Set([...form.elements].map((c) => (c as Control).name))) if (n && n !== 'envio' && n !== 'web') marcar(n, mal.get(n) ?? '');
}
function mostrar(errores: [string, string][]) {
  revisado = true;
  pintar(errores);
  if (errores.length) control(errores[0][0])?.focus();
}
// Después del primer intento, cada aviso se quita solo al corregir.
form.addEventListener('input', () => revisado && pintar(revisar()));

const avisar = (texto: string) => {
  fallo.textContent = texto;
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (boton.disabled) return;
  avisar('');
  const errores = revisar();
  mostrar(errores);
  if (errores.length) return;

  boton.disabled = true;
  rotulo.textContent = 'Registrando…';
  const correo = (control('correo') as HTMLInputElement).value.trim();
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
    const d: { numero?: string; copia?: boolean; hoja?: string; mensaje?: string; errores?: Record<string, string> } = await r.json();
    if (r.ok && d.numero && d.hoja) return listo(d.numero, !!d.copia, d.hoja, correo);
    if (d.errores) mostrar(ordenar(d.errores));
    avisar(d.mensaje ?? 'No pudimos registrar su hoja. Inténtelo otra vez en unos minutos.');
  } catch {
    avisar('No pudimos confirmar el registro. Revise su conexión y pulse el botón otra vez: lo que escribió sigue aquí y no se registrará dos veces.');
  }
  boton.disabled = false;
  rotulo.textContent = 'Registrar mi hoja';
});

function listo(numero: string, copia: boolean, hoja: string, correo: string) {
  const caja = $('[data-listo]');
  $('[data-numero]', caja).textContent = numero;
  $('[data-correo]', caja).textContent = correo;
  $('[data-copia-si]', caja).hidden = !copia;
  $('[data-copia-no]', caja).hidden = copia;
  // La arma enviar.php, con todo lo que escribió la persona ya escapado.
  $('[data-hoja]', caja).innerHTML = hoja;
  form.reset();
  $('[data-zona]').hidden = true;
  caja.hidden = false;
  caja.focus();
  scrollTo({ top: 0 });
}
$('[data-imprimir]').addEventListener('click', () => print());
