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
export type Create<T extends A> = Omit<T, 'a'>;
export type Update<T> = Partial<T>;
export interface Crud<T extends A> { create: Create<T>; update: Update<T>; read: T; list: Box<T[]> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public crud(): Crud<A> { return mk(); }
    @Get() @Mount('a') public create(): Create<A> { return mk(); }
    @Get() @Mount('a') public update(): Update<A> { return mk(); }
}
