/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    SyntaxKind,
    isBlock,
    isDecorator,
    isExpressionWithTypeArguments,
    isIdentifier,
    isModuleBlock,
    isSourceFile,
    isTypeReferenceNode,
    isUnionTypeNode,
} from 'typescript/ast';
import type { Node, TypeNode } from 'typescript/ast';
import { SymbolFlags, TypeFlags, all } from 'typescript/sync';
import type {
    API,
    Checker,
    Symbol as TsSymbol,
    Type as TsType,
    TypeReference,
} from 'typescript/sync';

/**
 * The standard library, which is part of the package for the platform:
 * `node_modules/@typescript/typescript-linux-x64/lib/lib.dom.d.ts`.
 */
export const COMPILER_FILE_PATTERN = /node_modules[\\/](?:@typescript[\\/])?typescript/i;

/**
 * How many objects in each other are loaded ahead. A type can have more of
 * them than it is resolved to, or no end.
 */
const LOADED_LEVELS = 2;

/**
 * The questions whose answer depends on nothing but the object they are
 * asked about.
 */
const REMEMBERED_METHODS = [
    'getBaseTypeOfLiteralType',
    'getTypeAtLocation',
] as const satisfies readonly (keyof Checker)[];

/**
 * A checker that asks the compiler process every question once.
 *
 * Every question is a request, and the client only remembers a few answers.
 * The program does not change while it is read, so neither does an answer.
 * The answers live as long as the returned checker, which belongs to one run.
 *
 * Questions that are asked together anyway are sent in one request: the symbols
 * of all names in a declaration, the types of all properties of a type.
 *
 * It is the given checker with some methods replaced; that one is not changed.
 */
export function createRememberingChecker(checker: Checker, api: API): Checker {
    const remembering: Checker = Object.create(checker);

    const replace = (name: keyof Checker, method: (...input: any[]) => unknown) => {
        // The generator variants of the API are not used and not remembered.
        const { gen } = checker[name] as { gen?: unknown };

        Object.defineProperty(remembering, name, { value: Object.assign(method, { gen }) });
    };

    for (const name of REMEMBERED_METHODS) {
        replace(name, remember((subject) => (checker[name] as (input: object) => unknown)(subject)));
    }

    const aliasedSymbols = new Map<TsSymbol, TsSymbol>();

    replace('getAliasedSymbol', remember((symbol) => checker.getAliasedSymbol(symbol), aliasedSymbols));

    const symbols = new Map<Node, TsSymbol | undefined>();

    replace('getSymbolAtLocation', (node: Node) => {
        if (!symbols.has(node)) {
            const related = isSymbolName(node) ? findNodes(getStatement(node), isSymbolName) : [];
            const names = [...new Set([node, ...related])].filter((name) => !symbols.has(name));
            const found = checker.getSymbolAtLocation(names);

            for (const [index, name] of names.entries()) {
                symbols.set(name, found[index]);
            }

            // An imported name is only of use with what it stands for.
            const aliases = [...new Set(found)].filter((symbol) => !!symbol &&
                (symbol.flags & SymbolFlags.Alias) !== 0 &&
                !aliasedSymbols.has(symbol)) as TsSymbol[];

            if (aliases.length > 0) {
                const targets = api.batch(...aliases.map((alias) => checker.getAliasedSymbol.gen(alias)));

                for (const [index, alias] of aliases.entries()) {
                    aliasedSymbols.set(alias, targets[index]!);
                }
            }
        }

        return symbols.get(node);
    });

    const typesOfNodes = new Map<Node, TsType>();

    replace('getTypeFromTypeNode', (node: TypeNode) => {
        if (!typesOfNodes.has(node)) {
            const related = findNodes(getStatement(node), isEvaluatedTypeNode);
            const nodes = [...new Set([node, ...related])].filter((item) => !typesOfNodes.has(item)) as TypeNode[];

            api.batch(...nodes.map((item) => loadTypeOfNode(item)));
        }

        return typesOfNodes.get(node);
    });

    const typesOfSymbols = new Map<TsSymbol, TsType>();

    replace('getTypeOfSymbol', remember((symbol) => checker.getTypeOfSymbol(symbol), typesOfSymbols));

    const typeArguments = new Map<TsType, readonly TsType[]>();

    replace('getTypeArguments', remember((type) => checker.getTypeArguments(type as TypeReference), typeArguments));

    const properties = new Map<TsType, readonly TsSymbol[]>();

    replace('getPropertiesOfType', (type: TsType) => {
        if (!properties.has(type)) {
            api.batch(loadProperties(type, LOADED_LEVELS));
        }

        return properties.get(type);
    });

    function* loadTypeOfNode(node: TypeNode) {
        const type = yield* checker.getTypeFromTypeNode.gen(node);

        typesOfNodes.set(node, type);

        yield* loadType(type, LOADED_LEVELS);
    }

    const loaded = new Set<TsType>();

    /**
     * Load what the resolver reads of a type it takes apart, so that all
     * types of a declaration take a request per level instead of several
     * per type. What is not loaded here is asked for when it is needed.
     */
    function* loadType(type: TsType, levels: number): Generator<any, void, any> {
        if (loaded.has(type) || (type.flags & (TypeFlags.Object | TypeFlags.UnionOrIntersection)) === 0) {
            return;
        }

        loaded.add(type);

        if (type.isUnionType() || type.isIntersectionType()) {
            if (type.isUnionType()) {
                yield* type.getOrigin.gen();
            }

            const members = yield* type.getTypes.gen();

            yield* all(...members.map((member) => loadType(member, levels)));

            return;
        }

        if (type.isTypeReference()) {
            const elements = yield* checker.getTypeArguments.gen(type);

            typeArguments.set(type, elements);

            yield* all(...elements.map((element) => loadType(element, levels)));
        }

        // A class or an interface without type arguments is read from its
        // declaration, as the ones of the standard library are.
        const symbol = yield* type.getSymbol.gen();
        const isRead = type.isTypeReference() ?
            !type.isTupleType() && !COMPILER_FILE_PATTERN.test(symbol?.declarations[0]?.path ?? '') :
            !type.isClassOrInterface();

        if (isRead && levels > 0) {
            yield* loadProperties(type, levels - 1);
        }
    }

    function* loadProperties(type: TsType, levels: number): Generator<any, void, any> {
        if (properties.has(type)) {
            return;
        }

        const [members] = yield* all(type.getProperties.gen(), type.getIndexInfos.gen());
        const symbols = members.filter((member) => !typesOfSymbols.has(member));

        if (symbols.length > 0) {
            const types = yield* checker.getTypeOfSymbol.gen(symbols);

            for (const [index, symbol] of symbols.entries()) {
                typesOfSymbols.set(symbol, types[index]!);
            }
        }

        properties.set(type, members);

        yield* all(...members.map((member) => loadType(typesOfSymbols.get(member)!, levels)));
    }

    const propertiesByType = new Map<TsType, Map<string, unknown>>();

    replace('getPropertyOfType', (type: TsType, name: string) => {
        let known = propertiesByType.get(type);

        if (!known) {
            known = new Map();
            propertiesByType.set(type, known);
        }

        if (!known.has(name)) {
            // A type can have more than its own properties: those of `Object`.
            known.set(name, properties.get(type)?.find((property) => property.name === name && !isPrivateName(property)) ??
                checker.getPropertyOfType(type, name));
        }

        return known.get(name);
    });

    // An array is a reference to one of the two array types of the standard
    // library, so that is decided once for all references to a generic type.
    const isArrayTarget = remember((target: TsType) => checker.isArrayType(target));

    replace('isArrayType', (type: TsType) => type.isTypeReference() && isArrayTarget(type.getTarget()));

    return remembering;
}

