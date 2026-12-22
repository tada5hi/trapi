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
export class NotFound extends Error { code!: string }
export class HttpErr<T> extends Error { data!: T }
export interface AList extends Array<A> { extra: string }
export interface TList<T> extends Array<T> { extra: string }
export class Coll<T> extends Array<T> { extra!: string }
export class MyMap extends Map<string, A> { extra!: string }
export class GMap<T> extends Map<string, T> { extra!: string }
export interface Env<T> { data: T; error?: HttpErr<T> }
export class Buf extends Uint8Array { extra!: string }
export interface Fn<T> extends Function { v: T }
export interface NFn extends Function { v: string }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public notFound(): NotFound { return mk(); }
    @Get() @Mount('a') public httpErr(): HttpErr<A> { return mk(); }
    @Get() @Mount('a') public aList(): AList { return mk(); }
    @Get() @Mount('a') public tList(): TList<A> { return mk(); }
    @Get() @Mount('a') public coll(): Coll<A> { return mk(); }
    @Get() @Mount('a') public myMap(): MyMap { return mk(); }
    @Get() @Mount('a') public gMap(): GMap<A> { return mk(); }
    @Get() @Mount('a') public env(): Env<A> { return mk(); }
    @Get() @Mount('a') public buf(): Buf { return mk(); }
    @Get() @Mount('a') public fn(): Fn<A> { return mk(); }
    @Get() @Mount('a') public nFn(): NFn { return mk(); }
    @Get() @Mount('a') public union(): A | HttpErr<string> { return mk(); }
}
