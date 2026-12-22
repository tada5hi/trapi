/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { MetadataError } from './base';
import { GeneratorError } from './generator';
import { GeneratorErrorCode } from './generator-codes';

const COMPILER_STACK_PATTERN = /[\\/]typescript[\\/]dist[\\/]api[\\/]/;

/**
 * Whether an error was thrown by the client of the compiler process: a
 * request it could not answer, or a process that is gone. The client throws
 * plain errors, so only the place they come from tells them apart from those
 * of a preset handler.
 */
function isCompilerError(error: unknown): boolean {
    if (!Error.isError(error) || error instanceof MetadataError) {
        return false;
    }

    // A broken pipe is thrown by Node.js for the client.
    const origin = error.stack?.split('\n').find((line) => /^\s+at (?!.*\bnode:)/.test(line));

    return !!origin && COMPILER_STACK_PATTERN.test(origin);
}

/**
 * The compiler error a failure goes back to: the error itself or one it was
 * wrapped in on the way out.
 */
export function findCompilerError(error: unknown): unknown {
    // The cause of an error of a preset handler can lead back to itself.
    const visited = new Set<unknown>();

    for (let cause = error; cause && !visited.has(cause); cause = (cause as { cause?: unknown }).cause) {
        if (isCompilerError(cause)) {
            return cause;
        }

        visited.add(cause);
    }

    return undefined;
}

/**
 * An error of the compiler process as a `GeneratorError`, any other error as
 * it is.
 */
export function wrapCompilerError(error: unknown): unknown {
    if (error instanceof MetadataError || !isCompilerError(error)) {
        return error;
    }

    return new GeneratorError({
        message: `The TypeScript compiler process failed: ${(error as Error).message}`,
        code: GeneratorErrorCode.COMPILER_FAILED,
        cause: error,
    });
}
