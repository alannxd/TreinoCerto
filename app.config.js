// O app é descrito em app.json. Com TREINOCERTO_TESTE=1 sai uma versão de teste, com outro nome e outro
// identificador: ela instala ao lado do app oficial, sem tocar nos dados dele.
module.exports = ({ config }) => {
  if (process.env.TREINOCERTO_TESTE !== '1') return config;
  return {
    ...config,
    name: 'TreinoCerto Teste',
    scheme: 'treinocertoteste',
    android: { ...config.android, package: 'app.treinocerto.teste' },
  };
};
