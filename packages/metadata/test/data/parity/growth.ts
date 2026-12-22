/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface A { a: string }
export interface B { b: number }
export interface Box<T> { v: T }
export interface Mid<T> { m: T; n: GN<T> }
export interface GN<T> { v: T; child?: Partial<Mid<T[]>> }
export interface M2<T> { m: T; n?: Partial<G2<T[]>> }
export interface G2<T> { v: T; child?: Partial<M2<T[]>> }
export interface Alt<T> { v: T; child?: Partial<Alt2<T[]>> }
export interface Alt2<T> { v: T; child?: Required<Alt<T[]>> }
export interface ArrArg<T> { v: T; child?: Partial<{ x: ArrArg<T[]> }> }
export interface ObjArg<T> { v: T; child?: Partial<{ x: Partial<ObjArg<T[]>> }> }
export interface Lt<T> { v: T; c?: Pick<Lt<T[]>, 'v' | 'c'> }
export interface Uni<T> { v: T; c?: Partial<Uni<T[]> | A> }
export interface Rec<T> { v: T; c?: Record<string, Partial<Rec<T[]>>> }
export interface Inter<T> { v: T; c?: Partial<Inter<T[]> & A> }
export type My<T> = { [K in keyof T]?: T[K] };
export interface MyN<T> { v: T; c?: My<MyN<T[]>> }
export interface Arr<T> { v: T; c?: Partial<Arr<T[]>>[] }
export interface HA { inner?: Partial<Box<B>>; a: string }
export interface Nest { x: Partial<Box<Partial<Box<A>>>> }
export interface Nest2 { x: Partial<Box<HA>> }
export interface Inl { x: Partial<Box<{ y: Partial<Box<B>> }>> }
export interface PP { p: Partial<Box<A>>; q: Partial<Box<B>> }
export interface Rr { p: Record<string, Record<string, A>>; q: Partial<Record<string, Partial<Record<string, B>>>> }
export interface Pk { p: Pick<Box<Pick<Box<A>, 'v'>>, 'v'> }
export type Env<T> = { data: T; meta: string };
export interface Ee { e: Partial<Env<Partial<Env<A>>>> }
export interface Tw { l: Partial<Box<A>>; }
export interface Deep3 { d: Partial<{ i: Partial<{ j: A }> }> }
const w = <T>(v: T) => ({ v } as Partial<Box<T>>);
const e = <T>(v: T): Env<T> => ({ data: v, meta: '' });
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public gn(): GN<string> { return undefined as any; }
    @Get() @Mount('a') public g2(): G2<string> { return undefined as any; }
    @Get() @Mount('a') public alt(): Alt<string> { return undefined as any; }
    @Get() @Mount('a') public arrArg(): ArrArg<string> { return undefined as any; }
    @Get() @Mount('a') public objArg(): ObjArg<string> { return undefined as any; }
    @Get() @Mount('a') public lt(): Lt<string> { return undefined as any; }
    @Get() @Mount('a') public uni(): Uni<string> { return undefined as any; }
    @Get() @Mount('a') public rec(): Rec<string> { return undefined as any; }
    @Get() @Mount('a') public inter(): Inter<string> { return undefined as any; }
    @Get() @Mount('a') public myN(): MyN<string> { return undefined as any; }
    @Get() @Mount('a') public arr(): Arr<string> { return undefined as any; }
    @Get() @Mount('a') public nest(): Nest { return undefined as any; }
    @Get() @Mount('a') public nest2(): Nest2 { return undefined as any; }
    @Get() @Mount('a') public inl(): Inl { return undefined as any; }
    @Get() @Mount('a') public pp(): PP { return undefined as any; }
    @Get() @Mount('a') public rr(): Rr { return undefined as any; }
    @Get() @Mount('a') public pk(): Pk { return undefined as any; }
    @Get() @Mount('a') public ee(): Ee { return undefined as any; }
    @Get() @Mount('a') public deep3(): Deep3 { return undefined as any; }
    @Get() @Mount('a') public topNest(): Partial<Box<Partial<Box<A>>>> { return undefined as any; }
    @Get() @Mount('a') public impl() { return w(w({ a: 's' } as A)); }
    @Get() @Mount('a') public implP() { return undefined as any as Partial<Box<Partial<Box<A>>>>; }
    @Get() @Mount('a') public implPk() { return undefined as any as Pick<Box<Pick<Box<A>, 'v'>>, 'v'>; }
    @Get() @Mount('a') public implRec() { return undefined as any as Record<string, Record<string, A>>; }
    @Get() @Mount('a') public implHA() { return undefined as any as Partial<HA>; }
    @Get() @Mount('a') public implE() { return e(e({ a: 's' } as A)); }
}
