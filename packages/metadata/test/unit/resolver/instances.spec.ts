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
import type {
    Metadata,
    NestedObjectLiteralType,
    RefAliasType,
    RefObjectType,
    Type,
} from '@trapi/core';
import { generateMetadata } from '../../../src';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const optional = (typeName: string) => ({ typeName: 'union', members: [{ typeName }, { typeName: 'undefined' }] });

// The properties of `Partial<Item>` and of `Omit<Item, 'id'>`, last declared first.
const partialItem = [['label', false, optional('string')], ['id', false, optional('string')]];
const itemWithoutId = [['label', false, optional('string')]];

// What the checker computes from a type parameter (`Partial<T>`, `Omit<T,
// 'id'>`) is only known for an instantiation. A type parameter is bound by
// name, so the result is read from the type the checker has for the
// instantiation that is being built: the instance.
describe('types computed from a bound type parameter', () => {
    let wrapperFirst: Metadata;
    let directFirst: Metadata;

    const generate = (order: string) => generateMetadata({
        entryPoint: [{ cwd: path.join(packageDir, 'test/data/instances', order), pattern: './controller.ts' }],
        cache: false,
        preset: '@trapi/preset-decorators-express',
    });

    beforeAll(async () => {
        wrapperFirst = await generate('wrapper-first');
        directFirst = await generate('direct-first');
    });

    const typeOf = (metadata: Metadata, name: string): Type => {
        const method = metadata.controllers[0]!.methods.find((el) => el.name === name);

        expect(method).toBeDefined();

        return method!.type as Type;
    };

    const propertyOf = (type: Type, name: string): Type => {
        expect(type.typeName).toEqual('refObject');

        const property = (type as RefObjectType).properties.find((el) => el.name === name);

        expect(property).toBeDefined();

        return property!.type;
    };

    const propertiesOf = (type: Type) => {
        expect(type.typeName).toEqual('nestedObjectLiteral');

        return (type as NestedObjectLiteralType).properties.map((el) => [el.name, el.required, el.type]);
    };

    const targetOf = (type: Type, refName: string): Type => {
        expect(type).toMatchObject({ typeName: 'refAlias', refName });

        return (type as RefAliasType).type;
    };

    it('should resolve a helper alias of a type parameter', () => {
        const create = propertyOf(typeOf(wrapperFirst, 'crud'), 'create');

        expect(propertiesOf(targetOf(create, 'CreateItem'))).toEqual(itemWithoutId);
        expect(wrapperFirst.referenceTypes.CreateItem).toBe(create);
    });

    it('should resolve a helper alias on an optional property', () => {
        const update = propertyOf(typeOf(wrapperFirst, 'crud'), 'update');

        expect(propertiesOf(targetOf(update, 'UpdateItem'))).toEqual(partialItem);
    });

    it('should resolve an alias of a union on an optional property', () => {
        // The type of the property is `Nullable<Item> | undefined`, one union.
        const cleared = propertyOf(typeOf(wrapperFirst, 'crud'), 'cleared');
        const union = targetOf(cleared, 'NullableItem');

        expect(union.typeName).toEqual('union');

        const [changes, nothing, ...rest] = (union as { members: Type[] }).members;

        expect(propertiesOf(changes!)).toEqual(partialItem);
        expect(nothing).toEqual({ typeName: 'enum', members: [null] });
        expect(rest).toEqual([]);
        expect(typeOf(wrapperFirst, 'nullable')).toBe(cleared);
    });

    it('should resolve a utility type in a generic that is an array element', () => {
        const patches = propertyOf(typeOf(wrapperFirst, 'crud'), 'patches');

        expect(patches.typeName).toEqual('array');

        const patch = (patches as { elementType: Type }).elementType;

        expect(patch).toMatchObject({ typeName: 'refObject', refName: 'PatchItem' });
        expect(propertiesOf(propertyOf(patch, 'changes'))).toEqual(partialItem);
    });

    it('should resolve a helper alias in a type argument', () => {
        const boxed = propertyOf(typeOf(wrapperFirst, 'crud'), 'boxed');

        expect(boxed).toMatchObject({ typeName: 'refObject', refName: 'BoxPartialItem-or-null' });

        const value = propertyOf(boxed, 'value');

        expect(value.typeName).toEqual('union');

        const [changes, nothing] = (value as { members: Type[] }).members;

        expect(propertiesOf(changes!)).toEqual(partialItem);
        expect(nothing).toEqual({ typeName: 'enum', members: [null] });
    });

    it('should keep a type parameter that is passed on as it is', () => {
        expect(propertyOf(typeOf(wrapperFirst, 'crud'), 'read')).toMatchObject({ typeName: 'refObject', refName: 'Item' });
    });

    it('should resolve inherited properties and a utility type of a utility type', () => {
        const stored = typeOf(wrapperFirst, 'stored');

        expect(stored).toMatchObject({ typeName: 'refObject', refName: 'StoredItem' });
        expect((stored as RefObjectType).properties.map((el) => el.name))
            .toEqual(['create', 'update', 'cleared', 'patches', 'boxed', 'read', 'draft']);
        expect(propertiesOf(targetOf(propertyOf(stored, 'create'), 'CreateItem'))).toEqual(itemWithoutId);
        expect(propertiesOf(propertyOf(stored, 'draft'))).toEqual(itemWithoutId);
    });

    it('should resolve a helper alias the same way where it is used directly', () => {
        expect(typeOf(wrapperFirst, 'create')).toBe(propertyOf(typeOf(wrapperFirst, 'crud'), 'create'));
        expect(typeOf(wrapperFirst, 'update')).toBe(propertyOf(typeOf(wrapperFirst, 'crud'), 'update'));
        expect(propertiesOf(targetOf(typeOf(directFirst, 'create'), 'CreateItem'))).toEqual(itemWithoutId);
        expect(propertiesOf(targetOf(typeOf(directFirst, 'update'), 'UpdateItem'))).toEqual(partialItem);
        expect(propertiesOf(propertyOf(typeOf(directFirst, 'patch'), 'changes'))).toEqual(partialItem);
    });

    it('should resolve to the same types whichever method comes first', () => {
        const names = ['crud', 'stored', 'create', 'update', 'nullable', 'patch', 'empty'];

        for (const name of names) {
            expect(typeOf(wrapperFirst, name)).toEqual(typeOf(directFirst, name));
        }

        expect(Object.keys(wrapperFirst.referenceTypes).sort()).toEqual([
            'BoxPartialItem-or-null',
            'CreateItem',
            'CrudItem',
            'Item',
            'NullableItem',
            'PatchItem',
            'StoredItem',
            'UpdateItem',
        ]);
        expect(wrapperFirst.referenceTypes).toEqual(directFirst.referenceTypes);
    });

    it('should resolve a utility type that leaves no property to an empty object', () => {
        expect(typeOf(wrapperFirst, 'empty')).toEqual({ typeName: 'nestedObjectLiteral', properties: [] });
    });
});
