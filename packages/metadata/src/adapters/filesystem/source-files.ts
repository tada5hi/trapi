/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { LocatorInfo } from 'locter';
import { buildFilePath, locateMany } from 'locter';
import type { EntryPoint } from '../../core/config';

export async function scanSourceFiles(input: EntryPoint) : Promise<string[]> {
    const sources = Array.isArray(input) ? input : [input];
    const result: Set<string> = new Set<string>();

    const promises : Promise<LocatorInfo[]>[] = [];

    for (const source of sources) {
        if (typeof source === 'string') {
            promises.push(locateMany(source));
        } else {
            promises.push(locateMany(source.pattern, { cwd: source.cwd }));
        }
    }

    const groupMatches = await Promise.all(promises);

    for (const matches of groupMatches) {
        // Upstream: tada5hi/locter#935 (sorted here until locter has a fixed order)
        // The file search has no fixed order. The default order of `sort` is
        // by code unit, so it does not depend on the locale of the machine.
        for (const filePath of matches.map((match) => buildFilePath(match)).sort()) {
            result.add(filePath);
        }
    }

    return Array.from(result);
}
