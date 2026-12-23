/*
 * Copyright (c) 2021.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    SyntaxKind,
    isArrayTypeNode,
    isConditionalTypeNode,
    isConstructorDeclaration,
    isEnumDeclaration,
    isEnumMember,
    isExpressionWithTypeArguments,
    isIdentifier,
    isIndexSignatureDeclaration,
    isIndexedAccessTypeNode,
    isInterfaceDeclaration,
    isIntersectionTypeNode,
    isMappedTypeNode,
    isMethodDeclaration,
    isMethodSignatureDeclaration,
    isNamedTupleMember,
    isOptionalTypeNode,
    isParenthesizedTypeNode,
    isPropertySignatureDeclaration,
    isRestTypeNode,
    isStringLiteral,
    isTupleTypeNode,
    isTypeAliasDeclaration,
    isTypeLiteralNode,
    isTypeOperatorNode,
    isTypeReferenceNode,
    isUnionTypeNode,
} from 'typescript/ast';
import { IndexKind, SymbolFlags } from 'typescript/sync';
import type {
    ClassDeclaration,
    ClassElement,
    ConstructorDeclaration,
    Declaration,
    EntityName,
    EnumDeclaration,
    EnumMember,
    ExpressionWithTypeArguments,
    HeritageClauseElement,
    Identifier,
    IndexSignatureDeclaration,
    InterfaceDeclaration,
    NamedTupleMember,
    Node,
    ParameterDeclaration,
    PropertyDeclaration,
    PropertySignatureDeclaration,
    TypeAliasDeclaration,
    TypeElement,
    TypeNode,
    TypeOperatorNode,
    TypeReferenceNode,
} from 'typescript/ast';
import type { Symbol as TsSymbol, Type as TsType } from 'typescript/sync';
import {
    TypeName,
    UtilityTypeName,
    isDeprecatedMarker,
    isRefAliasType,
    isRefObjectType,
    namesForMarker,
    tagsForMarker,
} from '@trapi/core';
import type {
    BufferType,
    DateTimeType,
    DateType,
    Extension,
    NestedObjectLiteralType,
    ReferenceType,
    ResolverProperty,
    Type,
} from '@trapi/core';
import { hasDecoratorNamed } from '../../decorator';
import {
    COMPILER_FILE_PATTERN,
    displayType,
    getAliasSymbol,
    getAliasTypeArguments,
    getNamespacePrefix,
    getReferenceTypeArguments,
    getReferencerType,
    getSymbolDeclaration,
    getSymbolDeclarations,
    getTupleElements,
    isArrayType,
    isClassOrInterfaceType,
    isTupleType,
    isTypeNode,
    isTypeParameter,
    isTypeReference,
} from '../checker';
import type { IReferenceTypeRegistry, IResolverContext } from '../../../core/metadata/types';
import {
    JSDocTagName,
    getJSDocTagComment,
    getJSDocTagNames,
    hasJSDocTag,
} from '../js-doc';
import { getDeclarationValidators } from '../validator';
import { getInitializerValue } from '../initializer';
import { canBeNamed, hasQuestionToken } from '../node-utils';
import { ResolverDepthError } from '../../../core/error/resolver-depth';
import { ResolverUnsupportedError } from '../../../core/error/resolver-unsupported';
import { ResolverDeclarationError } from '../../../core/error/resolver-declaration';
import { getNodeExtensions } from './extension';
import {
    CHECKER_RESOLVABLE_UTILITY_TYPES,
    findMemberInstance,
    isPropertyNode,
    resolveCheckerType,
} from './from-type';
import { GROWN_INSTANTIATIONS_LIMIT, isGrowingInstantiation, isGrownFrom } from './instantiation';
import {
    PrimitiveResolver,
    ReferenceResolver,
    ResolverBase,
    resolveArrayType,
    resolveIndexedAccessType,
    resolveIntersectionType,
    resolveLiteralType,
    resolveMappedType,
    resolveObjectLiteralType,
    resolveTupleType,
    resolveTypeOperatorType,
    resolveUnionType,
} from './sub';
import type {
    CheckerTypeOptions,
    ExpansionGuard,
    Instantiations,
    MarkedType,
    OverrideToken,
    PropertyNode,
    Referencer,
    SubResolverContext,
    TypeNodeResolverContext,
    TypeNodeResolverContextEntry,
    UsableDeclaration,
} from './types';
import { getNodeDescription } from './utils';
import { displayAsWritten } from './written-union';

/**
 * The types circular markers stand for. A type that extends one in progress
 * needs its properties at once, not when the marker is completed.
 */
const MARKED_TYPES = new WeakMap<Type, MarkedType>();

export class TypeNodeResolver extends ResolverBase {
    private static readonly MAX_DEPTH = 50;

    /**
     * The type node to resolve; absent when resolving a type of the checker.
     */
    private readonly typeNode : TypeNode | undefined;

    /**
     * The type of the checker to resolve; absent when resolving a type node.
     */
    private readonly type : TsType | undefined;

    private readonly expandAlias : boolean;

    /**
     * The type of the checker for what is being resolved in the
     * instantiation that is being built, see `CheckerTypeOptions.instance`.
     * For a union or an intersection type node it may hold more members than
     * the node: only its members are looked up in it.
     */
    private readonly instance : TsType | undefined;

    private readonly derivedInstance : TsType | undefined;

    private readonly writtenIn : Node | undefined;

    private expanding : ExpansionGuard;

    private readonly current: IResolverContext & IReferenceTypeRegistry;

    private readonly parentNode?: Node;

    private context: TypeNodeResolverContext;

    private readonly referencer : Referencer | undefined;

    private readonly depth: number;

    /**
     * The last base type that was built without the properties its derived
     * type overrides.
     */
    private partialReferenceType : ReferenceType | undefined;

    private readonly primitiveResolver : PrimitiveResolver;

    private readonly referenceResolver : ReferenceResolver;

    constructor(
        subject: TypeNode | TsType,
        current: IResolverContext & IReferenceTypeRegistry,
        parentNode?: Node,
        context?: TypeNodeResolverContext,
        referencer?: Referencer,
        depth?: number,
        options?: CheckerTypeOptions,
        expanding?: ExpansionGuard,
    ) {
        super();

        if (isTypeNode(subject)) {
            this.typeNode = subject;
        } else {
            this.type = subject;
        }

        this.expandAlias = options?.expandAlias ?? false;
        this.instance = options?.instance;
        this.derivedInstance = options?.derivedInstance;
        // The type of a method or a parameter is written in that.
        this.writtenIn = options?.writtenIn ?? parentNode ?? this.typeNode?.parent;
        this.expanding = expanding ?? TypeNodeResolver.createExpansionGuard();
        this.current = current;
        this.parentNode = parentNode;
        this.context = context || {};
        // Where the checker is asked what a written type evaluates to, the
        // instance is the answer.
        this.referencer = referencer && (this.instance ?? referencer);
        this.depth = depth ?? 0;

        this.primitiveResolver = new PrimitiveResolver(current.registry);
        this.referenceResolver = new ReferenceResolver(current.typeChecker);
    }

    /**
     * @deprecated Use resolverCache.clear() on the context instead.
     * Kept for backward compatibility — no-ops since cache is now instance-scoped.
     */
    public static clearCache() {
        // Cache is now instance-scoped via IResolverContext.resolverCache.
        // This method is a no-op for backward compatibility.
    }

    /**
     * Resolve a type of the checker, e.g. the inferred return type of a
     * method or the type of a parameter without an annotation.
     *
     * No type node is built for it: a named type is resolved through its
     * declaration, any other type from its flags, members and type arguments.
     *
     * @param type The type of the checker.
     * @param current The generator context.
     * @param parentNode The node that declares the value, read for numeric and date markers.
     * @param context The type arguments in scope, by type parameter name.
     */
    public static resolveType(
        type: TsType,
        current: IResolverContext & IReferenceTypeRegistry,
        parentNode?: Node,
        context?: TypeNodeResolverContext,
    ): Type {
        // Without a type parameter in scope the type is its own instance.
        const options = context && Object.keys(context).length > 0 ? undefined : { instance: type };

        return new TypeNodeResolver(type, current, parentNode, context, undefined, undefined, options).resolve();
    }

