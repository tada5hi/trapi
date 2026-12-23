/*
 * Copyright (c) 2021.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    ClassDeclaration,
    EnumDeclaration,
    EnumMember,
    HeritageClauseElement,
    InterfaceDeclaration,
    Node,
    ParameterDeclaration,
    PropertyDeclaration,
    PropertySignatureDeclaration,
    SyntaxKind,
    TypeAliasDeclaration,
    TypeNode,
} from 'typescript/ast';
import type { Checker, Symbol as TsSymbol, Type as TsType } from 'typescript/sync';
import type {
    Extension,
    ReferenceType,
    ResolverProperty,
    Type,
} from '@trapi/core';
import type {
    IReferenceTypeRegistry,
    IResolverContext,
} from '../../../core/metadata/types';

/**
 * The optionality modifier of a mapped type (`?`, `+?`, `-?`), reduced to its
 * kind so that a normalized one does not need a node.
 */
export type OverrideToken = {
    readonly kind: SyntaxKind.QuestionToken | SyntaxKind.PlusToken | SyntaxKind.MinusToken,
};

export type UsableDeclaration = InterfaceDeclaration |
ClassDeclaration |
PropertySignatureDeclaration |
TypeAliasDeclaration |
EnumMember;

/**
 * What stands in for a type at the place it is used: the written type node,
 * or the type of the checker where nothing was written.
 */
export type Referencer = TypeNode | HeritageClauseElement | TsType;

/**
 * The type arguments in scope, by type parameter name.
 */
export type TypeNodeResolverContext = {
    [name: string]: TypeNodeResolverContextEntry;
};

/**
 * A type argument that is a type of the checker, with the type arguments
 * that were in scope where it was passed. It may name type parameters of that
 * scope (`T[]` inside `Box<T>`), and the declaration it is passed to may use
 * the same names for its own.
 */
export type BoundCheckerType = {
    readonly type: TsType,
    readonly context: TypeNodeResolverContext,
    /**
     * The type argument of the instantiation that is being built, where the
     * checker knows it: `Partial<User>` for `Partial<T>`.
     */
    readonly instance?: TsType,
    /**
     * The declaration the type argument is written in, see
     * `CheckerTypeOptions.writtenIn`.
     */
    readonly writtenIn?: Node,
};

/**
 * What a type parameter is bound to: the type node written at the reference,
 * or a type of the checker when the reference came from the checker.
 */
export type TypeNodeResolverContextEntry = TypeNode | BoundCheckerType;

/**
 * The declaration of a property of a model.
 */
export type PropertyNode = PropertySignatureDeclaration | PropertyDeclaration | ParameterDeclaration;

export type CheckerTypeOptions = {
    /**
     * Resolve the type an alias stands for instead of the reference to the
     * alias. Applies to the type itself, not to the types it is made of.
     */
    expandAlias?: boolean,
    /**
     * The type the checker has for what is being resolved in the
     * instantiation that is being built: `Partial<User>` for a property
     * written as `Partial<T>` of `Patch<User>`. A type parameter is bound by
     * name, so the written type and its own checker type only say `T`; what
     * the checker computes from a type parameter is read from the instance.
     *
     * A type without a type parameter in scope is its own instance.
     */
    instance?: TsType,
    /**
     * The instance of a type that extends the one being resolved, where the
     * instance of the base type itself is not known: the properties the
     * base type declares are properties of it, unless it overrides them.
     */
    derivedInstance?: TsType,
    /**
     * The declaration the type is written in, where it is not the node that
     * declares the value: a type argument that is read at a property of the
     * generic type (`value: T`). It has the order of the members of a union.
     */
    writtenIn?: Node,
};

/**
 * What is being resolved, shared by the resolvers of one resolution.
 *
 * `types` and `entries` hold what has no name to refer back to. Building a
 * named type starts them anew, so that the named type comes out the same
 * wherever it is first reached. `instantiations` is carried on into every
 * named type.
 */
