/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    SyntaxKind,
    isIndexedAccessTypeNode,
    isLiteralTypeNode,
    isNumericLiteral,
    isStringLiteral,
} from 'typescript';
import type { HasType, Node, TypeNode } from 'typescript';
import { displayType, getSymbolValueDeclaration } from '../../checker';
import { ResolverUnsupportedError } from '../../../../core/error/resolver-unsupported';
import type { Type } from '@trapi/core';
import type { SubResolverContext } from '../types';

export function resolveIndexedAccessType(
    typeNode: TypeNode,
    ctx: SubResolverContext,
): Type | undefined {
    if (!isIndexedAccessTypeNode(typeNode)) {
        return undefined;
    }

    // Variant 1: T[number] or T[string]
    if (
        typeNode.indexType.kind === SyntaxKind.NumberKeyword ||
        typeNode.indexType.kind === SyntaxKind.StringKeyword
    ) {
        const numberIndexType = typeNode.indexType.kind === SyntaxKind.NumberKeyword;
        const objectType = ctx.typeChecker.getTypeFromTypeNode(typeNode.objectType);
        const type = numberIndexType ? objectType.getNumberIndexType() : objectType.getStringIndexType();

        if (type === undefined) {
            throw new ResolverUnsupportedError(
                `Could not determine ${numberIndexType ? 'number' : 'string'} index on ${displayType(ctx.typeChecker, objectType)}`,
                typeNode,
            );
        }

        return ctx.resolveCheckerType(type, typeNode);
    }

    // Variant 2: T['key'] or T[0]
    if (
        isLiteralTypeNode(typeNode.indexType) &&
        (
            isStringLiteral(typeNode.indexType.literal) ||
            isNumericLiteral(typeNode.indexType.literal)
        )
    ) {
        const hasType = (node: Node | undefined): node is HasType => node !== undefined &&
            'type' in node;

        const symbol = ctx.typeChecker.getPropertyOfType(
            ctx.typeChecker.getTypeFromTypeNode(typeNode.objectType),
            typeNode.indexType.literal.text,
        );

        if (symbol === undefined) {
            throw new ResolverUnsupportedError(
                `Could not determine the keys on ${displayType(ctx.typeChecker, ctx.typeChecker.getTypeFromTypeNode(typeNode.objectType))}`,
                typeNode,
            );
        }

        // A property of a mapped type has no value declaration. The one it
        // comes from may name a type parameter that is not in scope here
        // (`Pick<Box<string>, 'value'>['value']`).
        const declaration = getSymbolValueDeclaration(symbol);

        if (hasType(declaration) && declaration.type) {
            return ctx.resolveType(
                declaration.type,
                typeNode,
                ctx.context,
                ctx.referencer,
            );
        }

        const propertyType = ctx.typeChecker.getTypeOfSymbolAtLocation(symbol, typeNode.objectType);

        try {
            return ctx.resolveCheckerType(propertyType, typeNode);
        } catch (err) {
            throw ResolverUnsupportedError.wrap(
                `Could not determine the keys on ${displayType(ctx.typeChecker, propertyType)}`,
                typeNode,
                err,
            );
        }
    }

    return undefined;
}
