/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';

export interface P<T> { v: T; next?: P<T[]> }
export interface M2<T> { m: T; n: G2<T> }
export interface G2<T> { v: T; child?: M2<T[]> }
export interface FA<T, U> { b: FB<T[], U> }
export interface FB<X, Y> { a?: FA<Y, Y> }
export interface Box<T> { value: T }
export interface PT<T> { w: Box<PT<T[]>> }
export type AL<T> = { v: T; next?: AL<T[]> };
export interface Fin<T> { a: Fin2<T[]> }
export interface Fin2<T> { b?: Fin<string> }
declare function mk<T>(): T;

@Controller()
@Mount('p')
export class C {
    @Get() @Mount('a') public p(): P<string> { return mk(); }
    @Get() @Mount('a') public pI() { return mk<P<string>>(); }
    @Get() @Mount('a') public g2(): G2<string> { return mk(); }
    @Get() @Mount('a') public m2(): M2<string> { return mk(); }
    @Get() @Mount('a') public fa(): FA<string, number> { return mk(); }
    @Get() @Mount('a') public box4(): Box<Box<Box<Box<string>>>> { return mk(); }
    @Get() @Mount('a') public pt(): PT<string> { return mk(); }
    @Get() @Mount('a') public al(): AL<string> { return mk(); }
    @Get() @Mount('a') public fin(): Fin<number> { return mk(); }
}
