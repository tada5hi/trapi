/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isJSDocText } from 'typescript/ast';
import type { JSDocComment, NodeArray } from 'typescript/ast';

/**
 * The text of a comment up to its first link.
 */
export function transformJSDocComment(
    input?: string | NodeArray<JSDocComment>,
) : string | undefined {
    if (typeof input === 'string') {
        return input;
    }

    const comment = input?.[0];

    if (!comment) {
        return undefined;
    }

    // The parser leaves the whitespace at the end of a comment in place.
    return input.length === 1 ? comment.text.trimEnd() : comment.text;
}

/**
 * The text of a comment that is nothing but text. One with a link has none.
 */
export function getPlainJSDocComment(
    input?: string | NodeArray<JSDocComment>,
) : string | undefined {
    if (typeof input === 'string') {
        return input;
    }

    return input?.length === 1 && isJSDocText(input[0]!) ? transformJSDocComment(input) : undefined;
}
