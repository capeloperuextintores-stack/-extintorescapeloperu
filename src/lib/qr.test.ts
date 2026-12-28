import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { qr } from './qr.ts';

const huella = (t: string) => createHash('sha1').update(qr(t).map((f) => f.map(Number).join('')).join('\n')).digest('hex').slice(0, 12);

test('qr: 29 cuadros por lado, todos definidos, y sin cambios desde que se comprobó con un lector', () => {
  const m = qr('https://wa.me/51954150054');
  assert.equal(m.length, 29);
  assert.ok(m.every((f) => f.length === 29 && f.every((c) => typeof c === 'boolean')));
  assert.equal(huella('https://wa.me/51954150054'), 'df696f48eafd');
});

test('qr: avisa si el texto no cabe', () => {
  assert.doesNotThrow(() => qr('a'.repeat(42)));
  assert.throws(() => qr('a'.repeat(43)), /muy largo/);
});
