/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Tree {
    name: string;
    child?: Partial<Tree>;
    other?: Holder;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Holder {
    id: string;
    tree?: Partial<Tree>;
}
