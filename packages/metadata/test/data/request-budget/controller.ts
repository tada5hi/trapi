/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable @typescript-eslint/naming-convention -- An interface is what resolves to a reference object. */

import type {
    Create,
    Entity,
    Filter,
    Page,
    Result,
    Update,
} from './shared';
import {
    Body,
    Controller,
    Get,
    Patch,
    Path,
    Post,
    Query,
} from '../_stubs';

export type Role = 'viewer' | 'editor' | 'admin';

export interface Address {
    street: string; 
    zip: string; 
    geo?: { lat: number; lng: number } 
}

/** An item. */
export interface Item extends Entity {
    /** The name of the item. */
    name: string;
    role: Role;
    tags: string[];
    address?: Address;
    score: number;
    note: string | null;
    meta: Record<string, unknown>;
    parent?: Pick<Item, 'id' | 'name'>;
}

export class ItemInput {
    /** A title. */
    title!: string;

    count = 1;

    flags?: Array<'a' | 'b'>;
}

@Controller('/items')
export class ItemController {
    /** List the items. */
    @Get('/')
    async list(@Query('limit') _limit: number, @Query('role') _role?: string): Promise<Page<Item>> {
        return null as any; 
    }

    @Get('/:id')
    async one(@Path('id') _id: string): Promise<Result<Item>> {
        return null as any; 
    }

    @Post('/')
    async create(@Body() _data: Create<Item>): Promise<Item> {
        return null as any; 
    }

    @Patch('/:id')
    async update(@Path('id') _id: string, @Body() _data: Update<Item>): Promise<Item> {
        return null as any; 
    }

    @Post('/search')
    async search(@Body() _filter: Filter<Item>) {
        return { items: [] as Item[], total: 1 }; 
    }

    @Post('/import')
    async import(@Body() _input: ItemInput): Promise<Readonly<ItemInput>[]> {
        return null as any; 
    }
}
