import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idYouTube } from './youtube.ts';

const ID = 'dQw4w9WgXcQ';

test('formas válidas de YouTube', () => {
  for (const u of [
    `https://www.youtube.com/watch?v=${ID}&t=10`,
    `https://youtu.be/${ID}?si=x`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
  ]) assert.equal(idYouTube(u), ID, u);
});

test('no YouTube o ID inválido', () => {
  for (const u of ['https://vimeo.com/1', 'https://youtube.com/@canal', 'hola', 'https://youtu.be/abcdefghij'])
    assert.equal(idYouTube(u), null, u);
});
