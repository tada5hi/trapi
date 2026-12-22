/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import { findCompilerError } from '../../../src/core/error/compiler';

function createCompilerError() {
    const error = new Error('request failed');

    error.stack = 'Error: request failed\n    at request (/app/node_modules/typescript/dist/api/sync/client.js:1:1)';

    return error;
}

describe('findCompilerError', () => {
    it('should find a compiler error a failure was wrapped in', () => {
        const error = createCompilerError();

        expect(findCompilerError(new Error('outer', { cause: new Error('inner', { cause: error }) }))).toBe(error);
    });

    it('should not find an error of a preset handler', () => {
        expect(findCompilerError(new Error('handler'))).toBeUndefined();
        expect(findCompilerError('handler')).toBeUndefined();
    });

    it('should end for causes that lead back to themselves', () => {
        const self = new Error('self');

        self.cause = self;

        const first = new Error('first');

        first.cause = new Error('second', { cause: first });

        expect(findCompilerError(self)).toBeUndefined();
        expect(findCompilerError(first)).toBeUndefined();
    });
});
