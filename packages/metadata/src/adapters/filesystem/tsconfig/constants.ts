/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * The config matches no input files (`files` is empty, `include` matches nothing).
 * Not an error here: the program is created from the entry points instead.
 */
export const NO_INPUTS_DIAGNOSTIC_CODES = [18002, 18003];

/**
 * The option (`baseUrl`), or the value of an option (`target=ES5`), has been removed.
 */
export const REMOVED_OPTION_DIAGNOSTIC_CODES = [5102, 5108];
