/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import path from 'node:path';
import type { Metadata } from '@trapi/core';
import { 
    beforeAll, 
    describe, 
    expect, 
    it, 
} from 'vitest';
import { generateMetadata } from '../../../src';

describe('Parameter.decorator', () => {
    let metadata: Metadata;

    beforeAll(async () => {
        metadata = await generateMetadata({
            entryPoint: {
                cwd: path.resolve(import.meta.dirname, '../../data/parameter-decorators'),
                pattern: '*.ts',
            },
            cache: false,
            preset: '@trapi/preset-decorators-express',
        });
    });

    const decoratorsOf = (name: string) => metadata.controllers[0]!.methods
        .find((method) => method.name === name)!.parameters
        .map((parameter) => [parameter.name, parameter.decorator]);

    it('should name the decorator, also for the keys of a decomposed object', () => {
        expect(decoratorsOf('list')).toEqual([
            ['limit', 'Query'],
            ['age', 'Query'],
            ['name', 'Query'],
        ]);
        expect(decoratorsOf('create')).toEqual([['_body', 'Body']]);
    });

    it('should have no name for an argument without a decorator', () => {
        const [method] = metadata.controllers[0]!.methods.filter(({ name }) => name === 'plain');

        expect(method!.parameters).toHaveLength(1);
        expect(method!.parameters[0]).not.toHaveProperty('decorator');
    });
});
