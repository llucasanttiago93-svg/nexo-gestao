import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Regras de arquitetura do projeto (ver CLAUDE.md).
const SIZE_OPTIONS = { skipBlankLines: true, skipComments: true }

// Restrições de import por camada (Page → Component → Hook → Service → Repository).
const SUPABASE = {
  name: '@/lib/supabase',
  message: 'Acesse o banco apenas pelos repositories (features/*/repositories).',
}
const RELATIVE = {
  group: ['./*', '../*'],
  message: 'Use imports absolutos com @/ (ex.: @/features/customers/...).',
}
const REPOSITORIES = {
  group: ['@/features/*/repositories/*'],
  message: 'Só services acessam repositories.',
}
const SERVICES = {
  group: ['@/features/*/services/*'],
  message: 'Telas e componentes usam hooks; quem chama services são os hooks.',
}
const REACT = {
  group: ['react', 'react-dom', '@tanstack/react-query'],
  message: 'Services contêm só regra de negócio: nada de React aqui.',
}

function restrictImports({ paths = [], patterns = [] }) {
  return { 'no-restricted-imports': ['error', { paths, patterns }] }
}

export default defineConfig([
  globalIgnores(['dist', 'supabase']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Arquivos pequenos: acima de 200 linhas, divida por funcionalidade.
      'max-lines': ['error', { max: 200, ...SIZE_OPTIONS }],
      // Funções curtas e simples.
      'max-lines-per-function': ['error', { max: 60, ...SIZE_OPTIONS }],
      'max-params': ['error', 4],
      complexity: ['error', 15],
      'max-depth': ['error', 3],
    },
  },
  {
    // Componentes React: o JSX conta como corpo da função.
    files: ['**/*.tsx'],
    rules: {
      'max-lines-per-function': ['error', { max: 150, ...SIZE_OPTIONS }],
    },
  },
  {
    // Testes: blocos describe/it longos são normais.
    files: ['src/**/*.test.{ts,tsx}'],
    rules: {
      'max-lines-per-function': 'off',
      'max-lines': ['error', { max: 400, ...SIZE_OPTIONS }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: restrictImports({ paths: [SUPABASE], patterns: [RELATIVE] }),
  },
  {
    // Camada de dados: única autorizada a importar o cliente Supabase.
    files: ['src/features/*/repositories/**', 'src/lib/**'],
    rules: restrictImports({ patterns: [RELATIVE] }),
  },
  {
    files: ['src/features/*/services/**'],
    rules: restrictImports({ paths: [SUPABASE], patterns: [RELATIVE, REACT] }),
  },
  {
    files: ['src/features/*/hooks/**'],
    rules: restrictImports({ paths: [SUPABASE], patterns: [RELATIVE, REPOSITORIES] }),
  },
  {
    files: ['src/pages/**', 'src/features/*/components/**', 'src/components/**'],
    rules: restrictImports({ paths: [SUPABASE], patterns: [RELATIVE, REPOSITORIES, SERVICES] }),
  },
])
