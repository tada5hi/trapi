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
export namespace V1 { export interface Item { a: string } }
export namespace V2 { export interface Item { b: number } export namespace Deep { export interface Item { c: boolean } } }
declare function make<T>(): T;
const Visibility = class { id!: string; private count = 0; protected flag!: boolean; #secret = 1; constructor(public name: string, private token: string) {} };
class Named { id!: string; #secret = 1; }
const Anonymous = class { id = 1; label!: string; self?: A };
// Not exported: a class without a name that has private members can not be
// part of a declaration file.
@Controller() @Mount('x')
class C {
    @Get() @Mount('a') public pick(): Pick<Box<string>, 'v'>['v'] { return undefined as any; }
    @Get() @Mount('a') public pickModel(): Partial<Box<A>>['v'] { return undefined as any; }
    @Get() @Mount('a') public anonymous() { return new Anonymous(); }
    @Get() @Mount('a') public visibility() { return new Visibility('', ''); }
    @Get() @Mount('a') public namedVisibility(): Named { return undefined as any; }
    @Get() @Mount('a') public anonymousList() { return [new Anonymous()]; }
    @Get() @Mount('a') public first() { return make<V1.Item>(); }
    @Get() @Mount('a') public second() { return make<V2.Item>(); }
    @Get() @Mount('a') public deep() { return make<V2.Deep.Item>(); }
    @Get() @Mount('a') public written(): V1.Item { return undefined as any; }
    @Get() @Mount('a') public boxed() { return make<Box<V2.Item>>(); }
    @Get() @Mount('a') public boxedFirst() { return make<Box<V1.Item>>(); }
    @Get() @Mount('a') public boxedDeep() { return make<Box<{ item: V2.Deep.Item }[]>>(); }
    @Get() @Mount('a') public nested(): Partial<Box<Partial<Box<Partial<Box<A>>>>>> { return undefined as any; }
}
