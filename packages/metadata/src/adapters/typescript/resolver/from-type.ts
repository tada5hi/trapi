/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isParameterDeclaration, isPropertyDeclaration, isPropertySignatureDeclaration } from 'typescript/ast';
import { SymbolFlags, TypeFlags } from 'typescript/sync';
import type { Declaration } from 'typescript/ast';
import type {
    Checker,
    Symbol as TsSymbol,
    Type as TsType,
    UnionType as TsUnionType,
} from 'typescript/sync';
import { TypeName, UtilityTypeName } from '@trapi/core';
import type {
    NestedObjectLiteralType,
    ResolverProperty,
    Type,
} from '@trapi/core';
import { ResolverError } from '../../../core/error/resolver';
import { ResolverDepthError } from '../../../core/error/resolver-depth';
import { ResolverUnsupportedError } from '../../../core/error/resolver-unsupported';
import {
    displayType,
    getAliasSymbol,
    getAliasTypeArguments,
    getBigIntLiteralText,
    getReferenceTypeArguments,
    getSymbolDeclaration,
    getSymbolDeclarations,
    getTupleElements,
    getUnionOrigin,
    hasTypeFlag,
    isAnonymousClass,
    isArrayType,
    isBigIntLiteralType,
    isBooleanLiteralType,
    isClassOrInterfaceType,
    isIntersectionType,
    isMappedType,
    isNumberLiteralType,
    isObjectType,
    isStringLiteralType,
    isTupleType,
    isTypeParameter,
    isTypeReference,
    isUnionType,
} from '../checker';
import { getInitializerValue } from '../initializer';
import {
    JSDocTagName,
    getJSDocTagComment,
    hasJSDocTag,
} from '../js-doc';
import { isPublicMember } from '../node-utils';
import { getDeclarationValidators } from '../validator';
import type { CheckerTypeOptions, PropertyNode, SubResolverContext } from './types';
import { sortByWrittenOrder } from './written-union';

/**
 * The utility types the checker evaluates. A reference to one of them is
 * resolved from the evaluated type, never from the declaration in lib.d.ts.
 */
export const CHECKER_RESOLVABLE_UTILITY_TYPES: ReadonlySet<string> = new Set([
    UtilityTypeName.NON_NULLABLE,
    UtilityTypeName.OMIT,
    UtilityTypeName.PARTIAL,
    UtilityTypeName.READONLY,
    UtilityTypeName.REQUIRED,
    UtilityTypeName.PICK,
    UtilityTypeName.EXTRACT,
    UtilityTypeName.EXCLUDE,
    UtilityTypeName.RETURN_TYPE,
    UtilityTypeName.PARAMETERS,
    UtilityTypeName.AWAITED,
    UtilityTypeName.INSTANCE_TYPE,
    UtilityTypeName.CONSTRUCTOR_PARAMETERS,
]);

const FIXED_TYPE_FLAGS = TypeFlags.Any |
    TypeFlags.Unknown |
    TypeFlags.Never |
    TypeFlags.StringLike |
    TypeFlags.NumberLike |
    TypeFlags.BigIntLike |
    TypeFlags.BooleanLike |
    TypeFlags.ESSymbolLike |
    TypeFlags.VoidLike |
    TypeFlags.Null |
    TypeFlags.NonPrimitive;

const BUFFER_TYPE_NAMES: ReadonlySet<string> = new Set([
    'Buffer',
    'Readable',
    'DownloadBinaryData',
    'DownloadResource',
]);

/**
 * Resolve a type of the checker without a type node in between.
 *
 * The checker is only ever asked about the type itself and about real
 * declarations: a named type is followed to its declaration and resolved the
 * way a reference in a source file is, everything else is taken apart by its
 * flags, members and type arguments.
 */
