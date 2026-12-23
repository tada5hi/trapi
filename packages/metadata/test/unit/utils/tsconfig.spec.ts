/*
 * Copyright (c) 2021-2022.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import path from 'node:path';
import { API, ScriptTarget } from 'typescript/sync';
import { describe, expect, it } from 'vitest';
import type { TsConfig } from '../../../src/adapters/filesystem/tsconfig';
import { resolveCompilerOptions } from '../../../src/adapters/filesystem/tsconfig';
import { ConfigError } from '../../../src/core/error/config';
import { ConfigErrorCode } from '../../../src/core/error/config-codes';

const cwd = path.resolve(import.meta.dirname, '../../data');

function resolve(input: string | TsConfig | undefined, directory = cwd) {
    using api = new API({ cwd: directory });

    return resolveCompilerOptions(api, input, directory);
}

function resolveError(input: string | TsConfig): ConfigError {
    try {
        resolve(input);
    } catch (e) {
        expect(e).toBeInstanceOf(ConfigError);

        return e as ConfigError;
    }

    throw new Error('Expected resolveCompilerOptions to throw.');
}

describe('resolveCompilerOptions', () => {
    it('should return no options without an input', () => {
        expect(resolve(undefined)).toEqual({});
    });

    it('should resolve a file path against the working directory', () => {
        const relative = resolve('tsconfig.json');

        expect(relative.allowJs).toEqual(true);
        expect(relative.experimentalDecorators).toEqual(true);

        expect(resolve(path.join(cwd, 'tsconfig.json'))).toEqual(relative);
    });

    it('should follow the extends chain', () => {
        const options = resolve('tsconfig-extends/child/tsconfig.json');

        expect(options.paths).toEqual({ '@fixture/*': ['./fixture/*'] });
        expect((options as Record<string, unknown>).pathsBasePath).toEqual(path.join(cwd, 'tsconfig-extends'));
        expect(options.allowJs).toEqual(true);
        expect(options.experimentalDecorators).toEqual(true);
    });

    it('should throw for a missing file', () => {
        const error = resolveError('non-existing-tsconfig.json');

        expect(error.code).toEqual(ConfigErrorCode.TSCONFIG_NOT_FOUND);
        expect(error.message).toContain(path.join(cwd, 'non-existing-tsconfig.json'));
    });

    it('should throw for a removed option in a file', () => {
        const error = resolveError('tsconfig-invalid/tsconfig.base-url.json');

        expect(error.code).toEqual(ConfigErrorCode.TSCONFIG_INVALID);
        expect(error.message).toMatch(/baseUrl/);
    });

    it('should throw for a removed option value in an inline config', () => {
        const error = resolveError({ compilerOptions: { target: 'ES5' } });

        expect(error.code).toEqual(ConfigErrorCode.TSCONFIG_INVALID);
        expect(error.message).toMatch(/target=ES5/);
    });

    it('should report every config error, but not the missing inputs', () => {
        const error = resolveError('tsconfig-invalid/tsconfig.multiple.json');

        expect(error.code).toEqual(ConfigErrorCode.TSCONFIG_INVALID);
        expect(error.message).toMatch(/--target/);
        expect(error.message).toMatch(/unknownOption/);
        expect(error.message).not.toMatch(/No inputs were found/);
        // Where the errors are, one per line.
        expect(error.message).toMatch(/tsconfig\.multiple\.json\(\d+,\d+\): error TS\d+: .*--target/);
        expect(error.message).toMatch(/tsconfig\.multiple\.json\(\d+,\d+\): error TS\d+: .*unknownOption/);
    });

    it.each([
        'tsconfig.include.json',
        'tsconfig.files.json',
        'tsconfig.solution.json',
    ])('should accept a config without input files (%s)', (name) => {
        expect(resolve(`tsconfig-no-inputs/${name}`).strict).toEqual(true);
    });

    it('should accept an inline config in a directory without input files', () => {
        const directory = path.join(cwd, 'tsconfig-no-inputs');

        expect(resolve({ compilerOptions: { strict: true } }, directory)).toEqual({ strict: true });
    });

    it('should convert inline options', () => {
        expect(resolve({ compilerOptions: { target: 'ES2022' } }).target).toEqual(ScriptTarget.ES2022);
        expect(resolve({})).toEqual({});
    });

    it('should throw for an invalid inline option', () => {
        const error = resolveError({ compilerOptions: { target: 'nope' } });

        expect(error.code).toEqual(ConfigErrorCode.TSCONFIG_INVALID);
        expect(error.message).toMatch(/--target/);
    });

    it('should resolve inline paths against the working directory', () => {
        const options = resolve({ compilerOptions: { paths: { '@fixture/*': ['./fixture/*'] } } });

        expect(options.paths).toEqual({ '@fixture/*': ['./fixture/*'] });
        expect((options as Record<string, unknown>).pathsBasePath).toEqual(cwd);
    });

    it('should wrap an error thrown by the compiler', () => {
        // a directory exists, but the compiler fails to read it as a file
        const error = resolveError('tsconfig-extends');

        expect(error.code).toEqual(ConfigErrorCode.TSCONFIG_INVALID);
        expect(error.cause).toBeInstanceOf(Error);
        expect(error.message).toContain((error.cause as Error).message);
    });
});
