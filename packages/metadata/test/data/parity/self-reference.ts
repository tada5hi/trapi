/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable -- An input of the parity corpus, kept the way it was probed. */

import { Controller, Get, Mount } from '../_stubs';
export interface Bin { left?: Partial<Bin>; right?: Partial<Bin> }
export interface Ent { id: number; parent?: Omit<Ent, 'id'> }
@Controller()
@Mount('p')
export class P {
    @Get() @Mount('b') public ent(): Ent { return null as any; }
    @Get() @Mount('a') public bin(): Bin { return null as any; }
}
