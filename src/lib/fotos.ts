import { existsSync } from 'node:fs';
import sharp from 'sharp';

/** Ancho entre alto de una foto subida: ubica los puntos de la portada. */
export async function razonFoto(src: string, raiz = 'public'): Promise<number> {
  const { width, height } = (await sharp(raiz + decodeURI(src)).metadata()).autoOrient;
  return width / height;
}

const recortes = new Map<string, Promise<boolean>>();

/** ¿Es un producto recortado (fondo blanco o transparente)? Se miran las cuatro esquinas; una foto de escena da false. */
export function esRecorte(src: string, raiz = 'public'): Promise<boolean> {
  const ruta = raiz + decodeURI(src);
  if (!recortes.has(ruta)) {
    recortes.set(ruta, (async () => {
      if (!existsSync(ruta)) return false;
      const { data, info } = await sharp(ruta).autoOrient().ensureAlpha().resize(16, 16, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
      return [0, 15, 240, 255].every((n) => {
        const [r, g, b, a] = data.subarray(n * info.channels);
        return a < 40 || Math.min(r, g, b) > 232;
      });
    })());
  }
  return recortes.get(ruta)!;
}

/** srcset de las copias WebP de una foto; undefined si faltan la de 640 o la de 1280 (se usa el original). Las de 960 y 1920 son opcionales. */
export function srcsetWebp(src: string, raiz = 'public'): string | undefined {
  if (!/^\/.*\.(jpe?g|png)$/i.test(src)) return;
  const todas = [640, 960, 1280, 1920].map((ancho) => [src.replace(/\.\w+$/, `-${ancho}.webp`), ancho] as const);
  const copias = todas.filter(([url]) => existsSync(raiz + decodeURI(url)));
  if (!copias.some(([, a]) => a === 640) || !copias.some(([, a]) => a === 1280)) return;
  // En srcset el espacio y la coma separan candidatos.
  return copias.map(([url, ancho]) => `${encodeURI(decodeURI(url)).replaceAll(',', '%2C')} ${ancho}w`).join(', ');
}
