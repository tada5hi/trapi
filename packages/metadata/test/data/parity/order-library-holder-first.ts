/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
import type { Grow } from './growlib';
export interface A { a: string }
export interface Holder { deep: { a: { b: { c: { d: { e: { f: Grow<A> } } } } } } }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public holder(): Holder { return mk(); }
    @Get() @Mount('a') public grow(): Grow<A> { return mk(); }
}
