/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export const GeneratorErrorCode = {
    COMPILER_FAILED: 'GENERATOR_COMPILER_FAILED',
    CONTROLLER_NO_SOURCE_FILE: 'GENERATOR_CONTROLLER_NO_SOURCE_FILE',
    CONTROLLER_NO_NAME: 'GENERATOR_CONTROLLER_NO_NAME',
    PARAMETER_GENERATION_FAILED: 'GENERATOR_PARAMETER_GENERATION_FAILED',
    BODY_PARAMETER_DUPLICATE: 'GENERATOR_BODY_PARAMETER_DUPLICATE',
    BODY_FORM_CONFLICT: 'GENERATOR_BODY_FORM_CONFLICT',
    STRICT_UNMATCHED_DECORATORS: 'GENERATOR_STRICT_UNMATCHED_DECORATORS',
    SUCCESS_STATUS_INVALID: 'GENERATOR_SUCCESS_STATUS_INVALID',
} as const;

// eslint-disable-next-line @tada5hi/type-declaration-location -- Preserve the merged public value and type.
export type GeneratorErrorCode = typeof GeneratorErrorCode[keyof typeof GeneratorErrorCode];