export function resolveCheckerType(
    type: TsType,
    ctx: SubResolverContext,
    options: CheckerTypeOptions = {},
): Type {
    const { typeChecker } = ctx;

    if (hasTypeFlag(type, TypeFlags.Any | TypeFlags.Unknown)) {
        return { typeName: TypeName.ANY };
    }

    if (hasTypeFlag(type, TypeFlags.String)) {
        return { typeName: TypeName.STRING };
    }

    if (hasTypeFlag(type, TypeFlags.Number)) {
        return ctx.resolveNumberType(ctx.parentNode);
    }

    if (hasTypeFlag(type, TypeFlags.BigInt)) {
        return { typeName: TypeName.BIGINT };
    }

    if (hasTypeFlag(type, TypeFlags.Boolean)) {
        return { typeName: TypeName.BOOLEAN };
    }

    if (hasTypeFlag(type, TypeFlags.EnumLike)) {
        const symbol = type.getSymbol();

        if (symbol) {
            return resolveNamedType(symbol, [], type, false, ctx);
        }
    }

    if (isStringLiteralType(type) || isNumberLiteralType(type)) {
        return { typeName: TypeName.ENUM, members: [type.value] };
    }

    if (isBigIntLiteralType(type)) {
        return { typeName: TypeName.ENUM, members: [getBigIntLiteralText(type)] };
    }

    if (isBooleanLiteralType(type)) {
        return { typeName: TypeName.ENUM, members: [displayType(typeChecker, type) === 'true'] };
    }

    if (hasTypeFlag(type, TypeFlags.Void)) {
        return { typeName: TypeName.VOID };
    }

    if (hasTypeFlag(type, TypeFlags.Undefined)) {
        return { typeName: TypeName.UNDEFINED };
    }

    if (hasTypeFlag(type, TypeFlags.Null)) {
        return { typeName: TypeName.ENUM, members: [null] };
    }

    if (hasTypeFlag(type, TypeFlags.Never)) {
        return { typeName: TypeName.NEVER };
    }

    if (hasTypeFlag(type, TypeFlags.NonPrimitive)) {
        return { typeName: TypeName.OBJECT };
    }

    if (isTypeParameter(type)) {
        const name = type.getSymbol()?.name;
        const entry = name ? ctx.context[name] : undefined;

        // A type parameter nobody bound is not resolvable.
        return entry ? ctx.resolveContextEntry(entry) : { typeName: TypeName.ANY };
    }

    // A type the checker can only evaluate once a type parameter is known
    // (`keyof T`, `T['a']`, `T extends U ? X : Y`, `Partial<T>`). The type
    // parameter is bound by name here, not in the checker: the result is
    // read from the instance, and is not known without one.
    const { instance } = options;
    const aliasSymbol = getAliasSymbol(type);

    if (instance && instance !== type && hasDeferredType(type)) {
        // A reference to an alias stays that reference: what the alias
        // stands for is read from the instance when it is built.
        const isReference = aliasSymbol &&
            !options.expandAlias &&
            !CHECKER_RESOLVABLE_UTILITY_TYPES.has(aliasSymbol.name);

        if (!isReference) {
            return ctx.resolveCheckerType(instance, ctx.parentNode, { expandAlias: options.expandAlias, instance });
        }
    } else if (hasTypeFlag(type, TypeFlags.Index | TypeFlags.IndexedAccess | TypeFlags.Conditional | TypeFlags.Substitution)) {
        return { typeName: TypeName.ANY };
    }

    if (aliasSymbol && !options.expandAlias) {
        return resolveNamedType(aliasSymbol, getAliasTypeArguments(type), type, true, ctx, options);
    }

    if (isTupleType(typeChecker, type)) {
        return {
            typeName: TypeName.TUPLE,
            elements: getTupleElements(typeChecker, type).map((element, index, elements) => {
                const elementType = ctx.resolveCheckerType(element.type, ctx.parentNode, partOptions(
                    type,
                    options,
                    (tuple) => {
                        const instances = isTupleType(typeChecker, tuple) ? getTupleElements(typeChecker, tuple) : [];

                        return instances.length === elements.length ? instances[index]!.type : undefined;
                    },
                ));

                return {
                    type: element.rest ? { typeName: TypeName.ARRAY, elementType } : elementType,
                    ...(element.name && { name: element.name }),
                };
            }),
        };
    }

    if (isArrayType(typeChecker, type)) {
        return {
            typeName: TypeName.ARRAY,
            elementType: ctx.resolveCheckerType(typeChecker.getTypeArguments(type)[0]!, ctx.parentNode, partOptions(
                type,
                options,
                (array) => (isArrayType(typeChecker, array) ? typeChecker.getTypeArguments(array)[0] : undefined),
            )),
        };
    }

    if (isTypeReference(type) || isClassOrInterfaceType(type)) {
        const symbol = type.getSymbol();

        if (
            symbol &&
            (symbol.flags & (SymbolFlags.Class | SymbolFlags.Interface)) !== 0 &&
            !isAnonymousClass(symbol)
        ) {
            const typeArguments = isTypeReference(type) ? getReferenceTypeArguments(typeChecker, type) : [];

            return resolveNamedType(symbol, typeArguments, type, false, ctx, options);
        }
    }

    if (isUnionType(type)) {
        const members = formatUnionMembers(type, ctx, options);

        if (members.length === 1) {
            return members[0]!;
        }

        return { typeName: TypeName.UNION, members };
    }

    if (isIntersectionType(type)) {
        return {
            typeName: TypeName.INTERSECTION,
            members: type.getTypes().map((member) => ctx.resolveCheckerType(member, ctx.parentNode, partOptions(
                type,
                options,
                (intersection) => findMemberInstance(member, intersection, ctx),
            ) ?? { derivedInstance: options.derivedInstance })),
        };
    }

    if (isObjectType(type)) {
        return resolveObjectType(type, ctx, options);
    }

    throw new ResolverUnsupportedError(`Unknown type: ${displayType(typeChecker, type)}`);
}

