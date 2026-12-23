/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Controller, Get, Mount } from '../_stubs';

/* eslint-disable @typescript-eslint/naming-convention -- An interface is what resolves to a reference object. */

// @ts-expect-error -- a type can not extend itself.
export interface Self extends Self {
    self: string;
}

// @ts-expect-error -- a type can not extend itself.
export interface Left extends Right {
    left: string;
}

// @ts-expect-error -- a type can not extend itself.
export interface Right extends Left {
    right: string;
}

// @ts-expect-error -- an alias can not refer to itself.
export type Loop = Loop2;
// @ts-expect-error -- an alias can not refer to itself.
export type Loop2 = Loop;
export interface Looped extends Loop {
    looped: string;
}

declare function mk<T>(): T;

@Controller()
@Mount('cyclic')
export class CyclicController {
    @Get()
    @Mount('self')
    public self(): Self {
        return mk();
    }

    @Get()
    @Mount('left')
    public left(): Left {
        return mk();
    }

    @Get()
    @Mount('right')
    public right(): Right {
        return mk();
    }

    @Get()
    @Mount('looped')
    public looped(): Looped {
        return mk();
    }
}
