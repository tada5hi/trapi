/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable @typescript-eslint/naming-convention -- An interface is what resolves to a reference object. */

/** A page of a list. */
export interface Page<T, M = { total: number }> {
    data: T[]; 
    meta: M; 
    next?: string 
}

export type Create<T extends { id: string }> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;

export type Update<T extends { id: string }> = Partial<Create<T>>;

export type Result<T> = { ok: true; value: T } | { ok: false; error: ApiError };

export interface ApiError {
    code: string; 
    message: string; 
    details?: Record<string, string> 
}

export interface Entity {
    /** The id. */
    id: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Filter<T> {
    where?: Partial<T>; 
    order?: 'asc' | 'desc'; 
    limit?: number 
}
