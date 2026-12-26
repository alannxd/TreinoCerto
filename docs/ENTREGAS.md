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
