/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Controller, Get, Mount } from '../../_stubs';
import { make } from '../models';
import type {
    Create,
    Crud,
    Item,
    Nullable,
    Patch,
    Stored,
    Update,
} from '../models';

// The generic that uses the helper aliases is resolved before the aliases themselves.
@Controller()
@Mount('instances')
export class WrapperFirstController {
    @Get()
    @Mount('crud')
    public crud(): Crud<Item> {
        return make();
    }

    @Get()
    @Mount('stored')
    public stored(): Stored<Item> {
        return make();
    }

    @Get()
    @Mount('create')
    public create(): Create<Item> {
        return make();
    }

    @Get()
    @Mount('update')
    public update(): Update<Item> {
        return make();
    }

    @Get()
    @Mount('nullable')
    public nullable(): Nullable<Item> {
        return make();
    }

    @Get()
    @Mount('patch')
    public patch(): Patch<Item> {
        return make();
    }

    @Get()
    @Mount('empty')
    public empty(): Omit<Item, 'id' | 'label'> {
        return make();
    }
}
