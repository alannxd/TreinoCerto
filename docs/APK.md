# Gerar o APK

```
npm run apk
```

O arquivo sai em `saida/TreinoCerto-<versão>.apk`.

## Versão de teste
```
npm run apk -- --teste
```

Gera o app "TreinoCerto Teste", com outro identificador. Ele instala ao lado do app oficial, sem mexer nos dados dele, e
não precisa da chave. É só para experimentar antes de publicar: nunca distribua este arquivo.

## O que precisa
- JDK 21, com `JAVA_HOME` apontando para ele.
- Android SDK em `C:\Android\Sdk`, ou em outra pasta indicada por `ANDROID_HOME`. Pacotes: `platforms;android-37.0`,
  `build-tools;37.0.0`, `ndk;27.1.12297006`, `cmake;3.31.6` e `platform-tools`.
- A chave de assinatura: `treinocerto.jks` e `senha.txt`, em `Chaves/TreinoCerto` na pasta do usuário, ou na pasta
  indicada por `TREINOCERTO_CHAVE`.

## A chave
O Android só aceita uma atualização assinada com a mesma chave do app instalado. Se a chave se perder, cada pessoa
precisa desinstalar o app, e o histórico dela é apagado.

- Guarde uma cópia fora do computador.
- Nunca coloque a chave nem a senha no repositório.

## Versão nova
Durante os testes, `version` fica em `1.0.0` e `android.versionCode` em `1`: o dono desinstala o app antes de cada
teste. Desinstalar apaga os dados; quem quiser mantê-los guarda uma cópia de segurança antes.

Depois que outras pessoas instalarem, some 1 em `versionCode` a cada APK. O Android recusa um número menor que o
instalado.
