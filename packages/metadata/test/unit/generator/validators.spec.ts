/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import path from 'node:path';
import type {
    Metadata,
    NestedObjectLiteralType,
    Parameter,
    RefAliasType,
    RefObjectType,
    ResolverProperty,
    Type,
    Validator,
} from '@trapi/core';
import { 
    beforeAll, 
    describe, 
    expect, 
    it, 
} from 'vitest';
import { generateMetadata } from '../../../src';

describe('JSDoc validator tags', () => {
    let metadata: Metadata;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: {
                cwd: path.resolve(import.meta.dirname, '../../data/validators'),
                pattern: '*.ts',
            },
            tsconfig: { compilerOptions: { strict: true, experimentalDecorators: true } },
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });
    });

    const parametersOf = (name: string): Parameter[] => metadata.controllers[0]!.methods
        .find((method) => method.name === name)!.parameters;

    const validatorsOf = (properties: ResolverProperty[]): Record<string, Record<string, Validator> | undefined> => Object
        .fromEntries(properties.map((property) => [property.name, property.validators]));

    const literalOf = (type: Type): ResolverProperty[] => {
        expect(type.typeName).toEqual('nestedObjectLiteral');

        return (type as NestedObjectLiteralType).properties;
    };

    it('should read the tags of a property of a type literal', () => {
        const type = parametersOf('alias')[0]!.type as RefAliasType;

        expect(type.typeName).toEqual('refAlias');
        expect(type.refName).toEqual('ApproveBody');
        expect(type.validators).toEqual({});
        expect(validatorsOf(literalOf(type.type))).toEqual({
            approvalId: {
                minLength: { value: 1, message: undefined },
                maxLength: { value: 255, message: 'too long' },
            },
            count: { isInt: { value: undefined, message: undefined } },
            tags: { uniqueItems: { value: true, message: undefined } },
            slug: {},
            outOfRange: {},
            malformed: { maxLength: { value: 5, message: undefined } },
            plain: {},
        });
    });

    it('should read the tags of a type alias', () => {
        const type = metadata.referenceTypes.Slug as RefAliasType;

        expect(type.typeName).toEqual('refAlias');
        expect(type.validators).toEqual({ minLength: { value: 2, message: 'too short' } });
    });

    it('should not apply the tags of an interface to its properties', () => {
        const type = parametersOf('tagged')[0]!.type as RefObjectType;

        expect(type.typeName).toEqual('refObject');
        expect(validatorsOf(type.properties)).toEqual({
            name: {},
            code: { pattern: { value: '^[a-z]+$', message: undefined } },
            label: { pattern: { value: '^[a-z ]+$', message: 'only letters' } },
            ticks: { pattern: { value: '^`+$', message: undefined } },
        });
    });

    it('should read the tags of class and constructor properties', () => {
        const type = parametersOf('model')[0]!.type as RefObjectType;

        expect(type.typeName).toEqual('refObject');
        expect(validatorsOf(type.properties)).toEqual({
            offset: { minimum: { value: -5, message: undefined } },
            plain: {},
            label: { minLength: { value: 3, message: undefined } },
            other: { maxLength: { value: 9, message: undefined } },
        });
    });

    it('should keep the tags of a property of a mapped type', () => {
        const type = parametersOf('mapped')[0]!.type as RefAliasType;

        expect(type.typeName).toEqual('refAlias');
        expect(validatorsOf(literalOf(type.type)).approvalId).toEqual({
            minLength: { value: 1, message: undefined },
            maxLength: { value: 255, message: 'too long' },
        });
    });

    it('should keep the tags of a property that becomes a query parameter', () => {
        const parameters = parametersOf('query');

        expect(parameters.map(({ name, in: location }) => [name, location])).toEqual([['approvalId', 'queryProp']]);
        expect(parameters[0]!.validators).toEqual({
            minLength: { value: 1, message: undefined },
            maxLength: { value: 255, message: 'too long' },
        });
    });

    it('should read the tags of a parameter from its method', () => {
        const [id, page] = parametersOf('named');

        expect(id!.validators).toEqual({ minLength: { value: 4, message: 'too short' } });
        expect(page!.validators).toEqual({ isInt: { value: undefined, message: undefined } });
    });
});
