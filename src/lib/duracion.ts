import { existsSync, readFileSync } from 'node:fs';

/** Duración de un MP4 ("1:02"), leída de su cabecera `mvhd`; undefined si no se puede leer. */
export function duracionMp4(src: string, raiz = 'public'): string | undefined {
  const ruta = raiz + decodeURI(src);
  if (!existsSync(ruta)) return;
  const datos = readFileSync(ruta);
  const i = datos.indexOf('mvhd') + 4;
  if (i < 4 || i + 32 > datos.length) return;
  const larga = datos[i] === 1;
  const escala = datos.readUInt32BE(i + (larga ? 20 : 12));
  const total = larga ? Number(datos.readBigUInt64BE(i + 24)) : datos.readUInt32BE(i + 16);
  if (!escala || !total) return;
  const s = Math.round(total / escala);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
