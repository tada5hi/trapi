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
import { makeDeep } from './models';

@Controller()
@Mount('from-type-depth')
export class FromTypeDepthController {
    @Get()
    @Mount('deep')
    public deep() {
        return makeDeep();
    }
}
