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
import type { Metadata, RefObjectType, Type } from '@trapi/core';
import { generateMetadata } from '../../../src';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const item = { typeName: 'refObject', refName: 'Item' };

describe('base types that are not a model', () => {
    let metadata: Metadata;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: [{ cwd: path.join(packageDir, 'test/data/base-types'), pattern: './controller.ts' }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });
    });

    const typeOf = (name: string): Type => {
        const method = metadata.controllers[0]!.methods.find((el) => el.name === name);

        expect(method).toBeDefined();

        return method!.type as Type;
    };

    const propertiesOf = (type: Type) => {
        expect(type.typeName).toEqual('refObject');

        return (type as RefObjectType).properties.map((el) => [el.name, el.required, el.type]);
    };

    it('should inherit the properties of a base type that is an object without a name', () => {
        const partialBox = typeOf('partialBox');

        expect(partialBox).toMatchObject({ typeName: 'refObject', refName: 'PartialBoxItem' });
        expect(propertiesOf(partialBox)).toEqual([
            ['value', false, { typeName: 'union', members: [expect.objectContaining(item), { typeName: 'undefined' }] }],
            ['own', true, { typeName: 'string' }],
        ]);
    });

    it('should inherit the properties of a utility type of a built type argument', () => {
        const omitBox = typeOf('omitBox');

        expect(omitBox).toMatchObject({ typeName: 'refObject', refName: 'OmitBoxItem' });
        expect(propertiesOf(omitBox)).toEqual([
            ['value', true, { typeName: 'array', elementType: expect.objectContaining(item) }],
            ['own', true, { typeName: 'string' }],
        ]);
    });

    it('should resolve a model that extends an array to any, not to its own properties alone', () => {
        expect(typeOf('listing')).toEqual({ typeName: 'any' });
        expect(Object.keys(metadata.referenceTypes)).not.toContain('ListingItem');
    });

    it('should resolve a model that extends a class of the library to any', () => {
        expect(typeOf('notFound')).toEqual({ typeName: 'any' });
        expect(Object.keys(metadata.referenceTypes)).not.toContain('NotFound');
    });

    it('should keep the model around a property that extends a class of the library', () => {
        const envelope = typeOf('envelope');

        expect(envelope).toMatchObject({ typeName: 'refObject', refName: 'EnvelopeItem' });
        expect(propertiesOf(envelope)).toEqual([
            ['data', true, expect.objectContaining(item)],
            ['error', false, { typeName: 'any' }],
        ]);
    });
});

// The compiler reports such a source, generation does not: it has to end.
describe('base types that extend themselves', () => {
    it('should keep the own properties', async () => {
        const { referenceTypes } = await generateMetadata({
            entryPoint: [{ cwd: path.join(packageDir, 'test/data/base-types'), pattern: './cyclic.ts' }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });

        const namesOf = (refName: string) => {
            const type = referenceTypes[refName]!;

            expect(type.typeName).toEqual('refObject');

            return (type as RefObjectType).properties.map((el) => el.name);
        };

        expect(namesOf('Self')).toContain('self');
        expect(namesOf('Left')).toContain('left');
        expect(namesOf('Right')).toContain('right');
        expect(namesOf('Looped')).toContain('looped');
    });
});
