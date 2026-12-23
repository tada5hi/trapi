/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { EventEmitter } from 'node:events';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { watch } from 'chokidar';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { runGenerate } from '../../../src/commands/generate.ts';
import { defineCLIWatchCommand } from '../../../src/commands/watch.ts';

const OUTPUT_PATH = path.join(os.tmpdir(), 'swagger.json');

vi.mock('chokidar', () => ({ watch: vi.fn() }));
vi.mock('../../../src/commands/generate.ts', async (importOriginal) => ({
    ...await importOriginal<Record<string, unknown>>(),
    runGenerate: vi.fn(),
}));
vi.mock('../../../src/exit.ts', () => ({ runWithExitCode: (_logger: unknown, run: () => Promise<void>) => run() }));

describe('trapi watch', () => {
    let watcher: EventEmitter & { close: () => Promise<void> };
    let stopped: Promise<void>;
    let stop: () => void;

    beforeEach(async () => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

        watcher = Object.assign(new EventEmitter(), { close: async () => {} });
        vi.mocked(watch).mockReturnValue(watcher as unknown as ReturnType<typeof watch>);
        vi.mocked(runGenerate).mockImplementation(async (_args, _logger, options) => {
            options?.onWrite?.(OUTPUT_PATH);

            return [];
        });

        const before = new Set(process.listeners('SIGTERM'));

        stopped = defineCLIWatchCommand().run!({
            args: {
                'entry-point': 'src/**/*.ts',
                'no-config': true,
                'log-level': 'silent',
                backend: 'polling',
            },
        } as unknown as Parameters<NonNullable<ReturnType<typeof defineCLIWatchCommand>['run']>>[0]) as Promise<void>;

        await vi.waitUntil(() => process.listeners('SIGTERM').some((listener) => !before.has(listener)));

        stop = () => process.listeners('SIGTERM')
            .filter((listener) => !before.has(listener))
            .forEach((listener) => {
                process.off('SIGTERM', listener);
                process.off('SIGINT', listener);
                listener('SIGTERM');
            });
    });

    afterEach(async () => {
        stop();
        await stopped;
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it('forwards the backend and reads the config again for every run', () => {
        expect(vi.mocked(watch).mock.calls[0]![1]).toMatchObject({ backend: 'polling', atomic: true });
        expect(vi.mocked(runGenerate).mock.calls[0]![2]).toMatchObject({ freshConfig: true });
    });

    it('ignores an output that is written before the run fails', async () => {
        const output = path.join(os.tmpdir(), 'other.json');

        vi.mocked(runGenerate).mockImplementationOnce(async (_args, _logger, options) => {
            options!.onWrite!(output);
            watcher.emit('all', 'add', output);

            throw new Error('a later target failed');
        });

        watcher.emit('all', 'change', path.resolve('src/controller.ts'));
        await vi.advanceTimersByTimeAsync(1_000);
        expect(runGenerate).toHaveBeenCalledTimes(2);

        watcher.emit('all', 'change', output);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(runGenerate).toHaveBeenCalledTimes(2);
    });

    it('runs again for a changed source, but not for its own output', async () => {
        expect(runGenerate).toHaveBeenCalledTimes(1);

        watcher.emit('all', 'change', OUTPUT_PATH);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(runGenerate).toHaveBeenCalledTimes(1);

        watcher.emit('all', 'change', path.resolve('src/controller.ts'));
        await vi.advanceTimersByTimeAsync(1_000);
        expect(runGenerate).toHaveBeenCalledTimes(2);
    });
});
