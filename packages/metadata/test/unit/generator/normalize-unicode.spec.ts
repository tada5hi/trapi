/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import type { MetadataGenerateOptions } from '../../../src';
import { generateMetadata } from '../../../src';

const COMPOSED = 'caf\u00E9';
const DECOMPOSED = 'cafe\u0301';

describe('normalizeUnicode', () => {
    let dir: string;

    beforeAll(async () => {
        dir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'trapi-unicode-')));

        const write = (fileName: string, name: string) => fs.writeFile(
            path.join(dir, fileName),
            `declare const Controller: any;\n@Controller('/${name}')\nexport class ${name} {}\n`,
        );

        await write(`${DECOMPOSED}.ts`, 'Cafe');
        await write('other.ts', 'Other');
    });

    afterAll(async () => {
        await fs.rm(dir, { recursive: true, force: true });
    });

    const names = async (options: Partial<MetadataGenerateOptions>) => {
        const { controllers } = await generateMetadata({
            entryPoint: { cwd: dir, pattern: '*.ts' },
            cache: false,
            preset: '@trapi/preset-decorators-express',
            ...options,
        });

        return controllers.map((controller) => controller.name).sort();
    };

    it('should compare the names as they are by default', async () => {
        expect(await names({ ignore: [`**/${COMPOSED}.ts`] })).toEqual(['Cafe', 'Other']);
    });

    it('should ignore an equivalent name', async () => {
        expect(await names({ ignore: [`**/${COMPOSED}.ts`], normalizeUnicode: true })).toEqual(['Other']);
    });

    it('should allow an equivalent name', async () => {
        expect(await names({
            ignore: ['**/*.ts'],
            allow: [`**/${COMPOSED}.ts`],
            normalizeUnicode: true,
        })).toEqual(['Cafe']);
    });
});
