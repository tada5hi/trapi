/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { InterfaceDeclaration } from 'typescript/ast';
import type { Metadata, NestedObjectLiteralType, RefObjectType } from '@trapi/core';
import { generateMetadata } from '../../../src';
import { displayAsWritten } from '../../../src/adapters/typescript/resolver/written-union';
import { createTestCompiler } from '../../helpers/compiler';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const literal = (value: unknown) => ({ typeName: 'enum', members: [value] });

const letters = { typeName: 'union', members: [literal('b'), literal('a')] };

const level = {
    typeName: 'refAlias',
    refName: 'Level',
    type: { typeName: 'union', members: [literal('user'), literal('admin')] },
    deprecated: false,
    validators: {},
};

const box = (refName: string, type: unknown) => ({
    typeName: 'refObject',
    refName,
    deprecated: false,
    properties: [{
        name: 'value',
        required: true,
        type,
        deprecated: false,
        extensions: [] as unknown[],
        validators: {},
    }],
});

const types = {
    status: { typeName: 'union', members: [literal('open'), literal('closed'), literal('archived')] },
    mixed: {
        typeName: 'union',
        members: [
            {
                typeName: 'refEnum',
                refName: 'Color',
                members: ['red', 'blue'],
                memberNames: ['Red', 'Blue'],
                deprecated: false,
            },
            literal('none'),
            { typeName: 'boolean' },
            level,
            literal(1),
        ],
    },
    list: { typeName: 'array', elementType: letters },
    box: box('Boxb-or-a', letters),
    boxes: {
        typeName: 'array',
        elementType: box('Box(b-or-a)-array-or-Level', {
            typeName: 'union',
            members: [{ typeName: 'array', elementType: letters }, level],
        }),
    },
};

describe('order of written unions', () => {
    let metadata: Metadata;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: [{ cwd: packageDir, pattern: './test/data/written-order/**/*.ts' }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
            tsconfig: {
                compilerOptions: {
                    strict: true, 
                    target: 'es2022', 
                    types: ['node'], 
                }, 
            },
        });
    });

    const typeOf = (name: string) => metadata.controllers[0]!.methods.find((method) => method.name === name)!.type;

    const propertyOf = (type: unknown, name: string) => (type as RefObjectType | NestedObjectLiteralType)
        .properties.find((property) => property.name === name)!.type;

    it.each(Object.entries(types))('should keep the order of %s where the declaration is read', (name, type) => {
        expect(propertyOf(typeOf('direct'), name)).toEqual(type);
    });

    it.each(Object.entries(types))('should keep the order and names of %s where the checker has the type', (name, type) => {
        expect(propertyOf(typeOf('partial'), name)).toEqual({
            typeName: 'union',
            members: [
                ...(type.typeName === 'union' ? (type as { members: unknown[] }).members : [type]),
                { typeName: 'undefined' },
            ],
        });
    });

    it('should keep null and undefined last', () => {
        expect(propertyOf(typeOf('partial'), 'maybe')).toEqual({
            typeName: 'union',
            members: [literal('yes'), literal('no'), literal(null), { typeName: 'undefined' }],
        });
    });

    it('should name a type once, however it is reached', () => {
        expect(Object.keys(metadata.referenceTypes).filter((name) => name.startsWith('Box')).sort())
            .toEqual(['Box(b-or-a)-array-or-Level', 'Boxb-or-a']);
    });

    it('should take the order of the checker for a computed union', () => {
        expect(typeOf('computed')).toEqual({ typeName: 'union', members: [literal('archived'), literal('closed')] });
    });

    it('should resolve a type declared by the standard library and by a package', () => {
        expect(propertyOf(typeOf('library'), 'headers')).toEqual({
            typeName: 'union',
            members: [
                expect.objectContaining({ typeName: 'refObject', refName: 'Headers' }),
                { typeName: 'undefined' },
            ],
        });
    });
});

describe('displayAsWritten', () => {
    const compiler = createTestCompiler();

    afterAll(() => compiler.dispose());

    it.each([
        ['Box<1 | 2>', 'Box<2 | 1>'],
        ['{ value: 1 | 2; }', '{ value: 2 | 1; }'],
        ['Box<1 | 20>', 'Box<1 | 20>'],
        ['Box<1 | 2.5>', 'Box<1 | 2.5>'],
        ['Box<-1 | 2>', 'Box<-1 | 2>'],
        ['Box<11 | 2>', 'Box<11 | 2>'],
        ['Box<0 | 1 | 2>', 'Box<0 | 1 | 2>'],
    ])('should write %s as %s', (text, expected) => {
        const { checker, file } = compiler.program({ 'sample.ts': 'interface Sample { value: 2 | 1 }' });

        expect(displayAsWritten(
            text,
            (file('sample.ts').statements[0] as InterfaceDeclaration).members[0],
            checker,
            (type) => checker.typeToString(type),
        )).toEqual(expected);
    });
});
