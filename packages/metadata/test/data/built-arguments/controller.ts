/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Controller, Get, Mount } from '../_stubs';

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Item {
    id: string;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Box<T> {
    value: T;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Page<T> {
    items: T;
    total: number;
}

export type List<T> = Page<T[]>;

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Base<T> {
    base: T;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Derived<T> extends Base<T[]> {
    own: T;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Shapes<T> {
    built: Box<T[]>;
    passed: Box<T>;
    closed: Box<string[]>;
    computed: Box<Partial<T>>;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Grows<T> {
    v: T;
    n?: GrowsBase<T>;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface GrowsBase<T> extends Grows<T[]> {
    z: string;
}

declare function make<T>(): T;

@Controller()
@Mount('built-arguments')
export class BuiltArgumentsController {
    @Get()
    @Mount('shapes')
    public shapes(): Shapes<Item> {
        return make();
    }

    @Get()
    @Mount('list')
    public list(): List<Item> {
        return make();
    }

    @Get()
    @Mount('derived')
    public derived(): Derived<Item> {
        return make();
    }

    @Get()
    @Mount('grows')
    public grows(): Grows<string> {
        return make();
    }
}
