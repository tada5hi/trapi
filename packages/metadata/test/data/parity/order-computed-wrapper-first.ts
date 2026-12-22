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
export interface Page<T> { items: T[]; total: number }
export type Create<T extends A> = Omit<T, 'a'>;
export type Update<T> = Partial<T>;
export type Maybe<T> = T | null;
export type Nullable<T> = Partial<T> | null;
export type Keys<T> = keyof T;
export type Flag<T> = T extends string ? 'text' : 'other';
export type Draft<T> = Partial<Omit<T, 'a'>>;
export type Listed<T> = Partial<T>[];
export type Named<T> = Partial<T> & { name: string };
export interface Patch<T> { changes: Partial<T>; id: string }
export interface Views<T extends A> {
    list: Create<T>[];
    one: Create<T> | null;
    opt?: Update<T>;
    optNull?: Update<T> | null;
    page: Page<Create<T>>;
    patches: Patch<T>[];
    patch?: Patch<T> | null;
    lookup: Record<string, Update<T>>;
    later: Promise<Draft<T>>;
    pair: [Update<T>, string];
    inline: { nested: Update<T>; items: Array<Create<T>> };
    keys: Keys<T>;
    flag: Flag<T['a']>;
    maybe: Maybe<Update<T>>;
    optMaybe?: Maybe<Update<T>>;
    optNullable?: Nullable<T>;
    listed: Listed<T>;
    named: Named<T>;
    draft: Draft<T>;
    boxed: Box<Update<T> | null>;
    wrapped: Box<{ patch: Patch<T> }>;
    [key: string]: unknown;
}
export interface BaseViews<T extends A> { created: Create<T>; patched: Patch<T> }
export interface Derived<T extends A> extends BaseViews<T> { own: Update<T> }
export class Entity<T extends A> { public draft?: Draft<T>; public history: Patch<T>[] = []; constructor(public current: Update<T>) {} }
declare function mk<T>(): T;
@Controller() @Mount('p')
export class C {
    @Get() @Mount('a') public views(): Views<A> { return mk(); }
    @Get() @Mount('a') public derived(): Derived<A> { return mk(); }
    @Get() @Mount('a') public entity(): Entity<A> { return mk(); }
    @Get() @Mount('a') public create(): Create<A> { return mk(); }
    @Get() @Mount('a') public update(): Update<A> { return mk(); }
    @Get() @Mount('a') public patch(): Patch<A> { return mk(); }
    @Get() @Mount('a') public draft(): Draft<A> { return mk(); }
    @Get() @Mount('a') public listed(): Listed<A> { return mk(); }
    @Get() @Mount('a') public named(): Named<A> { return mk(); }
    @Get() @Mount('a') public keys(): Keys<A> { return mk(); }
    @Get() @Mount('a') public flag(): Flag<string> { return mk(); }
    @Get() @Mount('a') public maybe(): Maybe<Update<A>> { return mk(); }
    @Get() @Mount('a') public nullable(): Nullable<A> { return mk(); }
    @Get() @Mount('a') public page(): Page<Create<A>> { return mk(); }
    @Get() @Mount('a') public boxed(): Box<Update<A> | null> { return mk(); }
    @Get() @Mount('a') public baseViews(): BaseViews<A> { return mk(); }
}
