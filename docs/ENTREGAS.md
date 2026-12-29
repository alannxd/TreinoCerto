# Entregas

| Nº | Entrega | Situação |
|---|---|---|
| 1 | Treino ao vivo, histórico, troca de exercício, modo escuro | Feita |
| 2 | Cadastro completo, triagem de saúde, ajuste de carga, foco | Feita |
| 2b | Identidade visual, logo e animações | Feita |
| 3 | Primeiro APK, só para teste do dono | Feita |
| 4 | Calendário, gráficos, lembretes, cópia de segurança, ajuste do plano por frequência, barra do Android escura | Feita |
| 5 | Cerca de 80 exercícios e demonstrações em 3D | Feita: 140 exercícios, todos com demonstração 3D própria (`docs/DEMOS-3D.md`) |
| 6 | Revisão completa e APK para amigos | Revisão feita. Depois do teste do dono: aparelhos 3D refeitos, 20 máquinas novas e transições corrigidas. Validado pelo dono. Falta o teste dos amigos (`docs/AMIGOS.md`) |
| 7 | Código aberto, APK no GitHub Releases e versão web no GitHub Pages | Publicada como versão de teste (`docs/PUBLICAR.md`). Falta a revisão CREF |
| 8 | Recordes, barra e anilhas da academia, correção de treino salvo, histórico por exercício e planilha | Feita. Falta testar no Android e publicar uma versão |

## Entrega 8: ideias do openGym

Lista de recursos do [openGym](https://github.com/DuarteSantos8/openGym) usada como inspiração. Ele é AGPL-3.0 e o
TreinoCerto é MIT: **nenhum código, texto, imagem ou animação dele pode entrar aqui**. Tudo foi escrito do zero.

- **Recorde:** série melhor que todas as anteriores do exercício, pela mesma conta do gráfico de evolução. A primeira vez
  não conta, igualar não conta, e exercício parado por dor não conta.
- **Barra e anilhas:** se a menor anilha obriga a um salto de mais de 10% da carga, o app não sugere subir. Os 10% são uma
  margem prática, não um valor de estudo.

- **Planos prontos** (`src/domain/prontos.ts`): 10 planos que entram no lugar do plano do app. Divisões clássicas, com exercícios
  escolhidos por nós. Repetições e descanso seguem o objetivo, menos no 5x5.
- **Treinos avulsos:** 13 treinos para um dia só. Entram no histórico e não mexem na fila do plano.
- **Adaptação:** exercício que a pessoa não pode ou não quer fazer é trocado por outro do mesmo músculo, e a tela mostra a
  troca. Se sobrar metade ou menos de um treino, o app não oferece o plano. O 5x5 fecha para iniciante e para quem informou
  condição de saúde.
- Os planos prontos **precisam entrar na revisão CREF**, como as outras regras de treino.

Ideias que ficaram para depois: aquecimento sugerido, séries combinadas (bi-set), exercícios criados pela pessoa, meta de
peso, mapa de calor do ano e importar treinos de outros apps.

## Entrega 10: mais 55 exercícios

O banco foi de 140 para 195, todos com vídeo 3D nosso. A lista partiu de exercícios comuns que o openGym tem e o app não tinha.

- As animações do openGym são da Gym visual, com licença só para o openGym: **não podem ser copiadas nem servir de base**.
  Nomes, dicas, passos e poses foram escritos aqui.
- 16 dos novos não pedem equipamento, para quem treina em casa.
- Novos aparelhos na lista do que pode faltar: banco Scott e banco declinado.
- Precisam entrar na revisão CREF, como os outros.
- 44 demonstrações antigas refeitas: contorno serrilhado perto da borda e, em `abducao_cabo` e `abducao_deitado`, músculo
  escondido (agora de costas).
- APK de teste (`npm run apk -- --teste`), que instala ao lado do oficial. Falta o teste do dono em um celular.

## Entrega 9: revisão geral

Revisão de todas as telas (320 e 390 px, claro e escuro, sem internet, dados cortados) na versão web, e das regras com toques ao acaso.

- **Correção na série certa:** depois de uma dor ou troca, a correção de repetições podia cair em outro exercício.
- **Mudança de faixa de repetições:** quem sai de 4 e vai para 20 repetições começa com carga menor, pela mesma conta da
  primeira carga. O app nunca sobe a carga por conta própria.
- **Relógio esquecido:** série por tempo acima de 10 minutos usa a meta, e treino esquecido por mais de 30 minutos termina
  na última série. Os dois limites são margens práticas.
- **Sem espaço no aparelho:** o app avisa e deixa tentar de novo, em vez de quebrar.
- **Editar o perfil** pergunta antes de trocar um plano pronto. Trocar um exercício recalcula o tempo do treino.
- **Lembrete de cópia:** com 8 treinos ou mais e um mês sem cópia. "Agora não" adia por um mês.
- Plano guardado com exercício retirado do app é refeito ao abrir.
- A publicação passou a rodar também o lint.

Falta conferir em um Android de verdade: teclado, avisos, botão voltar e fonte grande.

## Entrega 7: código aberto e versão web

**Código**
- Limpar o repositório: nenhum dado pessoal, chave ou arquivo local. Arquivo de licença do projeto e README com imagens.
- A chave de assinatura fica fora do repositório.

**APK**
- Publicado em Releases, com número de versão, lista de mudanças e soma de verificação do arquivo.

**Versão web, para iPhone e PC**
- Página que se instala na tela de início (PWA) e funciona sem internet depois da primeira abertura.
- Endereço em subpasta (`/TreinoCerto`), com os links diretos funcionando.
- Tela larga no PC: conteúdo com largura máxima.
- Dados ficam no navegador de cada aparelho. A cópia de segurança em arquivo (entrega 4) passa os dados de um para outro.
- Limite do iPhone: página web não avisa o fim do descanso com a tela bloqueada, e não vibra. O treino mantém a tela
  acesa, e o app avisa com som e cor.
- Limite do Safari: pode apagar os dados de um site sem uso. Instalar na tela de início reduz o risco. O app explica isso
  e oferece a cópia de segurança.

**Travas antes de divulgar ao público**
- O dono decidiu publicar como versão de teste, com aviso, antes desta revisão: um profissional de educação física com CREF revisa as regras de treino e a triagem de saúde (`docs/FONTES.md`).
- Os vídeos 3D são nossos e podem ir para o repositório e para a versão web.
