/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

// A generic type can refer to itself with a type argument that is built from
// its own type parameter (`next?: Page<T[]>`). Every level of such a type is
// another instantiation with another name, so neither the cache nor the
// in-progress marker ever sees it twice, and there is no last level.
//
// What gives such a type away is what is being built: an instantiation of a
// declaration that is already being built under other instantiations, with a
// type argument that contains theirs. It is read from the reference names,
// which are what identifies an instantiation everywhere else in the resolver.

/**
 * The number of instantiations in progress a further one may have grown from
 * before it is not followed any more. One is not enough: a model may well
 * refer to `Page<User[]>` while `Page<User>` is being built.
 */
export const GROWTH_LIMIT = 2;

/**
 * The number of grown instantiations of one declaration that are built in
 * one resolution. It bounds generics that grow into each other: there, every
 * declaration can be in progress `GROWTH_LIMIT` times from every place it is
 * referenced, and the instantiations multiply with each of them.
 */
export const GROWN_INSTANTIATIONS_LIMIT = 32;

const OPENING = '<([{';
const CLOSING = '>)]}';
const QUOTES = '"\'`';

/**
 * The type arguments of a reference name, without member separators and
 * without the whitespace around punctuation: `Pair<string, { x: A; }>` has
 * `string` and `{x:A}`.
 */
export function getTypeArgumentTexts(name: string): string[] {
    const start = name.indexOf('<');

    if (start === -1 || !name.endsWith('>')) {
        return [];
    }

    const texts: string[] = [];
    let depth = 0;
    let quote: string | undefined;
    let from = start + 1;

    for (let i = from; i < name.length - 1; i++) {
        const char = name[i]!;

        if (quote) {
            if (char === '\\') {
                i++;
            } else if (char === quote) {
                quote = undefined;
            }
        } else if (QUOTES.includes(char)) {
            quote = char;
        } else if (OPENING.includes(char)) {
            depth++;
        } else if (CLOSING.includes(char)) {
            // The `>` of a function type closes nothing.
            if (char !== '>' || name[i - 1] !== '=') {
                depth--;
            }
        } else if (char === ',' && depth === 0) {
            texts.push(name.slice(from, i));
            from = i + 1;
        }
    }

    texts.push(name.slice(from, -1));

    // Whitespace only counts between two words (`keyof T`).
    return texts.map((text) => text
        .replace(/;/g, '')
        .replace(/\s*([^\w$\s])\s*/g, '$1')
        .trim()
        .replace(/\s+/g, ' '));
}

function isWordCharacter(char: string | undefined): boolean {
    return !!char && /[\w$]/.test(char);
}

/**
 * Whether `part` occurs in `text` as a type of its own, not as a part of a
 * longer name.
 */
function containsType(text: string, part: string): boolean {
    if (part.length === 0) {
        return false;
    }

    for (let i = text.indexOf(part); i !== -1; i = text.indexOf(part, i + 1)) {
        if (!isWordCharacter(text[i - 1]) && !isWordCharacter(text[i + part.length])) {
            return true;
        }
    }

    return false;
}

/**
 * Whether an instantiation has grown from another one of the same
 * declaration: one of its type arguments is not an argument of the other but
 * contains one. `Page<User[]>` has grown from `Page<User>`; `Pair<B, A>` has
 * not grown from `Pair<A, B>`, and neither has `Page<Post>`.
 */
export function isGrownFrom(name: string, other: string): boolean {
    const typeArguments = getTypeArgumentTexts(name);
    const otherArguments = getTypeArgumentTexts(other);

    return typeArguments.some((argument) => !otherArguments.includes(argument) &&
        otherArguments.some((otherArgument) => containsType(argument, otherArgument)));
}

/**
 * Whether an instantiation continues a family without an end: it has grown
 * from at least `GROWTH_LIMIT` instantiations of its declaration that are
 * still being built.
 *
 * @param name The reference name of the instantiation.
 * @param inProgress The reference names of the instantiations of the same declaration in progress
 * that were referenced from the same place.
 */
export function isGrowingInstantiation(name: string, inProgress: readonly string[]): boolean {
    let count = 0;

    for (const other of inProgress) {
        if (isGrownFrom(name, other)) {
            count++;

            if (count >= GROWTH_LIMIT) {
                return true;
            }
        }
    }

    return false;
}
