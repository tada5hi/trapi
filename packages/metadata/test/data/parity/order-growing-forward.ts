/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
import type { Grow } from './growlib';
export interface A { a: string }
export interface Box<T> { value: T }
export interface Mid2<T> { m: T; n: H2<T> }
export interface H2<T> { v: T; c?: Box<Partial<Mid2<T[]>>> }
export interface K1<T> { v: T; k?: K2<T> }
export interface K2<T> { w: T; back?: Partial<K1<T>>; grow?: Partial<K1<T[]>> }
export interface X1<T> { a: X2<T>; v: T }
export interface X2<T> { b: X3<T> }
export interface X3<T> { c?: X1<T[]> }
export interface Y1<T> { a: Y2<T>; v: T }
export interface Y2<T> { b: Y3<T> }
export interface Y3<T> { c?: Partial<Y1<T[]>> }
export type MA<T> = { v: T; b?: MB<T[]> };
export type MB<T> = { w: T; a?: MA<T> };
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public h2(): H2<string> { return mk(); }
    @Get() @Mount('a') public direct(): Box<Partial<Mid2<string[]>>> { return mk(); }
    @Get() @Mount('a') public h2a(): H2<string[]> { return mk(); }
    @Get() @Mount('a') public mid2(): Mid2<string[][]> { return mk(); }
    @Get() @Mount('a') public k1(): K1<A> { return mk(); }
    @Get() @Mount('a') public k2(): K2<A[]> { return mk(); }
    @Get() @Mount('a') public k1a(): K1<A[]> { return mk(); }
    @Get() @Mount('a') public x1(): X1<string> { return mk(); }
    @Get() @Mount('a') public x3(): X3<string> { return mk(); }
    @Get() @Mount('a') public x2a(): X2<string[]> { return mk(); }
    @Get() @Mount('a') public y1(): Y1<string> { return mk(); }
    @Get() @Mount('a') public y2a(): Y2<string[]> { return mk(); }
    @Get() @Mount('a') public y3(): Y3<string> { return mk(); }
    @Get() @Mount('a') public ma(): MA<string> { return mk(); }
    @Get() @Mount('a') public mb(): MB<string[]> { return mk(); }
    @Get() @Mount('a') public maa(): MA<string[]> { return mk(); }
    @Get() @Mount('a') public grow(): Grow<string> { return mk(); }
    @Get() @Mount('a') public growArr(): Grow<string[]> { return mk(); }
}
