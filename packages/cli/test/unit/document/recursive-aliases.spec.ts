/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { 
    beforeAll, 
    describe, 
    expect, 
    it, 
} from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateMetadata } from '@trapi/metadata';
import { generateSwagger } from '@trapi/swagger';

const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data/recursive-aliases');

/**
 * The schemas of the fixture; `nullable` is how a version writes a reference
 * or null.
 */
function schemasOf(prefix: string, nullable: (ref: { $ref: string }) => unknown) {
    const ref = (name: string) => ({ $ref: `${prefix}${name}` });

    return {
        TreeOfstring: {
            type: 'object',
            properties: {
                value: { type: 'string' },
                left: nullable(ref('TreeOfstring')),
                right: nullable(ref('TreeOfstring')),
            },
            required: ['right', 'left', 'value'],
        },
        CreateBook: {
            type: 'object',
            properties: {
                title: { type: 'string' },
                author: ref('Author'),
            },
            required: ['author', 'title'],
        },
        Author: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                draft: nullable(ref('CreateBook')),
            },
            required: ['name', 'draft'],
        },
    };
}

// An alias that refers back to itself is a reference in the metadata whose
// type every emitter follows, so it takes both packages to see that it holds.
describe('a document with recursive generic aliases', () => {
    let metadata: Awaited<ReturnType<typeof generateMetadata>>;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: [{ cwd, pattern: './controller.ts' }],
            cache: false,
            preset: {
                name: 'recursive-aliases',
                controllers: [{
                    match: { name: 'Controller', on: 'class' },
                    apply: (ctx, draft) => {
                        draft.paths = [ctx.argument(0)!.raw as string];
                    },
                }],
                methods: [{
                    match: { name: 'Get', on: 'method' },
                    apply: (ctx, draft) => {
                        draft.verb = 'get';
                        draft.path = ctx.argument(0)!.raw as string;
                    },
                }],
                parameters: [],
            },
        });
    });

    const data = { name: 'Recursive', version: '1.0.0' };

    it('is generated for V2', async () => {
        const document = await generateSwagger({
            version: 'v2', 
            metadata, 
            data, 
        });

        // Swagger 2.0 has no siblings of a reference, so null is lost.
        expect(document.definitions).toEqual(schemasOf('#/definitions/', (ref) => ref));
    });

    it('is generated for V3', async () => {
        const document = await generateSwagger({
            version: 'v3', 
            metadata, 
            data, 
        });

        expect(document.components!.schemas).toEqual(schemasOf(
            '#/components/schemas/',
            (ref) => ({ allOf: [ref], nullable: true }),
        ));
    });

    it('is generated for V3.1', async () => {
        const document = await generateSwagger({
            version: 'v3.1', 
            metadata, 
            data, 
        });

        expect(document.components!.schemas).toEqual(schemasOf(
            '#/components/schemas/',
            (ref) => ({ oneOf: [ref, { type: 'null' }] }),
        ));
    });
});
