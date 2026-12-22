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
    Post,
} from '../_stubs';

export type Input = {
    name: string;
};

export class BaseController {
    @Post()
    public create(@Body() _data: Partial<Input>): void {}
}

@Controller('inherited-parameter')
export class InheritedParameterController extends BaseController {
    @Get()
    public list(): string[] {
        return [];
    }
}
