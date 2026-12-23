/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Validator } from '../validator/types';
import type { ArrayType, Extension, Type  } from '../resolver/types';
import type { Example } from '../generator/types';
import type { CollectionFormat, ParameterSource } from './constants';

export type Parameter = {
    parameterName: string;
    /**
     * Name of the decorator that decided where the parameter is read from
     * (`in`), as written in the source. Unset if there is none: an argument
     * without a decorator, or a parameter a method handler contributed.
     */
    decorator?: string;
    description: string;
    in: `${ParameterSource}`;
    name: string;
    required: boolean;
    type: Type;
    collectionFormat?: `${CollectionFormat}`;
    allowEmptyValue?: boolean;
    default?: any;
    maxItems?: number;
    minItems?: number;
    deprecated?: boolean;

    examples?: Example[];
    exampleLabels?: string[];
    extensions: Extension[];
    validators?: Record<string, Validator>;
};

export type ArrayParameter = Parameter & {
    type: ArrayType;
};

export interface IParameterGenerator {
    generate(): Parameter[];
}
