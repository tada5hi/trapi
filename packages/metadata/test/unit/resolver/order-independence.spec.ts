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
import {
    createCompilerHost,
    createProgram,
    getDecorators,
    isClassDeclaration,
    isIdentifier,
    isMethodDeclaration,
} from 'typescript';
import type { CompilerHost, MethodDeclaration, SourceFile } from 'typescript';
import { loadRegistryByName } from '@trapi/core';
import type {
    DependencyResolver,
    ReferenceType,
    Registry,
    Type,
} from '@trapi/core';
import { TypeNodeResolver } from '../../../src/adapters/typescript/resolver';
import { ResolverCache } from '../../../src/adapters/typescript/resolver/cache';
import type { IReferenceTypeRegistry, IResolverContext } from '../../../src/core/metadata/types';
import { GROWING_INPUTS, toGraph } from './parity-corpus';
import type { Graph } from './parity-corpus';

// A named type is built once and cached under its name, so its content must
// not depend on what was resolved before it. Every FINITE input of the parity
// corpus (see parity.spec.ts) is resolved on its own, and as the last one
// after every other method of its fixture, in both orders.

const corpusDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data/parity');

const TIMEOUT_MS = 30_000;

const UNION_ORDER = 'The members of a union the checker builds for an instantiation (`T | string[]` for `string`) ' +
    'come in the order the checker first saw them in, and so does the reference name made of their text ' +
    '(`string | string[]` or `string[] | string`). The members are the same.';

/**
 * The inputs that do depend on the order, by `<set>/<method>`, with the reason.
 */
const EXCEPTIONS: Record<string, string> = {
    'instantiations/gUn': UNION_ORDER,
    'review-growth/gUn': UNION_ORDER,
    'review-growth/ua': UNION_ORDER,
};

const fixtures = fs.readdirSync(corpusDir)
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
    .map((file) => file.slice(0, -'.ts'.length));

function isGrowing(set: string, method: string): boolean {
    const inputs = GROWING_INPUTS[set]?.split(' ') ?? [];

    return inputs.includes('*') || inputs.includes(method);
}

const METHOD = /public (?:async )?(\w+)\(/g;

const INPUTS = fixtures.flatMap((set) => {
    const source = fs.readFileSync(path.join(corpusDir, `${set}.ts`), 'utf8');

    return Array.from(source.matchAll(METHOD), (match): [string, string] => [set, match[1]!])
        .filter(([, method]) => !isGrowing(set, method));
});

describe('order independence', () => {
    let host: CompilerHost;
    let registry: Registry;

    beforeAll(async () => {
        host = createCompilerHost({});
        registry = await loadRegistryByName('@trapi/preset-decorators-express');

        // Every result comes from a program of its own. Only the files of
        // the compiler and of the stubs are shared.
        const libraries = new Map<string, SourceFile | undefined>();
        const getSourceFile = host.getSourceFile.bind(host);
        const { fileExists, readFile } = host;
        const inCorpus = (fileName: string) => path.dirname(fileName) === corpusDir;

        host.fileExists = (fileName) => fileExists(fileName);
        host.readFile = (fileName) => readFile(fileName);
        host.getSourceFile = (fileName, ...options) => {
            if (inCorpus(fileName)) {
                return getSourceFile(fileName, ...options);
            }

            if (!libraries.has(fileName)) {
                libraries.set(fileName, getSourceFile(fileName, ...options));
            }

            return libraries.get(fileName);
        };
    });

    /**
     * Resolve the return types of methods in the given order, with one cache,
     * and return the result of the last one.
     */
    function resolveLast(set: string, order: (methods: string[]) => string[]): Graph | { throws: string } {
        const fileName = path.join(corpusDir, `${set}.ts`);
        const program = createProgram({
            rootNames: [fileName], 
            options: {}, 
            host, 
        });
        const referenceTypes: Record<string, ReferenceType> = {};
        const dependencyResolvers: DependencyResolver[] = [];

        const context: IResolverContext & IReferenceTypeRegistry = {
            typeChecker: program.getTypeChecker(),
            nodes: [],
            registry,
            resolverCache: new ResolverCache(),
            isExportedNode: () => true,
            addReferenceType: (type) => {
                referenceTypes[type.refName] = type;
            },
            getReferenceType: (refName) => referenceTypes[refName],
            registerDependencyResolver: (callback) => {
                dependencyResolvers.push(callback);
            },
        };

        const methods = new Map<string, MethodDeclaration>();

        for (const statement of program.getSourceFile(fileName)!.statements) {
            if (isClassDeclaration(statement) && getDecorators(statement)) {
                for (const member of statement.members) {
                    if (isMethodDeclaration(member) && isIdentifier(member.name)) {
                        methods.set(member.name.text, member);
                    }
                }
            }
        }

        let result: Type | undefined;
        let error: unknown;

        for (const name of order(Array.from(methods.keys()))) {
            const method = methods.get(name);

            if (!method) {
                throw new Error(`The fixture '${set}' has no controller method '${name}'.`);
            }

            result = undefined;
            error = undefined;

            try {
                result = method.type ?
                    new TypeNodeResolver(method.type, context).resolve() :
                    TypeNodeResolver.resolveType(
                        context.typeChecker.getReturnTypeOfSignature(context.typeChecker.getSignatureFromDeclaration(method)!),
                        context,
                    );
            } catch (e) {
                error = e;
            }
        }

        if (!result) {
            return { throws: (error as Error).message.split('\n')[0]! };
        }

        for (const resolver of dependencyResolvers) {
            resolver(referenceTypes);
        }

        return toGraph(result, referenceTypes);
    }

    const cases = INPUTS.map(([set, method]): [string, string, string] => [`${set}/${method}`, set, method]);

    it.each(cases.filter(([key]) => !(key in EXCEPTIONS)))('%s', { timeout: TIMEOUT_MS }, (_key, set, method) => {
        const alone = resolveLast(set, () => [method]);
        const others = (methods: string[]) => methods.filter((name) => name !== method);

        expect(resolveLast(set, (methods) => [...others(methods), method])).toEqual(alone);
        expect(resolveLast(set, (methods) => [...others(methods).reverse(), method])).toEqual(alone);
    });

    it.each(Object.keys(EXCEPTIONS))('%s still depends on the order', { timeout: TIMEOUT_MS }, (key) => {
        const [set, method] = key.split('/') as [string, string];

        expect(cases.map(([name]) => name)).toContain(key);
        expect(resolveLast(set, (methods) => [...methods.filter((name) => name !== method), method]))
            .not.toEqual(resolveLast(set, () => [method]));
    });
});
