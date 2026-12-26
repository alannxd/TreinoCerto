// O app.json vale para tudo. Só a versão web publicada mora em uma subpasta, indicada por scripts/web.mjs.
module.exports = ({ config }) => (process.env.TREINOCERTO_BASE
  ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.TREINOCERTO_BASE } }
  : config);
