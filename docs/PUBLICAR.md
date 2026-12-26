# Publicar

## Versão web
Cada envio para a branch `main` confere o projeto e publica em https://alannxd.github.io/TreinoCerto/
(`.github/workflows/pages.yml`). Quem já usa recebe a versão nova quando fecha e abre o app, nunca no meio de um treino.

Para gerar aqui: `npm run site`. O resultado fica em `dist/`.

| Arquivo | Função |
|---|---|
| `scripts/web.mjs` | Exporta o site, coloca a subpasta nos endereços e lista os arquivos para uso sem internet |
| `scripts/sw.js` | Abre o app sem internet |
| `src/data/offline.web.ts` | Baixa vídeos e imagens, mostra o andamento e oferece a instalação |

O domínio `alannxd.github.io` é o mesmo do app Sobra. O Sobra apaga os arquivos guardados por outros sites do domínio
quando recebe uma versão nova. O TreinoCerto confere e baixa de novo na abertura seguinte com internet. Os treinos não
são afetados, porque ficam em outro lugar.

## APK
1. Depois que outras pessoas instalarem, some 1 em `android.versionCode`, no `app.json`.
2. `npm run apk` (`docs/APK.md`).
3. Crie a versão em Releases com o APK e a soma de verificação (`.sha256`).

## Antes de divulgar para o público
Um profissional de educação física com CREF revisa as regras de treino, a triagem de saúde e os vídeos. Até lá, o README,
a página de Releases e a primeira tela do cadastro avisam que falta essa revisão.
