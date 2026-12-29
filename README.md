<div align="center">

<img src="public/icones/192.png" width="96" alt="Ícone do TreinoCerto">

# TreinoCerto

**Monta o seu treino de academia e acompanha cada série.**

Grátis, sem conta, sem anúncio e sem internet.

[**Baixar o APK para Android**](../../releases/latest) · [**Abrir no iPhone ou no PC**](https://alannxd.github.io/TreinoCerto/) · Código aberto (MIT)

<img src="docs/imagens/hoje.jpg" width="19%" alt="Tela inicial com o treino do dia"> <img src="docs/imagens/treino.jpg" width="19%" alt="Treino ao vivo com demonstração em 3D"> <img src="docs/imagens/descanso.jpg" width="19%" alt="Cronômetro de descanso"> <img src="docs/imagens/exercicios.jpg" width="19%" alt="Lista de exercícios"> <img src="docs/imagens/progresso.jpg" width="19%" alt="Gráfico de frequência">

</div>

> **Versão de teste.** Os treinos seguem estudos publicados ([docs/FONTES.md](docs/FONTES.md)), mas ainda não foram
> revisados por um profissional de educação física. O app é para maiores de 18 anos e não substitui um médico nem um
> professor. Se sentir dor, pare.

## O que ele faz

- **Monta o plano** pelo seu objetivo, nível, dias, tempo, equipamento, dores e foco.
- **10 planos e 13 treinos prontos**, na academia, com halteres ou sem nada, adaptados às suas dores e ao seu equipamento.
- **140 exercícios com demonstração 3D** feita por este projeto, com os músculos em destaque.
- **Treino ao vivo:** série, descanso, carga e repetições. Se fechar o app, o treino continua de onde parou.
- **Sugere a próxima carga** pelo que você fez e por como foi a série.
- **Recordes:** avisa quando você passa a sua melhor série e mostra o seu histórico em cada exercício.
- **Sua academia:** monta a barra com as anilhas que existem lá.
- **Troca de exercício** quando o aparelho está ocupado, falta na academia ou causa dor.
- **Progresso:** calendário, frequência, força estimada e peso. Dá para corrigir um treino já salvo.
- **Perguntas de saúde** antes do primeiro treino.
- **Seus dados são seus:** ficam só no aparelho. A cópia de segurança em arquivo passa tudo para outro, e os treinos
  também saem em planilha (CSV).

## Instalar no Android

1. Baixe o `TreinoCerto-1.0.0.apk` em [Releases](../../releases/latest) e toque nele. Precisa do Android 7 ou mais novo.
2. O Android avisa que o app não veio da loja. Permita a instalação e volte.
3. Se o Play Protect oferecer uma verificação, pode aceitar. Depois toque em Instalar.

O app não pede acesso à internet.

## Usar no iPhone ou no PC

Abra **https://alannxd.github.io/TreinoCerto/** e instale:

- **iPhone (Safari):** Compartilhar > Adicionar à Tela de Início. Faça isso antes de preencher o perfil.
- **PC e Android (Chrome ou Edge):** botão Instalar, na primeira tela.

Depois que aparecer "Pronto para usar sem internet", funciona sem rede.

| | APK Android | Versão web |
|---|---|---|
| Aviso de fim do descanso com a tela bloqueada | Sim | Não: toca com o app aberto, e a tela fica acesa no treino |
| Lembrete de treino | Sim | Não |
| Onde ficam os dados | No app | No navegador, que pode apagar sites sem uso. Faça cópia de segurança |

## Para quem programa

Feito com Expo, React Native e TypeScript. Precisa do Node 24.

```
npm ci
npm run web         # abre no navegador
npm test            # regras de treino
npm run typecheck
npm run lint
npm run site        # versão web em dist/
npm run apk         # APK assinado: veja docs/APK.md
```

| Caminho | O que é |
|---|---|
| `src/domain` | Regras de treino, carga e saúde, sem tela |
| `src/data` | Exercícios e o que fica guardado no aparelho |
| `src/app` e `src/components` | Telas e peças |
| `ferramentas/3d` | Scripts do Blender que fazem os vídeos ([docs/DEMOS-3D.md](docs/DEMOS-3D.md)) |
| `docs` | Fontes científicas, identidade visual e entregas |

## Contribuir

Abra uma *issue* com a ideia ou o problema. Para mudar uma regra de treino, inclua o estudo que apoia a mudança.
Não coloque dados de saúde nem cópias de segurança em uma *issue*: elas são públicas.

## Licença

Código, vídeos e imagens deste projeto sob a [licença MIT](LICENSE). Componentes de terceiros mantêm as próprias
licenças: veja [TERCEIROS.md](TERCEIROS.md).
