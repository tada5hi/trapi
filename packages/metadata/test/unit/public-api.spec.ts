/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';

describe('public api', () => {
    it('should export exactly the documented values', async () => {
        const entry = await import('../../src');

        expect(Object.keys(entry).sort()).toEqual([
            'CACHE_FILE_PREFIX',
            'CACHE_FILE_SUFFIX',
            'ConfigError',
            'ConfigErrorCode',
            'GeneratorError',
            'GeneratorErrorCode',
            'MetadataError',
            'ParameterError',
            'ParameterErrorCode',
            'ResolverError',
            'ValidatorError',
            'ValidatorErrorCode',
            'generateMetadata',
            'isGeneratorError',
            'isResolverError',
        ]);
    });
});
