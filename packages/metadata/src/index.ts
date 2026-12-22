/*
 * Copyright (c) 2021.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export {
    ConfigError,
    ConfigErrorCode,
    GeneratorError,
    GeneratorErrorCode,
    MetadataError,
    ParameterError,
    ParameterErrorCode,
    ResolverError,
    ValidatorError,
    ValidatorErrorCode,
    isGeneratorError,
    isResolverError,
} from './core';
export type {
    EntryPoint,
    EntryPointOptions,
    MetadataGenerateOptions,
    MetadataGeneratorOptions,
} from './core';
export { CACHE_FILE_PREFIX, CACHE_FILE_SUFFIX } from './adapters';
export type {
    CacheOptions,
    TsCompilerOptions,
    TsConfig,
} from './adapters';
export { generateMetadata } from './app';
