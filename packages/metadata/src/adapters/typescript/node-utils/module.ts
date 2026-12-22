/*
 * Copyright (c) 2021-2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    Decorator,
    Node,
    ParameterDeclaration,
    PropertyDeclaration,
    PropertyName,
    PropertySignatureDeclaration,
} from 'typescript/ast';
import {
    SyntaxKind,
    canHaveDecorators,
    canHaveModifiers,
    isCallExpression,
    isComputedPropertyName,
    isDecorator,
    isNumericLiteral,
    isParameterDeclaration,
    isPrivateIdentifier,
    isStringLiteral,
} from 'typescript/ast';
import type { NodeDecorator } from './types';

/**
 * The decorators of a node, which are kept among its modifiers.
 */
export function getDecorators(node: Node): Decorator[] {
    return canHaveDecorators(node) ? [...(node.modifiers ?? [])].filter((modifier): modifier is Decorator => isDecorator(modifier)) : [];
}

/**
 * Whether a property or parameter is declared with a question mark.
 */
export function hasQuestionToken(
    node: PropertySignatureDeclaration | PropertyDeclaration | ParameterDeclaration,
): boolean {
    return isParameterDeclaration(node) ?
        !!node.questionToken :
        node.postfixToken?.kind === SyntaxKind.QuestionToken;
}

/**
 * Whether a member of a class or an interface has a name, as far as its syntax
 * tells: a computed name can be any.
 */
export function canBeNamed(member: Node & { name?: PropertyName }, name: string): boolean {
    return !!member.name && (isComputedPropertyName(member.name) || member.name.text === name);
}

/**
 * Get Decorators for a specific node.
 *
 * @param node
 * @param isMatching
 */
export function getNodeDecorators(
    node: Node,
    isMatching?: (data: NodeDecorator) => boolean,
): NodeDecorator[] {
    const items = getDecorators(node)
        .map((d) => {
            const result: any = {
                arguments: [],
                typeArguments: [],
            };

            let x: any = d.expression;

            if (isCallExpression(x)) {
                if (x.arguments) {
                    result.arguments = x.arguments.map((argument: any) => {
                        if (isStringLiteral(argument) || isNumericLiteral(argument)) {
                            return argument.text;
                        }

                        return argument;
                    });
                }

                if (x.typeArguments) {
                    result.typeArguments = x.typeArguments;
                }

                x = x.expression;
            }

            result.text = x.text || x.name.text;

            return result as NodeDecorator;
        });

    return typeof isMatching === 'undefined' ? items : items.filter(isMatching);
}

/**
 * Whether a member is neither `private`, `protected` nor named with a `#`.
 */
export function isPublicMember(node: Node & { name?: Node }): boolean {
    if (node.name && isPrivateIdentifier(node.name)) {
        return false;
    }

    const modifiers = canHaveModifiers(node) ? node.getModifiers() : undefined;

    return !modifiers || modifiers.every(
        (modifier) => modifier.kind !== SyntaxKind.ProtectedKeyword && modifier.kind !== SyntaxKind.PrivateKeyword,
    );
}
