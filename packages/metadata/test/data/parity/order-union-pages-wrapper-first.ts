/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface User { id: string; name: string; email?: string; age?: number }
export interface Page<T> { items: T[]; total: number }
export type Create<T extends { id: string }> = Omit<T, 'id'>;
export type Update<T> = Partial<T>;
export interface Bulk<T extends { id: string }> { upsert: Page<Create<T>> | Page<Update<T>> | null }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public bulk(): Bulk<User> { return mk(); }
    @Get() @Mount('a') public pageC(): Page<Create<User>> { return mk(); }
    @Get() @Mount('a') public create(): Create<User> { return mk(); }
}
