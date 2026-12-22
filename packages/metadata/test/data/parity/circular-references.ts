/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export interface Page<T> { items: T[]; total: number }
export interface Resp<T> { data: T; error?: string }
export interface User { id: string; name: string; posts: Page<Post> }
export interface Post { id: string; title: string; author?: Partial<User> }
export interface User2 { id: string; posts: Page<Post2>; draft?: Partial<Post2> }
export interface Post2 { id: string; authors: Page<User2>; draft?: Partial<User2> }
export interface Cat { id: string; sub: Page<Cat>; parent?: Partial<Cat> }
export interface Org { id: string; teams: Page<Team>; }
export interface Team { id: string; org?: Pick<Org, 'id' | 'teams'>; members: Page<Member> }
export interface Member { id: string; team?: Omit<Team, 'id'> }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public user(): User { return mk(); }
    @Get() @Mount('a') public post(): Post { return mk(); }
    @Get() @Mount('a') public pageUser(): Page<User> { return mk(); }
    @Get() @Mount('a') public pagePost(): Page<Post> { return mk(); }
    @Get() @Mount('a') public user2(): User2 { return mk(); }
    @Get() @Mount('a') public cat(): Cat { return mk(); }
    @Get() @Mount('a') public org(): Org { return mk(); }
    @Get() @Mount('a') public member(): Member { return mk(); }
    @Get() @Mount('a') public pageOrg(): Page<Org> { return mk(); }
}
