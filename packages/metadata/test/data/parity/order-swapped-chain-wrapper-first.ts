/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface User { id: string; name: string; age?: number }
export type Create<T extends { id: string }> = Omit<T, 'id'>;
declare function mk<T>(): T;
export interface S { id: string; theme: string }
export interface Input<T extends { id: string }> { data: Create<T> }
export interface Two<A extends { id: string }, B extends { id: string }> extends Input<B> { first: A }
export interface Swap<A extends { id: string }, B extends { id: string }> extends Two<B, A> { s: string }
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public w(): Swap<User, S> { return mk(); }
    @Get() @Mount('a') public inS(): Input<S> { return mk(); }
    @Get() @Mount('a') public inU(): Input<User> { return mk(); }
    @Get() @Mount('a') public create(): Create<User> { return mk(); }
    @Get() @Mount('a') public createS(): Create<S> { return mk(); }
}
