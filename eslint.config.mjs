import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import vue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['**/dist/**', '**/coverage/**', '**/tmp/**', '**/storybook-static/**', '**/.turbo/**']),
  js.configs.recommended,
  { files: ['**/*.{ts,mts,cts,vue}'], extends: [tseslint.configs.recommended] },
  vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    files: ['apps/playground/src/**/*.{ts,vue}', 'packages/*/src/**/*.{ts,vue}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['**/tests/types/**/*.ts'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' },
  },
  {
    files: ['**/*.mjs', '**/*.config.ts', '**/tests/**/*.{ts,mjs}', '**/.storybook/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['apps/playground/tests/motion-profile.mjs', 'apps/playground/tests/playground.test.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
)