    public resolve(): Type {
        // A type nested this deep is not resolved further: it is any where
        // the limit is reached, the types around it are kept.
        if (this.depth > TypeNodeResolver.MAX_DEPTH) {
            throw new ResolverDepthError(
                `Type resolution exceeded maximum depth of ${TypeNodeResolver.MAX_DEPTH}. This usually indicates deeply nested or circular generics.`,
                this.typeNode,
            );
        }

        const ctx = this.createSubResolverContext();

        if (this.type) {
            return resolveCheckerType(this.type, ctx, {
                expandAlias: this.expandAlias,
                instance: this.instance,
                derivedInstance: this.derivedInstance,
            });
        }

        const typeNode = this.typeNode!;

        const result = this.primitiveResolver.resolve(typeNode, this.parentNode) ??
            resolveLiteralType(typeNode, ctx) ??
            resolveArrayType(typeNode, ctx) ??
            resolveUnionType(typeNode, ctx) ??
            resolveIntersectionType(typeNode, ctx) ??
            resolveObjectLiteralType(typeNode, ctx) ??
            resolveTupleType(typeNode, ctx) ??
            resolveMappedType(typeNode, ctx) ??
            this.resolveConditionalType(typeNode) ??
            resolveTypeOperatorType(typeNode, ctx) ??
            resolveIndexedAccessType(typeNode, ctx) ??
            this.resolveTypeReference(typeNode);

        if (!result) {
            throw new ResolverUnsupportedError(`Unknown type: ${SyntaxKind[typeNode.kind]}`, typeNode);
        }

        return result;
    }

    private createSubResolverContext(): SubResolverContext {
        return {
            typeChecker: this.current.typeChecker,
            current: this.current,
            parentNode: this.parentNode,
            context: this.context,
            referencer: this.referencer,
            instance: this.instance,
            expanding: this.expanding,
            writtenIn: this.writtenIn,
            resolveType: (typeNode, parentNode, context, referencer) => (
                this.resolveNestedType(typeNode, parentNode, context, referencer, this.getPartOptions(typeNode))
            ),
            resolveCheckerType: (type, parentNode, options) => (
                this.resolveNestedCheckerType(type, parentNode, this.context, {
                    ...options,
                    // A part of a type that is its own instance is its own
                    // instance as well.
                    instance: options?.instance ?? (this.type && this.instance === this.type ? type : undefined),
                    // A part is written where the type is, a property is a
                    // declaration of its own.
                    writtenIn: parentNode === this.parentNode ? this.writtenIn : parentNode,
                })
            ),
            resolveContextEntry: (entry) => this.resolveContextEntry(entry),
            getParameterInstance: (type) => this.getParameterInstance(type),
            resolveSymbolReference: (symbol, typeArguments, type) => {
                const referenceType = this.getSymbolReferenceType(
                    symbol,
                    typeArguments,
                    type,
                    this.instance,
                    this.derivedInstance,
                );

                this.registerReferenceType(referenceType);

                return referenceType;
            },
            isOverridden: (property) => !!this.derivedInstance && this.isOverridden(property, this.derivedInstance),
            resolveNumberType: (parentNode) => this.primitiveResolver.resolveNumber(parentNode),
            resolveDateType: (parentNode) => this.getDateType(parentNode),
            propertyFromSignature: (sig, overrideToken) => this.propertyFromSignature(sig, overrideToken),
            propertyFromDeclaration: (decl, overrideToken) => (
                this.propertyFromDeclaration(decl, overrideToken)
            ),
            getNodeDescription: (node) => this.getNodeDescription(node),
            getNodeExample: (node) => this.getNodeExample(node),
            getNodeExtensions: (node) => this.getNodeExtensions(node),
        };
    }

    private resolveNestedType(
        typeNode: TypeNode,
        parentNode?: Node,
        context?: TypeNodeResolverContext,
        referencer?: Referencer,
        options?: CheckerTypeOptions,
    ): Type {
        return new TypeNodeResolver(
            typeNode,
            this.current,
            parentNode,
            context,
            referencer,
            this.depth + 1,
            options,
            this.expanding,
        ).resolve();
    }

    private resolveNestedCheckerType(
        type: TsType,
        parentNode?: Node,
        context?: TypeNodeResolverContext,
        options?: CheckerTypeOptions,
    ): Type {
        return new TypeNodeResolver(
            type,
            this.current,
            parentNode,
            context,
            undefined,
            this.depth + 1,
            options,
            this.expanding,
        ).resolve();
    }

    /**
     * A type parameter is bound to the type node written at the reference, or
     * to a type of the checker when the reference itself came from the checker.
     */
    private resolveContextEntry(entry: TypeNodeResolverContextEntry): Type {
        if (!('kind' in entry)) {
            // In the scope it was passed in, not in this one.
            return this.resolveNestedCheckerType(entry.type, this.parentNode, entry.context, {
                instance: entry.instance ?? this.instance,
                writtenIn: entry.writtenIn,
            });
        }

        // A written type argument is resolved in this scope. If it names the
        // type parameter it is bound to (`T[]` passed for a parameter that is
        // also called `T`), resolving it leads back here and never ends.
        if (this.expanding.entries.has(entry)) {
            throw new ResolverUnsupportedError('A type argument refers to the type parameter it is bound to.', entry);
        }

        this.expanding.entries.add(entry);

        try {
            return this.resolveNestedType(entry, this.parentNode, this.context, undefined, { instance: this.instance });
        } finally {
            this.expanding.entries.delete(entry);
        }
    }

    private static createExpansionGuard(
        instantiations: ExpansionGuard['instantiations'] = new Map(),
        baseTypes: ExpansionGuard['baseTypes'] = new Set(),
    ): ExpansionGuard {
        return {
            types: new Set(),
            entries: new Set(),
            instantiations,
            baseTypes,
        };
    }

    // ------------------------------------------------------------------
    // Conditional type resolution (kept inline — deeply coupled to reference handling)
    // ------------------------------------------------------------------

    private resolveConditionalType(typeNode: TypeNode): Type | undefined {
        if (!isConditionalTypeNode(typeNode)) {
            return undefined;
        }

        // When inside a generic type alias (context has entries) and we
        // have a usage-site node (referencer), resolve via the referencer
        // so the checker evaluates with concrete type arguments (#782).
        const referencer = this.instance ?? this.referencer;

        if (Object.keys(this.context).length > 0 && referencer) {
            return this.resolveTypeViaChecker(referencer);
        }

        // Delegate conditional type evaluation to the TypeScript type
        // checker. The checker can evaluate any conditional directly,
        // including complex patterns like `typeof globalThis extends
        // { onmessage: any } ? {} : X` from @types/node (#753).
        return this.resolveTypeViaChecker(typeNode);
    }

    // ------------------------------------------------------------------
    // Type reference resolution (kept inline — deeply coupled to caching/utility types)
    // ------------------------------------------------------------------

    private resolveTypeReference(typeNode: TypeNode): Type | undefined {
        if (!isTypeReferenceNode(typeNode)) {
            return undefined;
        }

        const typeReference = typeNode;

        if (typeReference.typeName.kind === SyntaxKind.Identifier) {
            if (
                typeReference.typeName.text === 'Record' &&
                typeReference.typeArguments &&
                typeReference.typeArguments[1]
            ) {
                return {
                    additionalProperties: this.resolveNestedType(
                        typeReference.typeArguments[1],
                        this.parentNode,
                        this.context,
                        undefined,
                        { instance: this.getArgumentInstance(typeReference, 1) },
                    ),
                    typeName: TypeName.NESTED_OBJECT_LITERAL,
                    properties: [],
                } as NestedObjectLiteralType;
            }

            const specialReference = TypeNodeResolver.resolveSpecialReference(typeReference.typeName);

            if (typeof specialReference !== 'undefined') {
                return specialReference;
            }

            if (typeReference.typeName.text === 'Date') {
                return this.getDateType(this.parentNode);
            }

            if (
                typeReference.typeName.text === 'Buffer' ||
                typeReference.typeName.text === 'Readable'
            ) {
                return { typeName: TypeName.BUFFER };
            }

            if (
                typeReference.typeName.text === 'Array' &&
                typeReference.typeArguments?.[0]
            ) {
                return {
                    typeName: TypeName.ARRAY,
                    elementType: this.resolveNestedType(
                        typeReference.typeArguments[0],
                        this.parentNode,
                        this.context,
                        undefined,
                        { instance: this.getArgumentInstance(typeReference, 0) },
                    ),
                };
            }

            if (
                typeReference.typeName.text === 'Promise' &&
                typeReference.typeArguments?.length === 1 &&
                typeReference.typeArguments[0]
            ) {
                return this.resolveNestedType(
                    typeReference.typeArguments[0],
                    this.parentNode,
                    this.context,
                    undefined,
                    { instance: this.getArgumentInstance(typeReference, 0) },
                );
            }

            if (typeReference.typeName.text === 'String') {
                return { typeName: TypeName.STRING };
            }

            const contextual = this.context[typeReference.typeName.text];

            if (contextual) {
                return this.resolveContextEntry(contextual);
            }

            if (TypeNodeResolver.isCheckerResolvableUtilityType(typeReference.typeName.text)) {
                return this.resolveUtilityTypeViaChecker(typeReference);
            }
        }

        // Resolving the reference binds its type arguments in this scope.
        const { context } = this;

        try {
            if (this.hasBuiltTypeArgument(typeReference)) {
                // The type of the target of an alias (`type List<T> =
                // Page<T[]>`) is that alias: it is expanded, or it would be
                // the reference to the alias that is being built. Any other
                // reference is itself, with its name.
                return this.resolveNestedCheckerType(
                    getReferencerType(this.current.typeChecker, typeReference),
                    this.parentNode,
                    this.context,
                    {
                        expandAlias: isTypeAliasDeclaration(typeReference.parent),
                        instance: this.instance,
                        derivedInstance: this.derivedInstance,
                    },
                );
            }

            const getInstance = this.getInstanceGetter();
            const referenceType = this.getReferenceType(
                typeReference,
                getInstance ?? (() => this.derivedInstance),
                !getInstance && !!this.derivedInstance,
            );

            this.registerReferenceType(referenceType);

            return referenceType;
        } catch (err) {
            // When the model declaration walker fails (e.g. for global types
            // like Headers, Request, Response from @types/node that use
            // complex declaration patterns — #753), fall back to the checker.
            // If the checker also fails, re-throw the original error.
            this.context = context;

            try {
                return this.resolveTypeViaChecker(typeReference);
            } catch (fallbackError) {
                // A failure that is not about a missing representation (a
                // defect) is not replaced by the first error.
                throw ResolverUnsupportedError.is(fallbackError) ? err : fallbackError;
            }
        }
    }

