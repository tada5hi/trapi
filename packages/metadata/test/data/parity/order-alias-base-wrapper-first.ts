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
export type Changes<T extends { id: string }> = { changes: Create<T>; by: string };
export interface Audit<T extends { id: string }> extends Changes<T> { at: string }
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public audit(): Audit<User> { return mk(); }
    @Get() @Mount('a') public changes(): Changes<User> { return mk(); }
    @Get() @Mount('a') public create(): Create<User> { return mk(); }
}
