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
// table
export interface WO<T> { v: T; n?: WO<{ x: T }> }
export type WOA<T> = { v: T; n?: WOA<{ x: T }> };
export interface WOU<T> { v: T; n?: WOU<{ x: T } | null> }
declare const mkQ: <T>() => Q<T>;
export interface Q<T> { v: T; n?: ReturnType<typeof mkQ<T[]>> }
export interface A3<T, U> { b: B3<T[], U>; t: T }
export interface B3<P, Q> { a?: Partial<A3<Q, Q>>; p: P }
export interface Env<T> { data: T; meta: string }
export interface Pg2<T> { data: T[]; self?: Partial<{ e: Env<Pg2<T>> }>; next?: Pg2<T[]> }
export interface Pg3<T> { data: T[]; self?: Partial<{ e: Env<Pg3<T>> }> }
// reported finite-any
export interface WU<T> { v: T; n?: WU<T | null> }
export interface GUn<T> { v: T; n?: GUn<T | string[]> }
// over-cut candidates (finite)
export interface Page<T> { items: T[] }
export interface Post<T> { body: T; related: Page<Related<Post<T>>> }
export interface Related<X> { of: X; more: Page<Related<X>[]> }
export interface G2<T, N> { v: T; next: N }
export interface L1<T> { g: G2<T, L2<T>> }
export interface L2<T> { g: G2<T[], L3<T>> }
export interface L3<T> { g: G2<T[][], L4<T>> }
export interface L4<T> { end: T }
export interface M1<T> { b: Box<M2<T>> }
export interface M2<T> { b: Box<Box<M3<T>>[]> }
export interface M3<T> { b: Box<Box<Box<T>[]>[]>; t: T }
export interface Opt<T> { value?: T }
export interface N1<T> { a: Opt<N2<Opt<T>>> }
export interface N2<T> { b: Opt<N3<Opt<T>>> ; t: T }
export interface N3<T> { c: Opt<Opt<T>[]>; t: T }
// partial idempotent
export interface PI<T> { v: T; n?: PI<Partial<T>> }
export interface RO<T> { v: T; n?: RO<Readonly<T>> }
export interface NN<T> { v: T; n?: NN<NonNullable<T>> }
export interface UA<T> { v: T; n?: UA<T | A> }
// growth w/o containment
export interface TL<T extends string> { v: T; n?: TL<`${T}x`> }
export interface TS<N extends unknown[]> { v: N; n?: TS<[...N, 1]> }
export interface TS2<N extends unknown[]> { v: N; n?: TS2<[1, ...N]> }
export type Rew<T> = T extends [infer H, ...infer R] ? [...R, H, H] : never;
export interface CR<T> { v: T; n?: CR<Rew<T>> }
export interface KO<T> { v: T; n?: KO<{ [K in keyof T as `x${K & string}`]: T[K] } & { a: 1 }> }
// indirect growth
export type Next<T> = IG<T[]>;
export interface IG<T> { v: T; n?: Next<T> }
export type NextC<T> = T extends any ? IC<T[]> : never;
export interface IC<T> { v: T; n?: NextC<T> }
export type Wrapped<T> = { g: IW<T[]> };
export interface IW<T> { v: T; n?: Wrapped<T>['g'] }
export interface IH<T> { v: T; n?: IHB<T> }
export interface IHB<T> extends IH<T[]> { z: string }
export type GA<T> = { v: T; n?: Required<GA<T[]>> };
export interface GP<T> { v: T; n?: Pick<GP<T[]>, 'v' | 'n'> }
export interface GK<T> { v: T; n?: GK<keyof T> }
export interface GM<T> { v: T; n?: { [K in 'a']: GM<T[]> } }
export interface GI<T> { v: T; n?: GI<T>['v'] extends infer U ? GI<U[]> : never }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public wo(): WO<string> { return mk(); }
    @Get() @Mount('a') public woI() { return mk<WO<string>>(); }
    @Get() @Mount('a') public woa(): WOA<string> { return mk(); }
    @Get() @Mount('a') public wou(): WOU<string> { return mk(); }
    @Get() @Mount('a') public q(): Q<string> { return mk(); }
    @Get() @Mount('a') public a3(): A3<string, number> { return mk(); }
    @Get() @Mount('a') public pg2(): Pg2<A> { return mk(); }
    @Get() @Mount('a') public pg3(): Pg3<A> { return mk(); }
    @Get() @Mount('a') public wu(): WU<string> { return mk(); }
    @Get() @Mount('a') public gUn(): GUn<string> { return mk(); }
    @Get() @Mount('a') public page(): Page<Post<string>> { return mk(); }
    @Get() @Mount('a') public pageI() { return mk<Page<Post<string>>>(); }
    @Get() @Mount('a') public l1(): L1<string> { return mk(); }
    @Get() @Mount('a') public m1(): M1<string> { return mk(); }
    @Get() @Mount('a') public n1(): N1<string> { return mk(); }
    @Get() @Mount('a') public pi(): PI<A> { return mk(); }
    @Get() @Mount('a') public ro(): RO<A> { return mk(); }
    @Get() @Mount('a') public nn(): NN<string | null> { return mk(); }
    @Get() @Mount('a') public ua(): UA<string> { return mk(); }
    @Get() @Mount('a') public tl(): TL<'a'> { return mk(); }
    @Get() @Mount('a') public ts(): TS<[]> { return mk(); }
    @Get() @Mount('a') public ts2(): TS2<[2]> { return mk(); }
    @Get() @Mount('a') public cr(): CR<[1, 2]> { return mk(); }
    @Get() @Mount('a') public ko(): KO<A> { return mk(); }
    @Get() @Mount('a') public ig(): IG<string> { return mk(); }
    @Get() @Mount('a') public ic(): IC<string> { return mk(); }
    @Get() @Mount('a') public iw(): IW<string> { return mk(); }
    @Get() @Mount('a') public ih(): IH<string> { return mk(); }
    @Get() @Mount('a') public ga(): GA<string> { return mk(); }
    @Get() @Mount('a') public gp(): GP<string> { return mk(); }
    @Get() @Mount('a') public gk(): GK<A> { return mk(); }
    @Get() @Mount('a') public gm(): GM<string> { return mk(); }
    @Get() @Mount('a') public gi(): GI<string> { return mk(); }
}
