import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { duracionMp4 } from './duracion.ts';
import { anchaEnCelular, mosaico } from './mosaico.ts';

test('el mosaico pone todas las fotos y no deja huecos', () => {
  for (let n = 1; n <= 40; n++) {
    const m = mosaico(n);
    assert.equal(m.length, n);
    let fila = 0;
    // La grande (4 columnas y dos filas) y las dos de su lado llenan un bloque completo.
    if (m[0] === 4) assert.deepEqual(m.splice(0, 3), [4, 2, 2]);
    for (const c of m) {
      fila += c;
      assert.ok(fila <= 6, `${n} fotos: una fila se pasa`);
      if (fila === 6) fila = 0;
    }
    assert.equal(fila, 0, `${n} fotos: la última fila queda incompleta`);
  }
  assert.deepEqual(mosaico(0), []);
});

test('en celular, de dos en dos, tampoco quedan huecos', () => {
  for (let n = 1; n <= 40; n++) {
    const celdas = Array.from({ length: n }, (_, i) => (anchaEnCelular(i, n) ? 2 : 1)).reduce((a, b) => a + b, 0);
    assert.equal(celdas % 2, 0, `${n} fotos`);
  }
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
