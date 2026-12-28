import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aHtml } from './markdown.ts';

test('el HTML pegado no llega a la página, pero su texto sí', async () => {
  const r = await aHtml('Hola <b onclick="x()">mundo</b><br>fin\n\n<script>alert(1)</script>\n\n<div><img src=x onerror=alert(1)>Texto</div>\n\n<scr<script>ipt>malo');
  assert.doesNotMatch(r, /<script|onclick|onerror|alert\(1\)|<div/i);
  assert.match(r, /Hola mundo<br>fin/);
  assert.match(r, /Texto/);
});

test('un enlace peligroso queda en texto; los normales funcionan', async () => {
  assert.equal((await aHtml('[x](javascript:alert(1))')).trim(), '<p>x</p>');
  assert.doesNotMatch(await aHtml('[x](JaVaScRiPt:alert(1)) ![y](data:text/html,1)'), /href|src=/);
  for (const u of ['/productos/', 'https://a.pe/?a=1&b=2', 'tel:+51954150054', '#paso']) assert.match(await aHtml(`[x](${u})`), /<a href=/);
});

test('sin segundo título principal', async () => {
  assert.match(await aHtml('# Uno\n\n## Dos'), /<h2>Uno<\/h2>\s*<h2>Dos<\/h2>/);
});

test('la tabla va en una caja que se desliza', async () => {
  const r = await aHtml('| A | B |\n|---|---|\n| 1 | **2** |');
  assert.match(r, /class="tabla-ancha"[^>]*tabindex="0"><table><thead><tr><th scope="col">A/);
  assert.match(r, /<td><strong>2<\/strong>/);
});

test('el atributo alt no se puede romper con comillas', async () => {
  assert.match(await aHtml('![a "b" <c>](https://a.pe/x.jpg)'), /alt="a &quot;b&quot; &lt;c&gt;"/);
});

test('cuadros de aviso: con o sin negrita, y una cita normal sigue siendo cita', async () => {
  for (const t of ['> Peligro: no toque', '> **Peligro:** no toque', '> **Peligro**: No toque', '> PELIGRO:\n> no toque']) {
    assert.match(await aHtml(t), /<div class="aviso aviso-peligro" role="note"><svg.*<p class="aviso-nombre">Peligro<\/p><p>No toque<\/p>\s*<\/div><\/div>/, t);
  }
  assert.match(await aHtml('> **Atención: todo en negrita**'), /<p><strong>Todo en negrita<\/strong><\/p>/);
  assert.match(await aHtml('> Consejo: a\n>\n> - uno\n> - dos'), /aviso-consejo.*<p>A<\/p>\s*<ul>/s);
  assert.match(await aHtml('> Peligroso no es'), /^<blockquote><p>Peligroso/);
});

test('tabla y lista de clases de fuego con sus símbolos', async () => {
  const t = await aHtml('| Agente | A | Clase K |\n|---|---|---|\n| **CO2** | Sí* | No |');
  assert.match(t, /aria-label="Clase A: Sólidos/);
  assert.match(t, /aria-label="Clase K: Aceites/);
  assert.match(t, /<th scope="row"><strong>CO2/);
  assert.match(t, /<td class="si">.*Sí<\/span>\*<\/span><\/td><td>No<\/td>/);
  assert.match(await aHtml('- **Clase A:** x\n- **Clase B:** y'), /lista-clases"><li><svg.*?<\/svg><div><strong>Clase A:/);
  assert.match(await aHtml('- **PQS:** x\n- **Clase D:** y'), /^<ul>\s*<li>/);
});

test('cada tabla se anuncia con el título de su sección', async () => {
  const tabla = '| a | b |\n|---|---|\n| 1 | 2 |\n';
  const h = await aHtml(`${tabla}\n## De «6 kg»\n\n${tabla}\n## De CO2\n\n${tabla}`);
  assert.deepEqual(h.match(/aria-label="[^"]*"/g), ['aria-label="Tabla"', 'aria-label="Tabla: De «6 kg»"', 'aria-label="Tabla: De CO2"']);
});
