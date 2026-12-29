import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const { expo } = JSON.parse(readFileSync('app.json', 'utf8'));
const montar = createRequire(import.meta.url)('../app.config.js');

function com(variaveis: Record<string, string>) {
  const antes = { ...process.env };
  delete process.env.TREINOCERTO_BASE;
  delete process.env.TREINOCERTO_TESTE;
  Object.assign(process.env, variaveis);
  try {
    return montar({ config: expo });
  } finally {
    process.env = antes;
  }
}

test('sem variável, a configuração é a do app.json', () => {
  assert.deepEqual(com({}), expo);
});

test('a versão web publicada leva a subpasta', () => {
  const c = com({ TREINOCERTO_BASE: '/TreinoCerto' });
  assert.equal(c.experiments.baseUrl, '/TreinoCerto');
  assert.equal(c.android.package, 'app.treinocerto');
});

test('o APK de teste não usa o identificador do app oficial', () => {
  const c = com({ TREINOCERTO_TESTE: '1' });
  assert.equal(c.android.package, 'app.treinocerto.teste');
  assert.notEqual(c.name, expo.name);
  assert.deepEqual(c.android.blockedPermissions, expo.android.blockedPermissions);
});