/**
 * Whether the checker has put off a type until a type parameter is known:
 * `keyof T`, `T['a']`, a conditional type, a utility type of a type parameter
 * or of such a type (`Partial<Omit<T, 'id'>>`), a mapped type that has no
 * members yet.
 *
 * A utility type of a generic type (`Partial<Box<T>>`) is not: its members
 * are known, and it is resolved the way it is written.
 */
function isDeferredType(type: TsType): boolean {
    return isComputedType(type) ||
        (isMappedType(type) && type.getProperties().length === 0 && !type.getStringIndexType());
}

/**
 * Whether a type is a type parameter or computed from one by the checker:
 * `keyof T`, `T['a']`, a conditional type, `Partial<T>`, `Partial<Omit<T, 'id'>>`.
 */
function isComputedType(type: TsType): boolean {
    if (
        isTypeParameter(type) ||
        hasTypeFlag(type, TypeFlags.Index | TypeFlags.IndexedAccess | TypeFlags.Conditional | TypeFlags.Substitution)
    ) {
        return true;
    }

    const aliasSymbol = getAliasSymbol(type);

    return !!aliasSymbol &&
        CHECKER_RESOLVABLE_UTILITY_TYPES.has(aliasSymbol.name) &&
        getAliasTypeArguments(type).some((argument) => isComputedType(argument));
}

/**
 * Whether a type is deferred, or a union or an intersection with a deferred
 * member: `T['a'] | undefined`. A type parameter is bound by name and does
 * not count.
 */
function hasDeferredType(type: TsType): boolean {
    if (isTypeParameter(type)) {
        return false;
    }

    return isDeferredType(type) || (
        (isUnionType(type) || isIntersectionType(type)) &&
        type.getTypes().some((member) => hasDeferredType(member))
    );
}

// ---------------------------------------------------------------------------
// Instances
// ---------------------------------------------------------------------------

/**
 * The options for a part of a type: its instance is the part of the instance
 * of the type that is at the same place. A type that is its own instance
 * needs none, its parts are their own instances too.
 */
function partOptions(
    type: TsType,
    options: CheckerTypeOptions,
    pick: (instance: TsType) => TsType | undefined,
): CheckerTypeOptions | undefined {
    const { instance } = options;

    if (!instance || instance === type) {
        return undefined;
    }

    const part = pick(instance);

    return part && { instance: part };
}

/**
 * The instance of a type among the members of a type of the checker: the
 * only one of the same declaration. The instance of `Partial<T>` in
 * `Partial<User> | undefined` is `Partial<User>`. Several of the same
 * declaration (`Page<Partial<User>> | Page<Omit<User, 'id'>>`) are told
 * apart by their type arguments. A tuple has no declaration: it is found among
 * the tuples of the same length.
 */
