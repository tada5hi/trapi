/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isClassExpression, isIdentifier, isModuleDeclaration  } from 'typescript/ast';
import {
    ElementFlags,
    ObjectFlags,
    TypeFlags,
    TypeFormatFlags,
} from 'typescript/sync';
import type {
    Declaration,
    HeritageClauseElement,
    Node,
    TypeNode,
} from 'typescript/ast';
import type {
    BigIntLiteralType,
    Checker,
    InterfaceType,
    IntersectionType,
    NumberLiteralType,
    ObjectType,
    StringLiteralType,
    Symbol as TsSymbol,
    Type as TsType,
    TupleTypeReference,
    TypeReference,
    UnionType,
} from 'typescript/sync';
import type { TupleElement } from './types';

// The one place that reads the members of a checker type or symbol whose
// spelling depends on the compiler API. Everything else goes through here, so
// that a change of the API is a change of this file.

// ---------------------------------------------------------------------------
// Node or type
// ---------------------------------------------------------------------------

/**
 * A type node of a source file, as opposed to a type of the checker. Only a
 * node has a syntax kind.
 */
export function isTypeNode<T extends Node>(input: T | TsType): input is T {
    return 'kind' in input;
}

// ---------------------------------------------------------------------------
// Symbol
// ---------------------------------------------------------------------------

/**
 * The declarations of a symbol. Resolving the same declaration again gives the
 * same node, so they can be compared by identity.
 */
export function getSymbolDeclarations(symbol: TsSymbol | undefined): Declaration[] {
    return (symbol?.declarations ?? [])
        .map((handle) => handle.resolve())
        .filter((declaration) => !!declaration);
}

/**
 * The declaration to read the annotations of a symbol from. It is the first
 * declaration, since a property of a mapped type has no value declaration.
 */
export function getSymbolDeclaration(symbol: TsSymbol | undefined): Declaration | undefined {
    return symbol?.declarations[0]?.resolve();
}

/**
 * The namespaces a declaration is in, as a prefix of its name: `V1.` of
 * `V1.Item`, an empty string outside of a namespace.
 */
export function getNamespacePrefix(declaration: Node): string {
    let prefix = '';

    for (let node = declaration.parent; node; node = node.parent) {
        // Not `declare module 'name'` and `declare global`.
        if (isModuleDeclaration(node) && isIdentifier(node.name) && node.name.text !== 'global') {
            prefix = `${node.name.text}.${prefix}`;
        }
    }

    return prefix;
}

/**
 * Whether a symbol is a class expression without a name. There is no name to
 * refer to its instances by.
 */
export function isAnonymousClass(symbol: TsSymbol): boolean {
    const declaration = getSymbolDeclaration(symbol);

    return !!declaration && isClassExpression(declaration) && !declaration.name;
}

export function getSymbolValueDeclaration(symbol: TsSymbol | undefined): Declaration | undefined {
    return symbol?.valueDeclaration?.resolve();
}

// ---------------------------------------------------------------------------
// Type guards
// ---------------------------------------------------------------------------

export function hasTypeFlag(type: TsType, flag: TypeFlags): boolean {
    return (type.flags & flag) !== 0;
}

export function isUnionType(type: TsType): type is UnionType {
    return type.isUnionType();
}

export function isIntersectionType(type: TsType): type is IntersectionType {
    return type.isIntersectionType();
}

export function isClassOrInterfaceType(type: TsType): type is InterfaceType {
    return type.isClassOrInterface();
}

export function isTypeParameter(type: TsType): boolean {
    return type.isTypeParameter();
}

export function isStringLiteralType(type: TsType): type is StringLiteralType {
    return type.isStringLiteralType();
}

export function isNumberLiteralType(type: TsType): type is NumberLiteralType {
    return type.isNumberLiteralType();
}

export function isBigIntLiteralType(type: TsType): type is BigIntLiteralType {
    return hasTypeFlag(type, TypeFlags.BigIntLiteral);
}

export function isBooleanLiteralType(type: TsType): boolean {
    return hasTypeFlag(type, TypeFlags.BooleanLiteral);
}

