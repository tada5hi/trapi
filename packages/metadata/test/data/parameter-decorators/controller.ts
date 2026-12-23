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
    Header,
    Headers,
    Post,
    Query,
    Request,
} from '../_stubs';

declare function Marker(): any;

@Controller('/parameter-decorators')
export class ParameterDecoratorsController {
    @Get('/list')
    public list(
        @Query('limit') limit: number,
        @Query() filter: { name: string; age?: number },
        @Request() _request: unknown,
    ): string {
        return `${limit}${filter.name}`;
    }

    @Post('/create')
    public create(@Body() _body: { name: string }): void {}

    @Get('/repeated')
    public repeated(@Header('x-first') @Headers('x-second') _value: string): void {}

    @Get('/marked')
    public marked(@Query('q') @Marker() _value: string): void {}

    @Post('/overridden')
    public overridden(
        /** @fromBody */
        @Query('q') _value: string,
    ): void {}

    @Post('/plain')
    public plain(_body: { name: string }): void {}
}
