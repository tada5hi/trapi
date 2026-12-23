/*
 * Copyright (c) 2021-2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { isIdentifier, isMethodDeclaration, isParameterDeclaration } from 'typescript/ast';
import type {
    JSDocTag,
    Node,
    ParameterDeclaration,
    PropertyDeclaration,
    PropertySignatureDeclaration,
    TypeAliasDeclaration,
} from 'typescript/ast';
import type { Validator } from '@trapi/core';
import { ValidatorName } from '@trapi/core';
import { ValidatorError } from '../../../core/error/validator';
import { getJSDocTags, transformJSDocComment } from '../js-doc';
import { ValidatorErrorCode } from '../../../core/error/validator-codes';

const SUPPORTED_TAGS: ReadonlySet<string> = new Set([
    'isString',
    'isBoolean',
    'isInt',
    'isLong',
    'isFloat',
    'isDouble',
    'isDate',
    'isDateTime',

    'minItems',
    'maxItems',
    'uniqueItems',
    'minLength',
    'maxLength',
    'pattern',
    'minimum',
    'maximum',
    'minDate',
    'maxDate',
]);

/**
 * The validators the JSDoc tags of a declaration describe. The tags of a
 * parameter are written on its method and start with its name
 * (`@maxLength name 255 [message]`), those of a property or a type alias are
 * its own and do not (`@maxLength 255 [message]`).
 *
 * A malformed tag of a method parameter is an error. One inside a type is left
 * out: there the error would make the whole type `any`.
 */
export function getDeclarationValidators(
    declaration: PropertyDeclaration | TypeAliasDeclaration | PropertySignatureDeclaration | ParameterDeclaration,
): Record<string, Validator> {
    const isMethodParameter = isParameterDeclaration(declaration) && isMethodDeclaration(declaration.parent);
    const validators : Record<string, Validator> = {};

    for (const tag of getValidatorTags(declaration)) {
        try {
            validators[tag.name] = buildValidator(tag);
        } catch (err) {
            if (isMethodParameter || !(err instanceof ValidatorError)) {
                throw err;
            }
        }
    }

    return validators;
}

function buildValidator({ name, text }: ValidatorTag): Validator {
    const [value, message] = splitFirstWord(text);

    switch (name) {
        case ValidatorName.UNIQUE_ITEMS:
            return { message: text || undefined, value: true };
        case ValidatorName.MINIMUM:
        case ValidatorName.MAXIMUM:
        case ValidatorName.MIN_ITEMS:
        case ValidatorName.MAX_ITEMS:
        case ValidatorName.MIN_LENGTH:
        case ValidatorName.MAX_LENGTH: {
            const parsed = Number(value);
            const isCount = name !== ValidatorName.MINIMUM && name !== ValidatorName.MAXIMUM;

            if (!value || !Number.isFinite(parsed) || (isCount && (parsed < 0 || !Number.isSafeInteger(parsed)))) {
                throw new ValidatorError({
                    message: `@${name} validator expects a ${isCount ? 'non-negative integer' : 'numeric value'}, got '${value}'.`,
                    code: ValidatorErrorCode.EXPECTED_NUMBER,
                });
            }

            return { message, value: parsed };
        }
        case ValidatorName.MIN_DATE:
        case ValidatorName.MAX_DATE:
            if (!value) {
                throw new ValidatorError({
                    message: `@${name} validator expects a date string, got '${value}'.`,
                    code: ValidatorErrorCode.EXPECTED_DATE,
                });
            }

            return { message, value };
        case ValidatorName.PATTERN: {
            const [pattern, patternMessage] = splitPattern(text);

            if (!pattern) {
                throw new ValidatorError({
                    message: `@${name} validator expects a string pattern, got '${pattern}'.`,
                    code: ValidatorErrorCode.EXPECTED_STRING,
                });
            }

            return { message: patternMessage, value: pattern };
        }
        default:
            return { message: text || undefined, value: undefined };
    }
}

type ValidatorTag = {
    name: string;
    /**
     * The comment, without the name of the parameter.
     */
    text: string;
};

function getValidatorTags(declaration: Node): ValidatorTag[] {
    const isSupported = (tag: JSDocTag) => SUPPORTED_TAGS.has(tag.tagName.text);
    const toValidatorTag = (tag: JSDocTag): ValidatorTag => ({
        name: tag.tagName.text,
        text: (transformJSDocComment(tag.comment) ?? '').trim(),
    });

    if (!isParameterDeclaration(declaration)) {
        return getJSDocTags(declaration, isSupported).map(toValidatorTag);
    }

    if (!isIdentifier(declaration.name)) {
        return [];
    }

    const parameterName = declaration.name.text;

    return getJSDocTags(declaration.parent, isSupported)
        .map(toValidatorTag)
        .filter(({ text }) => splitFirstWord(text)[0] === parameterName)
        .map(({ name, text }) => ({ name, text: splitFirstWord(text)[1] ?? '' }));
}

function splitFirstWord(text: string): [first: string, rest: string | undefined] {
    const [first = ''] = text.split(/\s/, 1);

    return [first, text.substring(first.length).trim() || undefined];
}

/**
 * A pattern with whitespace has to be written in backticks, as nothing else
 * tells where it ends and the message begins.
 */
function splitPattern(text: string): [pattern: string, message: string | undefined] {
    const quoted = /^(`{3}|`)(.+?)\1(?:\s+|$)/.exec(text);

    return quoted ?
        [quoted[2]!, text.substring(quoted[0].length).trim() || undefined] :
        splitFirstWord(text);
}
