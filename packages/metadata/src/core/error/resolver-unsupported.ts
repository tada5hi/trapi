/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Node, TypeNode } from 'typescript/ast';
import { MetadataError } from './base';
import { ResolverError } from './resolver';
import { ValidatorError } from './validator';

/**
 * A type the resolver has no representation for: a construct it does not
 * support (`symbol`, a number index signature, …), a named type without a
 * usable declaration, or one nested deeper than the depth limit.
 *
 * It is the one failure a reference reached through the checker survives:
 * the type is `any` there and the rest of the document is still generated.
 * Anything else (a defect) stays a failure.
 */
export class ResolverUnsupportedError extends ResolverError {
    /**
     * Whether a failure means "no representation": an unsupported type, or an
     * annotation or initializer of a declaration that another part of the
     * adapter rejects. Those are a `ValidatorError` (a validator tag) or a
     * bare `MetadataError` (a prefix operator in an initializer, a JSDoc tag
     * without a parameter name); no subclass of it qualifies.
     */
    static is(error: unknown): boolean {
        return error instanceof ResolverUnsupportedError ||
            error instanceof ValidatorError ||
            (error instanceof MetadataError && error.constructor === MetadataError);
    }

    /**
     * The error for a type that failed to resolve because of `cause`. It is
     * an unsupported type only if the cause is one.
     */
    static wrap(message: string, node: Node | TypeNode | undefined, cause: unknown): ResolverError {
        if (ResolverUnsupportedError.is(cause)) {
            return new ResolverUnsupportedError(message, node, { cause });
        }

        return new ResolverError(message, node, { cause });
    }
}
