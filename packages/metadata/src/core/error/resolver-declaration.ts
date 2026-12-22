/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ResolverUnsupportedError } from './resolver-unsupported';

/**
 * A named type has no declaration a reference can be built from: none at all,
 * none of a supported kind, or several that cannot be told apart.
 */
export class ResolverDeclarationError extends ResolverUnsupportedError {

}
