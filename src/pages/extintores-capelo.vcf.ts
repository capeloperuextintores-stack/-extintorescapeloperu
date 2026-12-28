import type { APIRoute } from 'astro';
import { obtenerSitio } from '../lib/sitio';

/** Tarjeta para guardar el contacto en el teléfono. */
export const GET: APIRoute = async ({ site }) => {
  const s = await obtenerSitio();
  const limpio = (t: string) => t.replace(/([\\,;])/g, '\\$1');
  const lineas = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${limpio(s.nombre_comercial)};;;`,
    `FN:${limpio(s.nombre_comercial)}`,
    `ORG:${limpio(s.nombre_comercial)}`,
    ...s.telefonos.map((t) => `TEL;TYPE=WORK,VOICE:+51${t.replace(/\s/g, '')}`),
    ...s.correos.map((c) => `EMAIL;TYPE=WORK:${c}`),
    ...s.direcciones.slice(0, 1).map((d) => `ADR;TYPE=WORK:;;${limpio(d.direccion)};;;;Perú`),
    `URL:${new URL('/', site).href}`,
    'END:VCARD',
  ];
  return new Response(lineas.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } });
};