    /**
     * Whether a type argument of a reference is built from a type parameter
     * in scope without being one: `Wrapper<T[]>` inside `Box<T>`.
     *
     * A written type argument is bound as its node and read in the scope of
     * the referenced declaration, where its type parameter may be bound to
     * something else (to the argument itself, for `interface Wrapper<T>`),
     * and the reference name would keep the parameter instead of what it
     * stands for. The checker knows which parameter is meant; its type
     * arguments are bound together with their scope.
     */
    private hasBuiltTypeArgument(typeReference: TypeReferenceNode | ExpressionWithTypeArguments): boolean {
        if (!typeReference.typeArguments || Object.keys(this.context).length === 0) {
            return false;
        }

        // A type parameter passed on as it is keeps what it is bound to.
        const isPassedOn = (argument: TypeNode) => isTypeReferenceNode(argument) &&
            isIdentifier(argument.typeName) &&
            !argument.typeArguments;

        return typeReference.typeArguments.some((argument) => !isPassedOn(argument) &&
            this.mentionsTypeParameter(argument));
    }

    /**
     * Whether a written type names a type parameter in scope.
     */
    private mentionsTypeParameter(node: Node): boolean {
        if (Object.keys(this.context).length === 0) {
            return false;
        }

        const mentions = (child: Node): boolean => (
            isTypeReferenceNode(child) &&
            isIdentifier(child.typeName) &&
            child.typeName.text in this.context
        ) || !!child.forEachChild((grandChild) => mentions(grandChild) || undefined);

        return mentions(node);
    }

    /**
     * Whether a written type is its own instance: it names no type parameter
     * in scope, and none that nothing is bound to (the type parameter of a
     * method). A type parameter the type declares itself (`K` of a mapped
     * type) is none of them.
     */
    private isOwnInstance(node: Node): boolean {
        return !this.mentionsTypeParameter(node) && !this.mentionsOuterTypeParameter(node);
    }

    /**
     * Whether a written type names a type parameter that is declared outside
     * of it, whether something is bound to it or not.
     */
    private mentionsOuterTypeParameter(node: Node): boolean {
        const isOuter = (identifier: Identifier): boolean => {
            const symbol = this.current.typeChecker.getSymbolAtLocation(identifier);

            return !!symbol &&
                this.hasFlag(symbol, SymbolFlags.TypeParameter) &&
                getSymbolDeclarations(symbol).some((declaration) => !(declaration.pos >= node.pos &&
                    declaration.end <= node.end));
        };

        const mentions = (child: Node): boolean => (
            isTypeReferenceNode(child) &&
            isIdentifier(child.typeName) &&
            isOuter(child.typeName)
        ) || !!child.forEachChild((grandChild) => mentions(grandChild) || undefined);

        return mentions(node);
    }

    // ------------------------------------------------------------------------
    // Instances
    // ------------------------------------------------------------------------

    /**
     * A getter for the instance of the type node that is being resolved, if
     * it has one. A type node that names no type parameter is its own
     * instance, which the checker is only asked for if it is needed.
     */
    private getInstanceGetter(): (() => TsType) | undefined {
        const { instance, typeNode } = this;

        if (instance) {
            return () => instance;
        }

        return typeNode && this.isOwnInstance(typeNode) ?
            () => this.current.typeChecker.getTypeFromTypeNode(typeNode) :
            undefined;
    }

    /**
     * The type argument a type parameter stands for in the instantiation
     * that is being built, if the checker has a type for it.
     */
    private getParameterInstance(type: TsType): TsType | undefined {
        const name = type.getSymbol()?.name;
        const entry = name ? this.context[name] : undefined;

        if (!entry) {
            return undefined;
        }

        if (!('kind' in entry)) {
            return entry.instance;
        }

        return this.mentionsOuterTypeParameter(entry) ?
            undefined :
            this.current.typeChecker.getTypeFromTypeNode(entry);
    }

    private getPartOptions(part: TypeNode): CheckerTypeOptions {
        const { typeNode } = this;

        // A member of an intersection that is a base type is one as well.
        const isBase = !!typeNode && (isIntersectionTypeNode(typeNode) || isParenthesizedTypeNode(typeNode));

        return {
            instance: this.getPartInstance(part),
            derivedInstance: isBase ? this.derivedInstance : undefined,
        };
    }

    /**
     * The instance of a type node that is a part of the one being resolved:
     * the element of an array, a member of a union or an intersection, the
     * type of a property of a type literal.
     */
    private getPartInstance(part: TypeNode): TsType | undefined {
        const { instance, typeNode } = this;
        const container = instance ?? this.derivedInstance;

        if (!container || !typeNode) {
            return undefined;
        }

        if (isTypeLiteralNode(typeNode)) {
            const member = part.parent;

            if (member.parent !== typeNode || !('type' in member) || member.type !== part) {
                return undefined;
            }

            if (isPropertySignatureDeclaration(member)) {
                return this.getPropertyInstance(member, container);
            }

            return isIndexSignatureDeclaration(member) ? this.getIndexInstance(member, container) : undefined;
        }

        if (!instance) {
            return undefined;
        }

        if (isTupleTypeNode(typeNode)) {
            // A rest element is resolved by its element type, which is what
            // the checker has for it: `Create<T>` of `...rest: Create<T>[]`.
            const typeOf = (element: TypeNode | NamedTupleMember): TypeNode | undefined => {
                if (!isNamedTupleMember(element)) {
                    return element;
                }

                if (!element.dotDotDotToken) {
                    return element.type;
                }

                return isArrayTypeNode(element.type) ? element.type.elementType : undefined;
            };

            const index = typeNode.elements.findIndex((element) => typeOf(element) === part);

            if (
                index < 0 ||
                isOptionalTypeNode(part) ||
                isRestTypeNode(part) ||
                !isTupleType(this.current.typeChecker, instance)
            ) {
                return undefined;
            }

            const elements = getTupleElements(this.current.typeChecker, instance);

            if (elements.length !== typeNode.elements.length) {
                return undefined;
            }

            const element = typeNode.elements[index]!;

            // The type of an optional element includes `undefined`.
            return this.findInstance(
                part,
                elements[index]!.type,
                !(isNamedTupleMember(element) && element.questionToken),
            );
        }

        if (part.parent !== typeNode) {
            return undefined;
        }

        if (isArrayTypeNode(typeNode)) {
            return isArrayType(this.current.typeChecker, instance) ?
                this.current.typeChecker.getTypeArguments(instance)[0] :
                undefined;
        }

        if (isUnionTypeNode(typeNode) || isIntersectionTypeNode(typeNode)) {
            return this.findInstance(part, instance, false);
        }

        // The instance of a parenthesized or readonly type is the one of the
        // type in it.
        return isParenthesizedTypeNode(typeNode) || TypeNodeResolver.isReadonlyTypeNode(typeNode) ?
            instance :
            undefined;
    }

    /**
     * The instance of a type argument of `Array`, `Promise` or `Record`.
     */
    private getArgumentInstance(typeReference: TypeReferenceNode, index: number): TsType | undefined {
        const { instance } = this;

        if (!instance) {
            return undefined;
        }

        if (isIdentifier(typeReference.typeName) && typeReference.typeName.text === UtilityTypeName.RECORD) {
            return getAliasSymbol(instance)?.name === UtilityTypeName.RECORD ?
                getAliasTypeArguments(instance)[index] :
                undefined;
        }

        return isTypeReference(instance) ? this.current.typeChecker.getTypeArguments(instance)[index] : undefined;
    }

