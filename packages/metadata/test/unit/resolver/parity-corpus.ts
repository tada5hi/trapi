/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ReferenceType } from '@trapi/core';

/**
 * The GROWING inputs of every set; `*` is a set that is one input.
 */
export const GROWING_INPUTS: Record<string, string> = {
    'generic-node': '*',
    'order-growth-outer-first': '*',
    'order-growing-forward': '*',
    'order-library-holder-first': '*',
    growth: 'gn g2 alt arrArg objArg lt uni rec inter myN arr',
    'node-growth': 'p pI g2 m2 pt al',
    'generic-cycles': 'x1 x1I x3 y1 y1I y3 wt wp wa wo wb wpr wun wtu ma mb mpa mpb',
    'generic-growth': 'wo2 woa wf wr wou h2 direct q pg2 pg4 grow growI growP usesLib k1 k2',
    'review-growth': 'wo woI woa wou q pg2 tl ts ts2 cr ko ig ic iw ih ga gp gk gm gi',
    'alias-targets': 'ta taP ti tiP cnt cntP cntI cntIP',
    mesh: 'k3 k4 k5 k6 w7',
    instantiations: 't1 gRo gRec gTup gFn gTwo qa qb gh gExt gLib gBare gBareO gCond gDef gClass gClassI rotN',
};

export type Graph = {
    type: unknown,
    /**
     * Every named type that is reachable from the type, by reference name.
     */
    references: Record<string, unknown>,
};

/**
 * A type as a tree in which a named type is its name, and the content of
 * every named type next to it. Content that is not the registered one (a
 * reference nothing was registered for, another copy) is kept apart.
 */
export function toGraph(root: unknown, referenceTypes: Record<string, ReferenceType>): Graph {
    const references: Record<string, unknown> = {};

    const visit = (value: unknown): unknown => {
        if (value === null || typeof value !== 'object') {
            return value;
        }

        if ('refName' in value) {
            const reference = value as ReferenceType;
            const registered = referenceTypes[reference.refName];

            if (!registered) {
                add(`${reference.refName} (not registered)`, reference);
            } else {
                add(reference.refName, registered);

                // A circular reference shares the properties, or the target
                // of an alias, with the registered type.
                if (
                    (reference.typeName === 'refObject' && reference.properties !== (registered as typeof reference).properties) ||
                    (reference.typeName === 'refAlias' && reference.type !== (registered as typeof reference).type)
                ) {
                    add(`${reference.refName} (another copy)`, reference);
                }
            }

            return { $ref: reference.refName };
        }

        return content(value);
    };

    const content = (value: object): unknown => (Array.isArray(value) ?
        value.map((child) => visit(child)) :
        Object.fromEntries(Object.entries(value)
            .filter(([, child]) => child !== undefined)
            .map(([key, child]) => [key, visit(child)])));

    const add = (key: string, reference: ReferenceType) => {
        if (key in references) {
            return;
        }

        // Entered first: the content may lead back here.
        references[key] = undefined;
        references[key] = content(reference);
    };

    return { type: visit(root), references };
}

/**
 * The names of the aliases reachable from a value that have no type.
 */
export function findAliasesWithoutType(root: unknown): string[] {
    const names = new Set<string>();
    const seen = new Set<object>();
    const pending = [root];

    while (pending.length > 0) {
        const value = pending.pop();

        if (value === null || typeof value !== 'object' || seen.has(value)) {
            continue;
        }

        seen.add(value);

        const {
            typeName, 
            type, 
            refName, 
        } = value as Partial<Extract<ReferenceType, { typeName: 'refAlias' }>>;

        if (typeName === 'refAlias' && !type) {
            names.add(String(refName));
        }

        pending.push(...Object.values(value));
    }

    return Array.from(names).sort();
}
