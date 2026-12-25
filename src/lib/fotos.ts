import { existsSync } from 'node:fs';
import sharp from 'sharp';

/** Ancho entre alto de una foto subida: ubica los puntos de la portada. */
export async function razonFoto(src: string, raiz = 'public'): Promise<number> {
  const { width, height } = (await sharp(raiz + decodeURI(src)).metadata()).autoOrient;
  return width / height;
}

/** srcset de las copias WebP de una foto; undefined si faltan la de 640 o la de 1280 (se usa el original). La de 1920 es opcional. */
export function srcsetWebp(src: string, raiz = 'public'): string | undefined {
  if (!/^\/.*\.(jpe?g|png)$/i.test(src)) return;
  const todas = [640, 1280, 1920].map((ancho) => [src.replace(/\.\w+$/, `-${ancho}.webp`), ancho] as const);
  const copias = todas.filter(([url]) => existsSync(raiz + decodeURI(url)));
  if (!copias.some(([, a]) => a === 640) || !copias.some(([, a]) => a === 1280)) return;
  // En srcset el espacio y la coma separan candidatos.
  return copias.map(([url, ancho]) => `${encodeURI(decodeURI(url)).replaceAll(',', '%2C')} ${ancho}w`).join(', ');
}
