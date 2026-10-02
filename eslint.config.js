// https://docs.expo.dev/guides/using-eslint/
const pluginQuery = require("@tanstack/eslint-plugin-query");
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  ...pluginQuery.configs["flat/recommended"],
  {
    rules: {
      // Ordem fixa: react/react-native -> libs -> @/ -> relativos -> type imports.
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", "parent", "sibling", "index", "type"],
          pathGroups: [
            { pattern: "react", group: "external", position: "before" },
            { pattern: "react-native", group: "external", position: "before" },
            { pattern: "@/**", group: "internal" },
          ],
          pathGroupsExcludedImportTypes: ["react", "react-native"],
          "newlines-between": "ignore",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
    },
  },
  {
    // O plugin @typescript-eslint so esta registrado para .ts/.tsx no eslint-config-expo.
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      // Import ou variavel morta quebra o lint; prefixo _ e a saida para o que e intencional.
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
    },
  },
  {
    ignores: ["dist/*", ".expo/*"],
  },
]);
