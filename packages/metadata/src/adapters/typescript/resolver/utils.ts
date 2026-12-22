/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */
import type { Node } from 'typescript/ast';
import type { Checker } from 'typescript/sync';
import { getDeclarationDescription } from '../js-doc';

export function getNodeDescription(
    node: Node,
    typeChecker: Checker,
) {
    return getDeclarationDescription(node, typeChecker);
}
