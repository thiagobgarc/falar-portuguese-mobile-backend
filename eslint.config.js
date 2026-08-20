// @ts-check
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import boundaries from 'eslint-plugin-boundaries';

export default [
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { sourceType: 'module' },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      boundaries,
    },
    settings: {
      'import/resolver': { typescript: true },
      'boundaries/include': ['src/**/*.ts'],
      'boundaries/elements': [
        // A module's internal layers (domain/application/infrastructure/graphql) —
        // capture the module name so the rule below can compare "same module" vs "different module".
        {
          type: 'module-internal',
          pattern: 'src/modules/*/{domain,application,infrastructure,graphql}/**',
          capture: ['module'],
        },
        // The only file another module (or the graphql/server root) is allowed to import from a module.
        {
          type: 'module-public',
          pattern: 'src/modules/*/index.ts',
          capture: ['module'],
        },
        { type: 'shared', pattern: 'src/shared/**' },
        { type: 'graphql-root', pattern: 'src/graphql/**' },
        { type: 'server', pattern: 'src/server.ts' },
      ],
    },
    rules: {
      // This is what makes the module boundary a build failure instead of a convention:
      // module-internal code may only import its own module's internals (or shared),
      // never another module's domain/application/infrastructure/graphql directly.
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            {
              from: 'module-internal',
              allow: [['module-internal', { module: '${from.module}' }], 'shared'],
            },
            {
              from: 'module-public',
              allow: [['module-internal', { module: '${from.module}' }], 'shared'],
            },
            { from: ['graphql-root', 'server'], allow: ['module-public', 'shared'] },
            { from: 'shared', allow: ['shared'] },
          ],
        },
      ],
    },
  },
];