function remember<Subject extends object, Answer>(
    ask: (subject: Subject) => Answer,
    answers = new Map<Subject, Answer>(),
): (subject: Subject) => Answer {
    return (subject) => {
        if (!answers.has(subject)) {
            answers.set(subject, ask(subject));
        }

        return answers.get(subject)!;
    };
}

function isPrivateName(symbol: TsSymbol): boolean {
    return symbol.escapedName.startsWith('__#');
}

/**
 * The outermost declaration a node is in, short of its module.
 */
function getStatement(node: Node): Node {
    let statement = node;

    while (statement.parent && !isSourceFile(statement.parent) && !isModuleBlock(statement.parent)) {
        statement = statement.parent;
    }

    return statement;
}

/**
 * Whether a node is a name the resolver asks the symbol of: the name of a type
 * or a name that refers to one.
 */
function isSymbolName(node: Node): boolean {
    if (!isIdentifier(node)) {
        return false;
    }

    const { parent } = node;

    switch (parent.kind) {
        case SyntaxKind.ClassDeclaration:
        case SyntaxKind.EnumDeclaration:
        case SyntaxKind.InterfaceDeclaration:
        case SyntaxKind.TypeAliasDeclaration:
            return (parent as Node & { name?: Node }).name === node;
        default:
            return (isTypeReferenceNode(parent) && parent.typeName === node) ||
                (isExpressionWithTypeArguments(parent) && parent.expression === node);
    }
}

/**
 * Whether a node is a type the resolver asks the checker for: a reference, or
 * a union and its members.
 */
function isEvaluatedTypeNode(node: Node): boolean {
    return isTypeReferenceNode(node) || isUnionTypeNode(node) || (!!node.parent && isUnionTypeNode(node.parent));
}

/**
 * The nodes of a declaration that match, without those in the body of a
 * function or in a decorator.
 */
function findNodes(declaration: Node, isMatching: (node: Node) => boolean): Node[] {
    const nodes: Node[] = [];

    const visit = (node: Node): void => {
        if (isMatching(node)) {
            nodes.push(node);
        }

        if (!isBlock(node) && !isDecorator(node)) {
            node.forEachChild(visit);
        }
    };

    visit(declaration);

    return nodes;
}
