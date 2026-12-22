/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { Color } from './models';
import type {
    Branch,
    Counter,
    Entity,
    Masked,
    NumberIndexed,
    Page,
    SymbolAlias,
    SymbolKeyed,
    Tree,
    User,
} from './models';

export function makeUser(): User {
    return {
        name: 'admin',
        role: 'admin',
        tags: [],
    };
}

export function findUser(name: string, age: number): User {
    return {
        name,
        role: 'guest',
        tags: [],
        age,
    };
}

export function makePage(): Page<User> {
    return { items: [makeUser()], total: 1 };
}

export function pickColor(): Color.Red {
    return Color.Red;
}

export function makeRow(): [id: number, label?: string, ...tags: string[]] {
    return [1];
}

export function makeTree(): Tree {
    return { name: 'root' };
}

export function makePartialTree(): Partial<Tree> {
    return {};
}

export function makeEntity(): Entity {
    return { id: 1 };
}

export function makeBranch(): Branch {
    return {};
}

export function makeNumberIndexed(): NumberIndexed {
    return {};
}

export function makeSymbolKeyed(): SymbolKeyed {
    return { id: 'a', key: Symbol('a') };
}

export function makeMasked(): Masked {
    return { id: 'a', mask: 0 };
}

export function makeSymbolAlias(): SymbolAlias {
    return { id: 'a', key: Symbol('a') };
}

export function touch(): void {
    // no-op
}

export function makeCounter(): Counter {
    return { count: 5, label: 'none' };
}
