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
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Metadata } from '@trapi/core';
import { generateMetadata } from '../../../src';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const noExtensions: unknown[] = [];

// The annotations of `User` in test/data/from-type/models.ts, in declaration order.
const userProperties = [
    {
        deprecated: false,
        description: 'The display name.',
        extensions: noExtensions,
        name: 'name',
        required: true,
        type: { typeName: 'string' },
        validators: {},
    },
    {
        deprecated: false,
        default: 'guest',
        description: 'The assigned role.',
        extensions: noExtensions,
        name: 'role',
        required: true,
        type: {
            typeName: 'refAlias',
            refName: 'Role',
            type: {
                typeName: 'union',
                members: [
                    { typeName: 'enum', members: ['admin'] },
                    { typeName: 'enum', members: ['guest'] },
                ],
            },
            validators: {},
            deprecated: false,
        },
        validators: {},
    },
    {
        deprecated: false,
        extensions: noExtensions,
        name: 'tags',
        required: true,
        type: { typeName: 'array', elementType: { typeName: 'string' } },
        validators: {},
    },
    {
        deprecated: false,
        extensions: noExtensions,
        name: 'age',
        required: false,
        type: { typeName: 'integer' },
        validators: { isInt: { value: undefined as unknown } },
    },
];

const user = {
    typeName: 'refObject',
    properties: userProperties,
    refName: 'User',
    deprecated: false,
};

const counter = {
    typeName: 'refObject',
    properties: [
        {
            deprecated: false,
            default: 5,
            extensions: noExtensions,
            name: 'count',
            required: false,
            type: { typeName: 'double' },
            validators: {},
        },
        {
            deprecated: false,
            default: 'none',
            extensions: noExtensions,
            name: 'label',
            required: false,
            type: { typeName: 'string' },
            validators: {},
        },
    ],
    refName: 'Counter',
    deprecated: false,
};

