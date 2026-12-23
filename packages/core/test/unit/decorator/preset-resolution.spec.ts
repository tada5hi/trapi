/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { CoreError } from '../../../src/error/base';
import { CoreErrorCode } from '../../../src/error/codes';
import {
    loadRegistryByName,
    resolvePresetByName,
} from '../../../src/decorator';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = (name: string) => path.resolve(here, './data', name);

describe('resolvePresetByName', () => {
    it('resolves a preset exported as named `preset`', async () => {
        const preset = await resolvePresetByName(fixturePath('preset-named.ts'));

        expect(preset.name).toEqual('fixture-named');
        expect(preset.methods).toHaveLength(1);
    });

    it('resolves a preset exported as default', async () => {
        const preset = await resolvePresetByName(fixturePath('preset-default.ts'));

        expect(preset.name).toEqual('fixture-default');
        expect(preset.methods?.[0].match.name).toEqual('Post');
    });

    it('throws CoreError when the lookup path cannot be resolved', async () => {
        await expect(resolvePresetByName(fixturePath('does-not-exist.ts')))
            .rejects.toBeInstanceOf(CoreError);
    });

    it('uses the PRESET_NOT_FOUND error code', async () => {
        await expect(resolvePresetByName(fixturePath('does-not-exist.ts')))
            .rejects.toMatchObject({ code: CoreErrorCode.PRESET_NOT_FOUND });
    });

    it('attaches the underlying error as `cause`', async () => {
        await expect(resolvePresetByName(fixturePath('does-not-exist.ts')))
            .rejects.toSatisfy((err) => err instanceof CoreError &&
                (err as Error & { cause?: unknown }).cause !== undefined);
    });

    it('surfaces module-evaluation failures as PRESET_INVALID, not PRESET_NOT_FOUND', async () => {
        await expect(resolvePresetByName(fixturePath('preset-syntax-error.ts')))
            .rejects.toMatchObject({ code: CoreErrorCode.PRESET_INVALID });
    });
});

describe('resolvePresetByName from the working directory', () => {
    let dir: string;

    const install = async (name: string, source: string) => {
        const root = path.join(dir, 'node_modules', name);

        await fs.mkdir(path.join(root, 'lib'), { recursive: true });
        await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({
            name,
            type: 'module',
            exports: { '.': { import: './lib/entry.js' } },
        }));
        await fs.writeFile(path.join(root, 'lib', 'entry.js'), source);
    };

    beforeEach(async () => {
        dir = await fs.mkdtemp(path.join(os.tmpdir(), 'trapi-core-preset-'));
        vi.spyOn(process, 'cwd').mockReturnValue(dir);
    });

    afterEach(async () => {
        vi.restoreAllMocks();
        await fs.rm(dir, { recursive: true, force: true });
    });

    it('finds a package only the consumer has installed', async () => {
        await install('consumer-only-preset', 'export default { name: "consumer-only" };');

        expect((await resolvePresetByName('consumer-only-preset')).name).toEqual('consumer-only');
        expect((await resolvePresetByName('module:consumer-only-preset')).name).toEqual('consumer-only');
    });

    it('falls back to the @trapi scope', async () => {
        await install('@trapi/consumer-scoped-preset', 'export default { name: "consumer-scoped" };');

        expect((await resolvePresetByName('consumer-scoped-preset')).name).toEqual('consumer-scoped');
    });

    it('reports a package that fails to load instead of trying the next one', async () => {
        await install('consumer-broken-preset', 'import "not-installed-anywhere"; export default { name: "broken" };');
        await install('@trapi/consumer-broken-preset', 'export default { name: "fallback" };');

        await expect(resolvePresetByName('consumer-broken-preset'))
            .rejects.toMatchObject({ code: CoreErrorCode.PRESET_INVALID });
    });

    it('falls back to the @trapi scope for the name of a Node.js module', async () => {
        await install('@trapi/events', 'export default { name: "scoped-events" };');

        expect((await resolvePresetByName('events')).name).toEqual('scoped-events');
    });

    it('uses the PRESET_NOT_FOUND error code for a package nobody has installed', async () => {
        await expect(resolvePresetByName('not-installed-anywhere'))
            .rejects.toMatchObject({ code: CoreErrorCode.PRESET_NOT_FOUND });
    });
});

describe('loadRegistryByName', () => {
    it('materializes a registry from a named preset', async () => {
        const registry = await loadRegistryByName(fixturePath('preset-named.ts'));

        expect(registry.methods).toHaveLength(1);
        expect(registry.methods[0].match.name).toEqual('Get');
    });

    it('resolves `extends` chains through the same loader', async () => {
        const registry = await loadRegistryByName(fixturePath('preset-extends.ts'));
        // parent contributes Get, child contributes Put — both should land in the registry.
        const names = registry.methods.map((h) => h.match.name).sort();

        expect(names).toEqual(['Get', 'Put']);
    });
});
