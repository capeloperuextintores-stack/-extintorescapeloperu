import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { buscarRotos } from './verificar-enlaces.mjs';

test('solo se reporta el enlace interno que no resuelve', () => {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  mkdirSync(join(dist, 'a'));
  writeFileSync(join(dist, 'a', 'index.html'), '');
  writeFileSync(
    join(dist, 'index.html'),
    `<a href="/a/">1</a><a href="/b/">2</a><a href="//cdn.x/y.js">3</a>
     <a href="mailto:a@b.c">4</a><a href="#x">5</a><a href="/a/?q=1#h">6</a>`,
  );
  assert.deepEqual(buscarRotos(dist), [{ pagina: 'index.html', enlace: '/b/' }]);
});
