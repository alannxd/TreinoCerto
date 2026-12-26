// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    rules: {
      // As telas leem o relógio ao desenhar, para mostrar "hoje" e "há 2 dias" sempre certos.
      'react-hooks/purity': 'off',
      // O TypeScript já confere os nomes importados, e esta regra não lê os tipos do expo-notifications.
      'import/namespace': 'off',
    },
  },
]);
