import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import hooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

export default defineConfig([
  globalIgnores(['dist/**', 'coverage/**', 'public/mockServiceWorker.js', 'cypress/screenshots/**', 'cypress/videos/**']),
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': hooks },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]', argsIgnorePattern: '^_' }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['src/**/*.test.jsx'],
    languageOptions: { globals: { ...globals.jest, require: "readonly" } },
  },
  {
    files: ['cypress/e2e/**/*.js'],
    languageOptions: { globals: { ...globals.mocha, cy: 'readonly' } },
  },
  {
    files: ['test/**/*.cjs'],
    languageOptions: { globals: { ...globals.browser, ...globals.node, ...globals.jest } },
  },
])
