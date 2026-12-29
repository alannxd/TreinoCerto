# Demonstrações em 3D

Todos os vídeos são feitos por nós, com programas gratuitos. Nenhum depende de assinatura ou compra.

| Peça | Origem | Licença |
|---|---|---|
| Corpo humano e esqueleto | MakeHuman, pelo complemento MPFB 2.0.18 | CC0: uso livre, sem crédito obrigatório |
| Programa 3D | Blender 4.5 LTS | GPL no programa; a imagem gerada é nossa |
| Aparelhos, poses, luz e cores | Este projeto, em `ferramentas/3d` | Do projeto |

## Como funciona

| Arquivo | Função |
|---|---|
| `corpo.py` | Cria o corpo, veste a bermuda e pinta a área de cada músculo |
| `cena.py` | Cores da marca, luz e câmera |
| `motor.py` | Calcula a posição do corpo (mãos na barra, pés no chão) e as peças simples: barra, halter, cabo |
| `aparelhos.py` | Bancos, torres de peso, polias, Smith, leg press e as outras máquinas |
| `conferir.py` | Encosta os estofados no corpo e avisa quando algo está errado (veja abaixo) |
| `exercicios.py` | Pose inicial, pose final, aparelho e câmera de cada exercício |
| `gerar.py` | Gera 48 quadros por exercício |
| `montar.py` | Junta os quadros em vídeo, capa e miniatura, em `assets/demos` |
| `midia.py` | Atualiza `src/demo/midia.ts` |

## Gerar de novo

Requer Blender com o MPFB, e Python com `pillow` e `imageio-ffmpeg`. O Blender deste computador fica em
`C:\Ferramentas3D\blender`.

```
blender -b --python ferramentas/3d/corpo.py -- C:\pasta\corpo.blend
blender -b --python ferramentas/3d/gerar.py -- C:\pasta\corpo.blend C:\pasta\quadros 48 720 supino_reto_barra
python ferramentas/3d/montar.py C:\pasta\quadros supino_reto_barra
python ferramentas/3d/midia.py
```

Sem nomes no fim, `gerar.py` e `montar.py` fazem todos. `gerar.py` pula quadros que já existem: apague a pasta do
exercício depois de mudar a pose.

Em computador sem placa de vídeo, ponha `MOTOR=cycles` antes do comando. O segundo lote, de 55 exercícios, foi feito assim no
Linux, com o módulo `bpy` 5.1 do PyPI e o MPFB 2.0.18.

## Conferir

Com 0 quadros, `gerar.py` não desenha nada e só confere:

```
blender -b --python ferramentas/3d/gerar.py -- C:\pasta\corpo.blend C:\pasta\x 0 100 supino_reto_barra
```

| Aviso | Significa |
|---|---|
| `ATRAVESSA` | Uma peça entra no corpo, com a profundidade e o momento |
| `BOIA` | Um estofado ficou longe do corpo |
| `SOLTA` | A mão ou o pé não alcança onde deveria. Até 1,5 cm é normal |
| `TRANCO` | Mão, cotovelo ou joelho salta de um quadro para o outro. Quase sempre é a `palma` apontando para o lado errado |

A conferência não vê o chão nem o sentido do gesto: olhe sempre a primeira e a última imagem.

## Exercício novo

1. Dados em `src/data/exercises.ts` e, se usar aparelho, em `src/data/aparelhos.ts`.
2. Legendas e passos em `src/demo/demonstracoes.ts`.
3. Pose em `ferramentas/3d/exercicios.py`.
4. Rode a conferência até não sobrar aviso. Depois rode os outros comandos e `npm test`.

## Revisão

As poses foram conferidas em imagem, mas não por um profissional. A revisão de CREF prevista antes da abertura ao
público inclui os vídeos.
