const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const prettierConfig = require('eslint-config-prettier');
const pluginPrettier = require('eslint-plugin-prettier');
const globals = require('globals');
const tseslint = require('typescript-eslint');

module.exports = defineConfig([
	{
		ignores: ['out/**', 'dist/**', 'build/**', 'node_modules/**', '.vscode-test/**']
	},
	eslint.configs.recommended,
	prettierConfig,
	{
		linterOptions: {
			reportUnusedDisableDirectives: 'error'
		},
		plugins: {
			prettier: pluginPrettier
		},
		rules: {
			'prettier/prettier': 'error',
			'block-scoped-var': 'error',
			'eqeqeq': 'error',
			'no-var': 'error',
			'prefer-const': 'error',
			'eol-last': 'error',
			'prefer-arrow-callback': 'error',
			'no-trailing-spaces': 'error',
			'quotes': ['warn', 'single', { avoidEscape: true }],
			'no-restricted-properties': [
				'error',
				{
					object: 'describe',
					property: 'only'
				},
				{
					object: 'it',
					property: 'only'
				}
			]
		}
	},
	{
		files: ['**/.prettierrc.js', '**/eslint.config.js'],
		languageOptions: {
			sourceType: 'commonjs',
			globals: globals.node
		}
	},
	{
		files: ['**/*.ts', '**/*.tsx'],
		extends: [tseslint.configs.recommended],
		languageOptions: {
			parser: tseslint.parser,
			parserOptions: {
				ecmaVersion: 2018,
				sourceType: 'module',
				project: './tsconfig.json'
			}
		},
		rules: {
			'@typescript-eslint/ban-ts-comment': 'warn',
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/no-require-imports': 'off',
			'@typescript-eslint/no-empty-object-type': 'off',
			// TODO(hxjiang): fix problem reported and enable all the rules below.
			'@typescript-eslint/no-explicit-any': 'off'
		}
	}
]);
