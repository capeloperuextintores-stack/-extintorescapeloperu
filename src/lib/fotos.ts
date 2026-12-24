import { existsSync } from 'node:fs';

/** srcset de las copias WebP de una foto; undefined si no están las dos (se usa el original). */
export function srcsetWebp(src: string, raiz = 'public'): string | undefined {
  if (!/^\/.*\.(jpe?g|png)$/i.test(src)) return;
  const copias = [640, 1280].map((ancho) => [src.replace(/\.\w+$/, `-${ancho}.webp`), ancho] as const);
  if (!copias.every(([url]) => existsSync(raiz + decodeURI(url)))) return;
  // En srcset el espacio y la coma separan candidatos.
  return copias.map(([url, ancho]) => `${encodeURI(decodeURI(url)).replaceAll(',', '%2C')} ${ancho}w`).join(', ');
}
