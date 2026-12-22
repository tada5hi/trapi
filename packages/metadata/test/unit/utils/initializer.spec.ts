/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    afterAll,
    describe,
    expect,
    it,
} from 'vitest';
import { SyntaxKind, isCallExpression, isClassDeclaration } from 'typescript/ast';
import type { Expression, ModifierLike, SourceFile } from 'typescript/ast';
import { getInitializerValue } from '../../../src/adapters/typescript/initializer';
import { createTestCompiler } from '../../helpers/compiler';

const compiler = createTestCompiler();

afterAll(() => compiler.dispose());

function buildProgram(source: string) {
    const { checker, file } = compiler.program({ 'sample.ts': source }, {
        target: 'esnext',
        experimentalDecorators: true,
        noResolve: true,
        noLib: true,
    });

    return { checker, sourceFile: file('sample.ts') };
}

function firstClassDecoratorArgument(sf: SourceFile): Expression {
    const cls = sf.statements.find(isClassDeclaration);

    if (!cls) {
        throw new Error('class not found');
    }

    const modifiers = cls.modifiers ?? ([] as readonly ModifierLike[]);

    for (const modifier of modifiers) {
        if (modifier.kind !== SyntaxKind.Decorator) {
            continue;
        }

        const decorator = modifier as unknown as { expression: Expression };

        if (!isCallExpression(decorator.expression)) {
            continue;
        }

        const [first] = decorator.expression.arguments;

        if (first) {
            return first;
        }
    }

    throw new Error('no decorator argument found');
}

describe('getInitializerValue', () => {
    it('returns undefined for an inline arrow-function decorator argument', () => {
        const { checker, sourceFile } = buildProgram(`
            declare function Tree(...args: any[]): any;
            @Tree(() => 'x')
            class C {}
        `);
        const arg = firstClassDecoratorArgument(sourceFile);

        expect(() => getInitializerValue(arg, checker)).not.toThrow();
        expect(getInitializerValue(arg, checker)).toBeUndefined();
    });

    it('returns undefined for arrow-function values nested in an object literal', () => {
        // Mirrors the @Tree('closure-table', { ancestorColumnName: () => 'a' }) shape
        // from the issue — the object-literal branch recurses into each value, and
        // unresolvable arrow expressions must not crash the recursion.
        const { checker, sourceFile } = buildProgram(`
            declare function Tree(...args: any[]): any;
            @Tree('closure-table', {
                ancestorColumnName: () => 'ancestor_id',
                descendantColumnName: () => 'descendant_id',
            })
            class C {}
        `);
        const cls = sourceFile.statements.find(isClassDeclaration)!;
        const decorator = (cls.modifiers ?? []).find(
            (m) => m.kind === SyntaxKind.Decorator,
        ) as unknown as { expression: Expression };
        const call = decorator.expression as unknown as { arguments: Expression[] };
        const objectLiteralArg = call.arguments[1];

        expect(() => getInitializerValue(objectLiteralArg, checker)).not.toThrow();
        expect(getInitializerValue(objectLiteralArg, checker)).toEqual({
            ancestorColumnName: undefined,
            descendantColumnName: undefined,
        });
    });
});