describe('type-first resolution', () => {
    let metadata: Metadata;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: [{ cwd: packageDir, pattern: './test/data/from-type/**/*.ts' }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });
    });

    function getMethod(controllerName: string, methodName: string) {
        const controller = metadata.controllers.find((c) => c.name === controllerName);

        expect(controller).toBeDefined();

        const method = controller!.methods.find((m) => m.name === methodName);

        expect(method).toBeDefined();

        return method!;
    }

    // `toEqual` ignores `undefined` members, which is how the property
    // annotations a declaration does not carry are represented.
    const typeOf = (methodName: string) => getMethod('FromTypeController', methodName).type;

    describe('implicit return types', () => {
        it('should resolve a type of a file the controller does not import to its reference', () => {
            expect(typeOf('implicit')).toEqual(user);
            expect(typeOf('implicit')).toEqual(getMethod('FromTypeExplicitController', 'explicit').type);
            expect(metadata.referenceTypes.User).toEqual(user);
        });

        it('should unwrap the promise of an async method', () => {
            expect(typeOf('implicitPromise')).toEqual(user);
        });

        it('should resolve an array of a reference', () => {
            expect(typeOf('implicitArray')).toEqual({ typeName: 'array', elementType: user });
        });

        it('should resolve an object literal expression', () => {
            expect(typeOf('implicitLiteral')).toEqual({
                typeName: 'nestedObjectLiteral',
                properties: [
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'total',
                        required: true,
                        type: { typeName: 'double' },
                        validators: {},
                    },
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'user',
                        required: true,
                        type: user,
                        validators: {},
                    },
                ],
            });
        });
    });

    describe('implicit return types of named types', () => {
        it('should bind the type arguments of a generic reference', () => {
            const page = {
                typeName: 'refObject',
                properties: [
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'items',
                        required: true,
                        type: { typeName: 'array', elementType: user },
                        validators: {},
                    },
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'total',
                        required: true,
                        type: { typeName: 'double' },
                        validators: {},
                    },
                ],
                refName: 'PageUser',
                deprecated: false,
            };

            expect(typeOf('implicitGeneric')).toEqual(page);
            expect(typeOf('implicitGeneric')).toEqual(getMethod('FromTypeExplicitController', 'generic').type);
            expect(metadata.referenceTypes.PageUser).toEqual(page);
        });

        it('should resolve an enum member to its reference', () => {
            expect(typeOf('implicitEnumMember')).toEqual({
                typeName: 'refEnum',
                refName: 'Color.Red',
                members: ['red'],
                memberNames: ['Red'],
                deprecated: false,
            });
        });

        it('should resolve a tuple with optional and rest elements', () => {
            expect(typeOf('implicitTuple')).toEqual({
                typeName: 'tuple',
                elements: [
                    { type: { typeName: 'double' }, name: 'id' },
                    {
                        type: { typeName: 'union', members: [{ typeName: 'string' }, { typeName: 'undefined' }] },
                        name: 'label',
                    },
                    { type: { typeName: 'array', elementType: { typeName: 'string' } }, name: 'tags' },
                ],
            });
        });
    });

    describe('self-referential utility types', () => {
        const optional = (name: string, type: unknown) => ({
            deprecated: false,
            extensions: noExtensions,
            name,
            required: false,
            type: { typeName: 'union', members: [type, { typeName: 'undefined' }] },
            validators: {},
        });

        // A written optional property: its type is the written one.
        const written = (name: string, type: unknown) => ({
            deprecated: false,
            extensions: noExtensions,
            name,
            required: false,
            type,
            validators: {},
        });

        // The expansion of a utility type stops where it meets itself.
        const partialTree = {
            typeName: 'nestedObjectLiteral',
            properties: [
                optional('child', { typeName: 'any' }),
                optional('name', { typeName: 'string' }),
            ],
        };

        const tree = {
            typeName: 'refObject',
            properties: [
                {
                    deprecated: false,
                    extensions: noExtensions,
                    name: 'name',
                    required: true,
                    type: { typeName: 'string' },
                    validators: {},
                },
                written('child', partialTree),
            ],
            refName: 'Tree',
            deprecated: false,
        };

        const entity = {
            typeName: 'refObject',
            properties: [
                {
                    deprecated: false,
                    extensions: noExtensions,
                    name: 'id',
                    required: true,
                    type: { typeName: 'double' },
                    validators: {},
                },
                written('parent', {
                    typeName: 'nestedObjectLiteral',
                    properties: [optional('parent', { typeName: 'any' })],
                }),
            ],
            refName: 'Entity',
            deprecated: false,
        };

        const partialBranch = {
            typeName: 'nestedObjectLiteral',
            properties: [
                optional('right', { typeName: 'any' }),
                optional('left', { typeName: 'any' }),
            ],
        };

        const branch = {
            typeName: 'refObject',
            properties: [
                written('left', partialBranch),
                written('right', partialBranch),
            ],
            refName: 'Branch',
            deprecated: false,
        };

        it.each([
            ['Partial<Self>', 'tree', 'implicitTree', 'Tree', tree],
            ['Omit<Self, K>', 'entity', 'implicitEntity', 'Entity', entity],
            ['Partial<Self> on two properties', 'branch', 'implicitBranch', 'Branch', branch],
        ])('should keep the model that refers to itself through %s', (_label, explicit, implicit, refName, expected) => {
            expect(getMethod('FromTypeExplicitController', explicit).type).toEqual(expected);
            expect(typeOf(implicit)).toEqual(expected);
            expect(metadata.referenceTypes[refName]).toEqual(expected);
        });

        it('should end where the same utility type meets another instantiation of the model', () => {
            const node = {
                typeName: 'refObject',
                properties: [
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'value',
                        required: true,
                        type: { typeName: 'string' },
                        validators: {},
                    },
                    written('child', {
                        typeName: 'nestedObjectLiteral',
                        properties: [
                            optional('child', { typeName: 'any' }),
                            optional('value', { typeName: 'array', elementType: { typeName: 'string' } }),
                        ],
                    }),
                ],
                refName: 'GenericNodestring',
                deprecated: false,
            };

            expect(getMethod('FromTypeExplicitController', 'genericNode').type).toEqual(node);
            expect(metadata.referenceTypes.GenericNodestring).toEqual(node);
        });

        it('should resolve an implicit Partial<Self>', () => {
            expect(typeOf('implicitPartialTree')).toEqual(partialTree);
        });
    });

    describe('type parameters as type arguments', () => {
        const box = (refName: string, wrapperRefName: string, value: unknown) => ({
            typeName: 'refObject',
            properties: [
                {
                    deprecated: false,
                    extensions: noExtensions,
                    name: 'inner',
                    required: false,
                    type: {
                        typeName: 'refObject',
                        properties: [
                            {
                                deprecated: false,
                                extensions: noExtensions,
                                name: 'value',
                                required: true,
                                type: value,
                                validators: {},
                            },
                        ],
                        refName: wrapperRefName,
                        deprecated: false,
                    },
                    validators: {},
                },
            ],
            refName,
            deprecated: false,
        });

        it('should substitute the type parameter of the enclosing reference', () => {
            const explicit = (name: string) => getMethod('FromTypeExplicitController', name).type;

            expect(explicit('boxUser')).toEqual(box('BoxUser', 'WrapperUser', user));
            expect(explicit('boxCounter')).toEqual(box('BoxCounter', 'WrapperCounter', counter));
            expect(Object.keys(metadata.referenceTypes)).toEqual(expect.arrayContaining([
                'BoxUser',
                'WrapperUser',
                'BoxCounter',
                'WrapperCounter',
            ]));
        });

        it('should substitute a type parameter inside a type argument', () => {
            const explicit = (name: string) => getMethod('FromTypeExplicitController', name).type;
            const list = (elementType: unknown) => ({ typeName: 'array', elementType });

            expect(explicit('listBoxUser')).toEqual(box('ListBoxUser', 'WrapperUser-array', list(user)));
            expect(explicit('listBoxCounter')).toEqual(box('ListBoxCounter', 'WrapperCounter-array', list(counter)));
        });
    });

    describe('named types without a representation', () => {
        const explicit = (name: string) => getMethod('FromTypeExplicitController', name).type;

        // A model the resolver cannot build is `any` where it is referenced.
        // The document is still generated.
        it.each([
            ['an interface with only a number index', 'numberIndexed'],
            ['an interface with a symbol property', 'symbolKeyed'],
            ['an interface with a template literal property', 'templateSized'],
            ['a class with an initializer that is not evaluated', 'masked'],
        ])('should resolve %s to any', (_label, name) => {
            expect(explicit(name)).toEqual({ typeName: 'any' });
        });

        it.each([
            ['an interface with only a number index', 'implicitNumberIndexed'],
            ['an interface with a symbol property', 'implicitSymbolKeyed'],
            ['a type alias with a symbol property', 'implicitSymbolAlias'],
            ['a class with an initializer that is not evaluated', 'implicitMasked'],
        ])('should resolve an implicit return of %s to any', (_label, name) => {
            expect(typeOf(name)).toEqual({ typeName: 'any' });
        });

        it('should resolve it to any as the element of an array', () => {
            expect(explicit('symbolKeyedList')).toEqual({ typeName: 'array', elementType: { typeName: 'any' } });
        });

        it('should keep the model that refers to it', () => {
            const holder = {
                typeName: 'refObject',
                properties: [
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'id',
                        required: true,
                        type: { typeName: 'string' },
                        validators: {},
                    },
                    {
                        deprecated: false,
                        extensions: noExtensions,
                        name: 'inner',
                        required: true,
                        type: { typeName: 'any' },
                        validators: {},
                    },
                ],
                refName: 'SymbolHolder',
                deprecated: false,
            };

            expect(explicit('symbolHolder')).toEqual(holder);
            expect(metadata.referenceTypes.SymbolHolder).toEqual(holder);
            expect(Object.keys(metadata.referenceTypes)).not.toEqual(expect.arrayContaining(['SymbolKeyed']));
        });
    });

    describe('the depth limit', () => {
        it('should resolve a type nested deeper than the limit to any', async () => {
            const deep = await generateMetadata({
                entryPoint: [{ cwd: packageDir, pattern: './test/data/from-type-depth/**/*.ts' }],
                cache: false,
                preset: '@trapi/preset-decorators-express',
            });

            // `Deep` can not be completed within the limit, so the reference
            // to it is any and no truncated `Deep` is registered.
            expect(deep.controllers).toHaveLength(1);
            expect(deep.controllers[0]!.methods.map((method) => [method.name, method.type]))
                .toEqual([['deep', { typeName: 'any' }]]);
            expect(deep.referenceTypes).toEqual({});
        });
    });

    describe('declarations without a type annotation', () => {
        it('should resolve a class property from its initializer', () => {
            expect(typeOf('counter')).toEqual(counter);
            expect(typeOf('counter')).toEqual(getMethod('FromTypeExplicitController', 'counter').type);
        });

        it('should resolve a parameter from its default value', () => {
            const { parameters } = getMethod('FromTypeController', 'untypedParameter');

            expect(parameters).toEqual([
                {
                    default: 10,
                    description: '',
                    extensions: noExtensions,
                    decorator: 'QueryProp',
                    in: 'queryProp',
                    name: 'limit',
                    parameterName: 'limit',
                    required: false,
                    type: { typeName: 'double' },
                    validators: {},
                },
                {
                    default: 'none',
                    description: '',
                    extensions: noExtensions,
                    decorator: 'QueryProp',
                    in: 'queryProp',
                    name: 'search',
                    parameterName: 'search',
                    required: false,
                    type: { typeName: 'string' },
                    validators: {},
                },
            ]);
        });
    });

    describe('checker-delegated utility types', () => {
        it('should resolve ReturnType<typeof fn> to the reference', () => {
            expect(typeOf('returnType')).toEqual(user);
        });

        it('should resolve Awaited<Promise<T>> to the reference', () => {
            expect(typeOf('awaited')).toEqual(user);
        });

        it('should resolve Parameters<typeof fn> to a named tuple', () => {
            expect(typeOf('parameters')).toEqual({
                typeName: 'tuple',
                elements: [
                    { type: { typeName: 'string' }, name: 'name' },
                    { type: { typeName: 'double' }, name: 'age' },
                ],
            });
        });

        it('should resolve Parameters<> of a function without parameters to an empty tuple', () => {
            expect(typeOf('noParameters')).toEqual({ typeName: 'tuple', elements: [] });
        });

        it('should resolve Extract<> over a string union', () => {
            expect(typeOf('extract')).toEqual({
                typeName: 'union',
                members: [
                    { typeName: 'enum', members: ['active'] },
                    { typeName: 'enum', members: ['inactive'] },
                ],
            });
        });

        it('should resolve Exclude<> over a string union', () => {
            expect(typeOf('exclude')).toEqual({
                typeName: 'union',
                members: [
                    { typeName: 'enum', members: ['active'] },
                    { typeName: 'enum', members: ['inactive'] },
                ],
            });
        });

        it('should keep the annotations of the source properties in Partial<Pick<>>', () => {
            const [name, role] = userProperties;

            expect(typeOf('partialPick')).toEqual({
                typeName: 'nestedObjectLiteral',
                properties: [
                    {
                        ...role,
                        required: false,
                        type: { typeName: 'union', members: [role!.type, { typeName: 'undefined' }] },
                    },
                    {
                        ...name,
                        required: false,
                        type: { typeName: 'union', members: [name!.type, { typeName: 'undefined' }] },
                    },
                ],
            });
        });
    });

    describe('indexed access and keyof', () => {
        it('should resolve T[K][number] to the element type', () => {
            expect(typeOf('indexedAccess')).toEqual({ typeName: 'string' });
        });

        it('should resolve T[K] to the property type', () => {
            expect(typeOf('indexedProperty')).toEqual(userProperties[1]!.type);
        });

        it('should resolve keyof T to the property names', () => {
            // In the order of the checker, which computes the union.
            expect(typeOf('keyOf')).toEqual({
                typeName: 'union',
                members: [
                    { typeName: 'enum', members: ['age'] },
                    { typeName: 'enum', members: ['name'] },
                    { typeName: 'enum', members: ['role'] },
                    { typeName: 'enum', members: ['tags'] },
                ],
            });
        });
    });

    describe('conditional type inside a generic alias (#782)', () => {
        it('should resolve the true branch', () => {
            expect(typeOf('conditionalTrue')).toEqual({
                typeName: 'refAlias',
                refName: 'Unwrapstring',
                type: {
                    typeName: 'nestedObjectLiteral',
                    properties: [
                        {
                            deprecated: false,
                            extensions: noExtensions,
                            name: 'text',
                            required: true,
                            type: { typeName: 'string' },
                            validators: {},
                        },
                    ],
                },
                validators: {},
                deprecated: false,
            });
        });

        it('should resolve the false branch', () => {
            expect(typeOf('conditionalFalse')).toEqual({
                typeName: 'refAlias',
                refName: 'Unwrapnumber',
                type: {
                    typeName: 'nestedObjectLiteral',
                    properties: [
                        {
                            deprecated: false,
                            extensions: noExtensions,
                            name: 'value',
                            required: true,
                            type: { typeName: 'double' },
                            validators: {},
                        },
                    ],
                },
                validators: {},
                deprecated: false,
            });
        });
    });
});

