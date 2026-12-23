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
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { RefObjectType } from '@trapi/core';
import { generateMetadata } from '../../../src';
import { GROWING_INPUTS, findAliasesWithoutType, toGraph } from './parity-corpus';

// A corpus of return types that are hard to resolve: generics that refer back
// to themselves, utility types over type parameters, unions, deep models.
//
// Every input is of one of two classes:
//
// - FINITE (the default): the type has a last instantiation. It has to come
//   out as recorded in `test/parity/expected.json`. The first record was
//   compared with the output of version 2.x: every input is equal to it or
//   more resolved. After an intended change, run this spec with
//   `UPDATE_PARITY=1` and review the difference.
// - GROWING: a generic re-instantiates itself with a type argument built from
//   its own type parameter, so there is no last instantiation. Generation has
//   to succeed fast and the result has to end in `any`; its shape is open.
//
// That the result does not depend on the order of the methods is checked by
// `order-independence.spec.ts`.

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const corpusDir = path.join(packageDir, 'test/data/parity');
const stubsPath = path.join(packageDir, 'test/data/_stubs');

// The first program of a run loads the compiler and the library files.
const FINITE_TIMEOUT_MS = 30_000;

// A growing input that is not ended by rule costs more with every level.
const GROWING_TIMEOUT_MS = 5_000;

// `mesh/k6` is the largest of them: six generics that grow into each other,
// ended by the limit of instantiations. It takes one to two seconds
// alone, and more while other spec files run.
const LARGEST_GROWING_TIMEOUT_MS = 15_000;

// A result above this length (generics that grow into each other) is
// recorded as a digest.
const DIGEST_LENGTH = 100_000;

// A named type is written out wherever it is used, so the tree of entities
// that all refer to each other doubles with every one of them. For a tree with
// more objects than this the digest is the one of its graph (see toGraph).
const TREE_LIMIT = 4_000_000;

const ANY = '{"typeName":"any"}';

type Result = {
    methods?: Record<string, unknown>,
    refs?: string[],
    /**
     * In place of `methods` and `refs` where they are too large to record:
     * their SHA-256, the number of reference types and whether a type is any.
     */
    digest?: {
        sha256: string, 
        refs: number, 
        any: boolean 
    },
    /**
     * The first line of the error and of its root cause.
     */
    throws?: string[],
};

const expectedPath = path.join(packageDir, 'test/parity/expected.json');
const isUpdate = !!process.env.UPDATE_PARITY;

const GROWING = new Set(Object.entries(GROWING_INPUTS)
    .flatMap(([set, inputs]) => inputs.split(' ').map((input) => `${set}/${input}`)));

// A set that is resolved as one program: the order of its methods is part of
// the input.
const FILE_SETS = [
    'self-reference',
    'order-tree-first',
    'order-finite-forward',
    'generic-node',
    'type-parameters',
    'order-growth-outer-first',
    'order-growing-forward',
    'order-library-holder-first',
    'order-helper-wrapper-first',
    'order-computed-wrapper-first',
    'order-union-responses-wrapper-first',
    'order-union-arrays-wrapper-first',
    'order-union-pages-wrapper-first',
    'order-alias-base-wrapper-first',
    'order-swapped-base-wrapper-first',
    'order-swapped-chain-wrapper-first',
    'order-generic-override-wrapper-first',
    'order-concrete-override-wrapper-first',
    'order-derived-types-wrapper-first',
    'order-recursive-aliases-wrapper-first',
    'order-tuples-wrapper-first',
    'inherited-properties',
];

// A set of independent inputs: every method is resolved in a program of its
// own, so that one input cannot fail or feed another.
const METHOD_SETS = [
    'growth',
    'records',
    'mapped-aliases',
    'unsupported',
    'node-growth',
    'generic-cycles',
    'generic-growth',
    'instantiations',
    'review-growth',
    'computed-arguments',
    'alias-targets',
    'mesh',
    'base-types',
    'library-bases',
    'deep-models',
    'circular-references',
    'review-findings',
    'inherited-properties',
];

