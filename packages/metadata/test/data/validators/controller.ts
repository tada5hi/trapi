/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import {
    Body,
    Controller,
    Get,
    Path,
    Post,
    Query,
} from '../_stubs';

/**
 * @minLength 2 too short
 */
type Slug = string;

type ApproveBody = {
    /**
     * @minLength 1
     * @maxLength 255 too long
     */
    approvalId: string;
    /** @isInt */
    count: number;
    /** @uniqueItems */
    tags: string[];
    slug: Slug;
    /**
     * @minLength abc
     * @maxLength 5
     */
    malformed: string;
    /**
     * @minLength -1
     * @maxLength 2.5
     */
    outOfRange: string;
    plain: string;
};

/** @maxLength 255 too long */
// eslint-disable-next-line @typescript-eslint/naming-convention -- The tags of an interface are what is tested.
interface TaggedBody {
    name: string;
    /** @pattern `^[a-z]+$` */
    code: string;
    /** @pattern `^[a-z ]+$` only letters */
    label: string;
    /** @pattern ```^`+$``` */
    ticks: string;
}

/** @maxLength 255 */
class ClassBody {
    /** @minimum -5 */
    offset!: number;

    plain!: string;

    /**
     * @minLength label 3
     * @maxLength other 9
     */
    constructor(public label: string, public other: string) {
        this.label = label;
        this.other = other;
    }
}

type Draft<T> = { [K in keyof T]?: T[K] };

@Controller('/validators')
export class ValidatorsController {
    @Post('/alias')
    public alias(@Body() _body: ApproveBody): void {}

    @Get('/query')
    public query(@Query() _filter: Pick<ApproveBody, 'approvalId'>): void {}

    @Post('/interface')
    public tagged(@Body() _body: TaggedBody): void {}

    @Post('/class')
    public model(@Body() _body: ClassBody): void {}

    @Post('/mapped')
    public mapped(@Body() _body: Draft<ApproveBody>): void {}

    /**
     * @minLength id 4 too short
     * @isInt page
     */
    @Get('/named/:id')
    public named(@Path('id') id: string, @Query('page') page: number): string {
        return `${id}${page}`;
    }
}
