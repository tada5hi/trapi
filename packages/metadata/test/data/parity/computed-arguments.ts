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
export interface Wr<V> { value: V }
export type BoxA<T> = { value: T };
export interface O1<T> { b: Box<Partial<T>> }
// @ts-expect-error -- Probed as written: `T` is not known to have the key.
export interface O2<T> { b: Box<Pick<T, 'a'>> }
export interface O3<T> { b: Box<keyof T> }
export interface O4<T extends { a: unknown }> { b: Box<T['a']> }
export interface O5<T> { b: Box<Omit<T, 'a'>> }
export interface O6<T> { b: Box<Awaited<T>> }
export interface O7<T> { b: Box<NonNullable<T>> }
export interface O8<T> { b: Box<T extends string ? 1 : 2> }
export interface O9<T> { b: Box<{ [K in keyof T]: T[K][] }> }
export interface O10<T> { b: Box<Required<T>[]> }
export interface O11<T> { b: Wr<Partial<T>> }
export interface O12<T> { b: BoxA<Partial<T>> }
export interface O13<T> { b: Box<Readonly<T>> }
export interface O14<T> { b: Box<Record<string, Partial<T>>> }
export interface O15<T> { b: Box<Exclude<T, null>> }
export interface O16<T> { b: Box<Array<T>>; c: Box<Promise<T>>; d: Box<Box<T>>; e: Box<[T, string]>; f: Box<T & { z: 1 }> }
export interface O17<T> { b: Partial<Box<Partial<T>>> }
export interface O18<T, U> { b: Box<T | U>; c: Box<Record<keyof T & string, U>> }
export interface Base<T> { base: T }
export interface D1<T> extends Base<Partial<T>> { own: T }
export type Al<T> = Box<Partial<T>>;
export interface Lst<T> { items: T[]; first: Box<T> }
// @ts-expect-error -- Probed as written: `T` is not known to have the key.
export interface Api<T> { list: Lst<Partial<T>>; one: Box<Pick<T, 'a'>>; page: Box<T[]> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public o1(): O1<A> { return mk(); }
    @Get() @Mount('a') public o1I() { return mk<O1<A>>(); }
    @Get() @Mount('a') public o2(): O2<A> { return mk(); }
    @Get() @Mount('a') public o3(): O3<A> { return mk(); }
    @Get() @Mount('a') public o4(): O4<A> { return mk(); }
    @Get() @Mount('a') public o5(): O5<A> { return mk(); }
    @Get() @Mount('a') public o6(): O6<Promise<A>> { return mk(); }
    @Get() @Mount('a') public o7(): O7<A | null> { return mk(); }
    @Get() @Mount('a') public o8(): O8<string> { return mk(); }
    @Get() @Mount('a') public o9(): O9<A> { return mk(); }
    @Get() @Mount('a') public o10(): O10<A> { return mk(); }
    @Get() @Mount('a') public o11(): O11<A> { return mk(); }
    @Get() @Mount('a') public o12(): O12<A> { return mk(); }
    @Get() @Mount('a') public o13(): O13<A> { return mk(); }
    @Get() @Mount('a') public o14(): O14<A> { return mk(); }
    @Get() @Mount('a') public o15(): O15<A | null> { return mk(); }
    @Get() @Mount('a') public o16(): O16<A> { return mk(); }
    @Get() @Mount('a') public o17(): O17<A> { return mk(); }
    @Get() @Mount('a') public o18(): O18<A, string> { return mk(); }
    @Get() @Mount('a') public d1(): D1<A> { return mk(); }
    @Get() @Mount('a') public al(): Al<A> { return mk(); }
    @Get() @Mount('a') public api(): Api<A> { return mk(); }
    @Get() @Mount('a') public apiI() { return mk<Api<A>>(); }
}
