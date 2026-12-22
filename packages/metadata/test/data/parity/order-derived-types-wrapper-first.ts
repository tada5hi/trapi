/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface S { id: string; theme: string }
export interface Resp<T> { data: T; part?: Partial<T> }
export type Create<T extends { id: string }> = Omit<T, 'id'>;
export type Update<T> = Partial<T>;
export type Changes<T extends { id: string }> = { changes: Create<T>; by: string };
export type ChangesAlias<T extends { id: string }> = Changes<T>;
export type Both<T extends { id: string }> = Changes<T> & { update: Update<T> };
export interface Holder<T extends { id: string }> { held: Create<T>; one: T }
export type PartHolder<T extends { id: string }> = Partial<Holder<T>>;
export interface Root<T extends { id: string }> { input: Create<T>; key: keyof T; same: T }
export interface Mid<T extends { id: string }> extends Root<T> { mid: Update<T> }
export class ClassBase<T extends { id: string }> { public input!: Create<T>; public update?: Update<T> }
export interface E0 { id: string; name: string; e0?: number }
export interface E1 { id: string; name: string; e1?: number }
export interface E2 { id: string; name: string; e2?: number }
export interface E3 { id: string; name: string; e3?: number }
export interface E4 { id: string; name: string; e4?: number }
export interface E5 { id: string; name: string; e5?: number }
export interface E6 { id: string; name: string; e6?: number }
export interface E7 { id: string; name: string; e7?: number }
export interface E8 { id: string; name: string; e8?: number }
export interface E9 { id: string; name: string; e9?: number }
export interface E10 { id: string; name: string; e10?: number }
export interface E11 { id: string; name: string; e11?: number }
export interface ViaAlias<T extends { id: string }> extends ChangesAlias<T> { at: string }
export interface ViaBoth<T extends { id: string }> extends Both<T> { at: string }
export interface ViaPartial<T extends { id: string }> extends Partial<Holder<T>> { at: string }
export interface ViaPartialAlias<T extends { id: string }> extends PartHolder<T> { at: string }
export interface PartialOverride<T extends { id: string }> extends Partial<Holder<T>> { held?: Omit<T, 'id'> & { x: string } }
export interface DeepOverride<T extends { id: string }> extends Mid<T> { input: Omit<T, 'id'> & { x: string }; same: T & { y: string } }
export interface AliasOverride<T extends { id: string }> extends Changes<T> { changes: Omit<T, 'id'> & { x: string } }
export class ClassOverride<T extends { id: string }> extends ClassBase<T> { declare public input: Omit<T, 'id'> & { x: string } }
export interface BuiltOverride<T extends { id: string }> extends Resp<Resp<T>> { part?: { data: T } }
export interface PlainOrCreate<T extends { id: string }> { r: Resp<T> | Resp<Create<T>>; two?: Update<T> | Create<T> | null }
export interface TwoPartials<T extends { id: string }, U> { p: Partial<T> | Partial<U>; r?: Resp<T> | Resp<U> }
export interface TwoPicks<T extends { id: string; name: string }> { p: Pick<T, 'id'> | Pick<T, 'name'>; r: Resp<Pick<T, 'id'>> | Resp<Pick<T, 'name'>> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public w0(): ViaAlias<E0> { return mk(); }
    @Get() @Mount('a') public w1(): ViaBoth<E1> { return mk(); }
    @Get() @Mount('a') public w2(): ViaPartial<E2> { return mk(); }
    @Get() @Mount('a') public w3(): ViaPartialAlias<E3> { return mk(); }
    @Get() @Mount('a') public w4(): PartialOverride<E4> { return mk(); }
    @Get() @Mount('a') public w5(): DeepOverride<E5> { return mk(); }
    @Get() @Mount('a') public w6(): AliasOverride<E6> { return mk(); }
    @Get() @Mount('a') public w7(): ClassOverride<E7> { return mk(); }
    @Get() @Mount('a') public w8(): BuiltOverride<E8> { return mk(); }
    @Get() @Mount('a') public w9(): PlainOrCreate<E9> { return mk(); }
    @Get() @Mount('a') public w10(): TwoPartials<E10, S> { return mk(); }
    @Get() @Mount('a') public w11(): TwoPicks<E11> { return mk(); }
    @Get() @Mount('a') public create0(): Create<E0> { return mk(); }
    @Get() @Mount('a') public resp0(): Resp<E0> { return mk(); }
    @Get() @Mount('a') public create1(): Create<E1> { return mk(); }
    @Get() @Mount('a') public resp1(): Resp<E1> { return mk(); }
    @Get() @Mount('a') public create2(): Create<E2> { return mk(); }
    @Get() @Mount('a') public resp2(): Resp<E2> { return mk(); }
    @Get() @Mount('a') public create3(): Create<E3> { return mk(); }
    @Get() @Mount('a') public resp3(): Resp<E3> { return mk(); }
    @Get() @Mount('a') public create4(): Create<E4> { return mk(); }
    @Get() @Mount('a') public resp4(): Resp<E4> { return mk(); }
    @Get() @Mount('a') public create5(): Create<E5> { return mk(); }
    @Get() @Mount('a') public resp5(): Resp<E5> { return mk(); }
    @Get() @Mount('a') public create6(): Create<E6> { return mk(); }
    @Get() @Mount('a') public resp6(): Resp<E6> { return mk(); }
    @Get() @Mount('a') public create7(): Create<E7> { return mk(); }
    @Get() @Mount('a') public resp7(): Resp<E7> { return mk(); }
    @Get() @Mount('a') public create8(): Create<E8> { return mk(); }
    @Get() @Mount('a') public resp8(): Resp<E8> { return mk(); }
    @Get() @Mount('a') public create9(): Create<E9> { return mk(); }
    @Get() @Mount('a') public resp9(): Resp<E9> { return mk(); }
    @Get() @Mount('a') public create10(): Create<E10> { return mk(); }
    @Get() @Mount('a') public resp10(): Resp<E10> { return mk(); }
    @Get() @Mount('a') public create11(): Create<E11> { return mk(); }
    @Get() @Mount('a') public resp11(): Resp<E11> { return mk(); }
    @Get() @Mount('a') public mid(): Mid<E5> { return mk(); }
    @Get() @Mount('a') public base(): Changes<E6> { return mk(); }
    @Get() @Mount('a') public classBase(): ClassBase<E7> { return mk(); }
    @Get() @Mount('a') public nested(): Resp<Resp<E8>> { return mk(); }
    @Get() @Mount('a') public pickId(): Resp<Pick<E11, 'id'>> { return mk(); }
}
