/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    Controller,
    Get,
    Mount,
    QueryProp,
} from '../_stubs';
import type {
    findUser,
    touch,
} from './maker';
import {
    makeBranch,
    makeCounter,
    makeEntity,
    makeMasked,
    makeNumberIndexed,
    makePage,
    makePartialTree,
    makeRow,
    makeSymbolAlias,
    makeSymbolKeyed,
    makeTree,
    makeUser,
    pickColor,
} from './maker';

// Nothing in this file names a type of `./models`: every one of them is
// reached through the checker, from a type of `./maker`.

type MakerUser = ReturnType<typeof makeUser>;
type Status = 'active' | 'inactive' | 'deleted';
type Unwrap<T> = T extends string ? { text: string } : { value: number };

@Controller()
@Mount('from-type')
export class FromTypeController {
    @Get()
    @Mount('implicit')
    public implicit() {
        return makeUser();
    }

    @Get()
    @Mount('implicit-promise')
    public async implicitPromise() {
        return makeUser();
    }

    @Get()
    @Mount('implicit-array')
    public implicitArray() {
        return [makeUser()];
    }

    @Get()
    @Mount('implicit-literal')
    public implicitLiteral() {
        return { user: makeUser(), total: 1 };
    }

    @Get()
    @Mount('implicit-generic')
    public implicitGeneric() {
        return makePage();
    }

    @Get()
    @Mount('implicit-enum-member')
    public implicitEnumMember() {
        return pickColor();
    }

    @Get()
    @Mount('implicit-tuple')
    public implicitTuple() {
        return makeRow();
    }

    @Get()
    @Mount('implicit-tree')
    public implicitTree() {
        return makeTree();
    }

    @Get()
    @Mount('implicit-partial-tree')
    public implicitPartialTree() {
        return makePartialTree();
    }

    @Get()
    @Mount('implicit-entity')
    public implicitEntity() {
        return makeEntity();
    }

    @Get()
    @Mount('implicit-branch')
    public implicitBranch() {
        return makeBranch();
    }

    @Get()
    @Mount('implicit-number-indexed')
    public implicitNumberIndexed() {
        return makeNumberIndexed();
    }

    @Get()
    @Mount('implicit-masked')
    public implicitMasked() {
        return makeMasked();
    }

    @Get()
    @Mount('implicit-symbol-keyed')
    public implicitSymbolKeyed() {
        return makeSymbolKeyed();
    }

    @Get()
    @Mount('implicit-symbol-alias')
    public implicitSymbolAlias() {
        return makeSymbolAlias();
    }

    @Get()
    @Mount('counter')
    public counter() {
        return makeCounter();
    }

    @Get()
    @Mount('untyped-parameter')
    public untypedParameter(
        @QueryProp('limit') limit = 10,
        @QueryProp('search') search = 'none',
    ): void {
        // no-op
    }

    @Get()
    @Mount('return-type')
    public returnType(): ReturnType<typeof findUser> {
        return makeUser();
    }

    @Get()
    @Mount('awaited')
    public awaited(): Awaited<Promise<MakerUser>> {
        return makeUser();
    }

    @Get()
    @Mount('parameters')
    public parameters(): Parameters<typeof findUser> {
        return ['admin', 1];
    }

    @Get()
    @Mount('no-parameters')
    public noParameters(): Parameters<typeof touch> {
        return [];
    }

    @Get()
    @Mount('extract')
    public extract(): Extract<Status, 'active' | 'inactive'> {
        return 'active';
    }

    @Get()
    @Mount('exclude')
    public exclude(): Exclude<Status, 'deleted'> {
        return 'active';
    }

    @Get()
    @Mount('partial-pick')
    public partialPick(): Partial<Pick<MakerUser, 'name' | 'role'>> {
        return {};
    }

    @Get()
    @Mount('indexed-access')
    public indexedAccess(): MakerUser['tags'][number] {
        return 'tag';
    }

    @Get()
    @Mount('indexed-property')
    public indexedProperty(): MakerUser['role'] {
        return 'admin';
    }

    @Get()
    @Mount('keyof')
    public keyOf(): keyof MakerUser {
        return 'name';
    }

    @Get()
    @Mount('conditional-true')
    public conditionalTrue(): Unwrap<string> {
        return { text: 'a' };
    }

    @Get()
    @Mount('conditional-false')
    public conditionalFalse(): Unwrap<number> {
        return { value: 1 };
    }
}
