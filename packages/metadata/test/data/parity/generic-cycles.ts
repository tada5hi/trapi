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
export interface X1<T> { a: X2<T>; v: T }
export interface X2<T> { b: X3<T> }
export interface X3<T> { c?: X1<T[]> }
export interface Y1<T> { a: Y2<T>; v: T }
export interface Y2<T> { b: Y3<T> }
export interface Y3<T> { c?: Partial<Y1<T[]>> }
export interface WU<T> { v: T; n?: WU<T | null> }
export interface WT<T> { v: T; n?: WT<[T]> }
export interface WP<T> { v: T; n?: WP<Promise<T>> }
export interface WA<T> { v: T; n?: Array<WA<T[]>> }
export interface WO<T> { v: T; n?: WO<{ x: T }> }
export interface WB<T> { v: T; n?: WB<Box<T>> }
export interface WPr<T> { v: T; n?: Promise<WPr<T[]>> }
export interface WUn<T> { v: T; n?: WUn<T[]> | A | null }
export interface WTu<T> { v: T; n?: [WTu<T[]>, string] }
export type MA<T> = { v: T; b?: MB<T[]> };
export type MB<T> = { w: T; a?: MA<T> };
export type MPA<T> = { v: T; b?: Partial<MPB<T[]>> };
export type MPB<T> = { w: T; a?: MPA<T> };
export interface FinDeep { x: Box<Partial<{ i: Box<Box<A>[]> }>> }
export interface Tree<T> { v: T; kids?: Tree<T>[] }
export interface Paged<T> { items: T[]; next?: Paged<T> }
export interface PagedP<T> { items: T[]; next?: Partial<PagedP<T>> }
export interface Sw<K, L> { a: K; b: L; s?: Sw<L, K> }
export interface SwP<K, L> { a: K; b: L; s?: Partial<SwP<L, K>> }
export interface A2<T, U> { b: Partial<B2<T[], U>>; t: T }
export interface B2<P, Q> { a?: A2<Q, Q>; p: P }
export interface A3<T, U> { b: B3<T[], U>; t: T }
export interface B3<P, Q> { a?: Partial<A3<Q, Q>>; p: P }
export interface Wrap<T> { inner: Box<T[]>; w?: Wrap<T> }
export interface WrapP<T> { inner: Partial<Box<T[]>>; w?: Partial<WrapP<T>> }
export interface Lst<T> { head: T; tail?: Lst<T>; boxed: Box<Lst<T>[]> }
export interface LstP<T> { head: T; tail?: Partial<LstP<T>>; boxed: Partial<Box<LstP<T>[]>> }
export interface Resp<T> { data: T; errors?: Resp<string[]> }
export interface RespP<T> { data: T; errors?: Partial<RespP<string[]>> }
export interface Node2<T> { v: T; parent?: Partial<Node2<T>>; kids: Partial<Node2<T>>[] }
export interface Ent<T> { id: T; rel?: Pick<Ent<T>, 'id'>; many?: Omit<Ent<T>, 'many'>[] }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public x1(): X1<string> { return mk(); }
    @Get() @Mount('a') public x1I() { return mk<X1<string>>(); }
    @Get() @Mount('a') public x3(): X3<string> { return mk(); }
    @Get() @Mount('a') public y1(): Y1<string> { return mk(); }
    @Get() @Mount('a') public y1I() { return mk<Y1<string>>(); }
    @Get() @Mount('a') public y3(): Y3<A> { return mk(); }
    @Get() @Mount('a') public wu(): WU<string> { return mk(); }
    @Get() @Mount('a') public wt(): WT<string> { return mk(); }
    @Get() @Mount('a') public wp(): WP<string> { return mk(); }
    @Get() @Mount('a') public wa(): WA<string> { return mk(); }
    @Get() @Mount('a') public wo(): WO<string> { return mk(); }
    @Get() @Mount('a') public wb(): WB<string> { return mk(); }
    @Get() @Mount('a') public wpr(): WPr<string> { return mk(); }
    @Get() @Mount('a') public wun(): WUn<string> { return mk(); }
    @Get() @Mount('a') public wtu(): WTu<string> { return mk(); }
    @Get() @Mount('a') public ma(): MA<string> { return mk(); }
    @Get() @Mount('a') public mb(): MB<string> { return mk(); }
    @Get() @Mount('a') public mpa(): MPA<string> { return mk(); }
    @Get() @Mount('a') public mpb(): MPB<A> { return mk(); }
    @Get() @Mount('a') public finDeep(): FinDeep { return mk(); }
    @Get() @Mount('a') public finDeepI() { return mk<FinDeep>(); }
    @Get() @Mount('a') public box6(): Box<Box<Box<Box<Box<Box<string[]>[]>>>>> { return mk(); }
    @Get() @Mount('a') public box6I() { return mk<Box<Box<Box<Box<Box<Box<A[]>[]>>>>>>(); }
    @Get() @Mount('a') public boxP(): Box<Partial<Box<Partial<Box<Partial<Box<A>>>>>>> { return mk(); }
    @Get() @Mount('a') public tree(): Tree<A> { return mk(); }
    @Get() @Mount('a') public paged(): Paged<A> { return mk(); }
    @Get() @Mount('a') public pagedP(): PagedP<A> { return mk(); }
    @Get() @Mount('a') public pagedPP(): Partial<PagedP<A>> { return mk(); }
    @Get() @Mount('a') public sw(): Sw<string, number> { return mk(); }
    @Get() @Mount('a') public swP(): SwP<string, number> { return mk(); }
    @Get() @Mount('a') public a2(): A2<string, number> { return mk(); }
    @Get() @Mount('a') public a2P(): Partial<A2<string, number>> { return mk(); }
    @Get() @Mount('a') public a3(): A3<string, number> { return mk(); }
    @Get() @Mount('a') public a3P(): Partial<A3<string, number>> { return mk(); }
    @Get() @Mount('a') public wrap(): Wrap<A> { return mk(); }
    @Get() @Mount('a') public wrapP(): WrapP<A> { return mk(); }
    @Get() @Mount('a') public wrapPP(): Partial<WrapP<A>> { return mk(); }
    @Get() @Mount('a') public lst(): Lst<A> { return mk(); }
    @Get() @Mount('a') public lstP(): LstP<A> { return mk(); }
    @Get() @Mount('a') public lstPP(): Partial<LstP<A>> { return mk(); }
    @Get() @Mount('a') public resp(): Resp<A> { return mk(); }
    @Get() @Mount('a') public respP(): RespP<A> { return mk(); }
    @Get() @Mount('a') public respPP(): Partial<RespP<A>> { return mk(); }
    @Get() @Mount('a') public node2(): Node2<A> { return mk(); }
    @Get() @Mount('a') public node2P(): Partial<Node2<A>> { return mk(); }
    @Get() @Mount('a') public ent(): Ent<string> { return mk(); }
    @Get() @Mount('a') public entP(): Partial<Ent<A>> { return mk(); }
}
