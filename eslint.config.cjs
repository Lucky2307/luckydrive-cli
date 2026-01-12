const { defineConfig } = require("eslint/config");

const typescriptEslint = require("@typescript-eslint/eslint-plugin");
const tsParser = require("@typescript-eslint/parser");
const js = require("@eslint/js");

const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
});

module.exports = defineConfig([
  {
    extends: compat.extends(
      "plugin:@typescript-eslint/recommended",
      "prettier",
    ),

    plugins: {
      "@typescript-eslint": typescriptEslint,
    },

    languageOptions: {
      parser: tsParser,

      parserOptions: {
        project: "./tsconfig.json",
      },
    },

    ignores: [
      '*config.cjs',
      '.prettierrc.mjs'
    ],

    rules: {
      "react/react-in-jsx-scope": "off",
      "import/extensions": "off",
      semi: ["error", "always"],
      quotes: ["error", "single"],
      indent: ["error", 2],
      "object-curly-spacing": ["error", "always"]
    },
  },
]);
