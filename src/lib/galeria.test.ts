import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { duracionMp4 } from './duracion.ts';
import { intercalar } from './galeria.ts';

test('la cuadrícula mezcla los grupos sin perder piezas ni repetir columna', () => {
  assert.deepEqual(intercalar([['v1', 'v2'], ['p1', 'p2', 'p3'], [], ['t1']]), ['v1', 'p1', 't1', 'p2', 'v2', 'p3']);
  assert.deepEqual(intercalar([]), []);
});

test('la duración se lee de la cabecera del MP4', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mp4-'));
  try {
    const v0 = Buffer.alloc(60);
    v0.write('mvhd', 4);
    v0.writeUInt32BE(1000, 20);
    v0.writeUInt32BE(62400, 24);
    writeFileSync(join(dir, 'a.mp4'), v0);
    const v1 = Buffer.alloc(60);
    v1.write('mvhd', 4);
    v1[8] = 1;
    v1.writeUInt32BE(600, 28);
    v1.writeBigUInt64BE(54000n, 32);
    writeFileSync(join(dir, 'b.mp4'), v1);
    writeFileSync(join(dir, 'c.mp4'), 'no es un video');
    assert.equal(duracionMp4('/a.mp4', dir), '1:02');
    assert.equal(duracionMp4('/b.mp4', dir), '1:30');
    assert.equal(duracionMp4('/c.mp4', dir), undefined);
    assert.equal(duracionMp4('/no-existe.mp4', dir), undefined);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
