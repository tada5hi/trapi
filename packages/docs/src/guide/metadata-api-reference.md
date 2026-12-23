# @trapi/metadata — API Reference

Every name in this reference is part of the stable public surface. The entry point, its options and the errors are exported by `@trapi/metadata`; the metadata types, type guards, preset functions and handler helpers are exported by `@trapi/core`, which `@trapi/metadata` does not re-export.

## Functions

### `generateMetadata(options)`

```typescript
async function generateMetadata(
    options: MetadataGenerateOptions,
): Promise<Metadata>;
```

Extracts API metadata from TypeScript source using the preset configured in `options.preset`. Returns a normalised representation of every discovered controller, method, parameter, and referenced type.

See [Configuration](/guide/metadata-configuration) for field-by-field notes on `MetadataGenerateOptions`.

### `loadRegistry(preset, options)`

```typescript
async function loadRegistry(
    preset: Preset,
    options: LoadRegistryOptions,
): Promise<Registry>;
```

Resolves a preset's `extends` chain through the supplied resolver and applies `replaces` semantics, returning a flat `Registry` ready for the orchestrator. `LoadRegistryOptions` is `{ resolver: PresetResolver; strict?: boolean }`. With `strict: true`, a `replaces` entry that doesn't match any parent throws. A preset reached through more than one `extends` path contributes each of its handlers and its finalizers once; a handler that one path replaced stays in the registry when another path still inherits it.

### `loadRegistryByName(name)`

```typescript
async function loadRegistryByName(name: string): Promise<Registry>;
```

Resolves a preset by package name (or relative path / `module:` URI) and immediately materialises its registry through the same resolver used internally by `generateMetadata`.

### `resolvePresetByName(name)`

```typescript
async function resolvePresetByName(name: string): Promise<Preset>;
```

Loads a preset module by string identifier. Looks for a `preset` named export, then the default export, then the module itself. A package is looked up from `process.cwd()` first, then from where `@trapi/core` is installed.

## Types

### `MetadataGenerateOptions`

```typescript
type MetadataGenerateOptions = MetadataGeneratorOptions & {
    tsconfig?: string | TsConfig;
};

type MetadataGeneratorOptions = {
    entryPoint: EntryPoint;
    ignore?: string[];
    allow?: string[];
    normalizeUnicode?: boolean;
    cache?: string | boolean | Partial<CacheOptions>;
    preset?: string | Preset;
    registry?: Registry;
    strict?: boolean | 'throw';
    onUnmatchedDecorator?: (reports: UnmatchedDecoratorReport[]) => void;
};
```

`strict: true` warns via `console.warn` on decorators that don't match any registered handler (e.g. typos like `@Hiden`); `strict: 'throw'` raises a `GeneratorError` instead. `onUnmatchedDecorator` short-circuits both — the callback receives every report and decides what to do.

### `EntryPoint` / `EntryPointOptions`

```typescript
type EntryPointOptions = {
    cwd: string;
    pattern: string;
};

type EntryPoint =
    | string
    | string[]
    | EntryPointOptions
    | EntryPointOptions[];
```

### `Metadata`

```typescript
type Metadata = {
    controllers: Controller[];
    referenceTypes: Record<string, ReferenceType>;
};
```

### `Controller`

```typescript
type Controller = {
    name: string;
    path: string;                 // relative URL path, e.g. '/users'
    location: string;             // source file path
    methods: Method[];
    responses: Response[];
    tags: string[];
    consumes: string[];           // default Content-Types accepted
    produces: string[];           // default Content-Types produced
    hidden: boolean;              // excluded from emitted specs when true
    security?: Security[];
    extensions: Extension[];
};
```

### `Method`

```typescript
type MethodType = 'get' | 'post' | 'put' | 'delete' | 'options' | 'head' | 'patch';

type Method = {
    method: MethodType;
    name: string;
    path: string;
    description: string;
    parameters: Parameter[];
    responses: Response[];
    type: BaseType;               // resolved return type
    tags: string[];
    consumes: string[];
    produces: string[];
    extensions: Extension[];      // x-* extensions
    hidden: boolean;
    operationId?: string;
    summary?: string;
    deprecated?: boolean;
    security?: Security[];
};
```

### `Parameter`

```typescript
type Parameter = {
    parameterName: string;        // argument name in source
    decorator?: string;           // decorator that set `in`, e.g. 'Query'; unset without one
    name: string;                 // public name (may differ, e.g. from a decorator arg)
    description: string;
    in: `${ParameterSource}`;     // 'body' | 'bodyProp' | 'context' | 'cookie' | 'header'
                                  // | 'formData' | 'query' | 'queryProp' | 'path'
    type: Type;
    required: boolean;
    default?: any;
    deprecated?: boolean;
    collectionFormat?: `${CollectionFormat}`;  // 'csv' | 'ssv' | 'tsv' | 'pipes' | 'multi'
    allowEmptyValue?: boolean;
    minItems?: number;
    maxItems?: number;
    examples?: Example[];
    exampleLabels?: string[];
    validators?: Record<string, Validator>;
};
```

