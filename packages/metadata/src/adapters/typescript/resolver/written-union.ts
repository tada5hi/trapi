/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isTypeLiteralNode, isUnionTypeNode } from 'typescript/ast';
import type { Node, TypeNode, UnionTypeNode } from 'typescript/ast';
import { TypeFlags } from 'typescript/sync';
import type { Checker, Type as TsType } from 'typescript/sync';
import { hasTypeFlag, isUnionType } from '../checker';

// The checker sorts the members of a union (`'a' | 'b'` for `'b' | 'a'`). A
// union that is written in the declaration it is read from keeps the order it
// is written in, also where only the checker knows the type of the
// declaration, as for a property of `Partial<User>`.

type WrittenUnion = {
    /**
     * The type of the union.
     */
    readonly type: TsType,
    /**
     * The members as they are written, an alias is one member.
     */
    readonly members: readonly TsType[],
    /**
     * The place of each member the checker has. The members of one alias or
     * enum share it.
     */
    readonly places: ReadonlyMap<TsType, number>,
    /**
     * The text of the checker and the text as it is written.
     */
    text?: { readonly pattern: RegExp, readonly written: string },
};

// By declaration. A declaration belongs to one program, and is read for every
// instantiation of its type.
const unionsByDeclaration = new WeakMap<Node, readonly WrittenUnion[]>();

function getWrittenUnions(declaration: Node | undefined, typeChecker: Checker): readonly WrittenUnion[] {
    if (!declaration) {
        return [];
    }

    let unions = unionsByDeclaration.get(declaration);

    if (!unions) {
        unions = findUnionNodes((declaration as Node & { type?: TypeNode }).type).map((node) => {
            const members = node.types.map((member) => typeChecker.getTypeFromTypeNode(member));
            const places = new Map<TsType, number>();

            for (const [index, member] of members.entries()) {
                for (const type of [member, ...expandMembers([member])]) {
                    places.set(type, places.get(type) ?? index);
                }
            }

            return {
                type: typeChecker.getTypeFromTypeNode(node), 
                members, 
                places, 
            };
        });

        unionsByDeclaration.set(declaration, unions);
    }

    return unions;
}

/**
 * The members of a union in the order they are written in at a declaration,
 * if they are. `null` and `undefined` do not have to match, the checker adds
 * and removes them.
 *
 * @param types The members, as the checker has them.
 * @param declaration The declaration whose type the union is or is a part of.
 */
export function sortByWrittenOrder(
    types: readonly TsType[],
    declaration: Node | undefined,
    typeChecker: Checker,
): readonly TsType[] {
    const unions = getWrittenUnions(declaration, typeChecker);

    if (unions.length === 0) {
        return types;
    }

    const members = new Set(expandMembers(types));
    const union = unions.find((candidate) => {
        const written = new Set(expandMembers(candidate.members));

        return written.size === members.size && members.isSubsetOf(written);
    });

    if (!union) {
        return types;
    }

    const placeOf = (type: TsType) => union.places.get(type) ?? union.members.length;

    return [...types].sort((a, b) => placeOf(a) - placeOf(b));
}

/**
 * The text of a type with its unions as they are written at a declaration.
 * A reference to `Box<'b' | 'a'>` has that name in a source file, so it gets
 * the same one where the checker has the reference.
 */
export function displayAsWritten(
    text: string,
    declaration: Node | undefined,
    typeChecker: Checker,
    display: (type: TsType) => string,
): string {
    if (!text.includes(' | ')) {
        return text;
    }

    return getWrittenUnions(declaration, typeChecker).reduce((result, union) => {
        const { type } = union;

        if (!isUnionType(type)) {
            return result;
        }

        if (!union.text) {
            // Without `strictNullChecks` the checker drops `null`.
            const members = new Set(type.getTypes());

            union.text = {
                // Not where it is a part of a longer union, or where its first
                // or last member is a part of a longer one (`1 | 2` in
                // `1 | 20`, `A | B` in `A | B[]`).
                pattern: new RegExp(`(?<! \\| |[\\w$.-])${escapeRegExp(display(type))}(?! \\| |[\\w$.<[])`, 'g'),
                written: union.members
                    .filter((member) => !hasTypeFlag(member, TypeFlags.Null | TypeFlags.Undefined) || members.has(member))
                    .map((member) => display(member))
                    .join(' | '),
            };
        }

        const { pattern, written } = union.text;

        return result.replace(pattern, () => written);
    }, text);
}

function escapeRegExp(text: string): string {
    // eslint-disable-next-line unicorn/prefer-regexp-escape -- Keep compatibility with the published Node.js runtime requirement.
    return text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

function expandMembers(types: readonly TsType[]): TsType[] {
    return types
        .flatMap((type) => (isUnionType(type) ? type.getTypes() : [type]))
        .filter((type) => !hasTypeFlag(type, TypeFlags.Null | TypeFlags.Undefined));
}

/**
 * The unions in a written type. A property of a type literal is a declaration
 * of its own.
 */
function findUnionNodes(node: Node | undefined): UnionTypeNode[] {
    if (!node || isTypeLiteralNode(node)) {
        return [];
    }

    const nodes = isUnionTypeNode(node) ? [node] : [];

    node.forEachChild((child) => {
        nodes.push(...findUnionNodes(child));
    });

    return nodes;
}
