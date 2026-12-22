/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { SyntaxKind, isTypeOperatorNode } from 'typescript/ast';
import type { TypeNode } from 'typescript/ast';
import { ResolverUnsupportedError } from '../../../../core/error/resolver-unsupported';
import type { Type } from '@trapi/core';
import { displayType } from '../../checker';
import type { SubResolverContext } from '../types';

export function resolveTypeOperatorType(
    typeNode: TypeNode,
    ctx: SubResolverContext,
): Type | undefined {
    if (!isTypeOperatorNode(typeNode)) {
        return undefined;
    }

    if (typeNode.operator === SyntaxKind.KeyOfKeyword) {
        const type = ctx.typeChecker.getTypeFromTypeNode(typeNode);

        try {
            // The keys of a type parameter are those of what it is bound to.
            return ctx.resolveCheckerType(type, typeNode, { instance: ctx.instance });
        } catch (err) {
            const indexedTypeName = displayType(
                ctx.typeChecker,
                ctx.typeChecker.getTypeFromTypeNode(typeNode.type),
            );
            throw ResolverUnsupportedError.wrap(
                `Could not determine the keys on ${indexedTypeName}`,
                typeNode,
                err,
            );
        }
    }

    if (typeNode.operator === SyntaxKind.ReadonlyKeyword) {
        return ctx.resolveType(typeNode.type, typeNode, ctx.context, ctx.referencer);
    }

    return undefined;
}
