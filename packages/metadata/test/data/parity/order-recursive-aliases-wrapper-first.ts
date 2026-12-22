/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */
import { Controller, Get, Mount } from '../_stubs';
export type Create<T extends { id: string }> = Omit<T, 'id'>;
export interface Page<T> { items: T[]; total: number }
export type TreeOf<T> = { value: T; left: TreeOf<T> | null; right: TreeOf<T> | null };
export type Filter<T> = { eq?: T; not?: Filter<T> | T; and?: Filter<T>[] };
export interface Author { id: string; name: string; draft: Create<Book> | null }
export interface Book { id: string; title: string; author: Author }
export interface User { id: string; name: string; posts: Page<Post> }
export interface Post { id: string; author: User; editor: Create<User> | null }
export type Plain = { next: Plain | null };
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public createUser(): Create<User> { return mk(); }
    @Get() @Mount('a') public createBook(): Create<Book> { return mk(); }
    @Get() @Mount('a') public tree(): TreeOf<string> { return mk(); }
    @Get() @Mount('a') public filter(): Filter<string> { return mk(); }
    @Get() @Mount('a') public plain(): Plain { return mk(); }
    @Get() @Mount('a') public user(): User { return mk(); }
    @Get() @Mount('a') public post(): Post { return mk(); }
    @Get() @Mount('a') public author(): Author { return mk(); }
    @Get() @Mount('a') public book(): Book { return mk(); }
}
