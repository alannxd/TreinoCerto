import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anilhasPorLado } from '../src/domain/carga';
import { AMEIXA, ANILHAS, coresClaro, coresDemo, coresEscuro, MAGNESIO } from '../src/ui/tema';

function luz(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test('todo par de texto e fundo tem contraste de pelo menos 4,5:1', () => {
  const pares: [string, string, string][] = [
    ...ANILHAS.map((a, i): [string, string, string] => [`treino ${i}`, a.texto, a.fundo]),
    ['demo', MAGNESIO, coresDemo.fundo],
  ];
  for (const [tema, c] of [['claro', coresClaro], ['escuro', coresEscuro]] as const) {
    for (const fundo of [c.fundo, c.cartao]) {
      for (const k of ['tinta', 'tintaSuave', 'marcaTexto', 'erro'] as const) pares.push([`${tema} ${k}`, c[k], fundo]);
    }
    pares.push([`${tema} aviso`, c.tinta, c.aviso], [`${tema} marca`, AMEIXA, c.marca], [`${tema} painel`, '#FFFFFF', c.painel]);
  }
  for (const [nome, texto, fundo] of pares) {
    assert.ok(contraste(texto, fundo) >= 4.5, `${nome}: ${contraste(texto, fundo).toFixed(2)}`);
  }
});

test('anilhas de cada lado somam a carga pedida', () => {
  assert.equal(anilhasPorLado(15), null, 'menos que a barra');
  assert.deepEqual(anilhasPorLado(20), { anilhas: [], sobra: 0 });
  assert.deepEqual(anilhasPorLado(42.5), { anilhas: [10, 1.25], sobra: 0 });
  assert.deepEqual(anilhasPorLado(100), { anilhas: [25, 15], sobra: 0 });
  for (let kg = 20; kg <= 300; kg += 0.5) {
    const m = anilhasPorLado(kg)!;
    assert.ok(Math.abs(20 + 2 * (m.anilhas.reduce((a, b) => a + b, 0) + m.sobra) - kg) < 0.001, String(kg));
    assert.ok(m.sobra < 1.25);
  }
});
