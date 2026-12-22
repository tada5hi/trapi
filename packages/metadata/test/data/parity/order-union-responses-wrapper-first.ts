/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface User { id: string; name: string; age?: number }
export interface Resp<T> { data: T; error?: string }
export type Create<T extends { id: string }> = Omit<T, 'id'>;
export type Update<T> = Partial<T>;
declare function mk<T>(): T;
export interface W<T extends { id: string }> { r: Resp<Create<T>> | Resp<Update<T>> }
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public w(): W<User> { return mk(); }
    @Get() @Mount('a') public create(): Create<User> { return mk(); }
    @Get() @Mount('a') public update(): Update<User> { return mk(); }
    @Get() @Mount('a') public rc(): Resp<Create<User>> { return mk(); }
}
