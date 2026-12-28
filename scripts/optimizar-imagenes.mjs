// Crea las copias WebP (640 y 1280 px; también 960 para las del blog y las portadas del blog, de la galería y de contacto, y 960 y 1920 para las heroe-) de las fotos subidas. `npm run build` lo ejecuta solo.
import { readFile, readdir, rm, stat } from 'node:fs/promises';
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
// Fotos principales del blog, y portadas del blog, de la galería y de contacto: en el celular la de 640 no alcanza y la de 1280 pesa de más.
const guias = 'src/content/blog';
const paginas = (await readdir(guias)).filter((n) => n.endsWith('.json')).map((f) => join(guias, f));
for (const f of [...paginas, 'src/content/paginas/blog.json', 'src/content/paginas/galeria.json', 'src/content/paginas/contacto.json']) {
  const { imagen } = JSON.parse(await readFile(f, 'utf8'));
  if (!/\.(jpe?g|png)$/i.test(imagen ?? '')) continue;
  const origen = join('public', decodeURI(imagen));
  const meta = await sharp(origen).metadata().catch(() => null);
  if (!meta) continue;
  if (meta.autoOrient.width >= 960) trabajos.push([origen, 960]);
  else await rm(origen.replace(/\.\w+$/, '-960.webp'), { force: true });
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
