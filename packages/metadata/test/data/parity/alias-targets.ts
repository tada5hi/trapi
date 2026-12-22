/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface A { a: string; b?: number }
export interface Box<T> { value: T }
export interface Page<T> { items: T; total: number }
export type List<T> = Page<T[]>;
export type Maybe<T> = Box<T | null>;
export type Rec<T> = Box<Record<string, T>>;
export type Same<T> = Box<T>;
export type ListU<T> = Page<T[]> | null;
export interface UsesList<T> { l: List<T> }
export interface Holder { l: List<A>; m: Maybe<A> }
export type TA<T extends string> = { v: T; n?: Partial<TA<`${T}x`>> };
export interface TI<T extends string> { v: T; n?: Partial<TI<`${T}x`>> }
export type Cnt<N extends unknown[]> = { v: N['length']; n?: Cnt<[...N, 1]> };
export interface CntI<N extends unknown[]> { v: N['length']; n?: CntI<[...N, 1]> }
export type Inc<T> = T extends 0 ? 1 : T extends 1 ? 2 : T extends 2 ? 3 : T extends 3 ? 4 : T extends 4 ? 5 : T extends 5 ? 6 : number;
export interface Up<T> { v: T; n?: Up<Inc<T>> }
export type UpA<T> = { v: T; n?: UpA<Inc<T>> };
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public list(): List<A> { return mk(); }
    @Get() @Mount('a') public listI() { return mk<List<A>>(); }
    @Get() @Mount('a') public maybe(): Maybe<A> { return mk(); }
    @Get() @Mount('a') public rec(): Rec<A> { return mk(); }
    @Get() @Mount('a') public same(): Same<A> { return mk(); }
    @Get() @Mount('a') public listU(): ListU<A> { return mk(); }
    @Get() @Mount('a') public usesList(): UsesList<A> { return mk(); }
    @Get() @Mount('a') public holder(): Holder { return mk(); }
    @Get() @Mount('a') public ta(): TA<'a'> { return mk(); }
    @Get() @Mount('a') public taP(): Partial<TA<'a'>> { return mk(); }
    @Get() @Mount('a') public ti(): TI<'a'> { return mk(); }
    @Get() @Mount('a') public tiP(): Partial<TI<'a'>> { return mk(); }
    @Get() @Mount('a') public cnt(): Cnt<[]> { return mk(); }
    @Get() @Mount('a') public cntP(): Partial<Cnt<[]>> { return mk(); }
    @Get() @Mount('a') public cntI(): CntI<[]> { return mk(); }
    @Get() @Mount('a') public cntIP(): Partial<CntI<[]>> { return mk(); }
    @Get() @Mount('a') public up(): Up<0> { return mk(); }
    @Get() @Mount('a') public upP(): Partial<Up<0>> { return mk(); }
    @Get() @Mount('a') public upA(): UpA<0> { return mk(); }
    @Get() @Mount('a') public upAP(): Partial<UpA<0>> { return mk(); }
}
