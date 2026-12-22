/*
 * Copyright (c) 2021-2023.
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
import type {
    ClassDeclaration,
    ConstructorDeclaration,
    InterfaceDeclaration,
    Node,
    PropertySignatureDeclaration,
} from 'typescript/ast';
import { JSDocTagName } from '../../../src/adapters/typescript/js-doc/constants';
import {
    getJSDoc,
    getJSDocDescription,
    getJSDocTagComment,
    getJSDocTagNames,
    getJSDocTags,
    hasJSDocTag,
} from '../../../src/adapters/typescript/js-doc/module';
import { getSymbolDescription } from '../../../src/adapters/typescript/js-doc/description';
import { createTestCompiler } from '../../helpers/compiler';

const compiler = createTestCompiler();

afterAll(() => compiler.dispose());

describe('src/utils/js-doc.ts', () => {
    const [node, bareNode, linkNode] = compiler.parse(`
        /**
         * This is a comment.
         *
         * @ignore
         * @description comment
         */
        interface Documented {}

        interface Bare {}

        /**
         * See {@link Documented} first.
         *
         * @description see {@link Documented}
         * @default   text   
         */
        interface Linked {}
    `).statements as unknown as [Node, Node, Node];

    it('should get jsDoc description', () => {
        expect(getJSDocDescription(node)).toEqual('This is a comment.');
        expect(getJSDocDescription(bareNode)).toBeUndefined();
    });

    it('should get jsDoc', () => {
        expect(getJSDoc(node)).toBe(node.jsDoc![0]);
        expect(getJSDoc(node, 1)).toBeUndefined();
        expect(getJSDoc(bareNode)).toBeUndefined();
    });

    it('should get jsDoc tags', () => {
        expect(getJSDocTags(node).map((tag) => tag.tagName.text)).toEqual(['ignore', 'description']);
        expect(getJSDocTags(node, (tag) => tag.tagName.text === 'baz')).toEqual([]);
        expect(getJSDocTags(bareNode)).toEqual([]);
    });

    it('should check jsDoc tag', () => {
        expect(hasJSDocTag(node, JSDocTagName.IGNORE)).toBe(true);
        expect(hasJSDocTag(node, (tag) => tag.tagName.text === 'baz')).toBe(false);
    });

    it('should get jsDoc tag comment', () => {
        expect(getJSDocTagComment(node, JSDocTagName.IGNORE)).toBeUndefined();
        expect(getJSDocTagComment(node, JSDocTagName.DESCRIPTION)).toEqual('comment');
    });

    it('should get jsDoc tag names', () => {
        expect(getJSDocTagNames(node)).toEqual([JSDocTagName.IGNORE, JSDocTagName.DESCRIPTION]);
        expect(getJSDocTagNames(bareNode)).toEqual([]);
    });

    it('should read the text before the first link and only whole tag comments', () => {
        expect(getJSDocDescription(linkNode)).toEqual('See ');
        expect(getJSDocTagComment(linkNode, JSDocTagName.DESCRIPTION)).toBeUndefined();
        expect(getJSDocTagComment(linkNode, JSDocTagName.DEFAULT)).toEqual('text');
    });
});

function propertiesOf(node: InterfaceDeclaration): PropertySignatureDeclaration[] {
    return [...node.members] as PropertySignatureDeclaration[];
}

describe('getSymbolDescription', () => {
    const { checker, file } = compiler.program({
        'sample.ts': `
            interface Base {
                /** Inherited, see {@link Base}. */
                inherited: string;
                /** Base text. */
                extended: string;
                bare: string;
            }

            interface Sample extends Base {
                /** Own, see {@link Base}. */
                own: string;
                inherited: string;
                /**
                 * Own text.
                 * @inheritDoc
                 */
                extended: string;
                bare: string;
            }
        `,
    });
    const members = propertiesOf(file('sample.ts').statements[1] as InterfaceDeclaration);

    it.each([
        ['own', 'Own, see {@link Base}.'],
        ['inherited', 'Inherited, see {@link Base}.'],
        ['extended', 'Base text.\nOwn text.'],
        ['bare', undefined],
    ])('should describe the property %s', (name, description) => {
        const member = members.find((item) => item.name.getText() === name)!;

        expect(getSymbolDescription(checker.getSymbolAtLocation(member.name)!, checker)).toEqual(description);
    });

    it('should describe a constructor parameter by its comment and its tag', () => {
        const program = compiler.program({
            'sample.ts': `
                class Sample {
                    /**
                     * @param tagged from the tag
                     * @param both from the tag
                     */
                    constructor(public tagged: string, /** its own */ public both: string) {}
                }

                interface Derived extends Sample { tagged: string; both: string }
            `,
        });
        const [sample, derived] = program.file('sample.ts').statements as unknown as [ClassDeclaration, InterfaceDeclaration];
        const { parameters } = sample.members[0] as ConstructorDeclaration;
        const describeAll = (nodes: Iterable<{ name: Node }>) => Array.from(nodes, (node) => getSymbolDescription(
            program.checker.getSymbolAtLocation(node.name)!,
            program.checker,
        ));

        expect(describeAll(parameters)).toEqual(['from the tag', 'its own\nfrom the tag']);
        expect(describeAll(propertiesOf(derived))).toEqual([undefined, 'its own']);
    });

    it('should end where a member is inherited from itself', () => {
        const program = compiler.program({
            'sample.ts': `
                class Model implements Contract { value!: string }
                interface Contract extends Model {}

                class Described implements Partner {
                    /** Its own. */
                    value!: string;
                }
                interface Partner extends Described { value: string }
            `,
        });
        const [model, , , partner] = program.file('sample.ts').statements as unknown as (ClassDeclaration | InterfaceDeclaration)[];
        const describeFirst = (node: ClassDeclaration | InterfaceDeclaration) => getSymbolDescription(
            program.checker.getSymbolAtLocation((node.members[0] as unknown as { name: Node }).name)!,
            program.checker,
        );

        expect(describeFirst(model!)).toBeUndefined();
        expect(describeFirst(partner!)).toEqual('Its own.');
    });

    it('should not describe a static member by the one of an instance', () => {
        const program = compiler.program({
            'sample.ts': `
                class Base {
                    /** Of the instance. */
                    value!: string;
                }
                class Derived extends Base { static value: string; }
            `,
        });
        const [, derived] = program.file('sample.ts').statements as unknown as ClassDeclaration[];
        const { name } = derived!.members[0] as unknown as { name: Node };

        expect(getSymbolDescription(program.checker.getSymbolAtLocation(name)!, program.checker)).toBeUndefined();
    });
});
