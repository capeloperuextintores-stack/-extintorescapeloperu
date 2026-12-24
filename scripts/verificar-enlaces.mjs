import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function htmls(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmls(p) : n.endsWith('.html') ? [p] : [];
  });
}

/** Enlaces internos (href/src que empiezan por "/") de dist que no resuelven a un archivo. */
export function buscarRotos(dirDist) {
  const raiz = resolve(dirDist);
  const rotos = [];
  for (const archivo of htmls(raiz)) {
    const html = readFileSync(archivo, 'utf8');
    for (const [, enlace] of html.matchAll(/\s(?:href|src)=["'](\/(?!\/)[^"']*)["']/g)) {
      const ruta = decodeURIComponent(enlace.split(/[?#]/)[0]);
      const destino = join(raiz, ruta.endsWith('/') ? ruta + 'index.html' : ruta);
      if (!existsSync(destino) && !existsSync(join(destino, 'index.html'))) {
        rotos.push({ pagina: archivo.slice(raiz.length + 1).replaceAll('\\', '/'), enlace });
      }
    }
  }
  return rotos;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rotos = buscarRotos(process.argv[2] ?? 'dist');
  for (const { pagina, enlace } of rotos) console.error(`Enlace roto en ${pagina}: ${enlace}`);
  process.exit(rotos.length ? 1 : 0);
}
