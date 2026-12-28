import { existsSync } from 'node:fs';
import { Marked } from 'marked';
import sharp from 'sharp';
import { CLASES_FUEGO, svgClase, type ClaseFuegoId } from './clases-fuego.ts';
import { srcsetWebp } from './fotos.ts';

/**
 * Los textos largos del panel pasan todos por aquí:
 * - el HTML escrito a mano no llega a la página (solo <br>); queda su texto;
 * - los enlaces solo pueden ir a la web, a otra página, a un correo o a un teléfono;
 * - el único título principal es el de la página;
 * - una cita que empieza con «Peligro:», «Atención:» o «Consejo:» es un cuadro de aviso;
 * - en una tabla, las columnas A, B, C, D y K llevan su símbolo, y «Sí», una marca;
 * - una lista de clases («**Clase A:** …») lleva el símbolo de cada una;
 * - las tablas anchas se deslizan y las fotos usan sus copias livianas.
 */
const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sinEtiquetas = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->|<(script|style|iframe)\b[\s\S]*?(?:<\/\1\s*>|$)/gi, '')
    .split(/<br\s*\/?>/i)
    .map((t) => t.replace(/<[^>]*>/g, '').replace(/</g, '&lt;'))
    .join('<br>');
export const enlaceSeguro = (href: string) => /^(?:https?:\/\/|mailto:|tel:|\/|#)/i.test(href.trim());

const trazo = (d: string) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const AVISOS = {
  peligro: ['Peligro', '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'],
  atencion: ['Atención', '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>'],
  consejo: ['Consejo', '<path d="M15 14c.2-1 .7-1.7 1.5-2.5A5.5 5.5 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'],
} as const;
/** El tipo puede venir en negrita, con los dos puntos dentro o fuera. */
const TIPO_AVISO = /^\s*<p>\s*(?:<strong>)?\s*(peligro|atenci[oó]n|consejo)\s*(?::\s*(?:<\/strong>)?|<\/strong>\s*:)\s*(?:<br>)?\s*/i;
const claseDe = (texto: string) => /^(?:Clase )?([ABCDK])$/.exec(texto.trim())?.[1] as ClaseFuegoId | undefined;

const md = new Marked({
  async: true,
  async walkTokens(t) {
    if (t.type !== 'image' || !t.href.startsWith('/')) return;
    const ruta = 'public' + decodeURI(t.href);
    if (existsSync(ruta)) Object.assign(t, { medida: (await sharp(ruta).metadata()).autoOrient });
  },
  renderer: {
    html: ({ text }) => sinEtiquetas(text),
    heading({ tokens, depth }) {
      const n = Math.max(2, depth);
      return `<h${n}>${this.parser.parseInline(tokens)}</h${n}>\n`;
    },
    blockquote({ tokens }) {
      const dentro = this.parser.parse(tokens);
      const tipo = TIPO_AVISO.exec(dentro);
      if (!tipo) return `<blockquote>${dentro}</blockquote>\n`;
      const clave = tipo[1].toLowerCase().replace('ó', 'o') as keyof typeof AVISOS;
      const [nombre, icono] = AVISOS[clave];
      // Toda la frase en negrita: se devuelve la etiqueta que se llevó el recorte.
      const abierta = /<strong>/.test(tipo[0]) && !/<\/strong>/.test(tipo[0]);
      const texto = dentro.slice(tipo[0].length);
      // «peligro: no eche agua» → el texto pasa a ser una frase propia.
      const frase = texto.replace(/^(\p{Ll})/u, (l) => l.toUpperCase());
      return `<div class="aviso aviso-${clave}" role="note">${trazo(icono)}<div><p class="aviso-nombre">${nombre}</p><p>${abierta ? '<strong>' : ''}${frase}</div></div>\n`.replace(/<p><\/p>/, '');
    },
    list({ items, ordered }) {
      const clases = items.map((i) => /^\*\*Clase ([ABCDK])\b/.exec(i.text)?.[1] as ClaseFuegoId | undefined);
      if (ordered || clases.length < 2 || clases.includes(undefined)) return false;
      return `<ul role="list" class="lista-clases">${items.map((i, n) => `<li>${svgClase(clases[n]!, 40)}<div>${this.parser.parse(i.tokens)}</div></li>`).join('')}</ul>\n`;
    },
    link({ href, tokens }) {
      const texto = this.parser.parseInline(tokens);
      return enlaceSeguro(href) ? `<a href="${escapar(href.trim())}">${texto}</a>` : texto;
    },
    image(t) {
      if (!enlaceSeguro(t.href)) return '';
      const webp = srcsetWebp(t.href);
      const { width, height } = (t as unknown as { medida?: { width: number; height: number } }).medida ?? {};
      const img = `<img src="${escapar(t.href)}" alt="${escapar(t.text)}"${width ? ` width="${width}" height="${height}"` : ''} loading="lazy" decoding="async">`;
      return webp ? `<picture class="contents"><source type="image/webp" srcset="${escapar(webp)}" sizes="(min-width: 48rem) 680px, 100vw">${img}</picture>` : img;
    },
    table(t) {
      const clases = t.header.map((c) => claseDe(c.text));
      if (!clases[0] && clases.filter(Boolean).length > 1) {
        const cabeza = t.header.map((c, i) => `<th scope="col">${clases[i] ? svgClase(clases[i], 34, `Clase ${clases[i]}: ${CLASES_FUEGO[clases[i]]}`) : this.parser.parseInline(c.tokens)}</th>`);
        const celda = (html: string) => {
          const si = /^s[ií](\**)$/i.exec(html.trim());
          if (si) return `<td class="si"><span>${trazo('<path d="M20 6 9 17l-5-5"/>')}<span class="sr-only">Sí</span>${si[1]}</span></td>`;
          return `<td>${html}</td>`;
        };
        const filas = t.rows.map((r) => `<tr>${r.map((c, i) => (i ? celda(this.parser.parseInline(c.tokens)) : `<th scope="row">${this.parser.parseInline(c.tokens)}</th>`)).join('')}</tr>`);
        return `<div class="tabla-ancha tabla-clases" role="region" aria-label="Tabla de clases de fuego" tabindex="0"><table><thead><tr>${cabeza.join('')}</tr></thead><tbody>${filas.join('')}</tbody></table></div>\n`;
      }
      const fila = (celdas: typeof t.header, tag: string) =>
        `<tr>${celdas.map((c) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`;
      return `<div class="tabla-ancha" role="region" aria-label="Tabla" tabindex="0"><table><thead>${fila(t.header, 'th')}</thead><tbody>${t.rows.map((r) => fila(r, 'td')).join('')}</tbody></table></div>\n`;
    },
  },
});

/** Cada tabla se anuncia con el título de su sección: «Tabla: Extintores de CO2». */
export const aHtml = async (texto: string): Promise<string> => {
  let titulo = '';
  return (await md.parse(texto)).replace(/<h[2-6]>([\s\S]*?)<\/h[2-6]>|aria-label="Tabla"/g, (todo, encabezado?: string) => {
    if (encabezado === undefined) return titulo ? `aria-label="Tabla: ${titulo}"` : todo;
    titulo = encabezado.replace(/<[^>]*>/g, '').replace(/"/g, '&quot;');
    return todo;
  });
};
