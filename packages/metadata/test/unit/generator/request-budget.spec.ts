/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    describe,
    expect,
    it,
} from 'vitest';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { API } from 'typescript/sync';
import { scanSourceFiles } from '../../../src/adapters/filesystem';
import { resolveCompilerOptions } from '../../../src/adapters/filesystem/tsconfig';
import { MetadataGenerator } from '../../../src/app/generator/metadata';

// Every question to the compiler process is a request of about 20
// microseconds, and a large project has many of them: the number of requests
// decides how long a run takes. It is the same on every machine, unlike the
// time.
//
// The budgets are about a quarter above the number at the time they were set.
// Before answers were remembered and questions asked together, it was 454 for
// `request-budget` and 978 for `controllers`.

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data');
const api = new API({ cwd: process.cwd(), collectTiming: true });

afterAll(() => api.close());

async function countRequests(directory: string): Promise<number> {
    const before = api.getTimingInfo().totals.requestCount;
    const generator = new MetadataGenerator({
        options: {
            entryPoint: [],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        },
        sourceFiles: await scanSourceFiles([{ cwd: path.join(dataDir, directory), pattern: '**/*.ts' }]),
        api,
        compilerOptions: resolveCompilerOptions(api, {
            compilerOptions: {
                strict: true,
                experimentalDecorators: true,
                types: [],
                target: 'es2022',
                module: 'esnext',
                moduleResolution: 'bundler',
            },
        }, process.cwd()),
    });

    try {
        const { controllers } = await generator.generate();

        expect(controllers.length).toBeGreaterThan(0);
    } finally {
        generator.dispose();
    }

    return api.getTimingInfo().totals.requestCount - before;
}

describe('requests to the compiler process', () => {
    it.each([
        ['request-budget', 85],
        ['controllers', 340],
    ])('stays within the budget for %s', async (directory, budget) => {
        expect(await countRequests(directory)).toBeLessThanOrEqual(budget);
    });
});
