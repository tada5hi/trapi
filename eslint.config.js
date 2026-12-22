import { registerHooks } from 'node:module';
import config from '@tada5hi/eslint-config';

// typescript-eslint still parses with the classic (JS) compiler API, which
// typescript@7 no longer ships. Inside the ESLint process, resolve
// `typescript` to the dev-only TS 6 alias instead.
registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'typescript' || specifier.startsWith('typescript/lib/')) {
            return nextResolve(`typescript6${specifier.slice('typescript'.length)}`, context);
        }

        return nextResolve(specifier, context);
    },
});

export default config({}, {
    ignores: [
        '**/dist/**',
        '**/bin/**',
        'packages/docs/**',
        '.claude/**',
    ],
}, {
    rules: {
        'class-methods-use-this': 'off',
        'no-continue': 'off',
        '@typescript-eslint/no-unused-vars': ['error', {
            args: 'after-used',
            argsIgnorePattern: '^_',
            varsIgnorePattern: '^_',
            caughtErrorsIgnorePattern: '^_',
        }],
    },
}, {
    files: ['**/test/data/**', '**/decorators/src/decorators/**'],
    rules: {
        '@typescript-eslint/no-unused-vars': 'off',
        'max-classes-per-file': 'off',
    },
});