export function isObjectType(type: TsType): type is ObjectType {
    return hasTypeFlag(type, TypeFlags.Object);
}

export function isTypeReference(type: TsType): type is TypeReference {
    return isObjectType(type) && (type.objectFlags & ObjectFlags.Reference) !== 0;
}

/**
 * A mapped type the checker has not resolved to its members: `{ [K in keyof
 * T]: … }` while `T` is a type parameter, or a mapped type without members.
 */
export function isMappedType(type: TsType): boolean {
    return isObjectType(type) && (type.objectFlags & ObjectFlags.Mapped) !== 0;
}

export function isTupleType(typeChecker: Checker, type: TsType): type is TupleTypeReference {
    return typeChecker.isTupleType(type);
}

export function isArrayType(typeChecker: Checker, type: TsType): type is TypeReference {
    return typeChecker.isArrayType(type);
}

// ---------------------------------------------------------------------------
// Type members
// ---------------------------------------------------------------------------

export function getAliasSymbol(type: TsType): TsSymbol | undefined {
    return type.getAliasSymbol();
}

export function getAliasTypeArguments(type: TsType): readonly TsType[] {
    return type.getAliasTypeArguments();
}

/**
 * The union as it was written, if the checker kept it: `Role | undefined`
 * instead of the flattened `'admin' | 'guest' | undefined`.
 */
export function getUnionOrigin(type: UnionType): UnionType | undefined {
    const origin = type.getOrigin();

    return origin && isUnionType(origin) ? origin : undefined;
}

/**
 * The type arguments of a class or interface reference, without the outer
 * type parameters and without the trailing `this` type.
 */
export function getReferenceTypeArguments(typeChecker: Checker, type: TypeReference): readonly TsType[] {
    // The target of a tuple does not report type parameters; its type
    // arguments are its elements.
    if (type.isTupleType()) {
        return typeChecker.getTypeArguments(type).slice(0, type.getTarget().elementFlags.length);
    }

    const target = type.getTarget();
    const outer = target.getOuterTypeParameters().length;
    const local = target.getLocalTypeParameters().length;

    return typeChecker.getTypeArguments(type).slice(outer, outer + local);
}

export function getTupleElements(typeChecker: Checker, type: TupleTypeReference): TupleElement[] {
    const { elementFlags, labeledElementDeclarations } = type.getTarget();

    return typeChecker.getTypeArguments(type)
        .slice(0, elementFlags.length)
        .map((elementType, index) => {
            const declaration = labeledElementDeclarations?.[index]?.resolve();
            const name = declaration && isIdentifier(declaration.name) ? declaration.name.text : undefined;

            return {
                type: elementType,
                rest: (elementFlags[index]! & ElementFlags.Rest) !== 0,
                ...(name && { name }),
            };
        });
}

export function getBigIntLiteralText(type: BigIntLiteralType): string {
    return `${type.value}n`;
}

export function getReferencerType(
    typeChecker: Checker,
    referencer: TypeNode | HeritageClauseElement | TsType,
): TsType {
    return isTypeNode(referencer) ? typeChecker.getTypeFromTypeNode(referencer as TypeNode) : referencer;
}

// ---------------------------------------------------------------------------
// Display
// ---------------------------------------------------------------------------

// A type belongs to one checker and its text does not change. The text is asked
// for with every reference to a generic type, and each time is a request.
const typeTexts = new WeakMap<TsType, string>();

/**
 * The text of a type, for reference names and error messages. A type in a
 * namespace is written with it (`V1.Item`), so that two of the same name are
 * told apart. The file a type is from is left out.
 */
export function displayType(typeChecker: Checker, type: TsType, enclosing?: Node): string {
    const known = enclosing ? undefined : typeTexts.get(type);

    if (typeof known !== 'undefined') {
        return known;
    }

    const text = typeChecker.typeToString(
        type,
        enclosing,
        TypeFormatFlags.NoTruncation |
        TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
        TypeFormatFlags.UseFullyQualifiedType,
    ).replace(/\bimport\("(?:[^"\\]|\\.)*"\)\./g, '');

    if (!enclosing) {
        typeTexts.set(type, text);
    }

    return text;
}
