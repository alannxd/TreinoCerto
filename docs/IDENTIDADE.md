# Identidade do TreinoCerto

**Conceito:** Treino é a barra, Certo é o ✓. O símbolo é uma barra carregada que se dobra e vira um sinal de certo.

## Símbolo
- Fonte: `assets/marca.svg`. No app: `Simbolo` e `Marca` em `src/components/Marca.tsx`.
- Preferir barra magnésio, anilhas laranja e fundo ameixa. Sobre cor viva, usar tudo em ameixa.
- Não girar, não contornar, não trocar as proporções. Tamanho mínimo: 24 px.

## Cores (`src/ui/tema.ts`)
| Nome | Valor | Uso |
|---|---|---|
| Ameixa | `#1C1226` | Texto, fundo do símbolo, texto sobre qualquer cor viva |
| Magnésio | `#F6F2FA` | Texto e barra sobre ameixa |
| Laranja | `#FF5A36` | Marca, ação principal, músculo em destaque |

Cada treino tem uma cor (A a F): laranja, azul, amarelo, verde, lilás e rosa. A cor do treino toma a tela.
Texto sobre essas cores é sempre ameixa. `tests/identidade.test.ts` confere o contraste.

## Letra
- **Big Shoulders** (700 a 900): títulos, números e botões.
- **Hanken Grotesk** (400 a 600): leitura.

## Movimento (`src/ui/movimento.ts`)
Coisas pesadas que deslizam e encaixam. Molas curtas, sem flutuar.
- **Abertura:** as anilhas encaixam, a barra vira ✓ e a tela sobe.
- **Barra de anilhas:** todo progresso é uma barra sendo carregada. Etapa por fazer é um ponto, etapa feita é uma anilha. Só cores sólidas.
- **Barra carregada:** mostra as anilhas de cada lado para a carga escolhida.
- **Onda:** ao terminar a série, a cor do treino nasce no botão e toma a tela.
- **Fim do treino:** a barra vira ✓ e os números contam.

Com "reduzir movimento" ligado no sistema, as animações decorativas não rodam.
