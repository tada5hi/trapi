/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface GNode<T> { v: T; child?: Partial<GNode<T[]>> }
export interface U { n: string }
export interface Twice { a: Partial<U>; b: Partial<U>; c: { d: Partial<U> } }
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public g(): GNode<string> { return undefined as any; }
    @Get() @Mount('b') public twice(): Twice { return undefined as any; }
}
