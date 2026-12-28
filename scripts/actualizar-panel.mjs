// Guarda en la web una versión fija del panel (Sveltia CMS): node scripts/actualizar-panel.mjs 5.14.0
// Cada archivo se compara con la huella que publica el registro; si uno no coincide, no se cambia nada.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('Indique la versión, por ejemplo: node scripts/actualizar-panel.mjs 5.14.0');
const origen = `https://unpkg.com/@sveltia/cms@${version}`;
const pedir = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} en ${url}`);
  return r;
};
const { files } = await (await pedir(`${origen}/?meta`)).json();
const lista = files.filter((f) => f.path === '/dist/sveltia-cms.js' || (f.path.startsWith('/dist/chunks/') && !f.path.endsWith('.map')));
const listos = [];
for (let i = 0; i < lista.length; i += 8) {
  listos.push(
    ...(await Promise.all(
      lista.slice(i, i + 8).map(async (f) => {
        const datos = Buffer.from(await (await pedir(origen + f.path)).arrayBuffer());
        const huella = 'sha256-' + createHash('sha256').update(datos).digest('base64');
        if (huella !== f.integrity) throw new Error(`La huella no coincide: ${f.path}`);
        return [f.path.replace('/dist/', ''), datos];
      }),
    )),
  );
}
const admin = 'public/admin';
const carpeta = `cms-${version}`;
for (const [ruta, datos] of listos) {
  const destino = join(admin, carpeta, ruta);
  await mkdir(dirname(destino), { recursive: true });
  await writeFile(destino, datos);
}
const pagina = join(admin, 'index.html');
await writeFile(pagina, (await readFile(pagina, 'utf8')).replace(/src="[^"]*sveltia-cms[^"]*"/, `src="/admin/${carpeta}/sveltia-cms.js"`));
for (const d of await readdir(admin)) if (/^cms-\d/.test(d) && d !== carpeta) await rm(join(admin, d), { recursive: true });
console.log(`Panel ${version}: ${listos.length} archivos verificados.`);
