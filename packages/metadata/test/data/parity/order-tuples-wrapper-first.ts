/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export type Create<T extends { id: string }> = Omit<T, 'id'>;
export type Update<T> = Partial<T>;
export interface Resp<T> { data: T; error?: string }
export interface Rich<T> { data: T; patch?: Partial<T> }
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
export interface OptionalNamed<T extends { id: string }> { change?: [before: Update<T>, after: Update<T>] }
export interface OptionalPlain<T extends { id: string }> { r?: [Create<T>, number] }
export interface UnionLengths<T extends { id: string }> { r: [Create<T>, Update<T>] | [Update<T>] }
export interface UnionSame<T extends { id: string }> { r: [Create<T>, 'a'] | [Update<T>, 'b'] | null }
export interface OptionalRich<T extends { id: string }> { pair?: [Rich<T>, Rich<T>] }
export interface Required<T extends { id: string }> { pair: [Create<T>, number] }
export interface ReadonlyPair<T extends { id: string }> { pair?: readonly [Create<T>, Rich<T>] }
export interface OptionalElement<T extends { id: string }> { pair: [before: Rich<T>, after?: Create<T>] }
export interface RestElement<T extends { id: string }> { list: [first: Rich<T>, ...rest: Create<T>[]] }
export interface TupleArray<T extends { id: string }> { pairs?: [Create<T>, Update<T>][] }
export interface InArgument<T extends { id: string }> { page?: Resp<[Create<T>, Update<T>]> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public w0(): OptionalNamed<E0> { return mk(); }
    @Get() @Mount('a') public w1(): OptionalPlain<E1> { return mk(); }
    @Get() @Mount('a') public w2(): UnionLengths<E2> { return mk(); }
    @Get() @Mount('a') public w3(): UnionSame<E3> { return mk(); }
    @Get() @Mount('a') public w4(): OptionalRich<E4> { return mk(); }
    @Get() @Mount('a') public w5(): Required<E5> { return mk(); }
    @Get() @Mount('a') public w6(): ReadonlyPair<E6> { return mk(); }
    @Get() @Mount('a') public w7(): OptionalElement<E7> { return mk(); }
    @Get() @Mount('a') public w8(): RestElement<E8> { return mk(); }
    @Get() @Mount('a') public w9(): TupleArray<E9> { return mk(); }
    @Get() @Mount('a') public w10(): InArgument<E10> { return mk(); }
    @Get() @Mount('a') public create0(): Create<E0> { return mk(); }
    @Get() @Mount('a') public update0(): Update<E0> { return mk(); }
    @Get() @Mount('a') public rich0(): Rich<E0> { return mk(); }
    @Get() @Mount('a') public create1(): Create<E1> { return mk(); }
    @Get() @Mount('a') public update1(): Update<E1> { return mk(); }
    @Get() @Mount('a') public rich1(): Rich<E1> { return mk(); }
    @Get() @Mount('a') public create2(): Create<E2> { return mk(); }
    @Get() @Mount('a') public update2(): Update<E2> { return mk(); }
    @Get() @Mount('a') public rich2(): Rich<E2> { return mk(); }
    @Get() @Mount('a') public create3(): Create<E3> { return mk(); }
    @Get() @Mount('a') public update3(): Update<E3> { return mk(); }
    @Get() @Mount('a') public rich3(): Rich<E3> { return mk(); }
    @Get() @Mount('a') public create4(): Create<E4> { return mk(); }
    @Get() @Mount('a') public update4(): Update<E4> { return mk(); }
    @Get() @Mount('a') public rich4(): Rich<E4> { return mk(); }
    @Get() @Mount('a') public create5(): Create<E5> { return mk(); }
    @Get() @Mount('a') public update5(): Update<E5> { return mk(); }
    @Get() @Mount('a') public rich5(): Rich<E5> { return mk(); }
    @Get() @Mount('a') public create6(): Create<E6> { return mk(); }
    @Get() @Mount('a') public update6(): Update<E6> { return mk(); }
    @Get() @Mount('a') public rich6(): Rich<E6> { return mk(); }
    @Get() @Mount('a') public create7(): Create<E7> { return mk(); }
    @Get() @Mount('a') public update7(): Update<E7> { return mk(); }
    @Get() @Mount('a') public rich7(): Rich<E7> { return mk(); }
    @Get() @Mount('a') public create8(): Create<E8> { return mk(); }
    @Get() @Mount('a') public update8(): Update<E8> { return mk(); }
    @Get() @Mount('a') public rich8(): Rich<E8> { return mk(); }
    @Get() @Mount('a') public create9(): Create<E9> { return mk(); }
    @Get() @Mount('a') public update9(): Update<E9> { return mk(); }
    @Get() @Mount('a') public rich9(): Rich<E9> { return mk(); }
    @Get() @Mount('a') public create10(): Create<E10> { return mk(); }
    @Get() @Mount('a') public update10(): Update<E10> { return mk(); }
    @Get() @Mount('a') public rich10(): Rich<E10> { return mk(); }
}
