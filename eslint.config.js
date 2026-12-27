import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const blankLine = (prev, next) => ({ blankLine: 'always', prev, next });
const blocks = ['multiline-block-like', 'multiline-const', 'multiline-export'];

export default [
    { ignores: ['dist/'] },
    js.configs.recommended,
    prettier,
    {
        files: ['**/*.{js,jsx}'],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { 'react-hooks': hooks, '@stylistic': stylistic },
        rules: {
            'react-hooks/rules-of-hooks': 'error',
            curly: 'error',
            eqeqeq: 'error',
            'no-else-return': 'error',
            'no-nested-ternary': 'error',
            'no-var': 'error',
            'object-shorthand': 'error',
            'one-var': ['error', 'never'],
            'prefer-const': ['error', { destructuring: 'all' }],
            'prefer-template': 'error',
            'no-useless-concat': 'error',
            '@stylistic/padding-line-between-statements': [
                'error',
                blankLine('import', '*'),
                { blankLine: 'any', prev: 'import', next: 'import' },
                blankLine('*', blocks),
                blankLine(blocks, '*'),
                blankLine('*', 'return'),
            ],
        },
    },
];