export type ExpansionGuard = {
    /**
     * The object types of the checker that are being taken apart into their
     * properties. A type that refers to itself through its properties
     * (`child?: Partial<Tree>` in `Tree`) is found in here when it is reached
     * again.
     */
    readonly types: Set<TsType>,
    /**
     * The type nodes type parameters are bound to that are being resolved. A
     * type argument that names the parameter it is bound to (`T[]` for `T`)
     * is found in here when it is reached again.
     */
    readonly entries: Set<TypeNode>,
    /**
     * The named types that are being built, by declaration. A generic that
     * re-instantiates itself with ever larger type arguments is found in
     * here under the instantiations it has grown from.
     */
    readonly instantiations: Map<TsSymbol, Instantiations>,
    /**
     * The reference names of the types in progress that are built once more
     * as base types of each other, down to the type being built now.
     */
    readonly baseTypes: ReadonlySet<string>,
};

/**
 * The type a circular marker stands for.
 */
export type MarkedType = {
    readonly name: string,
    /**
     * Build the type although it is in progress, without caching it.
     */
    build(
        instantiations: ExpansionGuard['instantiations'],
        baseTypes: ExpansionGuard['baseTypes'],
    ): ReferenceType,
};

export type Instantiation = {
    /**
     * The reference name: the declaration with its type arguments.
     */
    readonly name: string,
    /**
     * The node the instantiation is referenced from: the declaration of the
     * property, parameter or alias whose type it is part of.
     */
    readonly site?: Node,
};

export type Instantiations = {
    /**
     * The instantiations that are being built, outermost first.
     */
    readonly inProgress: Instantiation[],
    /**
     * The number of instantiations built so far that had grown from one in
     * progress.
     */
    grown: number,
};

export type SubResolverContext = {
    readonly typeChecker: Checker;
    readonly current: IResolverContext & IReferenceTypeRegistry;
    readonly parentNode?: Node;
    readonly context: TypeNodeResolverContext;
    readonly referencer?: Referencer;
    /**
     * The instance of the type node that is being resolved, see
     * `CheckerTypeOptions.instance`.
     */
    readonly instance?: TsType;
    readonly expanding: ExpansionGuard;
    /**
     * The declaration the type that is being resolved is written in.
     */
    readonly writtenIn?: Node;

    resolveType(
        typeNode: TypeNode,
        parentNode?: Node,
        context?: TypeNodeResolverContext,
        referencer?: Referencer,
    ): Type;

    /**
     * Resolve a type of the checker in the current context, one level deeper.
     */
    resolveCheckerType(
        type: TsType,
        parentNode?: Node,
        options?: CheckerTypeOptions,
    ): Type;

    /**
     * Resolve the type argument a type parameter is bound to.
     */
    resolveContextEntry(entry: TypeNodeResolverContextEntry): Type;

    /**
     * What a type parameter in scope stands for in the instantiation that is
     * being built, if the checker has a type for it.
     */
    getParameterInstance(type: TsType): TsType | undefined;

    /**
     * Resolve a named type through its declarations. Throws if the symbol has
     * no declaration a reference can be built from.
     */
    resolveSymbolReference(
        symbol: TsSymbol,
        typeArguments: readonly TsType[],
        type: TsType,
    ): ReferenceType;

    /**
     * Whether a property of a type literal is left out, because the type
     * that extends the literal overrides it.
     */
    isOverridden(property: PropertySignatureDeclaration): boolean;

    resolveNumberType(parentNode?: Node): Type;

    resolveDateType(parentNode?: Node): Type;

    propertyFromSignature(
        sig: PropertySignatureDeclaration,
        overrideToken?: OverrideToken,
    ): ResolverProperty;

    propertyFromDeclaration(
        decl: PropertyDeclaration | ParameterDeclaration,
        overrideToken?: OverrideToken,
    ): ResolverProperty;

    getNodeDescription(
        node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration,
    ): string | undefined;

    getNodeExample(
        node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration,
    ): unknown;

    getNodeExtensions(
        node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration,
    ): Extension[];
};

