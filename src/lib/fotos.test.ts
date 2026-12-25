import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { srcsetWebp } from './fotos.ts';

test('srcsetWebp usa las copias solo si existen', () => {
  const raiz = mkdtempSync(`${tmpdir()}/fotos-`);
  assert.equal(srcsetWebp('/mi foto.jpg', raiz), undefined);
  for (const a of [640, 1280]) writeFileSync(`${raiz}/mi foto-${a}.webp`, '');
  assert.equal(srcsetWebp('/mi foto.jpg', raiz), '/mi%20foto-640.webp 640w, /mi%20foto-1280.webp 1280w');
  assert.equal(srcsetWebp('https://x.pe/a.jpg', raiz), undefined);
});

test('srcsetWebp suma la copia de 1920 si existe, sin reemplazar a las otras', () => {
  const raiz = mkdtempSync(`${tmpdir()}/fotos-`);
  writeFileSync(`${raiz}/heroe-a-1920.webp`, '');
  writeFileSync(`${raiz}/heroe-a-640.webp`, '');
  assert.equal(srcsetWebp('/heroe-a.jpg', raiz), undefined);
  writeFileSync(`${raiz}/heroe-a-1280.webp`, '');
  assert.equal(srcsetWebp('/heroe-a.jpg', raiz), '/heroe-a-640.webp 640w, /heroe-a-1280.webp 1280w, /heroe-a-1920.webp 1920w');
});
