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
export interface Rel<A extends { id: string }, B extends { id: string }> { left: A; input: Create<B> }
export interface Inverse<A extends { id: string }, B extends { id: string }> extends Rel<B, A> { note: string }
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public inv(): Inverse<User, S> { return mk(); }
    @Get() @Mount('a') public rel(): Rel<S, User> { return mk(); }
    @Get() @Mount('a') public rel2(): Rel<User, S> { return mk(); }
    @Get() @Mount('a') public create(): Create<User> { return mk(); }
    @Get() @Mount('a') public createS(): Create<S> { return mk(); }
}
