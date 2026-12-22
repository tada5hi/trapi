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
import type {
    Box,
    Branch,
    Counter,
    Entity,
    GenericNode,
    ListBox,
    Masked,
    NumberIndexed,
    Page,
    SymbolHolder,
    SymbolKeyed,
    TemplateSized,
    Tree,
    User,
} from './models';

@Controller()
@Mount('from-type-explicit')
export class FromTypeExplicitController {
    @Get()
    @Mount('explicit')
    public explicit(): User {
        return {
            name: 'admin',
            role: 'admin',
            tags: [],
        };
    }

    @Get()
    @Mount('generic')
    public generic(): Page<User> {
        return { items: [], total: 0 };
    }

    @Get()
    @Mount('tree')
    public tree(): Tree {
        return { name: 'root' };
    }

    @Get()
    @Mount('entity')
    public entity(): Entity {
        return { id: 1 };
    }

    @Get()
    @Mount('branch')
    public branch(): Branch {
        return {};
    }

    @Get()
    @Mount('box-user')
    public boxUser(): Box<User> {
        return undefined as unknown as Box<User>;
    }

    @Get()
    @Mount('box-counter')
    public boxCounter(): Box<Counter> {
        return undefined as unknown as Box<Counter>;
    }

    @Get()
    @Mount('list-box-user')
    public listBoxUser(): ListBox<User> {
        return undefined as unknown as ListBox<User>;
    }

    @Get()
    @Mount('list-box-counter')
    public listBoxCounter(): ListBox<Counter> {
        return undefined as unknown as ListBox<Counter>;
    }

    @Get()
    @Mount('number-indexed')
    public numberIndexed(): NumberIndexed {
        return {};
    }

    @Get()
    @Mount('generic-node')
    public genericNode(): GenericNode<string> {
        return { value: 'a' };
    }

    @Get()
    @Mount('masked')
    public masked(): Masked {
        return { id: 'a', mask: 0 };
    }

    @Get()
    @Mount('symbol-keyed')
    public symbolKeyed(): SymbolKeyed {
        return { id: 'a', key: Symbol('a') };
    }

    @Get()
    @Mount('symbol-keyed-list')
    public symbolKeyedList(): SymbolKeyed[] {
        return [];
    }

    @Get()
    @Mount('template-sized')
    public templateSized(): TemplateSized {
        return { id: 'a', width: '1px' };
    }

    @Get()
    @Mount('symbol-holder')
    public symbolHolder(): SymbolHolder {
        return undefined as unknown as SymbolHolder;
    }

    @Get()
    @Mount('counter')
    public counter(): Counter {
        return { count: 5, label: 'none' };
    }
}
