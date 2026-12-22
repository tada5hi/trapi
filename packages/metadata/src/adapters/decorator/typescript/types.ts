/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { TypeNode } from 'typescript/ast';
import type { Checker } from 'typescript/sync';
import type {
    DecoratorArgument,
    DecoratorHost,
    DecoratorTarget,
    Type,
} from '@trapi/core';


export type DecoratorSourceBuilderOptions = {
    target: DecoratorTarget;
    host: DecoratorHost;
    resolveTypeNode: (node: TypeNode) => Type;
    typeChecker?: Checker;
};

export type JsDocSourceBuilderOptions = {
    target: DecoratorTarget;
    host: DecoratorHost;
    resolveTypeNode: (node: TypeNode) => Type;
};

export type RawDecorator = {
    name: string;
    arguments: DecoratorArgument[];
};