export function findMemberInstance(
    type: TsType,
    instance: TsType,
    ctx: Pick<SubResolverContext, 'typeChecker' | 'getParameterInstance'>,
): TsType | undefined {
    const symbol = getNamedSymbol(type);
    const { typeChecker } = ctx;

    const isCandidate = (candidate: TsType): boolean => {
        if (symbol) {
            return getNamedSymbol(candidate) === symbol;
        }

        return isTupleType(typeChecker, type) &&
            isTupleType(typeChecker, candidate) &&
            !getAliasSymbol(candidate) &&
            getTupleElements(typeChecker, candidate).length === getTupleElements(typeChecker, type).length;
    };

    // A union of an alias is flattened into the union it is a member of
    // (`Maybe<User> | undefined`); the checker keeps it in the origin.
    const members = (candidate: TsType): TsType[] => {
        if (isUnionType(candidate)) {
            const origin = getUnionOrigin(candidate);

            return [candidate, ...[...(origin?.getTypes() ?? []), ...candidate.getTypes()].flatMap((member) => members(member))];
        }

        return isIntersectionType(candidate) ?
            [candidate, ...candidate.getTypes().flatMap((member) => members(member))] :
            [candidate];
    };

    let instances = [...new Set(members(instance))].filter((candidate) => isCandidate(candidate));

    if (instances.length > 1) {
        instances = instances.filter((candidate) => isInstanceOf(type, candidate, ctx));
    }

    return instances.length === 1 ? instances[0] : undefined;
}

function getNamedSymbol(type: TsType): TsSymbol | undefined {
    return getAliasSymbol(type) ?? type.getSymbol();
}

/**
 * Whether a type can be the instance of a written type: it is of the same
 * declaration, and so are its type arguments. What the instance of a written
 * type looks like is not known if the checker evaluates it to a type of
 * another kind (`keyof T`, a conditional type), so that any type can be it.
 */
function isInstanceOf(
    written: TsType,
    candidate: TsType,
    ctx: Pick<SubResolverContext, 'typeChecker' | 'getParameterInstance'>,
): boolean {
    if (written === candidate) {
        return true;
    }

    if (isTypeParameter(written)) {
        const instance = ctx.getParameterInstance(written);

        return !instance || instance === candidate;
    }

    if (!isObjectType(written)) {
        return !isFixedType(written);
    }

    const symbol = getNamedSymbol(written);

    if (symbol !== getNamedSymbol(candidate)) {
        return false;
    }

    const argumentsOf = (type: TsType): readonly TsType[] => {
        if (getAliasSymbol(type)) {
            return getAliasTypeArguments(type);
        }

        return isTypeReference(type) ? getReferenceTypeArguments(ctx.typeChecker, type) : [];
    };

    const candidateArguments = argumentsOf(candidate);
    const writtenArguments = argumentsOf(written);

    return writtenArguments.length === candidateArguments.length &&
        writtenArguments.every((argument, index) => isInstanceOf(argument, candidateArguments[index]!, ctx));
}

/**
 * Whether a type is the same in every instantiation: a primitive, a literal,
 * or a union of those (`'id' | 'name'`).
 */
function isFixedType(type: TsType): boolean {
    return isUnionType(type) ?
        type.getTypes().every((member) => isFixedType(member)) :
        hasTypeFlag(type, FIXED_TYPE_FLAGS);
}

// ---------------------------------------------------------------------------
// Named types
// ---------------------------------------------------------------------------

function resolveNamedType(
    symbol: TsSymbol,
    typeArguments: readonly TsType[],
    type: TsType,
    isAlias: boolean,
    ctx: SubResolverContext,
    options: CheckerTypeOptions = {},
): Type {
    const { name } = symbol;

    if (name === UtilityTypeName.RECORD && typeArguments.length === 2) {
        return {
            additionalProperties: ctx.resolveCheckerType(typeArguments[1]!, ctx.parentNode, partOptions(
                type,
                options,
                (record) => (getAliasSymbol(record) === symbol ? getAliasTypeArguments(record)[1] : undefined),
            )),
            typeName: TypeName.NESTED_OBJECT_LITERAL,
            properties: [],
        } as NestedObjectLiteralType;
    }

    if (BUFFER_TYPE_NAMES.has(name)) {
        return { typeName: TypeName.BUFFER };
    }

    if (name === 'Date') {
        return ctx.resolveDateType(ctx.parentNode);
    }

    if (name === 'Promise' && typeArguments.length === 1) {
        return ctx.resolveCheckerType(typeArguments[0]!, ctx.parentNode, partOptions(
            type,
            options,
            (promise) => (isTypeReference(promise) && promise.getSymbol() === symbol ?
                getReferenceTypeArguments(ctx.typeChecker, promise)[0] :
                undefined),
        ));
    }

    if (name === 'String') {
        return { typeName: TypeName.STRING };
    }

    if (isAlias && CHECKER_RESOLVABLE_UTILITY_TYPES.has(name)) {
        // The checker evaluates a utility type of a type parameter
        // (`Partial<T>`) once the parameter is known, which it is by name
        // only: what it stands for until then is not the result.
        const isOfTypeParameter = typeArguments.some((argument) => isTypeParameter(argument));

        if (isOfTypeParameter) {
            return { typeName: TypeName.ANY };
        }

        return ctx.resolveCheckerType(type, ctx.parentNode, {
            expandAlias: true,
            instance: options.instance,
            derivedInstance: options.derivedInstance,
        });
    }

    try {
        return ctx.resolveSymbolReference(symbol, typeArguments, type);
    } catch (err) {
        // A named type the reference path has no representation for: it has
        // no usable declaration (a global of a library, an interface merged
        // across files), is built from a construct that is not supported, or
        // is one more instantiation of a generic that grows with every
        // reference to itself. Every other failure is a failure.
        if (ResolverUnsupportedError.is(err)) {
            return { typeName: TypeName.ANY };
        }

        throw err;
    }
}

