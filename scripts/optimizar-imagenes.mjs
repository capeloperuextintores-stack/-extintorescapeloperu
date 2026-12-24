// Crea las copias WebP (640 y 1280 px) de las fotos subidas. `npm run build` lo ejecuta solo.
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const carpeta = 'public/images/uploads';
const archivos = (await readdir(carpeta, { recursive: true })).filter((f) => /\.(jpe?g|png)$/i.test(f));
const trabajos = [
  ...archivos.flatMap((f) => [640, 1280].map((ancho) => [join(carpeta, f), ancho])),
  ['public/logo-capelo.png', 320],
];
let creadas = 0;
for (const [origen, ancho] of trabajos) {
  const destino = origen.replace(/\.\w+$/, `-${ancho}.webp`);
  // Solo si falta o el original cambió.
  const hecha = await stat(destino).catch(() => null);
  if (hecha && hecha.mtimeMs >= (await stat(origen)).mtimeMs) continue;
  await sharp(origen).rotate().resize({ width: ancho, withoutEnlargement: true }).webp({ quality: 72 }).toFile(destino);
  creadas++;
}
console.log(`Imágenes WebP creadas: ${creadas}`);
