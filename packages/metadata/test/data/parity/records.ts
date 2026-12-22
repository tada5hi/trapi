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
export type R3 = Record<string, Record<string, Record<string, A>>>;
export type RA = Record<string, Record<string, A[]>[]>;
export interface H { r: R3; s: RA }
export interface Hp { r: Record<string, Record<string, Record<string, A>>>; s: Record<string, Record<string, A[]>[]> }
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public r3(): R3 { return undefined as any; }
    @Get() @Mount('a') public r3w(): Record<string, Record<string, Record<string, A>>> { return undefined as any; }
    @Get() @Mount('a') public r3i() { return undefined as any as Record<string, Record<string, Record<string, A>>>; }
    @Get() @Mount('a') public rai() { return undefined as any as Record<string, Record<string, A[]>[]>; }
    @Get() @Mount('a') public rau() { return undefined as any as Record<string, Record<string, A | B> | B>; }
    @Get() @Mount('a') public raw(): Record<string, Record<string, A[]>[]> { return undefined as any; }
    @Get() @Mount('a') public async r3p() { return undefined as any as Record<string, Record<string, Record<string, A>>>; }
    @Get() @Mount('a') public r3s() { return undefined as any as Record<string, Record<string, Record<string, string>>>; }
    @Get() @Mount('a') public boxr() { return undefined as any as Record<string, Box<Record<string, Box<A>>>>; }
    @Get() @Mount('a') public hold(): H { return undefined as any; }
    @Get() @Mount('a') public part(): Partial<H> { return undefined as any; }
    @Get() @Mount('a') public partHp(): Partial<Hp> { return undefined as any; }
    @Get() @Mount('a') public omitHp(): Omit<Hp, 's'> { return undefined as any; }
    @Get() @Mount('a') public hp(): Hp { return undefined as any; }
    @Get() @Mount('a') public anon() { return undefined as any as { r: Record<string, Record<string, Record<string, A>>>; s: Record<string, Record<string, A[]>[]> }; }
    @Get() @Mount('a') public idx(): Hp['s'] { return undefined as any; }
    @Get() @Mount('a') public aw(): Awaited<Promise<Record<string, Record<string, A[]>[]>>> { return undefined as any; }
}