const METHOD = /public (?:async )?(\w+)\(/;

/**
 * Recursive types are real object cycles; a back-reference becomes a marker.
 * A member that is `undefined` is left out, as in a JSON document.
 */
function normalize(value: unknown, stack: unknown[] = []): unknown {
    if (value === null || typeof value !== 'object') {
        return value;
    }

    if (stack.includes(value)) {
        return `<cycle: ${(value as { refName?: string }).refName ?? ''}>`;
    }

    stack.push(value);

    const output = Array.isArray(value) ?
        value.map((child) => normalize(child, stack)) :
        Object.fromEntries(Object.entries(value)
            .filter(([, child]) => child !== undefined)
            .map(([key, child]) => [key, normalize(child, stack)]));

    stack.pop();

    return output;
}

/**
 * Whether the result of `normalize` has more objects than a limit.
 */
function isLargerThan(root: unknown, limit: number): boolean {
    const stack = new Set<unknown>();
    let count = 0;

    const visit = (value: unknown): boolean => {
        if (value === null || typeof value !== 'object' || stack.has(value)) {
            return false;
        }

        count++;

        if (count > limit) {
            return true;
        }

        stack.add(value);

        const isLarger = Object.values(value).some((child) => visit(child));

        stack.delete(value);

        return isLarger;
    };

    return visit(root);
}

function firstLine(error: unknown): string {
    return String((error as { message?: unknown }).message).split('\n')[0]!;
}

const read = (set: string) => fs.readFileSync(path.join(corpusDir, `${set}.ts`), 'utf8');

function inputsOf(set: string): [string, string][] {
    const lines = read(set).split('\n');
    const names = lines.map((line) => METHOD.exec(line)?.[1]).filter((name): name is string => !!name);

    return names.map((name) => [
        name,
        lines.filter((line) => {
            const method = METHOD.exec(line)?.[1];

            return !method || method === name;
        }).join('\n'),
    ]);
}

const INPUTS: [string, string][] = [
    ...FILE_SETS.map((set): [string, string] => [`${set}/*`, read(set)]),
    ...METHOD_SETS.flatMap((set) => inputsOf(set).map(([name, source]): [string, string] => [`${set}/${name}`, source])),
];

describe('parity corpus', () => {
    let directory: string;
    let expected: Record<string, Result> = {};

    beforeAll(() => {
        expected = JSON.parse(fs.readFileSync(expectedPath, 'utf8')) as Record<string, Result>;

        directory = fs.mkdtempSync(path.join(os.tmpdir(), 'trapi-parity-'));

        // A generic declared in a dependency.
        const library = path.join(directory, 'node_modules/growlib');

        fs.mkdirSync(library, { recursive: true });
        fs.writeFileSync(path.join(library, 'package.json'), '{"name":"growlib","version":"1.0.0","types":"index.d.ts"}');
        fs.copyFileSync(path.join(corpusDir, 'growlib.d.ts'), path.join(library, 'index.d.ts'));
    });

    afterAll(() => {
        if (isUpdate) {
            const lines = Object.keys(expected).sort()
                .filter((key) => INPUTS.some(([input]) => input === key))
                .map((key) => `${JSON.stringify(key)}: ${JSON.stringify(expected[key])}`);

            fs.writeFileSync(expectedPath, `{\n${lines.join(',\n')}\n}\n`);
        }

        fs.rmSync(directory, { recursive: true, force: true });
    });

    async function generate(source: string) {
        fs.writeFileSync(
            path.join(directory, 'c.ts'),
            source
                .replace('\'../_stubs\'', `'${stubsPath}'`)
                .replace('\'./growlib\'', '\'growlib\''),
        );

        return generateMetadata({
            entryPoint: [{ cwd: directory, pattern: './c.ts' }],
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });
    }

    async function resolve(source: string): Promise<Result> {
        let metadata: Awaited<ReturnType<typeof generateMetadata>>;

        try {
            metadata = await generate(source);
        } catch (error) {
            let root = error;

            while ((root as { cause?: unknown }).cause) {
                root = (root as { cause?: unknown }).cause;
            }

            return { throws: [firstLine(error), firstLine(root)] };
        }

        // A consumer follows an alias to its type.
        expect(findAliasesWithoutType(metadata)).toEqual([]);

        const types = Object.fromEntries(metadata.controllers
            .flatMap((controller) => controller.methods)
            .map((method) => [method.name, method.type]));

        const refs = Object.keys(metadata.referenceTypes).sort();
        const toDigest = (text: string): Result => ({
            digest: {
                sha256: createHash('sha256').update(text).digest('hex'),
                refs: refs.length,
                any: text.includes(ANY),
            },
        });

        if (isLargerThan(types, TREE_LIMIT)) {
            return toDigest(JSON.stringify({ graph: toGraph(types, metadata.referenceTypes), refs }));
        }

        const methods = Object.fromEntries(Object.entries(types).map(([name, type]) => [name, normalize(type)]));
        const text = JSON.stringify({ methods, refs });

        if (text.length > DIGEST_LENGTH) {
            return toDigest(text);
        }

        return { methods, refs };
    }

    const finite = INPUTS.filter(([key]) => !GROWING.has(key));
    const growing = INPUTS.filter(([key]) => GROWING.has(key));

    describe('finite', () => {
        it.each(finite)('%s', { timeout: FINITE_TIMEOUT_MS }, async (key, source) => {
            const actual = await resolve(source);

            if (isUpdate) {
                expected[key] = actual;
            }

            expect(expected[key]).toBeDefined();
            expect(actual).toEqual(expected[key]);
        });
    });

    // The digest does not show what is missing: every entity of a dense ring
    // or chain has to be a schema with all its properties, whatever is any
    // inside of them at the depth limit.
    it.each([
        ['deep-models/rn14', 14, ['id', 'name', 'ref', 'parent']],
        ['deep-models/rn16', 16, ['id', 'name', 'ref', 'parent']],
        ['deep-models/ch18', 18, ['id', 'name']],
    ])('%s keeps every entity', { timeout: FINITE_TIMEOUT_MS }, async (key, count, last) => {
        const { referenceTypes } = await generate(INPUTS.find(([name]) => name === key)![1]);
        const properties = Object.values(referenceTypes)
            .map((type) => (type as RefObjectType).properties.map((property) => property.name));

        expect(properties).toHaveLength(count);
        expect(properties.filter((names) => names.length !== 4)).toEqual(last.length === 4 ? [] : [last]);
        expect(properties.filter((names) => names.length === 4).every((names) => names.join() === 'id,name,ref,parent')).toBe(true);
    });

    describe('growing', () => {
        const check = async (key: string, source: string) => {
            const actual = await resolve(source);

            expect(actual.throws).toBeUndefined();
            expect(actual.digest?.any ?? JSON.stringify(actual.methods).includes(ANY)).toBe(true);
        };

        it.each(growing.filter(([key]) => key !== 'mesh/k6'))('%s', { timeout: GROWING_TIMEOUT_MS }, check);

        it.each(growing.filter(([key]) => key === 'mesh/k6'))('%s', { timeout: LARGEST_GROWING_TIMEOUT_MS }, check);
    });

    it('should record every finite input and nothing else', () => {
        expect(Object.keys(expected).sort()).toEqual(finite.map(([key]) => key).sort());
        expect(growing).toHaveLength(GROWING.size);
    });
});
