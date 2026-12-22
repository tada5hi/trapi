/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ResolverUnsupportedError } from './resolver-unsupported';

/**
 * A type that is nested deeper than the depth limit. It is unsupported like
 * any other type without a representation.
 */
export class ResolverDepthError extends ResolverUnsupportedError {
    /**
     * Whether a failure goes back to the depth limit: the error itself or
     * one it was wrapped in on the way out.
     */
    static isCauseOf(error: unknown): boolean {
        for (let cause = error; cause; cause = (cause as { cause?: unknown }).cause) {
            if (cause instanceof ResolverDepthError) {
                return true;
            }
        }

        return false;
    }
}
