/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    SyntaxKind,
    isFunctionTypeNode,
    isLiteralExpression,
    isLiteralTypeNode,
    isParenthesizedTypeNode,
} from 'typescript/ast';
import type {
    LiteralTypeNode,
    NumericLiteral,
    StringLiteral,
    TypeNode,
} from 'typescript/ast';
import {
    displayType,
    getReferencerType,
    isStringLiteralType,
    isUnionType,
} from '../../checker';
import { TypeName } from '@trapi/core';
import { ResolverUnsupportedError } from '../../../../core/error/resolver-unsupported';
import type {
    AnyType,
    EnumType,
    Type,
} from '@trapi/core';
import type { SubResolverContext } from '../types';

export function resolveLiteralType(
    typeNode: TypeNode,
    ctx: SubResolverContext,
): Type | undefined {
    if (typeNode.kind === SyntaxKind.NullKeyword) {
        return {
            typeName: TypeName.ENUM,
            members: [null],
        } as EnumType;
    }

    if (
        typeNode.kind === SyntaxKind.AnyKeyword ||
        typeNode.kind === SyntaxKind.UnknownKeyword
    ) {
        return { typeName: TypeName.ANY } as AnyType;
    }

    if (isLiteralTypeNode(typeNode)) {
        return {
            typeName: TypeName.ENUM,
            members: [getLiteralValue(typeNode)],
        } as EnumType;
    }

    if (typeNode.kind === SyntaxKind.TemplateLiteralType) {
        const type = getReferencerType(ctx.typeChecker, ctx.referencer || typeNode);

        const members = isUnionType(type) ? type.getTypes().filter((t) => isStringLiteralType(t)) : [];

        if (isUnionType(type) && members.length === type.getTypes().length) {
            return {
                typeName: TypeName.ENUM,
                members: members.map((t) => t.value),
            } as EnumType;
        }

        throw new ResolverUnsupportedError(
            `Could not resolve type: ${displayType(ctx.typeChecker, ctx.typeChecker.getTypeFromTypeNode(typeNode), typeNode)}`,
            typeNode,
        );
    }

    if (isParenthesizedTypeNode(typeNode)) {
        return ctx.resolveType(
            typeNode.type,
            typeNode,
            ctx.context,
            ctx.referencer,
        );
    }

    if (
        typeNode.kind === SyntaxKind.ObjectKeyword ||
        isFunctionTypeNode(typeNode)
    ) {
        return { typeName: TypeName.OBJECT };
    }

    return undefined;
}

export function getLiteralValue(typeNode: LiteralTypeNode): string | number | boolean | null {
    let value: boolean | number | string | null;

    const { literal } = typeNode;

    switch (literal.kind) {
        case SyntaxKind.TrueKeyword:
            value = true;

            break;
        case SyntaxKind.FalseKeyword:
            value = false;

            break;
        case SyntaxKind.StringLiteral:
            value = (literal as StringLiteral).text;

            break;
        case SyntaxKind.NumericLiteral:
            value = Number.parseFloat((literal as NumericLiteral).text);

            break;
        case SyntaxKind.NullKeyword:
            value = null;

            break;
        default:
            if (isLiteralExpression(literal)) {
                value = literal.text;
            } else {
                throw new ResolverUnsupportedError(
                    `Couldn't resolve literal node: ${literal.getText()}`,
                    literal,
                );
            }
    }

    return value;
}
