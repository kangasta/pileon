import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import {
  createNodeResolver,
  flatConfigs as importConfigs,
} from "eslint-plugin-import-x";
import svelte from "eslint-plugin-svelte";
import svelteParser from "svelte-eslint-parser";
import { configs as tsConfigs, parser as tsParser} from "typescript-eslint";

export default defineConfig([
  { ignores: ["dist/"] },
  js.configs.recommended,
  importConfigs.recommended,
  importConfigs.typescript,
  ...tsConfigs.recommended,
  ...svelte.configs["flat/recommended"],
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: {
        parser: tsParser,
      },
    },
  },
  {
    settings: {
      "import-x/resolver-next": [
        createNodeResolver(),
        createTypeScriptImportResolver(),
      ],
    },
    rules: {
      "no-console": "error",
      "no-undef": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_$",
        },
      ],
      "import-x/order": [
        "error",
        {
          alphabetize: {
            order: "asc",
          },
          "newlines-between": "always",
        },
      ],
    },
  },
]);
