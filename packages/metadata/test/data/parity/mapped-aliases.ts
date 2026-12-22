/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface A { a: string }
export interface Box<T> { v: T }
export type Opt<T> = { [K in keyof T]?: T[K] };
export type DP<T> = { [K in keyof T]?: DP<T[K]> };
export type DC<T> = T extends object ? { [K in keyof T]?: DC<T[K]> } : T;
export type Ser<T> = T extends Date ? string : T extends object ? { [K in keyof T]: Ser<T[K]> } : T;
export interface BB { b: Box<Box<A>> }
export type OO = Opt<Box<Opt<Box<A>>>>;
export type CC<T> = T extends string ? { s: T } : { o: T };
export type Lit<T> = { l: T };
export interface Pg<T> { data: Partial<Box<T>>[]; next?: Partial<Pg<T>> }
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public oo(): OO { return undefined as any; }
    @Get() @Mount('a') public oow(): Opt<Box<Opt<Box<A>>>> { return undefined as any; }
    @Get() @Mount('a') public ooi() { return undefined as any as Opt<Box<Opt<Box<A>>>>; }
    @Get() @Mount('a') public dp(): DP<Box<Box<A>>> { return undefined as any; }
    @Get() @Mount('a') public dpi() { return undefined as any as DP<Box<Box<A>>>; }
    @Get() @Mount('a') public dc(): DC<Box<Box<A>>> { return undefined as any; }
    @Get() @Mount('a') public dci() { return undefined as any as DC<Box<Box<A>>>; }
    @Get() @Mount('a') public ser(): Ser<BB> { return undefined as any; }
    @Get() @Mount('a') public cc(): CC<Box<CC<Box<A>>>> { return undefined as any; }
    @Get() @Mount('a') public cci() { return undefined as any as CC<Box<CC<Box<A>>>>; }
    @Get() @Mount('a') public lit(): Lit<Box<Lit<Box<A>>>> { return undefined as any; }
    @Get() @Mount('a') public pLit(): Partial<Lit<Box<Partial<Lit<Box<A>>>>>> { return undefined as any; }
    @Get() @Mount('a') public nn(): NonNullable<Box<NonNullable<Box<A>>>> { return undefined as any; }
    @Get() @Mount('a') public pg(): Pg<A> { return undefined as any; }
    @Get() @Mount('a') public reqd(): Readonly<Box<Readonly<Box<A>>>> { return undefined as any; }
}
