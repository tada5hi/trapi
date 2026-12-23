/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { locateMany } from 'locter';
import type { LocatorInfo } from 'locter';
import { scanSourceFiles } from '../../../src/adapters/filesystem';

vi.mock('locter', async (importOriginal) => ({
    ...await importOriginal<Record<string, unknown>>(),
    locateMany: vi.fn(),
}));

// The file search returns its matches in no fixed order.
function mockMatches(matches: Record<string, string[]>) {
    vi.mocked(locateMany).mockImplementation(async (pattern) => matches[String(pattern)]!
        .map((path) => ({ path }) as LocatorInfo));
}

describe('scanSourceFiles', () => {
    beforeEach(() => {
        vi.mocked(locateMany).mockReset();
    });

    it('should not depend on the order of the matches', async () => {
        const files = ['/src/a.ts', '/src/b.ts', '/src/c/a.ts'];

        mockMatches({ '**/*.ts': files });
        expect(await scanSourceFiles('**/*.ts')).toEqual(files);

        mockMatches({ '**/*.ts': [...files].reverse() });
        expect(await scanSourceFiles('**/*.ts')).toEqual(files);
    });

    it('should compare paths by code unit', async () => {
        mockMatches({ '*.ts': ['/ä.ts', '/a.ts', '/a10.ts', '/B.ts', '/a2.ts'] });

        expect(await scanSourceFiles('*.ts')).toEqual(['/B.ts', '/a.ts', '/a10.ts', '/a2.ts', '/ä.ts']);
    });

    it('should keep the order of the entry points', async () => {
        mockMatches({
            'z/*.ts': ['/z/b.ts', '/z/a.ts'],
            '**/*.ts': ['/z/b.ts', '/a/b.ts', '/a/a.ts', '/z/a.ts'],
        });

        expect(await scanSourceFiles(['z/*.ts', '**/*.ts']))
            .toEqual(['/z/a.ts', '/z/b.ts', '/a/a.ts', '/a/b.ts']);
    });
});
