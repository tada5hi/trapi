/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
import type { Grow, LibBox } from './growlib';
export interface A { a: string }
export interface Box<T> { value: T }
export interface Env<T> { data: T; meta: string }
export interface WO2<T> { v: T; n?: Partial<WO2<{ x: T }>> }
export type WOA<T> = { v: T; n?: WOA<{ x: T }> };
export interface WF<T> { v: T; n?: WF<() => T> }
export interface WR<T> { v: T; n?: WR<Record<string, T>> }
export interface WOU<T> { v: T; n?: WOU<{ x: T } | null> }
export interface Mid2<T> { m: T; n: H2<T> }
export interface H2<T> { v: T; c?: Box<Partial<Mid2<T[]>>> }
export declare const mkQ: <T>() => Q<T>;
export interface Q<T> { v: T; n?: ReturnType<typeof mkQ<T[]>> }
export interface Pg2<T> { data: T[]; self?: Partial<{ e: Env<Pg2<T>> }>; next?: Pg2<T[]> }
export interface Pg3<T> { data: T[]; self?: Partial<{ e: Env<Pg3<T>> }> }
export interface Pg4<T> { data: T[]; self?: Partial<{ e: Env<A[]>; f: Env<T[]> }>; next?: Pg4<T[]> }
export interface UsesLib<T> { v: T; n?: LibBox<UsesLib<T[]>> }
export interface K1<T> { v: T; k?: K2<T> }
export interface K2<T> { w: T; back?: Partial<K1<T>>; grow?: Partial<K1<T[]>> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public wo2(): WO2<string> { return mk(); }
    @Get() @Mount('a') public woa(): WOA<string> { return mk(); }
    @Get() @Mount('a') public wf(): WF<string> { return mk(); }
    @Get() @Mount('a') public wr(): WR<string> { return mk(); }
    @Get() @Mount('a') public wou(): WOU<string> { return mk(); }
    @Get() @Mount('a') public h2(): H2<string> { return mk(); }
    @Get() @Mount('a') public direct(): Box<Partial<Mid2<string[]>>> { return mk(); }
    @Get() @Mount('a') public q(): Q<string> { return mk(); }
    @Get() @Mount('a') public pg2(): Pg2<A> { return mk(); }
    @Get() @Mount('a') public pg3(): Pg3<A> { return mk(); }
    @Get() @Mount('a') public pg4(): Pg4<A> { return mk(); }
    @Get() @Mount('a') public grow(): Grow<string> { return mk(); }
    @Get() @Mount('a') public growI() { return mk<Grow<string>>(); }
    @Get() @Mount('a') public growP(): Partial<Grow<A>> { return mk(); }
    @Get() @Mount('a') public usesLib(): UsesLib<string> { return mk(); }
    @Get() @Mount('a') public k1(): K1<A> { return mk(); }
    @Get() @Mount('a') public k2(): K2<A> { return mk(); }
}