// ---------------------------------------------------------------------------
// Unions
// ---------------------------------------------------------------------------

/**
 * The members of a union the way they are written: `true | false` is
 * `boolean`, the members of one enum are that enum, and `null` and `undefined`
 * come last.
 */
function formatUnionMembers(union: TsUnionType, ctx: SubResolverContext, options: CheckerTypeOptions): Type[] {
    const { typeChecker } = ctx;
    const types = sortByWrittenOrder(
        (getUnionOrigin(union) ?? union).getTypes(),
        ctx.writtenIn,
        typeChecker,
    );

    const members: Type[] = [];
    let hasNull = false;
    let hasUndefined = false;

    for (let i = 0; i < types.length; i++) {
        const member = types[i]!;

        if (hasTypeFlag(member, TypeFlags.Null)) {
            hasNull = true;

            continue;
        }

        if (hasTypeFlag(member, TypeFlags.Undefined)) {
            hasUndefined = true;

            continue;
        }

        if (hasTypeFlag(member, TypeFlags.BooleanLiteral | TypeFlags.EnumLike)) {
            const base = typeChecker.getBaseTypeOfLiteralType(member);

            if (isUnionType(base)) {
                const count = base.getTypes().length;
                const complete = i + count <= types.length &&
                    base.getTypes().every((baseMember, offset) => isSameLiteral(baseMember, types[i + offset]!, ctx));

                if (complete) {
                    members.push(ctx.resolveCheckerType(base, ctx.parentNode));
                    i += count - 1;

                    continue;
                }
            }
        }

        members.push(ctx.resolveCheckerType(member, ctx.parentNode, partOptions(
            union,
            options,
            (instance) => findMemberInstance(member, instance, ctx),
        )));
    }

    if (hasNull) {
        members.push({ typeName: TypeName.ENUM, members: [null] });
    }

    if (hasUndefined) {
        members.push({ typeName: TypeName.UNDEFINED });
    }

    return members;
}

function isSameLiteral(a: TsType, b: TsType, ctx: SubResolverContext): boolean {
    if (a === b) {
        return true;
    }

    if (isBooleanLiteralType(a) && isBooleanLiteralType(b)) {
        return displayType(ctx.typeChecker, a) === displayType(ctx.typeChecker, b);
    }

    const symbol = a.getSymbol();

    return a.flags === b.flags && !!symbol && symbol === b.getSymbol();
}

// ---------------------------------------------------------------------------
// Objects
// ---------------------------------------------------------------------------

