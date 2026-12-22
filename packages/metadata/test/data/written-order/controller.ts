/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Controller, Get, Mount } from '../_stubs';

export type Level = 'user' | 'admin';

export enum Color {
    Red = 'red',
    Blue = 'blue',
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Box<T> {
    value: T;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Item {
    status: 'open' | 'closed' | 'archived';
    maybe?: 'yes' | 'no' | null;
    mixed: Color | 'none' | boolean | Level | 1;
    list: ('b' | 'a')[];
    box: Box<'b' | 'a'>;
    boxes: Box<('b' | 'a')[] | Level>[];
}

@Controller('written-order')
export class WrittenOrderController {
    @Get()
    @Mount('direct')
    public direct(): Item {
        return undefined as any;
    }

    @Get()
    @Mount('partial')
    public partial(): Partial<Item> {
        return undefined as any;
    }

    @Get()
    @Mount('computed')
    public computed(): Exclude<Item['status'], 'open'> {
        return undefined as any;
    }

    // Declared by the standard library and by @types/node.
    @Get()
    @Mount('library')
    public library(): Partial<{ headers: Headers }> {
        return undefined as any;
    }
}
