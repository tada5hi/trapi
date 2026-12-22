/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/* eslint-disable @typescript-eslint/naming-convention -- Models are written the way an API declares them. */

const Controller = (_path: string): ClassDecorator => () => {};
const Get = (_path: string): MethodDecorator => () => {};

export type TreeOf<T> = {
    value: T; 
    left: TreeOf<T> | null; 
    right: TreeOf<T> | null 
};

export type Create<T extends { id: string }> = Omit<T, 'id'>;

export interface Author {
    name: string;
    draft: Create<Book> | null;
}

export interface Book {
    id: string;
    title: string;
    author: Author;
}

@Controller('recursive')
export class RecursiveController {
    @Get('tree')
    public tree(): TreeOf<string> {
        return {
            value: 'root', 
            left: null, 
            right: null, 
        };
    }

    @Get('book')
    public book(): Create<Book> {
        return { title: 'title', author: { name: 'name', draft: null } };
    }
}
