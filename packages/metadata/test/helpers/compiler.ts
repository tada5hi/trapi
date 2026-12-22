/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { API } from 'typescript/sync';
import type { SourceFile } from 'typescript/ast';
import type { Checker, Program, RetainedSourceFile } from 'typescript/sync';
import { resolveCompilerOptions } from '../../src/adapters/filesystem/tsconfig';
import type { TsCompilerOptions } from '../../src/adapters/filesystem/tsconfig';

export type TestProgram = {
    program: Program,
    checker: Checker,
    /**
     * A source file of the program, by the name it was given.
     */
    file(name: string): SourceFile,
};

export type TestCompiler = {
    api: API,
    /**
     * Parse a source text without a program. There is no checker for it.
     */
    parse(text: string, fileName?: string): SourceFile,
    /**
     * Create a program from source texts by file name.
     */
    program(files: Record<string, string>, options?: TsCompilerOptions): TestProgram,
    /**
     * End the compiler process and remove the files of its programs.
     */
    dispose(): void,
};

/**
 * One compiler process for the tests of a spec file, which has to dispose it.
 */
export function createTestCompiler(): TestCompiler {
    const directory = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'trapi-compiler-')));
    const api = new API({ cwd: directory });
    const retained: RetainedSourceFile[] = [];
    let programs = 0;

    return {
        api,
        parse(text, fileName = 'sample.ts') {
            const file = api.createSourceFile(fileName, text);

            retained.push(file);

            return file.sourceFile;
        },
        program(files, options) {
            const root = path.join(directory, String(programs++));

            for (const [name, text] of Object.entries(files)) {
                fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
                fs.writeFileSync(path.join(root, name), text);
            }

            const program = api.createProgram(
                Object.keys(files).map((name) => path.join(root, name)),
                resolveCompilerOptions(api, options && { compilerOptions: options }, root),
            );

            return {
                program,
                checker: program.getProject().checker,
                file: (name) => program.getSourceFile(path.join(root, name))!,
            };
        },
        dispose() {
            api.close();
            fs.rmSync(directory, { recursive: true, force: true });
        },
    };
}
