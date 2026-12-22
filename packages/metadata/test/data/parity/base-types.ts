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
export interface Base { x: string; y: number }
export interface LA<T> extends Array<T> { extra: string }
export interface LB<T> extends Array<T[]> { extra: string }
export interface LC<T> extends Array<Box<T>> { extra: string }
// @ts-expect-error -- the own property does not fit the index type of the base; kept as probed.
export interface RA<T> extends Record<string, T> { id: string }
// @ts-expect-error -- the own property does not fit the index type of the base; kept as probed.
export interface RB<T> extends Record<string, T[]> { id: string }
// @ts-expect-error -- the own property does not fit the index type of the base; kept as probed.
export interface RC<T> extends Record<string, Box<T>> { id: string }
export interface OB<T> extends Omit<Base, 'x'> { own: T }
export interface PB<T> extends Partial<Box<T>> { own: string }
export interface PB2<T> extends Partial<Box<T[]>> { own: string }
export interface OB2<T> extends Omit<Box<T[]>, 'z'> { own: string }
export interface PK<T> extends Pick<Box<T>, 'value'> { own: string }
export interface MapB<T> extends Map<string, T[]> { own: string }
export interface PrB<T> extends Promise<T[]> { own: string }
export class Ent<T> { id!: T }
export class Der<T> extends Ent<T[]> { name!: string }
export interface Pg<T> { items: T[] }
export interface UserPage<T> extends Pg<Box<T>> { total: number }
export interface ROA<T> extends ReadonlyArray<Box<T>> { own: string }
export interface Rq<T> extends Required<Box<T | undefined>> { own: string }
export class ErrB<T> extends Error { data!: T }
export interface SetB<T> extends Set<Box<T>> { own: string }
export type Al<T> = Box<T[]>;
export interface AlB<T> extends Al<T> { own: string }
export type Obj<T> = { o: T };
export interface ObB<T> extends Obj<T[]> { own: string }
export interface Tw<T> extends Pg<T[]>, Box<T | null> { own: string }
export type Ident<T> = T;
export interface Wr<T> extends Ident<Box<T[]>> { own: string }
export interface DateB<T> extends Date { v: T }
export interface FnB<T> extends Function { v: T }
export interface U8<T> extends Uint8Array { v: T }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public la(): LA<A> { return mk(); }
    @Get() @Mount('a') public lb(): LB<A> { return mk(); }
    @Get() @Mount('a') public lc(): LC<A> { return mk(); }
    @Get() @Mount('a') public ra(): RA<A> { return mk(); }
    @Get() @Mount('a') public rb(): RB<A> { return mk(); }
    @Get() @Mount('a') public rc(): RC<A> { return mk(); }
    @Get() @Mount('a') public ob(): OB<A> { return mk(); }
    @Get() @Mount('a') public pb(): PB<A> { return mk(); }
    @Get() @Mount('a') public pb2(): PB2<A> { return mk(); }
    @Get() @Mount('a') public ob2(): OB2<A> { return mk(); }
    @Get() @Mount('a') public pk(): PK<A> { return mk(); }
    @Get() @Mount('a') public mapB(): MapB<A> { return mk(); }
    @Get() @Mount('a') public prB(): PrB<A> { return mk(); }
    @Get() @Mount('a') public der(): Der<A> { return mk(); }
    @Get() @Mount('a') public userPage(): UserPage<A> { return mk(); }
    @Get() @Mount('a') public roa(): ROA<A> { return mk(); }
    @Get() @Mount('a') public rq(): Rq<A> { return mk(); }
    @Get() @Mount('a') public errB(): ErrB<A> { return mk(); }
    @Get() @Mount('a') public setB(): SetB<A> { return mk(); }
    @Get() @Mount('a') public alB(): AlB<A> { return mk(); }
    @Get() @Mount('a') public obB(): ObB<A> { return mk(); }
    @Get() @Mount('a') public tw(): Tw<A> { return mk(); }
    @Get() @Mount('a') public wr(): Wr<A> { return mk(); }
    @Get() @Mount('a') public dateB(): DateB<A> { return mk(); }
    @Get() @Mount('a') public fnB(): FnB<A> { return mk(); }
    @Get() @Mount('a') public u8(): U8<A> { return mk(); }
    @Get() @Mount('a') public holder(): { h: LB<A>; i: RB<A>; j: MapB<A> } { return mk(); }
}
