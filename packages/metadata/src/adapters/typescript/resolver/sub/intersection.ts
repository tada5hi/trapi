/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isIntersectionTypeNode } from 'typescript/ast';
import type { TypeNode } from 'typescript/ast';
import { TypeName } from '@trapi/core';
import type { IntersectionType, Type } from '@trapi/core';
import type { SubResolverContext } from '../types';

export function resolveIntersectionType(
    typeNode: TypeNode,
    ctx: SubResolverContext,
): Type | undefined {
    if (!isIntersectionTypeNode(typeNode)) {
        return undefined;
    }

    const members = typeNode.types.map(
        (type) => ctx.resolveType(type, ctx.parentNode, ctx.context),
    );

    return {
        typeName: TypeName.INTERSECTION,
        members,
    } as IntersectionType;
}
