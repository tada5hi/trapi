/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import fs from 'node:fs';
import path from 'node:path';
import { formatDiagnostics } from 'typescript/sync';
import type { API, CompilerOptions, Diagnostic } from 'typescript/sync';
import { ConfigError } from '../../../core/error/config';
import { ConfigErrorCode } from '../../../core/error/config-codes';
import { NO_INPUTS_DIAGNOSTIC_CODES, REMOVED_OPTION_DIAGNOSTIC_CODES } from './constants';
import type { TsConfig } from './types';

/**
 * Resolve a tsconfig file path (relative to `cwd`) or an inline config
 * to the compiler options a program can be created with.
 */
export function resolveCompilerOptions(
    api: API,
    input: string | TsConfig | undefined,
    cwd: string,
): CompilerOptions {
    if (typeof input === 'undefined') {
        return {};
    }

    const filePath = typeof input === 'string' ? path.resolve(cwd, input) : undefined;
    const label = filePath ? `The tsconfig file '${filePath}'` : 'The inline tsconfig';

    if (filePath && !fs.existsSync(filePath)) {
        throw new ConfigError({
            message: `${label} does not exist.`,
            code: ConfigErrorCode.TSCONFIG_NOT_FOUND,
        });
    }

    let options: CompilerOptions;
    let errors: readonly Diagnostic[];

    try {
        const parsed = typeof input === 'string' ?
            api.parseConfigFile(path.resolve(cwd, input)) :
            api.parseJsonConfigFileContent(
                { compilerOptions: input.compilerOptions ?? {} },
                { configDirectory: cwd },
            );

        options = parsed.options;
        errors = [
            ...parsed.errors.filter((error) => !NO_INPUTS_DIAGNOSTIC_CODES.includes(error.code)),
            ...findRemovedOptions(api, options),
        ];
    } catch (e) {
        throw new ConfigError({
            message: `${label} could not be parsed: ${String(e)}`,
            code: ConfigErrorCode.TSCONFIG_INVALID,
            cause: e,
        });
    }

    if (errors.length > 0) {
        throw new ConfigError({
            message: `${label} is invalid:\n${formatDiagnostics(errors, api).trimEnd()}`,
            code: ConfigErrorCode.TSCONFIG_INVALID,
        });
    }

    return options;
}

/**
 * The config parser accepts removed options without an error; only a program
 * reports them. A program without root files does so without loading any source.
 */
function findRemovedOptions(api: API, options: CompilerOptions): Diagnostic[] {
    const program = api.createProgram([], options);

    try {
        return program.getProgramDiagnostics()
            .filter((error) => REMOVED_OPTION_DIAGNOSTIC_CODES.includes(error.code));
    } finally {
        program.dispose();
    }
}
