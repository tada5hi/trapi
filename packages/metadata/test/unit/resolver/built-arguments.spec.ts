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

const item = { typeName: 'refObject', refName: 'Item' };
const itemArray = { typeName: 'array', elementType: expect.objectContaining(item) };

// A type argument that is built from a type parameter in scope is bound by
// the checker, with the scope it is written in; see `hasBuiltTypeArgument`.
describe('type arguments built from a type parameter', () => {
    let metadata: Metadata;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: [{ cwd: path.join(packageDir, 'test/data/built-arguments'), pattern: './controller.ts' }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });
    });

    const typeOf = (name: string): Type => {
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

    it('should name a reference by what the type parameter stands for', () => {
        const built = propertyOf(typeOf('shapes'), 'built');

        expect(built).toMatchObject({ typeName: 'refObject', refName: 'BoxItem-array' });
        expect(propertyOf(built, 'value')).toEqual(itemArray);
        expect(metadata.referenceTypes['BoxItem-array']).toBe(built);
    });

    it('should keep a type parameter that is passed on as it is', () => {
        const passed = propertyOf(typeOf('shapes'), 'passed');

        expect(passed).toMatchObject({ typeName: 'refObject', refName: 'BoxItem' });
        expect(propertyOf(passed, 'value')).toEqual(expect.objectContaining(item));
    });

    it('should keep a type argument without a type parameter as it is written', () => {
        const closed = propertyOf(typeOf('shapes'), 'closed');

        expect(closed).toMatchObject({ typeName: 'refObject', refName: 'Boxstring-array' });
        expect(propertyOf(closed, 'value')).toEqual({ typeName: 'array', elementType: { typeName: 'string' } });
    });

    it('should resolve a type argument the checker computes from a type parameter', () => {
        const computed = propertyOf(typeOf('shapes'), 'computed');

        expect(computed).toMatchObject({ typeName: 'refObject', refName: 'BoxPartialItem' });

        const value = propertyOf(computed, 'value');

        // `Partial<T>` of `Shapes<Item>`: read from the instance, see instances.spec.ts.
        expect(value.typeName).toEqual('nestedObjectLiteral');
        expect((value as NestedObjectLiteralType).properties.map((el) => [el.name, el.required, el.type])).toEqual([
            ['id', false, { typeName: 'union', members: [{ typeName: 'string' }, { typeName: 'undefined' }] }],
        ]);
    });

    it('should resolve the target of an alias, not the alias again', () => {
        const list = typeOf('list');

        expect(list).toMatchObject({ typeName: 'refAlias', refName: 'ListItem' });

        const page = (list as RefAliasType).type;

        expect(page).toMatchObject({ typeName: 'refObject', refName: 'PageItem-array' });
        expect(propertyOf(page, 'items')).toEqual(itemArray);
        expect(propertyOf(page, 'total')).toEqual({ typeName: 'double' });
        expect(Object.keys(metadata.referenceTypes)).not.toContain('List<Item>');
    });

    it('should inherit the properties of a base type with a built type argument', () => {
        const derived = typeOf('derived');

        expect(derived).toMatchObject({ typeName: 'refObject', refName: 'DerivedItem' });
        expect((derived as RefObjectType).properties.map((el) => el.name)).toEqual(['base', 'own']);
        expect(propertyOf(derived, 'base')).toEqual(itemArray);
        expect(propertyOf(derived, 'own')).toEqual(expect.objectContaining(item));
    });

    it('should end a model whose base type grows, not drop the base type', () => {
        const first = propertyOf(typeOf('grows'), 'n');

        expect(first).toMatchObject({ typeName: 'refObject', refName: 'GrowsBasestring' });
        expect((first as RefObjectType).properties.map((el) => el.name)).toEqual(['v', 'n', 'z']);

        const second = propertyOf(first, 'n');

        expect(second).toMatchObject({ typeName: 'refObject', refName: 'GrowsBasestring-array' });
        expect((second as RefObjectType).properties.map((el) => el.name)).toEqual(['v', 'n', 'z']);
        expect(propertyOf(second, 'n')).toEqual({ typeName: 'any' });
    });
});
