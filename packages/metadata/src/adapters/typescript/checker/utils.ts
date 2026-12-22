/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    ElementFlags,
    ObjectFlags,
    TypeFlags,
    TypeFormatFlags,
    isClassExpression,
    isIdentifier,
    isModuleDeclaration,
} from 'typescript';
import type {
    BigIntLiteralType,
    Declaration,
    InterfaceType,
    IntersectionType,
    Node,
    NumberLiteralType,
    ObjectType,
    StringLiteralType,
    Symbol as TsSymbol,
    Type as TsType,
    TupleTypeReference,
    TypeChecker,
    TypeNode,
    TypeReference,
    UnionType,
} from 'typescript';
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
export function isTypeNode(input: TypeNode | TsType): input is TypeNode {
    return 'kind' in input;
}

// ---------------------------------------------------------------------------
// Symbol
// ---------------------------------------------------------------------------

export function getSymbolDeclarations(symbol: TsSymbol | undefined): Declaration[] {
    return symbol?.declarations ?? [];
}

/**
 * The declaration to read the annotations of a symbol from. It is the first
 * declaration, since a property of a mapped type has no value declaration.
 */
export function getSymbolDeclaration(symbol: TsSymbol | undefined): Declaration | undefined {
    return getSymbolDeclarations(symbol)[0];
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
    return symbol?.valueDeclaration;
}

// ---------------------------------------------------------------------------
// Type guards
// ---------------------------------------------------------------------------

export function hasTypeFlag(type: TsType, flag: TypeFlags): boolean {
    return (type.flags & flag) !== 0;
}

export function isUnionType(type: TsType): type is UnionType {
    return type.isUnion();
}

export function isIntersectionType(type: TsType): type is IntersectionType {
    return type.isIntersection();
}

export function isClassOrInterfaceType(type: TsType): type is InterfaceType {
    return type.isClassOrInterface();
}

export function isTypeParameter(type: TsType): boolean {
    return type.isTypeParameter();
}

export function isStringLiteralType(type: TsType): type is StringLiteralType {
    return type.isStringLiteral();
}

export function isNumberLiteralType(type: TsType): type is NumberLiteralType {
    return type.isNumberLiteral();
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

export function isTupleType(typeChecker: TypeChecker, type: TsType): type is TupleTypeReference {
    return typeChecker.isTupleType(type);
}

export function isArrayType(typeChecker: TypeChecker, type: TsType): type is TypeReference {
    return typeChecker.isArrayType(type);
}

// ---------------------------------------------------------------------------
// Type members
// ---------------------------------------------------------------------------

export function getAliasSymbol(type: TsType): TsSymbol | undefined {
    return type.aliasSymbol;
}

export function getAliasTypeArguments(type: TsType): readonly TsType[] {
    return type.aliasTypeArguments ?? [];
}

/**
 * The union as it was written, if the checker kept it: `Role | undefined`
 * instead of the flattened `'admin' | 'guest' | undefined`.
 */
export function getUnionOrigin(type: UnionType): UnionType | undefined {
    const { origin } = type as UnionType & { origin?: TsType };

    return origin && isUnionType(origin) ? origin : undefined;
}

/**
 * The type arguments of a class or interface reference, without the outer
 * type parameters and without the trailing `this` type.
 */
export function getReferenceTypeArguments(typeChecker: TypeChecker, type: TypeReference): readonly TsType[] {
    const outer = type.target.outerTypeParameters?.length ?? 0;
    const local = type.target.localTypeParameters?.length ?? 0;

    return typeChecker.getTypeArguments(type).slice(outer, outer + local);
}

export function getTupleElements(typeChecker: TypeChecker, type: TupleTypeReference): TupleElement[] {
    const { elementFlags, labeledElementDeclarations } = type.target;

    return typeChecker.getTypeArguments(type)
        .slice(0, elementFlags.length)
        .map((elementType, index) => {
            const declaration = labeledElementDeclarations?.[index];
            const name = declaration && isIdentifier(declaration.name) ? declaration.name.text : undefined;

            return {
                type: elementType,
                rest: (elementFlags[index]! & ElementFlags.Rest) !== 0,
                ...(name && { name }),
            };
        });
}

export function getBigIntLiteralText(type: BigIntLiteralType): string {
    return `${type.value.negative ? '-' : ''}${type.value.base10Value}n`;
}

export function getReferencerType(typeChecker: TypeChecker, referencer: TypeNode | TsType): TsType {
    return isTypeNode(referencer) ? typeChecker.getTypeFromTypeNode(referencer) : referencer;
}

// ---------------------------------------------------------------------------
// Display
// ---------------------------------------------------------------------------

/**
 * The text of a type, for reference names and error messages. A type in a
 * namespace is written with it (`V1.Item`), so that two of the same name are
 * told apart. The file a type is from is left out.
 */
export function displayType(typeChecker: TypeChecker, type: TsType, enclosing?: Node): string {
    return typeChecker.typeToString(
        type,
        enclosing,
        TypeFormatFlags.NoTruncation |
        TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
        TypeFormatFlags.UseFullyQualifiedType,
    ).replace(/\bimport\("(?:[^"\\]|\\.)*"\)\./g, '');
}
