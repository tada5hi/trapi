/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    SymbolFlags,
    SyntaxKind,
    isMappedTypeNode,
    isParameter,
    isPropertyDeclaration,
    isPropertySignature,
} from 'typescript';
import type {
    ParameterDeclaration,
    PropertyDeclaration,
    PropertySignature,
    Symbol as TsSymbol,
    TypeNode,
} from 'typescript';
import { getReferencerType, getSymbolDeclaration } from '../../checker';
import { JSDocTagName } from '../../js-doc';
import { TypeName } from '@trapi/core';
import type { ResolverProperty, Type } from '@trapi/core';
import type { OverrideToken, SubResolverContext } from '../types';

export function resolveMappedType(
    typeNode: TypeNode,
    ctx: SubResolverContext,
): Type | undefined {
    if (!isMappedTypeNode(typeNode) || !ctx.referencer) {
        return undefined;
    }

    const type = getReferencerType(ctx.typeChecker, ctx.referencer);
    const mappedTypeNode = typeNode;
    const { typeChecker } = ctx;

    const getDeclaration = (prop: TsSymbol) => getSymbolDeclaration(prop);

    const isIgnored = (prop: TsSymbol) => {
        const declaration = getDeclaration(prop);
        const tagNames = prop.getJsDocTags();
        const tagNameIndex = tagNames.findIndex((tag) => tag.name === JSDocTagName.IGNORE);

        if (tagNameIndex >= 0) {
            return true;
        }

        return (
            !!declaration &&
            !isPropertyDeclaration(declaration) &&
            !isPropertySignature(declaration) &&
            !isParameter(declaration)
        );
    };

    const properties: ResolverProperty[] = type
        .getProperties()
        .filter((property) => !isIgnored(property))
        .map((property) => {
            const declaration = getDeclaration(property) as
                PropertySignature |
                PropertyDeclaration |
                ParameterDeclaration |
                undefined;

            // Normalize +? (PlusToken) to ? (QuestionToken) so property helpers treat it as optional
            const overrideToken: OverrideToken | undefined = mappedTypeNode.questionToken?.kind === SyntaxKind.PlusToken ?
                { kind: SyntaxKind.QuestionToken } :
                mappedTypeNode.questionToken;

            if (declaration && isPropertySignature(declaration)) {
                return { ...ctx.propertyFromSignature(declaration, overrideToken), name: property.getName() };
            }

            if (declaration && (isPropertyDeclaration(declaration) || isParameter(declaration))) {
                return { ...ctx.propertyFromDeclaration(declaration, overrideToken), name: property.getName() };
            }

            let required = (property.flags & SymbolFlags.Optional) === 0;

            if (mappedTypeNode.questionToken && mappedTypeNode.questionToken.kind === SyntaxKind.MinusToken) {
                required = true;
            } else if (
                mappedTypeNode.questionToken &&
                (
                    mappedTypeNode.questionToken.kind === SyntaxKind.QuestionToken ||
                    mappedTypeNode.questionToken.kind === SyntaxKind.PlusToken
                )
            ) {
                required = false;
            }

            return {
                name: property.getName(),
                required,
                deprecated: false,
                type: ctx.resolveCheckerType(typeChecker.getTypeOfSymbolAtLocation(property, typeNode), typeNode),
                validators: {},
            };
        });

    return {
        typeName: TypeName.NESTED_OBJECT_LITERAL,
        properties,
    };
}
