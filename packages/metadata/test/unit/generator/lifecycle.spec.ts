/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import type { Mock } from 'vitest';
import type { ChildProcess } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { API } from 'typescript/sync';
import type { MethodHandler, Preset } from '@trapi/core';
import {
    ConfigError,
    ConfigErrorCode,
    GeneratorError,
    GeneratorErrorCode,
    generateMetadata,
} from '../../../src';
import type { MetadataGenerateOptions } from '../../../src';

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data');

const options = (directory: string, extra?: Partial<MetadataGenerateOptions>): MetadataGenerateOptions => ({
    entryPoint: [{ cwd: path.join(dataDir, directory), pattern: '**/*.ts' }],
    cache: false,
    preset: '@trapi/preset-decorators-express',
    ...extra,
});

/**
 * The compiler process of a connection. The API does not expose it.
 */
function getProcess(api: API): ChildProcess {
    const { child } = (api as unknown as { client: { channel: { child: ChildProcess } } }).client.channel;

    expect(child.pid).toBeTypeOf('number');

    return child;
}

function isRunning(pid: number): boolean {
    try {
        process.kill(pid, 0);

        return true;
    } catch {
        return false;
    }
}

describe('compiler process', () => {
    const processes = new Set<ChildProcess>();

    let close: Mock;
    let createProgram: Mock;

    beforeEach(() => {
        processes.clear();

        // Both are getters that build the method for the instance.
        const observe = (name: 'close' | 'createProgram') => {
            const getter = Object.getOwnPropertyDescriptor(API.prototype, name)!.get!;
            const spy = vi.fn();

            vi.spyOn(API.prototype as unknown as Record<string, unknown>, name, 'get')
                .mockImplementation(function observed(this: API) {
                    const method = getter.call(this) as (...args: unknown[]) => unknown;

                    return (...args: unknown[]) => {
                        processes.add(getProcess(this));
                        spy();

                        return method.apply(this, args);
                    };
                });

            return spy;
        };

        close = observe('close');
        createProgram = observe('createProgram');
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    async function expectNoProcess() {
        expect(processes.size).toBeGreaterThan(0);

        for (const { pid } of processes) {
            await vi.waitFor(() => expect(isRunning(pid!)).toBe(false), 5_000);
        }
    }

    it('should end after the metadata is generated, and start again', async () => {
        const first = await generateMetadata(options('written-order'));

        expect(first.controllers.map((controller) => controller.name)).toEqual(['WrittenOrderController']);
        expect(close).toHaveBeenCalledTimes(1);
        await expectNoProcess();

        const second = await generateMetadata(options('written-order'));

        expect(second).toEqual(first);
        expect(close).toHaveBeenCalledTimes(2);
        expect(processes.size).toBe(2);
        await expectNoProcess();
    });

    it('should end after an error, which is thrown as it is', async () => {
        const error = await generateMetadata(options('strict-typo', { strict: 'throw' })).catch((e) => e);

        expect(error).toBeInstanceOf(GeneratorError);
        expect(error.code).toBe(GeneratorErrorCode.STRICT_UNMATCHED_DECORATORS);
        expect(close).toHaveBeenCalledTimes(1);
        await expectNoProcess();
    });

    it('should end after an invalid tsconfig', async () => {
        const error = await generateMetadata(options('strict-typo', { tsconfig: { compilerOptions: { target: 'none' } } }))
            .catch((e) => e);

        expect(error).toBeInstanceOf(ConfigError);
        expect(error.code).toBe(ConfigErrorCode.TSCONFIG_INVALID);
        expect(close).toHaveBeenCalledTimes(1);
        await expectNoProcess();
    });

    it('should end after an error of a preset handler, which is thrown as it is', async () => {
        const failure = new Error('handler');
        const error = await generateMetadata(options('strict-typo', {
            preset: {
                name: 'failing',
                controllers: [{
                    match: { name: 'Controller', on: 'class' },
                    apply: () => {
                        throw failure;
                    },
                }],
                methods: [],
                parameters: [],
                controllerJsDoc: [],
                methodJsDoc: [],
                parameterJsDoc: [],
            },
        })).catch((e) => e);

        expect(error).toBe(failure);
        expect(close).toHaveBeenCalledTimes(1);
        await expectNoProcess();
    });

    /**
     * A preset that ends the compiler process in a handler.
     */
    function crashIn(name: 'Controller' | 'Body'): Preset {
        const crash = (handler: string) => {
            if (handler !== name) {
                return;
            }

            for (const child of processes) {
                child.kill('SIGKILL');
            }
        };

        const verb = (decorator: string, value: 'get' | 'post'): MethodHandler => ({
            match: { name: decorator, on: 'method' },
            apply: (_ctx, draft) => {
                draft.verb = value;
            },
        });

        return {
            name: 'crashing',
            controllers: [{
                match: { name: 'Controller', on: 'class' },
                apply: (_ctx, draft) => {
                    draft.paths = [''];
                    crash('Controller');
                },
            }],
            methods: [verb('Get', 'get'), verb('Post', 'post')],
            parameters: [{
                match: { name: 'Body', on: 'parameter' },
                apply: (_ctx, draft) => {
                    draft.in = 'body';
                    crash('Body');
                },
            }],
            controllerJsDoc: [],
            methodJsDoc: [],
            parameterJsDoc: [],
        };
    }

    it('should report a compiler process that is gone', async () => {
        const error = await generateMetadata(options('written-order', { preset: crashIn('Controller') })).catch((e) => e);

        expect(error).toBeInstanceOf(GeneratorError);
        expect(error.code).toBe(GeneratorErrorCode.COMPILER_FAILED);
        expect(error.cause).toBeInstanceOf(Error);
        expect(createProgram).toHaveBeenCalledTimes(1);
        expect(close).toHaveBeenCalledTimes(1);
        await expectNoProcess();
    });

    it('should not skip an inherited method because the compiler process is gone', async () => {
        const error = await generateMetadata(options('inherited-parameter', { preset: crashIn('Body') })).catch((e) => e);

        expect(error).toBeInstanceOf(GeneratorError);
        expect(error.code).toBe(GeneratorErrorCode.PARAMETER_GENERATION_FAILED);
        expect(close).toHaveBeenCalledTimes(1);
        await expectNoProcess();
    });
});
