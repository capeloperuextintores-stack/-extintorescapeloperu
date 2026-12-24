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
