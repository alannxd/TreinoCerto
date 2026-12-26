import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EXERCICIOS } from '../src/data/exercises';
import { DEMONSTRACOES } from '../src/demo/demonstracoes';

test('todo exercício tem legenda e passo a passo, e não há sobra', () => {
  assert.deepEqual(Object.keys(DEMONSTRACOES).sort(), EXERCICIOS.map((e) => e.id).sort());
  for (const d of Object.values(DEMONSTRACOES)) assert.equal(d.passos.length, 3);
});

test('todo exercício tem capa, miniatura e vídeo, e não há arquivo sobrando', () => {
  const midia = readFileSync('src/demo/midia.ts', 'utf8');
  const esperados = EXERCICIOS.flatMap(({ id }) =>
    [`${id}.webp`, `${id}_mini.webp`, ...(DEMONSTRACOES[id].isometrico ? [] : [`${id}.mp4`])]);
  for (const arquivo of esperados) {
    assert.ok(existsSync(`assets/demos/${arquivo}`), arquivo);
    assert.ok(midia.includes(`/${arquivo}'`), `${arquivo} fora de midia.ts`);
  }
  assert.deepEqual(readdirSync('assets/demos').sort(), esperados.sort());
});
