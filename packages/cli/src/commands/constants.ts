/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * How `trapi watch` detects changes: `auto` uses the notifications of the
 * operating system, `polling` works where they are not delivered.
 */
export const WatchBackend = {
    AUTO: 'auto',
    POLLING: 'polling',
} as const;
// eslint-disable-next-line @tada5hi/type-declaration-location -- Same name for the values and their union.
export type WatchBackend = typeof WatchBackend[keyof typeof WatchBackend];