    /**
     * The type of a property in an instantiation of the type that declares
     * it: `Partial<User>` for `changes: Partial<T>` in `Patch<User>`.
     *
     * Only asked for a type that names a type parameter; any other type is
     * its own instance.
     */
    private getPropertyInstance(
        property: PropertySignatureDeclaration | PropertyDeclaration | ParameterDeclaration,
        container: TsType | undefined,
    ): TsType | undefined {
        if (
            !container ||
            !(isIdentifier(property.name) || isStringLiteral(property.name)) ||
            (property.type && !this.mentionsTypeParameter(property.type))
        ) {
            return undefined;
        }

        const symbol = this.current.typeChecker.getPropertyOfType(container, property.name.text);

        // A property the instantiation has from another declaration (one
        // that overrides it) is not the property that is being resolved.
        if (!symbol || !getSymbolDeclarations(symbol).includes(property)) {
            return undefined;
        }

        const type = this.current.typeChecker.getTypeOfSymbol(symbol);

        // The type of an optional property includes `undefined`.
        return property.type ? this.findInstance(property.type, type, !hasQuestionToken(property)) : type;
    }

    private static isReadonlyTypeNode(typeNode: TypeNode): typeNode is TypeOperatorNode {
        return isTypeOperatorNode(typeNode) && typeNode.operator === SyntaxKind.ReadonlyKeyword;
    }

    /**
     * The type of a string index in an instantiation of the type that
     * declares it.
     */
    private getIndexInstance(
        declaration: IndexSignatureDeclaration,
        container: TsType | undefined,
    ): TsType | undefined {
        const index = container && this.current.typeChecker.getIndexInfoOfType(container, IndexKind.String);

        return index && index.declaration?.resolve() === declaration ? index.valueType : undefined;
    }

    /**
     * The instance of a type node in a type of the checker that is the
     * instance itself (`exact`) or has it among its members: the type of an
     * optional property `create?: Create<T>` is `Create<User> | undefined`.
     *
     * A member is only taken for the instance if it is the only one that can
     * be an instance of the written type. A union or an intersection type
     * node is not looked up as a whole; its members are, see
     * `getPartInstance`.
     */
    private findInstance(typeNode: TypeNode, type: TsType, exact: boolean): TsType | undefined {
        if (isParenthesizedTypeNode(typeNode) || TypeNodeResolver.isReadonlyTypeNode(typeNode)) {
            return this.findInstance(typeNode.type, type, exact);
        }

        if (exact || isUnionTypeNode(typeNode) || isIntersectionTypeNode(typeNode)) {
            return type;
        }

        const written = this.current.typeChecker.getTypeFromTypeNode(typeNode);

        return isTypeParameter(written) ? undefined : findMemberInstance(written, type, this.createSubResolverContext());
    }

    // ------------------------------------------------------------------------
    // Utility Type(s)
    // ------------------------------------------------------------------------

    private static isCheckerResolvableUtilityType(name: string): boolean {
        return CHECKER_RESOLVABLE_UTILITY_TYPES.has(name);
    }

    private resolveUtilityTypeViaChecker(typeReference: TypeReferenceNode): Type {
        // When type arguments reference unbound type parameters from our
        // context (e.g. `Awaited<T>` inside `type Box<T> = Awaited<T>`),
        // the checker can't resolve them from the declaration-site node.
        // Use the referencer (usage-site node like `Box<Promise<Foo>>`)
        // which the checker CAN resolve with concrete type arguments.
        const referencer = this.instance ?? this.referencer;

        if (this.hasUnboundContextArgs(typeReference) && referencer) {
            return this.resolveTypeViaChecker(referencer);
        }

        return this.resolveTypeViaChecker(typeReference);
    }

    /**
     * Shared checker delegation: lets the type checker evaluate a type node
     * (or takes the type a reference already stands for) and resolves the
     * resulting type.
     *
     * The alias of the result is expanded: the result of a utility type used
     * inside a type alias declaration is that same alias, and resolving the
     * reference to it again would never end.
     */
    private resolveTypeViaChecker(source: Referencer): Type {
        const type = getReferencerType(this.current.typeChecker, source);

        // The instance itself, or a type node without a type parameter in
        // scope, which is its own instance.
        const isInstance = type === this.instance || (isTypeNode(source) && this.isOwnInstance(source));

        return this.resolveNestedCheckerType(
            type,
            this.parentNode,
            this.context,
            {
                expandAlias: true,
                instance: isInstance ? type : this.instance,
                derivedInstance: isInstance ? undefined : this.derivedInstance,
                writtenIn: this.writtenIn,
            },
        );
    }

    /**
     * Check if a type reference has type arguments that reference unbound
     * type parameters from this.context (e.g. `Awaited<T>` where T is a
     * generic parameter mapped in context).
     */
    private hasUnboundContextArgs(typeReference: TypeReferenceNode): boolean {
        if (!typeReference.typeArguments || Object.keys(this.context).length === 0) {
            return false;
        }

        return typeReference.typeArguments.some((arg) =>
            isTypeReferenceNode(arg) &&
            isIdentifier(arg.typeName) &&
            arg.typeName.text in this.context);
    }

    private static resolveSpecialReference(node: Identifier) : Type | undefined {
        switch (node.text) {
            case 'Buffer':
            case 'DownloadBinaryData':
            case 'DownloadResource':
                return { typeName: TypeName.BUFFER } as BufferType;
            default:
                return undefined;
        }
    }

    private getDateType(parentNode?: Node): DateType | DateTimeType {
        if (!parentNode) {
            return { typeName: TypeName.DATETIME };
        }

        const tags = getJSDocTagNames(parentNode).filter((name) => ['isDate', 'isDateTime'].includes(name));

        if (tags.length === 0) {
            return { typeName: TypeName.DATETIME };
        }

        switch (tags[0]) {
            case 'isDate':
                return { typeName: TypeName.DATE };
            default:
                return { typeName: TypeName.DATETIME };
        }
    }

    private static getDesignatedModels<T extends Node>(nodes: T[], _typeName: string): T[] {
        return nodes;
    }

    /**
     * @param node The reference.
     * @param getInstance The instance of the reference, or (`inherited`) of a
     * type that extends it.
     * @param inherited The reference is a base type of what the instance is of.
     */
    private getReferenceType(
        node: HeritageClauseElement,
        getInstance: () => TsType | undefined,
        inherited = false,
    ): ReferenceType {
        let type: EntityName;

        if (isTypeReferenceNode(node)) {
            type = node.typeName;
        } else if (isExpressionWithTypeArguments(node)) {
            type = node.expression as EntityName;
        } else {
            throw new ResolverUnsupportedError('Can\'t resolve reference type.');
        }

        const name = this.contextualizedName(node.getText());

        this.typeArgumentsToContext(node, type, this.context);

        return this.buildReferenceType(
            name,
            this.getSymbolAtLocation(type),
            () => this.getModelTypeDeclarations(type),
            node,
            node,
            getInstance,
            inherited,
        );
    }

    /**
     * The reference of a named type of the checker: the same reference a type
     * node naming it resolves to, built from the declarations of its symbol
     * and with its type arguments bound to the type parameters.
     */
    private getSymbolReferenceType(
        symbol: TsSymbol,
        typeArguments: readonly TsType[],
        type: TsType,
        instance?: TsType,
        derivedInstance?: TsType,
    ): ReferenceType {
        const target = this.resolveAliasedSymbol(symbol);
        const typeName = this.getSymbolTypeName(target);
        const declaration = this.getModelTypeDeclarationOfSymbol(target, typeName);

        if (!declaration) {
            throw new ResolverDeclarationError(`No matching model found for referenced type ${typeName}.`);
        }

        let name: string;

        if (isEnumMember(declaration)) {
            name = `${getNamespacePrefix(declaration)}${(declaration.parent as EnumDeclaration).name.text}.${typeName}`;
        } else if (typeArguments.length > 0) {
            // An argument may name a type parameter in scope.
            const argumentNames = typeArguments.map((argument) => this.checkerTypeText(argument, this.context));

            name = `${getNamespacePrefix(declaration)}${typeName}<${argumentNames.join(', ')}>`;

            // Only a type argument that is built from a type parameter in
            // scope, without being one, can make every level of a type
            // another instantiation. Its text is then not the checker's.
            const isBuilt = typeArguments.some((argument, index) => !isTypeParameter(argument) &&
                argumentNames[index] !== this.displayType(argument));

            if (isBuilt && this.isGrowingInstantiation(target, name)) {
                throw new ResolverUnsupportedError(
                    `The generic type '${name}' grows with every reference to itself.`,
                );
            }
        } else {
            name = `${getNamespacePrefix(declaration)}${typeName}`;
        }

        // The instance of the reference is the same named type with the
        // type arguments of the instantiation.
        let instanceArguments: readonly TsType[] | undefined;

        if (instance === type) {
            instanceArguments = typeArguments;
        } else if (instance && [symbol, target].includes(getAliasSymbol(instance)!)) {
            instanceArguments = getAliasTypeArguments(instance);
        } else if (instance && [symbol, target].includes(instance.getSymbol()!)) {
            if (isTypeReference(instance)) {
                instanceArguments = getReferenceTypeArguments(this.current.typeChecker, instance);
            } else if (isClassOrInterfaceType(instance)) {
                instanceArguments = [];
            }
        }

        this.typeArgumentsOfTypeToContext(declaration, typeArguments, instanceArguments);

        return this.buildReferenceType(
            name,
            target,
            () => this.getModelTypeDeclarationsOfSymbol(target, typeName),
            type,
            undefined,
            () => instance ?? derivedInstance,
            !instance && !!derivedInstance,
        );
    }

