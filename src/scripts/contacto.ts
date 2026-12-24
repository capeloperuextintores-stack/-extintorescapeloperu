import { mensajeContacto } from '../lib/contacto.ts';

const datos: { whatsapp: string; urlWeb: string } = JSON.parse(document.getElementById('contacto-datos')!.textContent!);
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const form = $<HTMLFormElement>('#contacto-form');
const nombre = $<HTMLInputElement>('#contacto-nombre');
const telefono = $<HTMLInputElement>('#contacto-telefono');
const interes = $<HTMLSelectElement>('#contacto-interes');
const mensaje = $<HTMLTextAreaElement>('#contacto-mensaje');
const error = $('#contacto-nombre-error');
const enviado = $('[data-contacto-enviado]');
const enlaceWa = $<HTMLAnchorElement>('[data-enlace-wa]');
const estado = $('[data-contacto-estado]');

nombre.addEventListener('input', () => {
  if (!nombre.value.trim()) return;
  error.hidden = true;
  nombre.removeAttribute('aria-invalid');
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!nombre.value.trim()) {
    error.textContent = 'Escriba su nombre para que sepamos a quién responder.';
    error.hidden = false;
    nombre.setAttribute('aria-invalid', 'true');
    nombre.focus();
    return;
  }
  const texto = mensajeContacto(
    { nombre: nombre.value, telefono: telefono.value, interes: interes.value, mensaje: mensaje.value },
    datos.urlWeb,
  );
  // sitio.ts importa astro:content (solo servidor): se arma el enlace aquí, igual que enlaceWhatsApp
  const url = `https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(texto)}`;
  window.open(url, '_blank', 'noopener');
  enlaceWa.href = url;
  enviado.hidden = false;
  estado.textContent = 'Se abrió WhatsApp.';
});