### `Type`

The `Type` union covers every shape the resolver produces:

- `StringType`, `BooleanType`, `BigintType`
- `IntegerType`, `LongType`, `FloatType`, `DoubleType` (TypeScript `number` resolves to `DoubleType` by default; `@IsInt` / `@IsLong` / `@IsFloat` / `@IsDouble` refine it)
- `DateType`, `DateTimeType`, `BufferType`, `ByteType`, `BinaryType`, `FileType`
- `VoidType`, `UndefinedType`, `NeverType`, `AnyType`
- `ArrayType`, `TupleType`
- `ObjectType`, `NestedObjectLiteralType`, `EnumType`
- `UnionType`, `IntersectionType`
- `RefObjectType`, `RefEnumType`, `RefAliasType` — named references, each has a `refName: string`

`PrimitiveType` is a convenience alias spanning the non-reference primitives. Every variant carries a `typeName: ${TypeName}` discriminator.

See [Supported TypeScript Types](/guide/advanced-type-support) for behavioural detail.

### `Validator`

```typescript
type Validator = {
    value?: unknown;
    message?: string;
    meta?: ValidatorMeta;
};

interface ValidatorMeta {}
```

`ValidatorMeta` is an empty interface that consumers extend via TypeScript declaration merging from their own package, e.g. `@trapi/swagger` augments it with an `openApi` field (see the [swagger API reference](/guide/swagger-api-reference)). The metadata layer never inspects `meta`; it carries opaque hints from preset handlers to downstream consumers. Third-party preset authors extending the type from their own package follow the same pattern.

### `CacheOptions`

```typescript
type CacheOptions = {
    enabled: boolean;          // default: true
    directoryPath: string;     // default: os.tmpdir()
    fileName?: string;         // default: .trapi-metadata-{cacheKey}.json
    maxAgeMs: number;          // older cache files are deleted after a save; default: 7 days, 0 keeps them
};
```

Accepted inputs to `MetadataGenerateOptions.cache`:

- `true` → `{ enabled: true }`
- `false` → cache disabled
- `string` → `{ enabled: true, directoryPath: string }`
- `Partial<CacheOptions>` → merged onto the defaults

### Decorator system (v2)

```typescript
type Preset = {
    name: string;
    extends?: string[];
    controllers?: ControllerHandler[];
    methods?: MethodHandler[];
    parameters?: ParameterHandler[];
    controllerJsDoc?: ControllerJsDocHandler[];
    methodJsDoc?: MethodJsDocHandler[];
    parameterJsDoc?: ParameterJsDocHandler[];
    finalizeMethod?: MethodFinalizer;
    finalizeController?: ControllerFinalizer;
};

type MethodFinalizer = (ctx: MethodFinalizeContext, draft: MethodDraft) => void;
type ControllerFinalizer = (ctx: ControllerFinalizeContext, draft: ControllerDraft) => void;

type MethodFinalizeContext = {
    host: { name: string; parentName?: string };
    returnType: () => Type;            // resolved lazily, at most once
};

type ControllerFinalizeContext = {
    host: { name: string; parentName?: string };
};

type Match = { name: string; on?: 'class' | 'method' | 'parameter' };
type JsDocMatch = { tag: string; on?: 'class' | 'method' | 'parameter' };

type HandlerContext = {
    host: { name: string; parentName?: string };
    decorator: {                       // the decorator being handled
        name: string;
        location?: { file: string; line: number };
    };
    argument: (i: number) => DecoratorArgument | undefined;
    arguments: () => DecoratorArgument[];
    typeArgument: (i: number) => DecoratorTypeArgument | undefined;
    typeArguments: () => DecoratorTypeArgument[];
    parameterType: () => Type | undefined;
};

type ControllerHandler = {
    match: Match;
    apply: (ctx: HandlerContext, draft: ControllerDraft) => void;
    replaces?: true | string;
    marker?: ResolverMarker;
};

// MethodHandler / ParameterHandler / *JsDocHandler follow the same shape with
// kind-specific drafts and contexts.

type ResolverMarker =
    | 'hidden' | 'deprecated' | 'extension'
    | { numeric: 'int' | 'long' | 'float' | 'double' };

type Registry = {
    controllers: ControllerHandler[];
    methods: MethodHandler[];
    parameters: ParameterHandler[];
    controllerJsDoc: ControllerJsDocHandler[];
    methodJsDoc: MethodJsDocHandler[];
    parameterJsDoc: ParameterJsDocHandler[];
    methodFinalizers?: MethodFinalizer[];        // read as `[]` when absent
    controllerFinalizers?: ControllerFinalizer[];
};
```