describe('type-first resolution across methods', () => {
    const optional = (name: string, type: unknown) => ({
        deprecated: false,
        extensions: noExtensions,
        name,
        required: false,
        type,
        validators: {},
    });

    const undefinedOr = (type: unknown) => ({ typeName: 'union', members: [type, { typeName: 'undefined' }] });

    // A model that is first reached from inside the expansion of a utility
    // type is the same model as when it is reached on its own.
    it.each([
        ['the referring model first', 'tree-first'],
        ['the model itself first', 'holder-first'],
    ])('should expand a utility type of a model reached with %s', async (_label, file) => {
        const metadata = await generateMetadata({
            entryPoint: [{ cwd: packageDir, pattern: `./test/data/from-type-order/${file}.ts` }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });

        const holder = metadata.referenceTypes.Holder as unknown as { properties: { name: string, type: any }[] };

        expect(holder.properties.map((property) => property.name)).toEqual(['id', 'tree']);

        // `Partial<Tree>`: its own `child` ends the expansion, `other` is the
        // reference back to this model.
        const { type } = holder.properties[1]!;

        expect(type.typeName).toEqual('nestedObjectLiteral');
        expect(type.properties).toHaveLength(3);
        expect(type.properties[0].name).toEqual('other');
        expect(type.properties[0].type.members[0].refName).toEqual('Holder');
        expect(type.properties.slice(1)).toEqual([
            optional('child', undefinedOr({ typeName: 'any' })),
            optional('name', undefinedOr({ typeName: 'string' })),
        ]);

        const controller = metadata.controllers[0]!;
        const method = controller.methods.find((m) => m.name === 'holder')!;

        expect(method.type).toBe(metadata.referenceTypes.Holder);
    });
});

describe('synthesized type nodes', () => {
    // The node builder's output is a synthesized tree: it has no positions and
    // no checker identity. It may only ever be printed, so every call has to
    // live in a display helper that is listed here.
    const DISPLAY_HELPERS: string[] = [];

    function sourceFiles(directory: string): string[] {
        return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
            const entryPath = path.join(directory, entry.name);

            if (entry.isDirectory()) {
                return sourceFiles(entryPath);
            }

            return entry.name.endsWith('.ts') ? [entryPath] : [];
        });
    }

    // The node builder of the checker and the node factory.
    const NODE_BUILDERS = new RegExp([
        '\\b\\w+To(Type|TypePredicate)Node\\b',
        '\\bsymbolTo(EntityName|Expression|TypeParameterDeclarations|ParameterDeclaration)\\b',
        '\\bsignatureToSignatureDeclaration\\b',
        '\\bindexInfoToIndexSignatureDeclaration\\b',
        '\\btypeParameterToDeclaration\\b',
        '\\bfactory\\s*\\.\\s*(create|update)',
    ].join('|'));

    it.each([
        'checker.typeToTypeNode(type)',
        'checker.typePredicateToTypePredicateNode(predicate)',
        'checker.symbolToEntityName(symbol, meaning)',
        'checker.signatureToSignatureDeclaration(signature, kind)',
        'factory.createToken(SyntaxKind.QuestionToken)',
    ])('should recognise %s as a node builder call', (code) => {
        expect(NODE_BUILDERS.test(code)).toBe(true);
    });

    it('should leave reading a type from a written type node alone', () => {
        expect(NODE_BUILDERS.test('checker.getTypeFromTypeNode(node)')).toBe(false);
    });

    it('should build nodes in display helpers only', () => {
        const srcDir = path.join(packageDir, 'src');
        const offenders = sourceFiles(srcDir)
            .filter((file) => NODE_BUILDERS.test(fs.readFileSync(file, 'utf8')))
            .map((file) => path.relative(srcDir, file).split(path.sep).join('/'))
            .filter((file) => !DISPLAY_HELPERS.includes(file))
            .sort();

        expect(offenders).toEqual([]);
    });
});
