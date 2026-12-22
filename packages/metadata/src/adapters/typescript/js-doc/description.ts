/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    SyntaxKind,
    canHaveModifiers,
    getJSDocCommentsAndTags,
    getTextOfJSDocComment,
    isClassDeclaration,
    isComputedPropertyName,
    isConstructorDeclaration,
    isIdentifier,
    isInterfaceDeclaration,
    isJSDoc,
    isMethodDeclaration,
    isParameterDeclaration,
    isPropertyDeclaration,
    isPropertySignatureDeclaration,
    isTypeLiteralNode,
} from 'typescript/ast';
import type {
    ClassDeclaration,
    Declaration,
    HeritageClauseElement,
    InterfaceDeclaration,
    Node,
    PropertyName,
    TypeLiteralNode,
} from 'typescript/ast';
import type { Checker, Symbol as TsSymbol } from 'typescript/sync';
import { getSymbolDeclarations } from '../checker';

/**
 * The description of a symbol: the comments of its declarations, or those of
 * the member of a base type it overrides if it has none.
 *
 * The checker has a text for it as well, but writes a link by its label only
 * (`User` for `{@link User}`), leaves out the `@param` tag of a parameter that
 * has a comment of its own and does not find every overridden member.
 */
export function getSymbolDescription(symbol: TsSymbol, checker: Checker): string | undefined {
    return describe(getSymbolDeclarations(symbol), symbol.name, checker, false);
}

/**
 * The description of the symbol a declaration belongs to.
 */
export function getDeclarationDescription(
    declaration: Node,
    checker: Checker,
): string | undefined {
    const { name } = declaration as Node & { name?: Node };

    if (!name) {
        return undefined;
    }

    // Most properties and parameters are declared once. Their symbol has
    // nothing to add.
    if (isIdentifier(name) && isOnlyDeclaration(declaration, name.text, checker)) {
        return describe([declaration as Declaration], name.text, checker, false);
    }

    const symbol = checker.getSymbolAtLocation(name);

    return symbol && getSymbolDescription(symbol, checker);
}

/**
 * Whether the syntax tells that a property or a parameter has no other
 * declaration.
 */
function isOnlyDeclaration(declaration: Node, name: string, checker: Checker): boolean {
    const { parent } = declaration;

    if (isParameterDeclaration(declaration)) {
        // A parameter of a constructor can be a property as well.
        return isMethodDeclaration(parent) &&
            parent.parameters
                .filter((parameter) => isIdentifier(parameter.name) && parameter.name.text === name).length === 1;
    }

    if (!isPropertyDeclaration(declaration) && !isPropertySignatureDeclaration(declaration)) {
        return false;
    }

    if (!isTypeLiteralNode(parent) && !isInterfaceDeclaration(parent) && !isClassDeclaration(parent)) {
        return false;
    }

    return getUniqueNames(parent).has(name) && (isTypeLiteralNode(parent) ||
        (!!parent.name && getSymbolDeclarations(checker.getSymbolAtLocation(parent.name)).length === 1));
}

// By declaration, which belongs to one program.
const uniqueNamesByDeclaration = new WeakMap<Node, ReadonlySet<string>>();

/**
 * The names a type literal, a class or an interface has one member for. There
 * is none if the syntax does not tell all of them.
 */
function getUniqueNames(node: TypeLiteralNode | InterfaceDeclaration | ClassDeclaration): ReadonlySet<string> {
    let unique = uniqueNamesByDeclaration.get(node);

    if (!unique) {
        const names = [...node.members].flatMap((member: Node & { name?: PropertyName }) => {
            // A parameter of a constructor can be a property as well.
            if (isConstructorDeclaration(member)) {
                return member.parameters.map((parameter) => (isIdentifier(parameter.name) ? parameter.name.text : undefined));
            }

            return member.name ? [isComputedPropertyName(member.name) ? undefined : member.name.text] : [];
        });

        unique = new Set(names.includes(undefined) ?
            [] :
            names.filter((name) => name !== undefined && names.indexOf(name) === names.lastIndexOf(name)) as string[]);

        uniqueNamesByDeclaration.set(node, unique);
    }

    return unique;
}

function describe(
    declarations: readonly Declaration[],
    name: string,
    checker: Checker,
    isOverridden: boolean,
    visited = new Set<Declaration>(),
): string | undefined {
    declarations.forEach((declaration) => visited.add(declaration));

    const texts = [...new Set(declarations.flatMap((declaration) => getCommentTexts(declaration, isOverridden)))];
    const inheritsText = texts.length === 0 || declarations.some((declaration) => hasInheritDocTag(declaration));

    if (inheritsText) {
        const overridden = new Set(declarations.map((declaration) => getOverriddenSymbol(declaration, name, checker)));

        for (const member of overridden) {
            // A class can implement an interface that extends the class
            // itself, so that a member leads back to one described before.
            const inherited = getSymbolDeclarations(member).filter((declaration) => !visited.has(declaration));

            if (member && inherited.length > 0) {
                texts.unshift(describe(inherited, member.name, checker, true, visited) ?? '');
            }
        }
    }

    return texts.filter(Boolean).join('\n') || undefined;
}

function getCommentTexts(declaration: Declaration, isOverridden: boolean): string[] {
    return getJSDocCommentsAndTags(declaration)
        // The `@param` tag of a constructor parameter does not describe the
        // property another class overrides.
        .filter((node) => !isOverridden || isJSDoc(node))
        .map((node) => getTextOfJSDocComment(node.comment)?.trimEnd())
        .filter((text) => !!text) as string[];
}

function hasInheritDocTag(declaration: Declaration): boolean {
    return getJSDocCommentsAndTags(declaration).some((node) => isJSDoc(node) &&
        node.tags?.some((tag) => tag.tagName.text.toLowerCase() === 'inheritdoc'));
}

/**
 * The base types of the class or interface a member is declared in.
 */
function getBaseTypeNodes(declaration: Declaration): HeritageClauseElement[] {
    const container = declaration.parent && isConstructorDeclaration(declaration.parent) ?
        declaration.parent.parent :
        declaration.parent;

    return container && (isClassDeclaration(container) || isInterfaceDeclaration(container)) ?
        (container.heritageClauses ?? []).flatMap((clause) => [...clause.types]) :
        [];
}

/**
 * The member of a base type a declaration overrides.
 */
function getOverriddenSymbol(
    declaration: Declaration,
    name: string,
    checker: Checker,
): TsSymbol | undefined {
    // The type of a base type has the members of its instances only.
    const isStatic = canHaveModifiers(declaration) &&
        declaration.getModifiers()?.some((modifier) => modifier.kind === SyntaxKind.StaticKeyword);

    if (isStatic) {
        return undefined;
    }

    for (const type of getBaseTypeNodes(declaration)) {
        const overridden = checker.getPropertyOfType(checker.getTypeAtLocation(type), name);

        if (overridden) {
            return overridden;
        }
    }

    return undefined;
}
