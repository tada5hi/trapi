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

// The base type is an object without a name.
// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface PartialBox<T> extends Partial<Box<T>> {
    own: string;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface OmitBox<T> extends Omit<Box<T[]>, 'missing'> {
    own: string;
}

// A model can not be derived from an array.
// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Listing<T> extends Array<T[]> {
    extra: string;
}

// `Error` is declared by the library, as an interface and as a variable.
export class NotFound extends Error {
    public code!: string;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Envelope<T> {
    data: T;
    error?: NotFound;
}

declare function make<T>(): T;

@Controller()
@Mount('base-types')
export class BaseTypesController {
    @Get()
    @Mount('partialBox')
    public partialBox(): PartialBox<Item> {
        return make();
    }

    @Get()
    @Mount('omitBox')
    public omitBox(): OmitBox<Item> {
        return make();
    }

    @Get()
    @Mount('listing')
    public listing(): Listing<Item> {
        return make();
    }

    @Get()
    @Mount('notFound')
    public notFound(): NotFound {
        return make();
    }

    @Get()
    @Mount('envelope')
    public envelope(): Envelope<Item> {
        return make();
    }
}