See [Decorators & Presets](/guide/metadata-decorators) for the full handler API and [Custom Presets](/guide/advanced-custom-presets) for authoring guidance.

### `TsConfig`

```typescript
type TsCompilerOptions = Record<string, unknown>;  // as in a tsconfig.json, e.g. { target: 'ES2022' }

type TsConfig = {
    compilerOptions?: TsCompilerOptions;
    [key: string]: unknown;    // accepted, but not read
};
```

See [Configuration](/guide/metadata-configuration#tsconfig) for how an invalid config is reported.

## Constants

### `CACHE_FILE_PREFIX`, `CACHE_FILE_SUFFIX`

The parts of a cache file name around the cache key: `.trapi-metadata-` and `.json`. Use them to find the cache files in a directory. A cache with a `fileName` option uses that name as it is instead.

### `ParamKind`, `MarkerName`, `NumericKind`, `DecoratorTargetKind`, `CollectionKind`

`as const` objects paired with same-name type aliases (e.g. `type ParamKind = typeof ParamKind[keyof typeof ParamKind]`) — pass either the const reference (e.g. `ParamKind.Body`) or the bare string (`'body'`). Both type-check.

```typescript
const ParamKind = {
    Body: 'body', BodyProp: 'bodyProp',
    Query: 'query', QueryProp: 'queryProp',
    Path: 'path', Cookie: 'cookie', Header: 'header',
    FormData: 'formData', Context: 'context',
} as const;

const MarkerName = {
    Hidden: 'hidden', Deprecated: 'deprecated', Extension: 'extension',
} as const;

const NumericKind = {
    Int: 'int', Long: 'long', Float: 'float', Double: 'double',
} as const;
```

### `TypeName`

Discriminator for the `Type` union:

```typescript
enum TypeName {
    String   = 'string',
    Number   = 'number',
    Boolean  = 'boolean',
    Bigint   = 'bigint',
    Array    = 'array',
    Tuple    = 'tuple',
    Object   = 'object',
    Enum     = 'enum',
    Union    = 'union',
    Intersection = 'intersection',
    // ... plus the specialised variants
}
```

## Errors

All errors are subclasses of `MetadataError`:

- `MetadataError` — base
- `GeneratorError` — raised while generating metadata (invalid decorator usage, etc.), and with the code `GENERATOR_COMPILER_FAILED` when the compiler process fails
- `ResolverError` — raised while resolving a TypeScript type
- `ConfigError` — raised for invalid configuration (codes: `CONFIG_TSCONFIG_NOT_FOUND`, `CONFIG_TSCONFIG_INVALID`, `CONFIG_PRESET_MISSING`)
- `ParameterError` — raised for invalid parameter decorators
- `ValidatorError` — raised for validator decorator misuse

Each except `ResolverError` carries a `code` property for programmatic handling; the codes are exported as `ConfigErrorCode`, `GeneratorErrorCode`, `ParameterErrorCode` and `ValidatorErrorCode`. Use `isGeneratorError()` or `isResolverError()` to narrow:

```typescript
import { isResolverError } from '@trapi/metadata';

try {
    await generateMetadata({ ... });
} catch (error) {
    if (isResolverError(error)) {
        console.error(`Resolver failed at ${error.file}:${error.line}`);
    }
    throw error;
}
```

## Type Guards

Every `Type` variant has a guard: `isStringType`, `isArrayType`, `isObjectType`, `isRefObjectType`, and so on. They narrow `Type` to the specific variant.

```typescript
import { isRefObjectType } from '@trapi/core';

if (isRefObjectType(parameter.type)) {
    const schemaName = parameter.type.refName;
}
```

## Helpers

### `into(key)` / `append(key)` / `flag(key)`

Save boilerplate when a handler just copies one argument into a draft field:

```typescript
import { append, controller, flag, into, method } from '@trapi/core';

method({ match: { name: 'Path', on: 'method' }, apply: into('path').positional(0) });
method({ match: { name: 'Tags', on: 'method' }, apply: append('tags').positionalAll() });
controller({ match: { name: 'Hidden', on: 'class' }, apply: flag('hidden') });
```

### `controller` / `method` / `parameter` / `controllerJsDoc` / `methodJsDoc` / `parameterJsDoc`

Identity helpers — pass the handler shape, get the same handler back. Their job is to preserve narrow types at the declaration site.

### `namesForMarker(registry, predicate)` / `tagsForMarker(registry, predicate)`

Enumerate decorator/JSDoc names whose `marker` matches the predicate. Used by the type resolver (and available to anyone authoring marker-aware tooling).

## Stability

The names above are the **documented public contract**. Breaking changes to anything listed here will bump the major version.

`@trapi/metadata` exports nothing else. Its generators, type resolver and cache are internal; for the exports that 2.x had see [Migrating from 2.x to 3.0](/guide/migration-3.0#_4-removed-exports-of-trapi-metadata).