    /**
     * @param name The reference name: the declaration with its type arguments.
     * @param symbol The declaration, whatever its type arguments.
     * @param getInstance The instance of the reference, or (`inherited`) of a
     * type that extends it: its properties are those of the reference. A
     * reference that is built already does not need it.
     */
    private buildReferenceType(
        name: string,
        symbol: TsSymbol | undefined,
        getDeclarations: () => UsableDeclaration[],
        referencer: HeritageClauseElement | TsType,
        node: HeritageClauseElement | undefined,
        getInstance: () => TsType | undefined,
        inherited = false,
    ): ReferenceType {
        // A base type without the properties the type that extends it
        // overrides is not the type its name stands for: it is only read for
        // its other properties, never cached or registered.
        const derived = inherited ? getInstance() : undefined;
        const isPartial = !!derived && this.hasOverriddenProperty(referencer, derived);

        try {
            if (!isPartial) {
                const existingType = this.current.resolverCache.getCachedType(name);

                if (existingType) {
                    return existingType;
                }

                if (this.current.resolverCache.isInProgress(name)) {
                    const marker = this.createCircularDependencyResolver(TypeNodeResolver.getRefTypeName(name));
                    const { context } = this;

                    MARKED_TYPES.set(marker, {
                        name,
                        build: (instantiations, baseTypes) => {
                            const outer = { context: this.context, expanding: this.expanding };

                            this.context = context;
                            this.expanding = TypeNodeResolver.createExpansionGuard(instantiations, baseTypes);

                            try {
                                return this.buildDeclaredType(
                                    name,
                                    symbol,
                                    getDeclarations,
                                    referencer,
                                    getInstance,
                                    inherited,
                                    baseTypes,
                                );
                            } finally {
                                this.context = outer.context;
                                this.expanding = outer.expanding;
                            }
                        },
                    });

                    return marker;
                }

                this.current.resolverCache.markInProgress(name);
            }

            try {
                const referenceType = this.buildDeclaredType(
                    name,
                    symbol,
                    getDeclarations,
                    referencer,
                    getInstance,
                    inherited,
                    isPartial ? this.expanding.baseTypes : undefined,
                );

                if (isPartial) {
                    this.partialReferenceType = referenceType;
                } else {
                    this.current.resolverCache.setCachedType(name, referenceType);

                    // A base type is not registered by the type that extends
                    // it, but a circular reference to it is: the marker must
                    // not stay in its place.
                    const registered = this.current.getReferenceType(referenceType.refName);

                    if (registered && MARKED_TYPES.has(registered)) {
                        this.current.addReferenceType(referenceType);
                    }
                }

                return referenceType;
            } finally {
                if (!isPartial) {
                    this.current.resolverCache.clearInProgress(name);
                }
            }
        } catch (err) {
            throw ResolverUnsupportedError.wrap(
                `There was a problem resolving type of '${name}'.`,
                node,
                err,
            );
        }
    }

    /**
     * Build a named type from its declarations, whether or not it is cached
     * or in progress.
     *
     * @param baseTypes The types this one is built as a base type of, see `ExpansionGuard.baseTypes`.
     */
    private buildDeclaredType(
        name: string,
        symbol: TsSymbol | undefined,
        getDeclarations: () => UsableDeclaration[],
        referencer: HeritageClauseElement | TsType,
        getInstance: () => TsType | undefined,
        inherited: boolean,
        baseTypes?: ReadonlySet<string>,
    ): ReferenceType {
        // Every instantiation of a generic that grows with each reference
        // to itself has another name, so the in-progress marker never
        // sees it twice: it is found by what it has grown from.
        const instantiations = symbol && this.getInstantiations(symbol).inProgress;

        instantiations?.push({ name, site: this.parentNode });

        // A named type is built once and cached, so it must come out the
        // same wherever it is first reached: the anonymous types being
        // expanded around this reference are not its concern. A cycle
        // through the named type itself ends at the in-progress marker.
        const outerExpanding = this.expanding;

        this.expanding = TypeNodeResolver.createExpansionGuard(outerExpanding.instantiations, baseTypes);

        try {
            const instance = getInstance();
            const refName = TypeNodeResolver.getRefTypeName(name);
            const declarations = getDeclarations();
            const referenceTypes: ReferenceType[] = [];

            for (const declaration of declarations) {
                if (isTypeAliasDeclaration(declaration)) {
                    referenceTypes.push(
                        this.getTypeAliasReference(
                            declaration,
                            name,
                            referencer,
                            instance,
                            inherited,
                        ),
                    );
                } else if (isEnumDeclaration(declaration)) {
                    referenceTypes.push(this.referenceResolver.transformEnum(declaration, refName));
                } else if (isEnumMember(declaration)) {
                    referenceTypes.push(this.referenceResolver.transformEnumMember(declaration, refName));
                } else {
                    // todo: dont cast handle property-signature
                    referenceTypes.push(
                        this.getModelReference(
                            declaration as InterfaceDeclaration,
                            name,
                            instance,
                        ),
                    );
                }
            }

            return this.referenceResolver.merge(referenceTypes);
        } finally {
            this.expanding = outerExpanding;

            instantiations?.pop();
        }
    }

    private registerReferenceType(referenceType: ReferenceType): void {
        if (referenceType !== this.partialReferenceType) {
            this.current.addReferenceType(referenceType);
        }
    }

    /**
     * Whether a type that extends another overrides a property of it, or of
     * one of its base types, that can not be resolved without its instance.
     */
    private hasOverriddenProperty(base: HeritageClauseElement | TsType, derived: TsType): boolean {
        return getReferencerType(this.current.typeChecker, base)
            .getProperties()
            .some((property) => getSymbolDeclarations(property)
                .some((declaration) => isPropertyNode(declaration) && this.isOverridden(declaration, derived)));
    }

    /**
     * Whether a type that extends the one a property is declared in
     * overrides the property, and the type of the property depends on the
     * instantiation by more than its type parameters: `Create<T>`, `keyof
     * T`. The checker has no type for it, because the instantiation of the
     * base type is only known by its properties in the derived type.
     */
    private isOverridden(property: PropertyNode, derived: TsType): boolean {
        if (
            !property.type ||
            !(isIdentifier(property.name) || isStringLiteral(property.name)) ||
            !this.dependsOnInstance(property.type)
        ) {
            return false;
        }

        const symbol = this.current.typeChecker.getPropertyOfType(derived, property.name.text);

        return !!symbol && !getSymbolDeclarations(symbol).includes(property);
    }

    private dependsOnInstance(node: Node): boolean {
        const isApplied = isTypeReferenceNode(node) ?
            !!node.typeArguments :
            isConditionalTypeNode(node) ||
                isIndexedAccessTypeNode(node) ||
                isMappedTypeNode(node) ||
                (isTypeOperatorNode(node) && !TypeNodeResolver.isReadonlyTypeNode(node));

        // Most types are told by their syntax, without a question to the checker.
        return (isApplied || !!node.forEachChild((child) => this.dependsOnInstance(child) || undefined)) &&
            this.mentionsOuterTypeParameter(node);
    }

    private getInstantiations(symbol: TsSymbol): Instantiations {
        let instantiations = this.expanding.instantiations.get(symbol);

        if (!instantiations) {
            instantiations = { inProgress: [], grown: 0 };
            this.expanding.instantiations.set(symbol, instantiations);
        }

        return instantiations;
    }

    /**
     * Whether an instantiation with a type argument built from a type
     * parameter continues a family without an end.
     *
     * A family repeats the place it is referenced from: the instantiations
     * in progress that count are those of the same declaration that were
     * referenced from the node this one is referenced from. Several
     * declarations that grow into each other have more instantiations than
     * that rule ends in reasonable time, so the number of grown
     * instantiations of one declaration is limited as well.
     */
    private isGrowingInstantiation(symbol: TsSymbol, name: string): boolean {
        const instantiations = this.getInstantiations(symbol);
        const fromSameSite = instantiations.inProgress
            .filter((instantiation) => instantiation.site === this.parentNode)
            .map((instantiation) => instantiation.name);

        if (isGrowingInstantiation(name, fromSameSite)) {
            return true;
        }

        // Only an instantiation that is built now and has grown counts.
        const hasGrown = instantiations.inProgress.some((instantiation) => isGrownFrom(name, instantiation.name));

        if (
            !hasGrown ||
            this.current.resolverCache.getCachedType(name) ||
            this.current.resolverCache.isInProgress(name)
        ) {
            return false;
        }

        instantiations.grown++;

        return instantiations.grown > GROWN_INSTANTIATIONS_LIMIT;
    }

