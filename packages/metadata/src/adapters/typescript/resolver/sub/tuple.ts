/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isArrayTypeNode, isNamedTupleMember, isTupleTypeNode } from 'typescript/ast';
import type { TypeNode } from 'typescript/ast';
import { TypeName } from '@trapi/core';
import type { TupleType, Type } from '@trapi/core';
import type { SubResolverContext } from '../types';

export function resolveTupleType(
    typeNode: TypeNode,
    ctx: SubResolverContext,
): Type | undefined {
    if (!isTupleTypeNode(typeNode)) {
        return undefined;
    }

    const elements = typeNode.elements.map((element) => {
        const isNamed = isNamedTupleMember(element);
        const actualType = isNamed ? element.type : element;

        // The instance of a rest element is the one of its element type.
        const type: Type = isNamed && element.dotDotDotToken && isArrayTypeNode(actualType) ?
            { typeName: TypeName.ARRAY, elementType: ctx.resolveType(actualType.elementType, ctx.parentNode, ctx.context) } :
            ctx.resolveType(actualType, ctx.parentNode, ctx.context);

        return {
            type,
            ...(isNamed && { name: element.name.text }),
        };
    });

    return {
        typeName: TypeName.TUPLE,
        elements,
    } as TupleType;
}
