/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */
import type { Node } from 'typescript/ast';
import type { API, Checker, CompilerOptions } from 'typescript/sync';
import type { MetadataGeneratorOptions } from '../config';
import type {
    DependencyResolver,
    IResolverCache,
    Metadata,
    ReferenceType,
    Registry,
    Type,
    UnmatchedDecoratorReport,
} from '@trapi/core';

export type MetadataGeneratorContext = {
    options: MetadataGeneratorOptions,
    sourceFiles: string[],
    /**
     * The connection to the compiler process, owned by the caller.
     */
    api: API,
    compilerOptions: CompilerOptions,
};

export interface IMetadataGenerator {
    generate(): Promise<Metadata>;

    /**
     * Release the program in the compiler process.
     */
    dispose(): void;
}

/**
 * The type a circular marker stands for.
 */
export type MarkedType = {
    /**
     * The reference name: the declaration with its type arguments.
     */
    readonly name: string,
    /**
     * Build the type although it is in progress, without caching it.
     *
     * @param baseTypes The reference names of the types it is built as a base type of, and its own.
     */
    build(baseTypes: ReadonlySet<string>): ReferenceType,
};

/**
 * The resolver cache of one run, with the circular markers handed out in it.
 */
export interface IRunResolverCache extends IResolverCache {
    getMarkedType(marker: Type): MarkedType | undefined;
    setMarkedType(marker: Type, markedType: MarkedType): void;
}

/**
 * Narrow context interface for the type resolver.
 * Contains only what TypeNodeResolver needs — no generator methods.
 */
export interface IResolverContext {
    readonly typeChecker: Checker;
    readonly nodes: Node[];
    readonly registry: Registry;
    readonly resolverCache: IRunResolverCache;
    isExportedNode(node: Node): boolean;
}

/**
 * Callback interface for resolver → generator communication.
 * Allows the resolver to register discovered reference types
 * without importing the MetadataGenerator class.
 */
export interface IReferenceTypeRegistry {
    addReferenceType(type: ReferenceType): void;
    getReferenceType(refName: string): ReferenceType | undefined;
    registerDependencyResolver(callback: DependencyResolver): void;
}

/**
 * Context interface for generators.
 * Extends IResolverContext and IReferenceTypeRegistry so generators
 * can pass `this.current` directly to TypeNodeResolver.
 */
export interface IGeneratorContext extends IResolverContext, IReferenceTypeRegistry {
    readonly config: MetadataGeneratorOptions;
    readonly registry: Registry;
    /**
     * Optional sink for unmatched-decorator reports. Generators forward to
     * this when `config.strict` is enabled. The metadata generator drains the
     * sink after the controller walk and emits a single warning summary.
     */
    reportUnmatchedDecorator?(report: UnmatchedDecoratorReport): void;
}



/*
 * Copyright (c) 2023.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export type VariableType = 'string' | 'number' | 'bigint' | 'boolean' | 'symbol' | 'undefined' | 'object' | 'function';
