/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface U { n: string }
export interface V { m: number }
export interface Wrapper<T> { value: T }
export interface Pair<A, B> { a: A; b: B }
export declare function wrap<T>(): Wrapper<T>;
export declare function pair<A, B>(): Pair<A, B>;
export class Outer<T> { inner = wrap<Wrapper<T>>(); }
export class Swap<A, B> { inner = pair<B, A>(); }
export class Lit<T> { inner = wrap<{ T: T, s: 'T' }>(); }
export declare function mkOuter(): Outer<U>;
export declare function mkSwap(): Swap<U, V>;
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public outer(): Outer<U> { return undefined as any; }
    @Get() @Mount('b') public swap(): Swap<U, V> { return undefined as any; }
    @Get() @Mount('c') public outerI() { return mkOuter(); }
    @Get() @Mount('d') public swapI() { return mkSwap(); }
    @Get() @Mount('e') public outerV(): Outer<V> { return undefined as any; }
    @Get() @Mount('f') public lit(): Lit<U> { return undefined as any; }
}
