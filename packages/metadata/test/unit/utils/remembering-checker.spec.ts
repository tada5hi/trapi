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
    vi,
} from 'vitest';
import {
    isIdentifier,
    isTypeAliasDeclaration,
    isTypeReferenceNode,
    isUnionTypeNode,
} from 'typescript/ast';
import type { Node, SourceFile, TypeNode } from 'typescript/ast';
import type { Checker } from 'typescript/sync';
import { createRememberingChecker } from '../../../src/adapters/typescript/checker';
import { createTestCompiler } from '../../helpers/compiler';

const SOURCE = `
import type { Other, Other as Renamed } from './other';

export interface Box<T> { value: T; next?: Box<T[]>; __id: string }
export type Item = { a: 'x' | 'y'; b?: Box<Item>; other: Other | Renamed | null };
export type Shadow<Item> = Partial<Box<Item>> | Item[];
export type Picked = Pick<Box<Item>, 'value'>;
export type Pair = [first: Item, ...rest: Item[]];

export class Model extends Array<Item> {
    #secret = 1;

    '#secret' = 'public';

    constructor(public item: Item) { super(); }

    list(item: Item): readonly Item[] {
        type Item = { inner: Box<number> };

        const inner: Item | undefined = undefined;

        return inner ?? [];
    }
}
`;

const compiler = createTestCompiler();

let file: SourceFile;
let checker: Checker;

const remembering = () => createRememberingChecker(checker, compiler.api);

function collect<T extends Node>(isMatching: (node: Node) => node is T): T[] {
    const nodes: T[] = [];
    const visit = (node: Node): void => {
        if (isMatching(node)) {
            nodes.push(node);
        }

        node.forEachChild(visit);
    };

    visit(file);

    return nodes;
}

const isType = (node: Node): node is TypeNode => isTypeReferenceNode(node) ||
    isUnionTypeNode(node) ||
    (!!node.parent && isTypeAliasDeclaration(node.parent) && node.parent.type === node);

beforeAll(() => {
    const program = compiler.program({
        'main.ts': SOURCE,
        'other.ts': 'export interface Other { id: string }',
    });

    ({ checker } = program);
    file = program.file('main.ts');
});

afterAll(() => compiler.dispose());

describe('createRememberingChecker', () => {
    // An answer that is loaded with another one must not depend on which of
    // them was asked for first.
    it.each([
        ['first to last', <T>(nodes: T[]) => nodes],
        ['last to first', <T>(nodes: T[]) => [...nodes].reverse()],
    ])('has the answers of the checker, asked %s', (_name, order) => {
        const subject = remembering();
        const identifiers = order(collect(isIdentifier));
        const typeNodes = order(collect(isType));

        expect(identifiers.length).toBeGreaterThan(40);
        expect(typeNodes.length).toBeGreaterThan(20);

        for (const identifier of identifiers) {
            const symbol = checker.getSymbolAtLocation(identifier);

            expect(subject.getSymbolAtLocation(identifier)).toBe(symbol);
        }

        for (const node of typeNodes) {
            const type = checker.getTypeFromTypeNode(node);

            expect(subject.getTypeFromTypeNode(node)).toBe(type);
            expect(subject.isArrayType(type)).toBe(checker.isArrayType(type));

            for (const property of subject.getPropertiesOfType(type)) {
                expect(subject.getTypeOfSymbol(property)).toBe(checker.getTypeOfSymbol(property));
            }

            for (const name of ['value', '__id', '___id', '#secret', 'item', 'toString', 'missing']) {
                expect(subject.getPropertyOfType(type, name)).toBe(checker.getPropertyOfType(type, name));
            }
        }
    });

    it('asks a question once', () => {
        const [node] = collect(isType);
        const ask = vi.spyOn(compiler.api, 'batch');

        try {
            const subject = remembering();
            const type = subject.getTypeFromTypeNode(node!);

            expect(subject.getTypeFromTypeNode(node!)).toBe(type);
            expect(ask).toHaveBeenCalledTimes(1);
        } finally {
            ask.mockRestore();
        }
    });

    it('leaves the checker as it is', () => {
        const method = checker.getSymbolAtLocation;
        const subject = remembering();

        expect(subject.getSymbolAtLocation).not.toBe(method);
        expect(checker.getSymbolAtLocation).toBe(method);
    });
});
