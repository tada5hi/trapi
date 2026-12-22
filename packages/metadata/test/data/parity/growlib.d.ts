/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// Installed as the package `growlib` for the inputs of the parity corpus that
// reach a generic declared in a dependency.

export interface Grow<T> { v: T; next?: Grow<T[]> }
export interface LibBox<T> { value: T }
