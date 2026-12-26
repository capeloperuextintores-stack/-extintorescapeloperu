import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

test('la configuración del panel es YAML válido y sin campos repetidos', () => {
  const config = parse(readFileSync('public/admin/config.yml', 'utf8'));
  const revisar = (campos: any[], ruta: string) => {
    const nombres = campos.map((c) => c.name);
    assert.deepEqual(nombres, [...new Set(nombres)], ruta);
    for (const c of campos) if (c.fields) revisar(c.fields, `${ruta}.${c.name}`);
  };
  for (const col of config.collections) {
    if (col.fields) revisar(col.fields, col.name);
    for (const f of col.files ?? []) revisar(f.fields, `${col.name}.${f.name}`);
  }
});
