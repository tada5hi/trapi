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
// Growth through two other generics, wrapped in a named type.
export interface T1<T> { a: T2<T>; v: T }
export interface T2<T> { b: T3<T> }
export interface T3<T> { c?: T1<Box<T>> }
// Growth through a wrapper around the reference.
export interface GRo<T> { v: T; n?: ReadonlyArray<GRo<T[]>> }
export interface GRec<T> { v: T; n?: Record<string, GRec<T[]>> }
export interface GUn<T> { v: T; n?: GUn<T | string[]> }
export interface GTup<T> { v: T; n?: GTup<[T, number]> }
export interface GFn<T> { v: T; n?: GFn<(value: T) => void> }
// Growth in one of two type parameters, the other one passed on or swapped.
export interface GTwo<K, V> { k: K; v: V; n?: GTwo<V, K[]> }
// Mutual generic aliases.
export type QA<T> = { v: T } & { b?: QB<[T]> };
export type QB<T> = QA<T> | null;
// Growth through a type argument of another generic.
export interface H<U> { u: U }
export interface GH<T> { v: T; n?: H<GH<T[]>> }
// Growth through a base type.
export interface Wrap<U> { inner?: U }
export interface GExt<T> extends Wrap<GExt<T[]>> { v: T }
// Growth of a generic of a dependency through a local one, and back.
export interface GLib<T> { v: T; n?: LibBox<Grow<GLib<T>>> }
// Growth without a property of the type parameter.
export interface GBare<T> { n?: GBare<T[]> }
export interface GBareO<T> { n?: GBareO<{ x: T }> }
// Growth that only the checker sees.
export type Wider<T> = T extends string ? T[] : { w: T };
export interface GCond<T> { v: T; n?: GCond<Wider<T>> }
// Growth through the default of a type parameter.
export interface GDef<T, U = T[]> { u: U; n?: GDef<U> }
// A generic class.
export class GClass<T> { public v!: T; public n?: GClass<T[]>; }

// Finite: several instantiations of one generic in its own body.
export interface Multi<T> { v: T; a?: Multi<string>; b?: Multi<number>; c?: Multi<boolean>; d?: Multi<string[]>; e?: Multi<string[][]> }
// Finite: the type parameters rotate.
export interface Rot<T, U, V> { t: T; next?: Rot<U, V, T> }
export interface RotN<T, U, V> { t: T; next?: RotN<U, V, T[]>; }
// Finite: the type parameters are projected.
export interface Proj<T, U, V> { t: T; next?: Proj<U, V, V> }
// Finite: a model in a page of a model in a page.
export interface Page<T> { items: T[]; total: number }
export interface Org { users: Page<User> }
export interface User { posts: Page<Post>; friends?: Page<User[]> }
export interface Post { comments: Page<Comment> }
export interface Comment { text: string; replies?: Page<Comment[][]> }
// Finite: a built type argument that ends in a fixed instantiation.
export interface Res<T> { data: T; errors?: Res<string[]> }
export interface Lift<T> { v: T; up?: Fixed<T[]> }
export interface Fixed<T> { w: T; down?: Lift<number> }
// Finite: nested deep.
export interface Deep { b: Box<Box<Box<Box<Box<Box<Box<A>>>>>>> }
// Finite: a base type with a built type argument.
export interface Base<T> { items: T; first?: Base<string> }
export interface Derived<T> extends Base<T[]> { extra: T }
export interface Outer<T> { list: Box<T[]>; opt: Box<T | null>; rec: Box<Record<string, T>>; lit: Box<{ x: T }> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public t1(): T1<string> { return mk(); }
    @Get() @Mount('a') public gRo(): GRo<string> { return mk(); }
    @Get() @Mount('a') public gRec(): GRec<string> { return mk(); }
    @Get() @Mount('a') public gUn(): GUn<string> { return mk(); }
    @Get() @Mount('a') public gTup(): GTup<string> { return mk(); }
    @Get() @Mount('a') public gFn(): GFn<string> { return mk(); }
    @Get() @Mount('a') public gTwo(): GTwo<string, A> { return mk(); }
    @Get() @Mount('a') public qa(): QA<string> { return mk(); }
    @Get() @Mount('a') public qb(): QB<A> { return mk(); }
    @Get() @Mount('a') public gh(): GH<string> { return mk(); }
    @Get() @Mount('a') public gExt(): GExt<string> { return mk(); }
    @Get() @Mount('a') public gLib(): GLib<string> { return mk(); }
    @Get() @Mount('a') public gBare(): GBare<string> { return mk(); }
    @Get() @Mount('a') public gBareO(): GBareO<string> { return mk(); }
    @Get() @Mount('a') public gCond(): GCond<string> { return mk(); }
    @Get() @Mount('a') public gDef(): GDef<string> { return mk(); }
    @Get() @Mount('a') public gClass(): GClass<string> { return mk(); }
    @Get() @Mount('a') public gClassI() { return mk<GClass<A>>(); }
    @Get() @Mount('a') public rotN(): RotN<string, number, A> { return mk(); }
    @Get() @Mount('a') public multi(): Multi<A> { return mk(); }
    @Get() @Mount('a') public multiI() { return mk<Multi<A>>(); }
    @Get() @Mount('a') public rot(): Rot<string, number, A> { return mk(); }
    @Get() @Mount('a') public rotP(): Partial<Rot<string, number, A>> { return mk(); }
    @Get() @Mount('a') public proj(): Proj<A, string, number[]> { return mk(); }
    @Get() @Mount('a') public org(): Org { return mk(); }
    @Get() @Mount('a') public orgI() { return mk<Org>(); }
    @Get() @Mount('a') public page(): Page<Org[]> { return mk(); }
    @Get() @Mount('a') public res(): Res<A> { return mk(); }
    @Get() @Mount('a') public lift(): Lift<string> { return mk(); }
    @Get() @Mount('a') public deep(): Deep { return mk(); }
    @Get() @Mount('a') public derived(): Derived<A> { return mk(); }
    @Get() @Mount('a') public outer(): Outer<A> { return mk(); }
    @Get() @Mount('a') public outerI() { return mk<Outer<A[]>>(); }
}