    private getTypeAliasReference(
        declaration: TypeAliasDeclaration,
        name: string,
        referencer: Referencer,
        instance?: TsType,
        inherited = false,
    ): ReferenceType {
        const refName = TypeNodeResolver.getRefTypeName(name);

        if (declaration.type.kind === SyntaxKind.TypeReference) {
            const innerRef = declaration.type as TypeReferenceNode;
            // Record<K,V> and checker-resolvable utility types (Pick, Omit, etc.)
            // should not go through getReferenceType — resolveNestedType handles
            // them correctly via resolveTypeReference.
            const innerName = isIdentifier(innerRef.typeName) ? innerRef.typeName.text : undefined;
            const skipReferenceType = innerName === UtilityTypeName.RECORD ||
                (innerName !== undefined && TypeNodeResolver.isCheckerResolvableUtilityType(innerName)) ||
                this.hasBuiltTypeArgument(innerRef);

            if (!skipReferenceType) {
                const referenceType = this.getReferenceType(innerRef, () => instance, inherited);

                if (referenceType.refName === refName) {
                    return referenceType;
                }
            }
        }

        const type = this.resolveNestedType(
            declaration.type,
            declaration,
            this.context,
            this.referencer || referencer,
            inherited ? { derivedInstance: instance } : { instance },
        );

        const example = this.getNodeExample(declaration);

        return {
            typeName: TypeName.REF_ALIAS,
            default: getJSDocTagComment(declaration, JSDocTagName.DEFAULT),
            description: this.getNodeDescription(declaration),
            refName,
            format: TypeNodeResolver.getNodeFormat(declaration),
            type,
            validators: getDeclarationValidators(declaration) || {},
            deprecated: hasJSDocTag(declaration, JSDocTagName.DEPRECATED),
            ...(example && { example }),
        };
    }

    private getModelReference(
        modelType: InterfaceDeclaration | ClassDeclaration,
        name: string,
        instance?: TsType,
    ) : ReferenceType {
        const example = this.getNodeExample(modelType);
        const description = this.getNodeDescription(modelType);
        const deprecatedDecoratorNames = namesForMarker(this.current.registry, isDeprecatedMarker);
        const deprecatedJsDocTags = tagsForMarker(this.current.registry, isDeprecatedMarker);
        const deprecated : boolean =            [...deprecatedJsDocTags].some((tag) => hasJSDocTag(modelType, tag)) ||
            [...deprecatedDecoratorNames].some((name) => hasDecoratorNamed(modelType, name));

        // Handle toJSON methods
        if (!modelType.name) {
            throw new ResolverUnsupportedError('Can\'t get Symbol from anonymous class', modelType);
        }

        const toJSON = this.getToJSONDeclaration(modelType, modelType.name);

        if (
            toJSON &&
            (
                isMethodDeclaration(toJSON) ||
                isMethodSignatureDeclaration(toJSON)
            )
        ) {
            let toJSONType: Type;

            if (toJSON.type) {
                toJSONType = this.resolveNestedType(toJSON.type);
            } else {
                const signature = this.current.typeChecker.getSignatureFromDeclaration(toJSON);

                if (!signature) {
                    throw new ResolverUnsupportedError('Can\'t get signature from toJson value declaration', modelType);
                }

                toJSONType = this.resolveNestedCheckerType(this.current.typeChecker.getReturnTypeOfSignature(signature));
            }

            return {
                refName: `${TypeNodeResolver.getRefTypeName(name)}Alias`,
                typeName: TypeName.REF_ALIAS,
                description,
                type: toJSONType,
                deprecated,
                validators: {},
                ...(example && { example }),
            };
        }

        const properties = this.getModelProperties(modelType, undefined, instance);
        const additionalProperties = this.getModelAdditionalProperties(modelType, instance);
        const inheritedProperties = this.getModelInheritedProperties(modelType, instance) || [];

        const referenceType: ReferenceType & { properties: ResolverProperty[] } = {
            additionalProperties,
            typeName: TypeName.REF_OBJECT,
            description,
            properties: inheritedProperties,
            refName: TypeNodeResolver.getRefTypeName(name),
            deprecated,
            ...(example && { example }),
        };

        referenceType.properties = referenceType.properties.concat(properties);

        return referenceType;
    }

    /**
     * The declaration of the `toJSON` member of a model, also of an inherited
     * one or of one in another declaration of the model.
     */
    private getToJSONDeclaration(
        modelType: InterfaceDeclaration | ClassDeclaration,
        name: Identifier,
    ): Declaration | undefined {
        const { typeChecker } = this.current;

        // Without another place to have it from, its own members tell.
        const isPossible = !!modelType.heritageClauses?.length ||
            modelType.members.some((member) => canBeNamed(member, 'toJSON')) ||
            getSymbolDeclarations(typeChecker.getSymbolAtLocation(name)).length !== 1;

        if (!isPossible) {
            return undefined;
        }

        return getSymbolDeclaration(typeChecker.getPropertyOfType(typeChecker.getTypeAtLocation(name), 'toJSON'));
    }

