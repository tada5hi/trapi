/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    Controller,
    Get,
    Mount,
} from '../_stubs';
import type { Holder, Tree } from './models';

@Controller()
@Mount('from-type-order')
export class FromTypeOrderController {
    @Get()
    @Mount('tree')
    public tree(): Tree {
        return { name: 'root' };
    }

    @Get()
    @Mount('holder')
    public holder(): Holder {
        return { id: 'a' };
    }
}
