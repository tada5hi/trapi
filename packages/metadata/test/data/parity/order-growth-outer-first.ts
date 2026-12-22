/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface Mid<T> { m: T; n: GN<T> }
export interface GN<T> { v: T; child?: Partial<Mid<T[]>> }
export interface M2<T> { m: T; n: G2<T> }
export interface G2<T> { v: T; child?: M2<T[]> }
export interface P<T> { v: T; next?: P<T[]> }
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public gn(): GN<string> { return undefined as any; }
    @Get() @Mount('b') public mid(): Mid<string[]> { return undefined as any; }
    @Get() @Mount('c') public gnArray(): GN<string[]> { return undefined as any; }
    @Get() @Mount('d') public g2(): G2<string> { return undefined as any; }
    @Get() @Mount('e') public m2(): M2<string[]> { return undefined as any; }
    @Get() @Mount('f') public p(): P<string> { return undefined as any; }
    @Get() @Mount('g') public pArray(): P<string[]> { return undefined as any; }
}