    private static getRefTypeName(name: string): string {
        const sanitized = name
            // Structural characters → temporary placeholders
            .replace(/[<>]/g, '_')
            .replace(/[{}]/g, '_')
            .replace(/\s+/g, '')
            // Delimiter characters → semantic names
            .replace(/,/g, '.')
            .replace(/'([^']*)'/g, '$1')
            .replace(/"([^"]*)"/g, '$1')
            .replace(/&/g, '-and-')
            .replace(/\|/g, '-or-')
            .replace(/\[\]/g, '-array')
            .replace(/([a-z]+):([a-z]+)/gi, '$1-$2')
            .replace(/;/g, '--')
            .replace(/([a-z]+)\[([a-z]+)]/gi, '$1-at-$2')
            // Strip temporary placeholders (keep hyphens for semantic separators)
            .replace(/_/g, '');

        return encodeURIComponent(sanitized);
    }

    private contextualizedName(name: string): string {
        return Object.entries(
            this.context,
        ).reduce((acc, [key, entry]) => {
            const text = this.contextEntryText(entry);

            return acc
                .replace(new RegExp(`<\\s*([^>]*\\s)*\\s*(${key})(\\s[^>]*)*\\s*>`, 'g'), `<$1${text}$3>`)
                .replace(new RegExp(`<\\s*([^,]*\\s)*\\s*(${key})(\\s[^,]*)*\\s*,`, 'g'), `<$1${text}$3,`)
                .replace(new RegExp(`,\\s*([^>]*\\s)*\\s*(${key})(\\s[^>]*)*\\s*>`, 'g'), `,$1${text}$3>`)
                .replace(new RegExp(`<\\s*([^<]*\\s)*\\s*(${key})(\\s[^<]*)*\\s*<`, 'g'), `<$1${text}$3<`);
        }, name);
    }

    private contextEntryText(entry: TypeNodeResolverContextEntry): string {
        return 'kind' in entry ? entry.getText() : this.checkerTypeText(entry.type, entry.context);
    }

    /**
     * The text of a type of the checker for a reference name, with the type
     * parameters in scope replaced by what they stand for: `T[]` inside
     * `Box<User>` is `User[]`.
     */
    private checkerTypeText(type: TsType, context: TypeNodeResolverContext): string {
        const text = this.displayType(type);
        const names = Object.keys(context);

        if (names.length === 0) {
            return text;
        }

        const pattern = new RegExp(`\\b(${names.map((name) => name.replace(/\$/g, '\\$')).join('|')})\\b`, 'g');

        // Every other part is a string literal, which is left as it is.
        return text
            .split(/("(?:[^"\\]|\\.)*")/)
            .map((part, index) => (index % 2 === 1 ?
                part :
                part.replace(pattern, (name) => this.contextEntryText(context[name]!))))
            .join('');
    }

    /**
     * The text of a type of the checker. A union that is written where it is
     * read from is named as it is written, like a reference to it.
     */
    private displayType(type: TsType): string {
        const { typeChecker } = this.current;
        const display = (part: TsType) => displayType(typeChecker, part);

        return displayAsWritten(display(type), this.writtenIn, typeChecker, display);
    }

    private createCircularDependencyResolver(refName: string) {
        const referenceType : ReferenceType = {
            deprecated: false,
            properties: [],
            typeName: TypeName.REF_OBJECT,
            refName,
        };

        this.current.registerDependencyResolver((referenceTypes) => {
            const realReferenceType : ReferenceType | undefined = referenceTypes[refName];

            if (!realReferenceType) {
                return;
            }

            referenceType.description = realReferenceType.description;

            if (realReferenceType.typeName === 'refObject' && referenceType.typeName === 'refObject') {
                referenceType.properties = realReferenceType.properties;
            }

            // An alias has no properties but a type, which consumers follow.
            if (realReferenceType.typeName === TypeName.REF_ALIAS) {
                Object.assign(referenceType, { type: realReferenceType.type });
            }

            referenceType.typeName = realReferenceType.typeName as `${TypeName.REF_OBJECT}`;
            referenceType.refName = realReferenceType.refName;
        });

        return referenceType;
    }

    private static nodeIsUsable(node: Node) : node is UsableDeclaration {
        switch (node.kind) {
            case SyntaxKind.InterfaceDeclaration:
            case SyntaxKind.ClassDeclaration:
            case SyntaxKind.TypeAliasDeclaration:
            case SyntaxKind.EnumDeclaration:
            case SyntaxKind.EnumMember:
                return true;
            default:
                return false;
        }
    }

    private getModelTypeDeclarations(type: EntityName) {
        const typeName = type.kind === SyntaxKind.Identifier ? type.text : type.right.text;

        let symbol : TsSymbol | undefined = this.getSymbolAtLocation(type);

        if (!symbol && type.kind === SyntaxKind.QualifiedName) {
            const fullEnumSymbol = this.getSymbolAtLocation(type.left);

            symbol = fullEnumSymbol.getExports().get(typeName as any);
        }

        if (!symbol) {
            throw new ResolverUnsupportedError(
                `No symbol found for referenced type ${typeName}.`,
            );
        }

        return this.getModelTypeDeclarationsOfSymbol(symbol, typeName);
    }

    private getModelTypeDeclarationsOfSymbol(symbol: TsSymbol, typeName: string) {
        const declarations = getSymbolDeclarations(symbol);

        if (declarations.length === 0) {
            throw new ResolverDeclarationError(
                `No declarations found for referenced type ${typeName}.`,
            );
        }

        if (symbol.escapedName !== typeName && symbol.escapedName !== 'default') {
            typeName = symbol.escapedName as string;
        }

        let modelTypes = declarations.filter((node) => {
            if (!TypeNodeResolver.nodeIsUsable(node) || !this.current.isExportedNode(node)) {
                return false;
            }

            const modelTypeDeclaration = node as UsableDeclaration;

            return (modelTypeDeclaration.name as Identifier)?.text === typeName;
        }) as UsableDeclaration[];

        if (!modelTypes.length) {
            throw new ResolverDeclarationError(
                `No matching model found for referenced type ${typeName}. If ${typeName} comes from a dependency, please create an interface in your own code that has the same structure. The compiler can not utilize interfaces from external dependencies.`,
            );
        }

        if (modelTypes.length > 1) {
            // remove types that are from typescript e.g. 'Account'
            modelTypes = modelTypes.filter((modelType) => !COMPILER_FILE_PATTERN.test(modelType.getSourceFile().fileName));

            modelTypes = TypeNodeResolver.getDesignatedModels(modelTypes, typeName);
        }

        return modelTypes;
    }

    private getModelTypeDeclaration(type: EntityName) : UsableDeclaration {
        const typeName = type.kind === SyntaxKind.Identifier ? type.text : type.right.text;

        return this.getModelTypeDeclarationOfSymbol(this.getSymbolAtLocation(type), typeName);
    }

    private getModelTypeDeclarationOfSymbol(symbol: TsSymbol, typeName: string) : UsableDeclaration {
        const declarations = getSymbolDeclarations(symbol);

        if (declarations.length === 0) {
            throw new ResolverDeclarationError(
                `No models found for referenced type ${typeName}.`,
            );
        }

        if (symbol.escapedName !== typeName && symbol.escapedName !== 'default') {
            typeName = symbol.escapedName as string;
        }

        let modelTypes = declarations.filter((node) => {
            if (!TypeNodeResolver.nodeIsUsable(node) || !this.current.isExportedNode(node)) {
                return false;
            }

            const modelTypeDeclaration = node as UsableDeclaration;

            return (modelTypeDeclaration.name as Identifier)?.text === typeName;
        }) as UsableDeclaration[];

        if (!modelTypes.length) {
            throw new ResolverDeclarationError(
                `No matching model found for referenced type ${typeName}. If ${typeName} comes from a dependency, please create an interface in your own code that has the same structure. The compiler can not utilize interfaces from external dependencies.`,
            );
        }

        if (modelTypes.length > 1) {
            // remove types that are from typescript e.g. 'Account'
            modelTypes = modelTypes.filter((modelType) => !COMPILER_FILE_PATTERN.test(modelType.getSourceFile().fileName));

            modelTypes = TypeNodeResolver.getDesignatedModels(modelTypes, typeName);
        }

        if (modelTypes.length > 1) {
            const conflicts = modelTypes.map((modelType) => modelType.getSourceFile().fileName).join('"; "');
            throw new ResolverDeclarationError(
                `Multiple matching models found for referenced type ${typeName}; please make model names unique. Conflicts found: "${conflicts}".`,
            );
        }

        return modelTypes[0] as UsableDeclaration;
    }

    /**
     * The name the declarations of a symbol carry. A default export is named
     * `default` as a symbol, so its name is read from the declaration.
     */
    private getSymbolTypeName(symbol: TsSymbol): string {
        if (symbol.name !== 'default') {
            return symbol.name;
        }

        const declaration = getSymbolDeclarations(symbol)
            .find((node) => TypeNodeResolver.nodeIsUsable(node)) as UsableDeclaration | undefined;

        return (declaration?.name as Identifier | undefined)?.text ?? symbol.name;
    }

    private hasFlag(type: TsSymbol | Declaration, flag: number) {
        return (type.flags & flag) === flag;
    }

    private getSymbolAtLocation(type: Node) : TsSymbol {
        return this.resolveAliasedSymbol(this.current.typeChecker.getSymbolAtLocation(type)) as TsSymbol;
    }

    /**
     * The symbol an import or export alias stands for, any other symbol as is.
     */
    private resolveAliasedSymbol<T extends TsSymbol | undefined>(symbol: T) : T {
        return (
            symbol &&
            this.hasFlag(symbol, SymbolFlags.Alias) &&
            this.current.typeChecker.getAliasedSymbol(symbol) as T
        ) || symbol;
    }

    private getModelProperties(
        node: InterfaceDeclaration | ClassDeclaration,
        overrideToken?: OverrideToken,
        instance?: TsType,
    ) : ResolverProperty[] {
        const isIgnored = (e: TypeElement | ClassElement) => hasJSDocTag(e, JSDocTagName.IGNORE) ||
            (!!instance && isPropertyNode(e) && this.isOverridden(e, instance));

        // Interface model
        if (isInterfaceDeclaration(node)) {
            return node.members
                .filter(
                    (member) => !isIgnored(member) &&
                    isPropertySignatureDeclaration(member),
                ).map(
                    (member) => this.propertyFromSignature(member as PropertySignatureDeclaration, overrideToken, instance),
                );
        }

        // Class model
        const properties = node.members
            .filter((member) => !isIgnored(member) &&
                    member.kind === SyntaxKind.PropertyDeclaration &&
                !this.hasStaticModifier(member) &&
                this.hasPublicModifier(member)) as Array<PropertyDeclaration | ParameterDeclaration>;

        const classConstructor = node.members.find(
            (member) => isConstructorDeclaration(member),
        ) as ConstructorDeclaration;

        if (classConstructor && classConstructor.parameters) {
            const constructorProperties = classConstructor.parameters.filter((parameter) => this.isAccessibleParameter(parameter));

            properties.push(...constructorProperties);
        }

        return properties.map((property) => this.propertyFromDeclaration(property, overrideToken, instance));
    }

    /**
     * @param instance The instance of the type the property is declared in.
     */
    private propertyFromSignature(
        propertySignature: PropertySignatureDeclaration,
        overrideToken?: OverrideToken,
        instance?: TsType,
    ) {
        const identifier = propertySignature.name as Identifier;

        if (!propertySignature.type) {
            throw new ResolverUnsupportedError('No valid type found for property declaration.');
        }

        let required = !hasQuestionToken(propertySignature);

        if (overrideToken && overrideToken.kind === SyntaxKind.MinusToken) {
            required = true;
        } else if (overrideToken && overrideToken.kind === SyntaxKind.QuestionToken) {
            required = false;
        }

        const property: ResolverProperty = {
            deprecated: hasJSDocTag(propertySignature, JSDocTagName.DEPRECATED),
            default: getJSDocTagComment(propertySignature, JSDocTagName.DEFAULT),
            description: this.getNodeDescription(propertySignature),
            example: this.getNodeExample(propertySignature),
            extensions: this.getNodeExtensions(propertySignature),
            format: TypeNodeResolver.getNodeFormat(propertySignature),
            name: identifier.text,
            required,
            type: this.resolveNestedType(
                propertySignature.type,
                propertySignature.type.parent,
                this.context,
                propertySignature.type,
                { instance: this.getPropertyInstance(propertySignature, instance) },
            ),
            validators: getDeclarationValidators(propertySignature) || {},
        };

        return property;
    }

    private propertyFromDeclaration(
        propertyDeclaration: PropertyDeclaration | ParameterDeclaration,
        overrideToken?: OverrideToken,
        instance?: TsType,
    ) {
        const identifier = propertyDeclaration.name as Identifier;
        const typeNode = propertyDeclaration.type;
        const options = { instance: this.getPropertyInstance(propertyDeclaration, instance) };

        // Without an annotation the type is the one the checker infers, e.g.
        // from the initializer.
        const type = typeNode ?
            this.resolveNestedType(typeNode, propertyDeclaration, this.context, typeNode, options) :
            this.resolveNestedCheckerType(
                this.current.typeChecker.getTypeAtLocation(propertyDeclaration),
                propertyDeclaration,
                this.context,
                options,
            );

        let required = !hasQuestionToken(propertyDeclaration) && !propertyDeclaration.initializer;

        if (overrideToken && overrideToken.kind === SyntaxKind.MinusToken) {
            required = true;
        } else if (overrideToken && overrideToken.kind === SyntaxKind.QuestionToken) {
            required = false;
        }

        const property: ResolverProperty = {
            deprecated: hasJSDocTag(propertyDeclaration, JSDocTagName.DEPRECATED),
            default: getInitializerValue(propertyDeclaration.initializer, this.current.typeChecker),
            description: this.getNodeDescription(propertyDeclaration),
            example: this.getNodeExample(propertyDeclaration),
            extensions: this.getNodeExtensions(propertyDeclaration),
            format: TypeNodeResolver.getNodeFormat(propertyDeclaration),
            name: identifier.text,
            required,
            type,
            validators: getDeclarationValidators(propertyDeclaration) || {},
        };

        return property;
    }

    private getModelAdditionalProperties(node: UsableDeclaration, instance?: TsType) {
        if (node.kind === SyntaxKind.InterfaceDeclaration) {
            const indexMember = node.members.find((member) => member.kind === SyntaxKind.IndexSignature);

            if (!indexMember) {
                return undefined;
            }

            const indexSignatureDeclaration = indexMember as IndexSignatureDeclaration;
            const indexType = this.resolveNestedType(
                indexSignatureDeclaration.parameters[0]!.type as TypeNode,
                this.parentNode,
                this.context,
            );

            if (indexType.typeName !== 'string') {
                throw new ResolverUnsupportedError('Only string indexers are supported.', this.typeNode);
            }

            return this.resolveNestedType(
                indexSignatureDeclaration.type as TypeNode,
                this.parentNode,
                this.context,
                undefined,
                { instance: this.getIndexInstance(indexSignatureDeclaration, instance) },
            );
        }

        return undefined;
    }

    private typeArgumentsToContext(
        type: TypeReferenceNode | ExpressionWithTypeArguments,
        targetEntity: EntityName,
        context: TypeNodeResolverContext,
    ): TypeNodeResolverContext {
        // this.context = {};

        const declaration = this.getModelTypeDeclaration(targetEntity);

        if (typeof declaration === 'undefined' || !('typeParameters' in declaration)) {
            return context;
        }

        const { typeParameters } = declaration;

        if (typeParameters) {
            for (const [index, typeParameter] of typeParameters.entries()) {
                const typeArg = type.typeArguments && type.typeArguments[index];
                let resolvedType: TypeNodeResolverContextEntry;

                // Argument may be a forward reference from context
                const contextual = typeArg && isTypeReferenceNode(typeArg) && isIdentifier(typeArg.typeName) ?
                    context[typeArg.typeName.text] :
                    undefined;

                if (contextual) {
                    resolvedType = contextual;
                } else if (typeArg) {
                    resolvedType = typeArg;
                } else if (typeParameter.defaultType) {
                    resolvedType = typeParameter.defaultType;
                } else {
                    throw new ResolverUnsupportedError(`Could not find a value for type parameter ${typeParameter.name.text}`, type);
                }

                this.context = {
                    ...this.context,
                    [typeParameter.name.text]: resolvedType,
                };
            }
        }

        return context;
    }

    /**
     * Bind the type arguments of a type of the checker to the type parameters
     * of its declaration.
     */
    private typeArgumentsOfTypeToContext(
        declaration: UsableDeclaration,
        typeArguments: readonly TsType[],
        instanceArguments?: readonly TsType[],
    ): void {
        if (!('typeParameters' in declaration) || !declaration.typeParameters) {
            return;
        }

        // An argument is resolved in the scope it is passed in: it may name
        // type parameters of that scope, and the parameters of the declaration
        // may carry the same names.
        const outer = this.context;
        const bound: TypeNodeResolverContext = {};

        for (const [index, typeParameter] of declaration.typeParameters.entries()) {
            const argument = typeArguments[index];

            if (argument) {
                bound[typeParameter.name.text] = {
                    type: argument,
                    context: outer,
                    instance: instanceArguments?.[index],
                    writtenIn: this.writtenIn,
                };
            } else if (typeParameter.defaultType) {
                bound[typeParameter.name.text] = typeParameter.defaultType;
            } else {
                throw new ResolverUnsupportedError(
                    `Could not find a value for type parameter ${typeParameter.name.text}`,
                    declaration,
                );
            }
        }

        this.context = { ...outer, ...bound };
    }

    private getModelInheritedProperties(
        modelTypeDeclaration: Exclude<UsableDeclaration, PropertySignatureDeclaration | TypeAliasDeclaration | EnumMember>,
        instance?: TsType,
    ): ResolverProperty[] {
        const properties: ResolverProperty[] = [];

        const { heritageClauses } = modelTypeDeclaration;

        if (!heritageClauses) {
            return properties;
        }

        heritageClauses.forEach((clause) => {
            if (!clause.types) {
                return;
            }

            clause.types.forEach((t) => {
                // create subContext
                const resetCtx = this.context;

                let referenceType: Type;

                if (this.hasBuiltTypeArgument(t)) {
                    referenceType = this.resolveNestedCheckerType(
                        this.current.typeChecker.getTypeAtLocation(t),
                        this.parentNode,
                        this.context,
                        { derivedInstance: instance },
                    );

                    // The base type is an object without a name
                    // (`Partial<Box<T>>`), or one a model can not be
                    // derived from (an array, any): without its base type
                    // the model would be another type.
                    if (
                        referenceType.typeName !== TypeName.NESTED_OBJECT_LITERAL &&
                        !isRefAliasType(referenceType) &&
                        !isRefObjectType(referenceType)
                    ) {
                        throw new ResolverUnsupportedError(`The base type '${t.getText()}' can not be resolved.`, t);
                    }
                } else {
                    // A base type that names no type parameter is its own
                    // instance. Of any other the inherited properties are
                    // properties of the derived instance.
                    referenceType = this.isOwnInstance(t) ?
                        this.getReferenceType(t, () => this.current.typeChecker.getTypeAtLocation(t)) :
                        this.getReferenceType(t, () => instance, true);
                }

                const baseType = this.getBaseType(referenceType);

                if (
                    baseType.typeName === TypeName.REF_OBJECT ||
                    baseType.typeName === TypeName.NESTED_OBJECT_LITERAL
                ) {
                    properties.push(...baseType.properties);
                }

                // reset subContext
                this.context = resetCtx;
            });
        });

        return properties;
    }

    /**
     * What a reference to a base type stands for: the target of an alias, and
     * the type of a circular marker. A type that is still in progress is
     * built once more, only to be read for its properties: it is neither
     * cached nor registered.
     */
    private getBaseType(type: Type): Type {
        const { instantiations, baseTypes } = this.expanding;
        const names = new Set(baseTypes);

        for (;;) {
            if (isRefAliasType(type)) {
                type = type.type;

                continue;
            }

            const marked = MARKED_TYPES.get(type);

            // A type can not extend itself: such a source has no end.
            if (!marked || names.has(marked.name)) {
                return type;
            }

            names.add(marked.name);

            type = this.current.resolverCache.getCachedType(marked.name) ??
                marked.build(instantiations, new Set(names));
        }
    }

    private getNodeDescription(node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration) {
        return getNodeDescription(node, this.current.typeChecker);
    }

    private static getNodeFormat(
        node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration,
    ) {
        return getJSDocTagComment(node, JSDocTagName.FORMAT);
    }

    private getNodeExample(node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration) {
        const example = getJSDocTagComment(node, JSDocTagName.EXAMPLE);

        if (example) {
            try {
                return JSON.parse(example);
            } catch {
                return example;
            }
        }

        return undefined;
    }

    protected getNodeExtensions(node: UsableDeclaration | PropertyDeclaration | ParameterDeclaration | EnumDeclaration) : Extension[] {
        return getNodeExtensions(node, this.current.registry);
    }
}
