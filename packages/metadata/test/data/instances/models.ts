/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Item {
    id: string;
    label?: string;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Box<T> {
    value: T;
}

export type Create<T extends Item> = Omit<T, 'id'>;

export type Update<T> = Partial<T>;

export type Nullable<T> = Partial<T> | null;

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Patch<T> {
    changes: Partial<T>;
}

// Every property is written with the type parameter: what it stands for is
// only known for an instantiation, `Crud<Item>`.
// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Crud<T extends Item> {
    create: Create<T>;
    update?: Update<T>;
    cleared?: Nullable<T>;
    patches: Patch<T>[];
    boxed: Box<Update<T> | null>;
    read: T;
}

// eslint-disable-next-line @typescript-eslint/naming-convention -- An interface is what resolves to a reference object.
export interface Stored<T extends Item> extends Crud<T> {
    draft: Partial<Omit<T, 'id'>>;
}

export declare function make<T>(): T;