function resolveObjectType(type: TsType, ctx: SubResolverContext, options: CheckerTypeOptions): Type {
    const { typeChecker } = ctx;
    const symbol = type.getSymbol();

    // `typeof Foo` of a class, an enum or a namespace. An instance of a class
    // without a name is resolved by its members.
    if (symbol && !isClassOrInterfaceType(type) && (symbol.flags & (SymbolFlags.Class | SymbolFlags.Enum | SymbolFlags.ValueModule)) !== 0) {
        throw new ResolverUnsupportedError(`Unknown type: ${displayType(typeChecker, type)}`);
    }

    // An object type that contains itself has no name to refer back to, so
    // it ends where it is reached again.
    if (isExpanding(type, ctx)) {
        return { typeName: TypeName.ANY };
    }

    ctx.expanding.types.add(type);

    try {
        const properties = resolveObjectProperties(type, ctx, options);
        const stringIndexType = type.getStringIndexType();

        if (!stringIndexType && type.getNumberIndexType()) {
            throw new ResolverUnsupportedError('Only string indexes are supported.');
        }

        // A mapped type over a type parameter (`Partial<T>`) has no members
        // until the type parameter is known, which it is by name only: it is
        // not the empty object it looks like. A type that is its own
        // instance has no type parameter in it.
        if (
            properties.length === 0 &&
            !stringIndexType &&
            isMappedType(type) &&
            (options.instance !== type || isComputedType(type))
        ) {
            return { typeName: TypeName.ANY };
        }

        if (
            properties.length === 0 &&
            !stringIndexType &&
            type.getCallSignatures().length > 0
        ) {
            return { typeName: TypeName.OBJECT };
        }

        return {
            additionalProperties: stringIndexType && ctx.resolveCheckerType(stringIndexType, ctx.parentNode, partOptions(
                type,
                options,
                (instance) => instance.getStringIndexType(),
            )),
            typeName: TypeName.NESTED_OBJECT_LITERAL,
            properties,
        } as NestedObjectLiteralType;
    } finally {
        ctx.expanding.types.delete(type);
    }
}

function isExpanding(type: TsType, ctx: SubResolverContext): boolean {
    for (const expanding of ctx.expanding.types) {
        if (expanding === type || (isSameAliasApplication(expanding, type) && !hasTypeArgument(expanding, type, ctx.typeChecker))) {
            return true;
        }
    }

    return false;
}

/**
 * Whether a type is written inside the type arguments of another one:
 * `Partial<Box<A>>` of `Partial<Box<Partial<Box<A>>>>`. It is smaller than the
 * other one, so that following it comes to an end.
 */
function hasTypeArgument(
    type: TsType,
    argument: TsType,
    typeChecker: Checker,
    visited = new Set<TsType>(),
): boolean {
    if (visited.has(type)) {
        return false;
    }

    visited.add(type);

    const parts = [
        ...getAliasTypeArguments(type),
        ...(isUnionType(type) || isIntersectionType(type) ? type.getTypes() : []),
        ...(isTypeReference(type) ? typeChecker.getTypeArguments(type) : []),
    ];

    return parts.some((part) => part === argument || hasTypeArgument(part, argument, typeChecker, visited));
}

/**
 * The same alias applied to arguments of the same shape: `Partial<Node<T[]>>`
 * while `Partial<Node<T>>` is being expanded. Every level of such a type is
 * another instantiation, so it never meets itself by identity and would not
 * end.
 */
function isSameAliasApplication(a: TsType, b: TsType): boolean {
    const aliasSymbol = getAliasSymbol(a);

    if (!aliasSymbol || aliasSymbol !== getAliasSymbol(b)) {
        return false;
    }

    const argumentsOfA = getAliasTypeArguments(a);
    const argumentsOfB = getAliasTypeArguments(b);

    if (argumentsOfA.length === 0 || argumentsOfA.length !== argumentsOfB.length) {
        return false;
    }

    return argumentsOfA.every((argument, index) => isSameShape(argument, argumentsOfB[index]!));
}

/**
 * Two type arguments are of the same shape if they are the same type, name
 * the same declaration, or are a union or an intersection of members of the
 * same shape. A type without a name (a literal, a primitive) only matches
 * itself.
 */
function isSameShape(a: TsType, b: TsType): boolean {
    if (a === b) {
        return true;
    }

    const symbol = getAliasSymbol(a) ?? a.getSymbol();

    if (symbol) {
        return symbol === (getAliasSymbol(b) ?? b.getSymbol());
    }

    if (
        (isUnionType(a) && isUnionType(b)) ||
        (isIntersectionType(a) && isIntersectionType(b))
    ) {
        return a.getTypes().length === b.getTypes().length &&
            a.getTypes().every((member, index) => isSameShape(member, b.getTypes()[index]!));
    }

    return false;
}

