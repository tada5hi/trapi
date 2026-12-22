/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { describe, expect, it } from 'vitest';
import {
    GROWTH_LIMIT,
    getTypeArgumentTexts,
    isGrowingInstantiation,
    isGrownFrom,
} from '../../../src/adapters/typescript/resolver/instantiation';

describe('getTypeArgumentTexts', () => {
    it('should have no type arguments for a name without any', () => {
        expect(getTypeArgumentTexts('User')).toEqual([]);
        expect(getTypeArgumentTexts('Color.Red')).toEqual([]);
    });

    it('should split at the commas between the type arguments only', () => {
        expect(getTypeArgumentTexts('Pair<string, number>')).toEqual(['string', 'number']);
        expect(getTypeArgumentTexts('Pair<Map<string, A>, [B, C]>')).toEqual(['Map<string,A>', '[B,C]']);
        expect(getTypeArgumentTexts('Pair<{ a: A, b: B }, (a: A, b: B) => C>')).toEqual(['{a:A,b:B}', '(a:A,b:B)=>C']);
    });

    it('should not take the arrow of a function type for the end of a type argument list', () => {
        expect(getTypeArgumentTexts('Pair<() => Box<A>, B>')).toEqual(['()=>Box<A>', 'B']);
    });

    it('should not split inside a string literal', () => {
        expect(getTypeArgumentTexts('Pick<User, "a,b" | \'c>d\'>')).toEqual(['User', '"a,b"|\'c>d\'']);
    });

    it('should keep the whitespace between two words', () => {
        expect(getTypeArgumentTexts('Box< keyof  A >')).toEqual(['keyof A']);
        expect(getTypeArgumentTexts('Box<A extends B ? [ A ] : never>')).toEqual(['A extends B?[A]:never']);
    });

    it('should read the text of a type node and the text of the checker alike', () => {
        expect(getTypeArgumentTexts('Box<{ x: string }>')).toEqual(['{x:string}']);
        expect(getTypeArgumentTexts('Box<{ x: string; }>')).toEqual(['{x:string}']);
    });
});

describe('isGrownFrom', () => {
    it.each([
        ['Page<User[]>', 'Page<User>'],
        ['Page<User[][]>', 'Page<User>'],
        ['Node<{ x: string; }>', 'Node<string>'],
        ['Node<{ x: { x: string; }; }>', 'Node<{ x: string }>'],
        ['Node<string | null>', 'Node<string>'],
        ['Node<[string]>', 'Node<string>'],
        ['Node<Promise<string>>', 'Node<string>'],
        ['Node<() => string>', 'Node<string>'],
        ['Pair<number, string[]>', 'Pair<string, number>'],
        ['Keys<keyof keyof A>', 'Keys<keyof A>'],
    ])('should find that %s has grown from %s', (name, other) => {
        expect(isGrownFrom(name, other)).toBe(true);
    });

    it.each([
        // The same instantiation, or a smaller one.
        ['Page<User>', 'Page<User>'],
        ['Page<User>', 'Page<User[]>'],
        ['Box<Box<A>>', 'Box<Box<Box<A>>>'],
        // Another instantiation.
        ['Page<Post>', 'Page<User>'],
        ['Page<Users>', 'Page<User>'],
        ['Page<SuperUser>', 'Page<User>'],
        // The same type arguments in another place.
        ['Pair<number, string>', 'Pair<string, number>'],
        ['Triple<B, C, C>', 'Triple<A, B, C>'],
        ['Triple<A[], B, A>', 'Triple<A, A[], B>'],
        // Without type arguments.
        ['User', 'User'],
    ])('should find that %s has not grown from %s', (name, other) => {
        expect(isGrownFrom(name, other)).toBe(false);
    });
});

describe('isGrowingInstantiation', () => {
    it('should follow a generic to the limit', () => {
        expect(GROWTH_LIMIT).toBe(2);
        expect(isGrowingInstantiation('Page<User[]>', [])).toBe(false);
        expect(isGrowingInstantiation('Page<User[]>', ['Page<User>'])).toBe(false);
        expect(isGrowingInstantiation('Page<User[][]>', ['Page<User>', 'Page<User[]>'])).toBe(true);
    });

    it('should count the instantiations it has grown from only', () => {
        expect(isGrowingInstantiation('Page<User[]>', ['Page<Org>', 'Page<Post>', 'Page<User>'])).toBe(false);
        expect(isGrowingInstantiation('Page<User[][]>', ['Page<User>', 'Page<Post>', 'Page<User[]>'])).toBe(true);
    });

    it('should not take type arguments that change places for growth', () => {
        expect(isGrowingInstantiation('Rot<C, A, B>', ['Rot<A, B, C>', 'Rot<B, C, A>'])).toBe(false);
    });
});
