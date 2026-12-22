/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * Compiler options as written in a tsconfig.json (`target: 'ES2022'`, not the enum value).
 */
export type TsCompilerOptions = Record<string, unknown>;

export type TsConfig = {
    compilerOptions?: TsCompilerOptions,
    [key: string]: unknown
};