function resolveObjectProperties(type: TsType, ctx: SubResolverContext, options: CheckerTypeOptions): ResolverProperty[] {
    const { typeChecker } = ctx;
    const properties: ResolverProperty[] = [];

    for (const symbol of typeChecker.getPropertiesOfType(type)) {
        // A well-known symbol or a private name is not a property of a document.
        if (
            (symbol.flags & SymbolFlags.Prototype) !== 0 ||
            symbol.escapedName.startsWith('__@') ||
            symbol.escapedName.startsWith('__#')
        ) {
            continue;
        }

        const declaration = getSymbolDeclaration(symbol);
        const node = declaration && isPropertyNode(declaration) ? declaration : undefined;

        // An instance of a class without a name also lists its private and
        // protected members.
        if (node && !isPublicMember(node)) {
            continue;
        }

        if (node && hasJSDocTag(node, JSDocTagName.IGNORE)) {
            continue;
        }

        // The properties of a base type are read from the type that extends
        // it. One it overrides is not part of it.
        const derived = options.derivedInstance && typeChecker.getPropertyOfType(options.derivedInstance, symbol.name);

        if (derived && !isSameDeclaration(derived, symbol)) {
            continue;
        }

        const propertyType = typeChecker.getTypeOfSymbol(symbol);

        if (
            (symbol.flags & (SymbolFlags.Method | SymbolFlags.Function)) !== 0 &&
            propertyType.getProperties().length === 0
        ) {
            continue;
        }

        // The type is the one of the checker, not the written one: only the
        // checker knows it for a property of an instantiated generic or of a
        // mapped type. Everything else of the property is read from its
        // declaration.
        const property: ResolverProperty = {
            deprecated: !!node && hasJSDocTag(node, JSDocTagName.DEPRECATED),
            example: node && ctx.getNodeExample(node),
            extensions: node ? ctx.getNodeExtensions(node) : [],
            default: node && readAnnotation(() => getPropertyDefault(node, ctx)),
            description: node && ctx.getNodeDescription(node),
            format: node && getJSDocTagComment(node, JSDocTagName.FORMAT),
            name: symbol.name,
            required: (symbol.flags & SymbolFlags.Optional) === 0,
            type: resolveToDepthLimit(() => ctx.resolveCheckerType(propertyType, node, derived ?
                { instance: typeChecker.getTypeOfSymbol(derived) } :
                partOptions(type, options, (instance) => {
                    const property = typeChecker.getPropertyOfType(instance, symbol.name);

                    return property && typeChecker.getTypeOfSymbol(property);
                }))),
            validators: (node && readAnnotation(() => getDeclarationValidators(node))) || {},
        };

        // Last declared first, the order of a written type literal.
        properties.unshift(property);
    }

    return properties;
}

/**
 * Whether a property comes from the same declaration as another: the one of
 * an instantiation or of a mapped type does.
 */
function isSameDeclaration(a: TsSymbol, b: TsSymbol): boolean {
    const declarations = getSymbolDeclarations(b);

    return getSymbolDeclarations(a).some((declaration) => declarations.includes(declaration));
}

/**
 * Resolve the type of a property of an object without a name. One that can
 * not be completed within the depth limit is any there and the object around
 * it is kept: it has no reference that could be any in its place, so that
 * the whole named type around it would fail, at every level again.
 */
function resolveToDepthLimit(resolve: () => Type): Type {
    try {
        return resolve();
    } catch (err) {
        if (ResolverDepthError.isCauseOf(err)) {
            return { typeName: TypeName.ANY };
        }

        throw err;
    }
}

/**
 * An annotation of a declaration this property is only derived from. One the
 * adapter rejects is left out; it does not fail the type.
 */
function readAnnotation<T>(read: () => T): T | undefined {
    try {
        return read();
    } catch (err) {
        if (ResolverUnsupportedError.is(err) && !(err instanceof ResolverError)) {
            return undefined;
        }

        throw err;
    }
}

export function isPropertyNode(declaration: Declaration): declaration is PropertyNode {
    return isPropertySignatureDeclaration(declaration) ||
        isPropertyDeclaration(declaration) ||
        isParameterDeclaration(declaration);
}

function getPropertyDefault(node: PropertyNode, ctx: SubResolverContext) {
    if (isPropertySignatureDeclaration(node)) {
        return getJSDocTagComment(node, JSDocTagName.DEFAULT);
    }

    return getInitializerValue(node.initializer, ctx.typeChecker);
}
