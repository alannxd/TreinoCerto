// O app.json vale para tudo, com duas exceções:
// - a versão web publicada mora em uma subpasta, indicada por scripts/web.mjs em TREINOCERTO_BASE;
// - com TREINOCERTO_TESTE=1 sai o APK de teste, com outro nome e outro identificador: ele instala ao lado do app
//   oficial, sem tocar nos dados dele.
module.exports = ({ config }) => {
  const base = process.env.TREINOCERTO_BASE;
  const teste = process.env.TREINOCERTO_TESTE;
  let final = config;
  if (base) final = { ...final, experiments: { ...final.experiments, baseUrl: base } };
  if (teste === '1') {
    final = {
      ...final, name: 'TreinoCerto Teste', scheme: 'treinocertoteste',
      android: { ...final.android, package: 'app.treinocerto.teste' },
    };
  }
  return final;
};
