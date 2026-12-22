/*
 * Copyright (c) 2021-2022.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import process from 'node:process';
import { API } from 'typescript/sync';
import type { Metadata } from '@trapi/core';
import type { MetadataGenerateOptions } from '../core/config';
import { wrapCompilerError } from '../core/error/compiler';
import { scanSourceFiles } from '../adapters/filesystem';
import { resolveCompilerOptions } from '../adapters/filesystem/tsconfig';
import { MetadataGenerator } from './generator/metadata';

export async function generateMetadata(
    options: MetadataGenerateOptions,
) : Promise<Metadata> {
    const cwd = process.cwd();
    const sourceFiles = await scanSourceFiles(options.entryPoint);

    let api: API | undefined;
    let generator: MetadataGenerator | undefined;

    try {
        // Starts the compiler process, which lives until `close()`.
        api = new API({ cwd });

        generator = new MetadataGenerator({
            options,
            sourceFiles,
            api,
            compilerOptions: resolveCompilerOptions(api, options.tsconfig, cwd),
        });

        return await generator.generate();
    } catch (error) {
        throw wrapCompilerError(error);
    } finally {
        generator?.dispose();
        api?.close();
    }
}
