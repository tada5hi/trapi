/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Type as TsType } from 'typescript/sync';

export type TupleElement = {
    type: TsType,
    /**
     * The label of the element, if it has one: `name` in `[name: string]`.
     */
    name?: string,
    /**
     * A rest element: `...string[]`, whose type is the type of one element.
     */
    rest: boolean,
};
