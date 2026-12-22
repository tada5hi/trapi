/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export type Role = 'admin' | 'guest';

export type Status = 'active' | 'inactive' | 'deleted';

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface User {
    /**
     * The display name.
     */
    name: string;
    /**
     * The assigned role.
     *
     * @default guest
     */
    role: Role;
    tags: string[];
    /**
     * @isInt
     */
    age?: number;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Page<T> {
    items: T[];
    total: number;
}

export enum Color {
    Red = 'red',
    Blue = 'blue',
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Tree {
    name: string;
    child?: Partial<Tree>;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Entity {
    id: number;
    parent?: Omit<Entity, 'id'>;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Branch {
    left?: Partial<Branch>;
    right?: Partial<Branch>;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Wrapper<T> {
    value: T;
}

export declare function wrap<T>(): Wrapper<T>;

export class Box<T> {
    inner = wrap<T>();
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface NumberIndexed {
    [key: number]: string;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface SymbolKeyed {
    id: string;
    key: symbol;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface TemplateSized {
    id: string;
    width: `${number}px`;
}

export type SymbolAlias = {
    id: string,
    key: symbol
};

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface SymbolHolder {
    id: string;
    inner: SymbolKeyed;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface GenericNode<T> {
    value: T;
    child?: Partial<GenericNode<T[]>>;
}

export class Masked {
    id = 'a';

    // An initializer the adapter does not evaluate.
    mask = ~1;
}

export class ListBox<T> {
    inner = wrap<T[]>();
}

export class Counter {
    count = 5;

    label = 'none';
}

export type Unwrap<T> = T extends string ? { text: string } : { value: number };
