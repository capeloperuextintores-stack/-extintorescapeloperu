// Crea las copias WebP (640 y 1280 px; también 960 y 1920 para las heroe-) de las fotos subidas. `npm run build` lo ejecuta solo.
import { readdir, rm, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const carpeta = 'public/images/uploads';
const archivos = (await readdir(carpeta, { recursive: true })).filter((f) => /\.(jpe?g|png)$/i.test(f));
const trabajos = [
  ...archivos.flatMap((f) => [640, 1280].map((ancho) => [join(carpeta, f), ancho])),
  ['public/logo-capelo.png', 320],
];
const esHeroe = (f) => basename(f).startsWith('heroe-');
// La portada va a todo el ancho. Solo si el original da la medida: el ancho del srcset debe ser cierto.
for (const f of archivos.filter(esHeroe)) {
  const origen = join(carpeta, f);
  const { width } = (await sharp(origen).metadata()).autoOrient;
  for (const ancho of [960, 1920]) {
    if (width >= ancho) trabajos.push([origen, ancho]);
    // Si la foto nueva es más pequeña, esa copia sería la de la foto anterior.
    else await rm(origen.replace(/\.\w+$/, `-${ancho}.webp`), { force: true });
  }
}
let creadas = 0;
for (const [origen, ancho] of trabajos) {
  const destino = origen.replace(/\.\w+$/, `-${ancho}.webp`);
  // Solo si falta o el original cambió.
  const hecha = await stat(destino).catch(() => null);
  if (hecha && hecha.mtimeMs >= (await stat(origen)).mtimeMs) continue;
  // Las heroe- se ven a pantalla completa: más calidad para conservar la textura.
  await sharp(origen).rotate().resize({ width: ancho, withoutEnlargement: true }).webp({ quality: esHeroe(origen) ? 84 : 72 }).toFile(destino);
  creadas++;
}
console.log(`Imágenes WebP creadas: ${creadas}`);
