/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface A { a: string }
export interface Box<T> { value: T }
export interface Env<T> { data: T; meta: string }
export interface A3<T, U> { b: B3<T[], U>; t: T }
export interface B3<P, Q> { a?: Partial<A3<Q, Q>>; p: P }
export interface LstP<T> { head: T; tail?: Partial<LstP<T>>; boxed: Partial<Box<LstP<T>[]>> }
export interface Hold<T> { e: Partial<Env<Box<T>>>; f: Env<Box<T>> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public a3(): A3<string, number> { return mk(); }
    @Get() @Mount('a') public b3(): B3<number[], number> { return mk(); }
    @Get() @Mount('a') public a3n(): A3<number, number> { return mk(); }
    @Get() @Mount('a') public lstP(): LstP<A> { return mk(); }
    @Get() @Mount('a') public boxL(): Box<LstP<A>[]> { return mk(); }
    @Get() @Mount('a') public hold(): Hold<A> { return mk(); }
    @Get() @Mount('a') public envBox(): Env<Box<A>> { return mk(); }
}
