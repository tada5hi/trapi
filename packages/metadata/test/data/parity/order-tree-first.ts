/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface Tree { name: string; child?: Partial<Tree>; other?: Holder }
export interface Holder { id: string; t?: Partial<Tree> }
@Controller() @Mount('x')
export class C {
    @Get() @Mount('a') public tree(): Tree { return undefined as any; }
    @Get() @Mount('b') public holder(): Holder { return undefined as any; }
}
