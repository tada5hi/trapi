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
export interface BaseDto<T extends { id: string }> { input: Create<T>; at: string }
export interface StrictDto<T extends { id: string }> extends BaseDto<T> { input: Required<Omit<T, 'id'>> }
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public strict(): StrictDto<User> { return mk(); }
    @Get() @Mount('a') public create(): Create<User> { return mk(); }
    @Get() @Mount('a') public baseDto(): BaseDto<User> { return mk(); }
}
