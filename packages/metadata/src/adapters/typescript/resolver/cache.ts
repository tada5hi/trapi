/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ReferenceType, Type } from '@trapi/core';
import type { IRunResolverCache, MarkedType } from '../../../core/metadata/types';

export class ResolverCache implements IRunResolverCache {
    private referenceTypes = new Map<string, ReferenceType>();

    private inProgressTypes = new Set<string>();

    /**
     * By marker: a type that extends one in progress needs its properties at
     * once, not when the marker is completed.
     */
    private markedTypes = new WeakMap<Type, MarkedType>();

    getCachedType(name: string): ReferenceType | undefined {
        return this.referenceTypes.get(name);
    }

    setCachedType(name: string, type: ReferenceType): void {
        this.referenceTypes.set(name, type);
    }

    isInProgress(name: string): boolean {
        return this.inProgressTypes.has(name);
    }

    markInProgress(name: string): void {
        this.inProgressTypes.add(name);
    }

    clearInProgress(name: string): void {
        this.inProgressTypes.delete(name);
    }

    getMarkedType(marker: Type): MarkedType | undefined {
        return this.markedTypes.get(marker);
    }

    setMarkedType(marker: Type, markedType: MarkedType): void {
        this.markedTypes.set(marker, markedType);
    }

    clear(): void {
        this.referenceTypes.clear();
        this.inProgressTypes.clear();
        this.markedTypes = new WeakMap();
    }
}
