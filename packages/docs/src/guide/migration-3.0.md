# Migrating from 2.x to 3.0

TRAPI 3.0 moves `@trapi/metadata` to the compiler API of TypeScript 7.1. Presets, handlers and the shape of `Metadata` stay as they are. What changes is the TypeScript version you need, how a broken `tsconfig` is treated, what `@trapi/metadata` exports, and some details of the generated document.

## At a glance

| Area | 2.x | 3.0 |
| --- | --- | --- |
| `tsconfig` that is missing or invalid | Ignored, generation continued with default options | Throws a `ConfigError` |
| TypeScript | `>=5.0.0` | `>=7.1.2` |
| Node.js | `>=24` (through a dependency, not stated) | `>=24` |
| Inline `tsconfig.compilerOptions` | Enum values of the compiler API | `tsconfig.json` notation, e.g. `target: 'ES2022'` |
| Exports of `@trapi/metadata` | Included generators, resolvers and helpers | `generateMetadata`, its options and its errors |
| Generated document | Some computed types ended in `any` | More types are resolved, some schema names change |

## What you may need to change

### 1. A broken `tsconfig` stops the generation

This is the change most projects notice first. In 2.x, a `tsconfig` that could not be read was skipped without a message. In 3.0, `generateMetadata()` throws a `ConfigError`, also when the path comes from the CLI (`--tsconfig` or `metadata.tsconfig`):

| Situation | Code |
| --- | --- |
| The file does not exist | `CONFIG_TSCONFIG_NOT_FOUND` |
| The file or the inline object is invalid | `CONFIG_TSCONFIG_INVALID` |

The message names the file and every problem in it. A relative path resolves against `process.cwd()`.

**Options that TypeScript 7 has removed count as invalid**, even if your build still runs with an older compiler. The usual ones:

| Removed | Replacement |
| --- | --- |
| `baseUrl` | `paths` relative to the `tsconfig.json` |
| `target: "ES5"` | `target: "ES2015"` or later, e.g. `"ES2022"` |
| `moduleResolution: "node"` (`"node10"`) | `"bundler"`, or `"nodenext"` for code that Node.js runs directly |

```json
// 2.x
{
    "compilerOptions": {
        "target": "ES5",
        "module": "ESNext",
        "moduleResolution": "node",
        "baseUrl": ".",
        "paths": {
            "@app/*": ["src/app/*"]
        }
    }
}
```

```json
// 3.0
{
    "compilerOptions": {
        "target": "ES2022",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "paths": {
            "@app/*": ["./src/app/*"]
        }
    }
}
```

With `moduleResolution: "nodenext"`, set `module: "nodenext"` as well. If you imported files through `baseUrl` without an alias (`import { User } from 'models/user'` with `baseUrl: "./src"`), add a catch-all: `"paths": { "*": ["./src/*"] }`.

If the rest of your project has to keep the old options, give TRAPI a `tsconfig` of its own:

```typescript
await generateMetadata({
    entryPoint: 'src/controllers/**/*.ts',
    preset: '@trapi/preset-decorators-express',
    tsconfig: './tsconfig.trapi.json',
});
```

Two cases are still fine:

- A valid `tsconfig` whose `files` or `include` match nothing. The files to analyse come from `entryPoint`.
- No `tsconfig` option at all. The compiler's default options apply, as before. They are now the defaults of TypeScript 7, where `strict` is on.

### 2. TypeScript 7.1.2 or later is required

```bash
npm install --save-dev typescript@^7.1.2
```

TypeScript 5 and 6 are not supported any more. The compiler is now a native binary. The `typescript` package installs the one for your platform through `optionalDependencies` (`@typescript/typescript-<platform>`), so:

- do not install with `--omit=optional`;
- do not copy `node_modules` from one platform to another, for example from macOS into a Linux container. Run the install there.

#### ESLint and other tools that need TypeScript 6

The main entry point of `typescript` 7 has no compiler API, so tools built on the old one do not run with it. For `typescript-eslint`, install TypeScript 6 under an alias that only ESLint sees. This repository does the same.

```json
// package.json
{
    "devDependencies": {
        "typescript": "^7.1.2",
        "typescript-eslint": "^8.75.0",
        "typescript6": "npm:typescript@^6.0.3"
    },
    "overrides": {
        "typescript-eslint": {
            "typescript": "$typescript"
        }
    }
}
```

The `overrides` entry lets npm accept TypeScript 7 next to `typescript-eslint`, whose peer range ends before it. In the ESLint process, a resolve hook then swaps in the alias. It leaves the entry points of the new API (`typescript/sync`, `typescript/ast`) alone, which the alias does not have:

```javascript
// eslint.config.js
import { registerHooks } from 'node:module';

registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'typescript' || specifier.startsWith('typescript/lib/')) {
            return nextResolve(`typescript6${specifier.slice('typescript'.length)}`, context);
        }

        return nextResolve(specifier, context);
    },
});

// A static import would run before the hook is registered.
const { default: tseslint } = await import('typescript-eslint');

export default tseslint.config(tseslint.configs.recommended);
```

### 3. Inline compiler options use the `tsconfig.json` notation

```typescript
// 2.x
import ts from 'typescript';

tsconfig: {
    compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
    },
}

// 3.0
tsconfig: {
    compilerOptions: {
        target: 'ES2022',
        moduleResolution: 'bundler',
    },
}
```

A numeric enum value throws `CONFIG_TSCONFIG_INVALID`. Only `compilerOptions` is read from an inline object. To use `extends`, pass a path.

### 4. Removed exports of `@trapi/metadata`

The package now exports `generateMetadata`, the types of its options, the error classes with their codes and guards, and the cache file name constants. See the [API Reference](/guide/metadata-api-reference).

| Removed | Replacement |
| --- | --- |
| `loadTSConfig`, `softLoadTsconfig`, `TsconfigLoadContext` | Pass the path as `tsconfig` to `generateMetadata()` |
| `CacheOptionsInput` | `Partial<CacheOptions>` |
| `MetadataGenerator`, `MetadataGeneratorContext`, `IMetadataGenerator` | `generateMetadata()` |
| `applyDecoratorHandlers`, `applyJsDocHandlers`, `buildHandlerContext`, `buildJsDocHandlerContext` | `generateMetadata()` with a `preset` or `registry`; `createHandlerContext()` from `@trapi/core` to unit-test a handler |
| `scanSourceFiles` | Internal. Pass the pattern as `entryPoint` |
| `CacheClient`, `ICacheClient`, `CacheData`, `CacheKeyParts`, `CACHE_SCHEMA_VERSION`, `CACHE_DEFAULT_MAX_AGE_MS`, `buildCacheOptions`, `composeCacheKey`, `hashCompilerOptions`, `hashRegistry` | Internal. Configure the cache with the `cache` option |
| `ControllerGenerator`, `MethodGenerator`, `ParameterGenerator`, `IGeneratorContext` | Internal |
| `TypeNodeResolver`, `TypeNodeResolverContext`, `ResolverBase`, `ResolverCache`, `PrimitiveResolver`, `ReferenceResolver`, `SubResolverContext`, `IResolverContext`, `IReferenceTypeRegistry`, `OverrideToken`, `UsableDeclaration`, `toTypeNodeOrFail` | Internal |
| `resolveArrayType`, `resolveIndexedAccessType`, `resolveIntersectionType`, `resolveLiteralType`, `resolveMappedType`, `resolveObjectLiteralType`, `resolveTupleType`, `resolveTypeOperatorType`, `resolveUnionType` | Internal |
| `buildDecoratorArgument`, `buildDecoratorSources`, `buildJsDocSources`, `readNodeDecorators`, `ApplyHandlersOptions`, `DecoratorSourceBuilderOptions`, `JsDocSourceBuilderOptions`, `RawDecorator` | Internal |
| `findDecoratorByName`, `findDecoratorsByName`, `getNodeDecorators`, `hasDecoratorNamed`, `NodeDecorator` | Internal |
| `getJSDoc`, `getJSDocDescription`, `getJSDocTagComment`, `getJSDocTagNames`, `getJSDocTags`, `hasJSDocTag`, `transformJSDocComment`, `JSDocTagName` | Internal |
| `getDeclarationValidators`, `getInitializerValue`, `getLiteralValue`, `getNodeDescription`, `getNodeExtensions`, `hasInitializer` | Internal |
| `prettyLocationOfNode`, `prettyTroubleCause` | Internal. A `ResolverError` carries `file` and `line` |
| `hasOwnProperty`, `isStringArray`, `normalizePath` | Internal. Write your own |

If you need one of the internals, [open an issue](https://github.com/tada5hi/trapi/issues) and describe the use case.

If you implement `IResolverCache` of `@trapi/core`, add its two new methods, `getMarkedType()` and `setMarkedType()`.

### 5. The generated document can differ

Generate the document once with 2.x and once with 3.0, and compare the two before you publish. Expect these differences:

**More types are resolved.** Utility types over a generic parameter, `keyof`, inferred return types and generic references that only the compiler can compute often ended in `any`:

```typescript
interface Box<T> {
    patch: Partial<T>;
    key: keyof T;
}

@Get('/box')
box(): Box<User> { /* ... */ }
// 2.x: any
// 3.0: a schema `BoxUser` with the optional properties of User and its property names
```

**Schema names change where a type argument was lost or not normalised.** Clients generated from the document get new type names.

| Type | 2.x | 3.0 |
| --- | --- | --- |
| `Page<User>` as an inferred return type | `Pageany` | `PageUser` |
| `Page<Post>` inside a `Post` that refers to it | `Page<Post>`, without properties | `PagePost` |
| `V1.Item` of a namespace as an inferred return type | `Item` | `V1.Item` |

**Derived models keep their inherited properties.** With `Animal { friend?: Dog }` and `Dog extends Animal`, the schema `Dog` had only its own properties if `Animal` was reached first. It now has all of them, whichever comes first.

**Controllers, and with them the paths, have a fixed order.** The files of each entry point are sorted by path, and the entry points keep the order you list them in. In 2.x the order was the one the file search returned, which could change from run to run.

**Descriptions and defaults are kept** on types that are written out in place. `Partial<User>` and `Omit<User, 'id'>` now carry the comments and default values of the properties of `User`, inherited ones included.

**The order can differ** for the members of a computed union (`keyof User`, `Exclude<...>`) and for the properties of a computed object (`Partial<Admin>`, `Pick<...>`). A union keeps the order you wrote it in. The order has no meaning in JSON Schema, but it shows up in a diff.

**Labelled links in descriptions** keep the label apart: `{@link User|the user}` was `{@link Userthe user}` and is `{@link User |the user}`.

**Validator tags on a property are read from the property.** `/** @maxLength 255 */` on a property of a type literal, an interface or a class, and on a type alias, now reaches the schema. In 2.x such a tag was ignored, and one on the interface applied to all of its properties; move it to the properties it is meant for. `@uniqueItems` is now written as `uniqueItems: true`; it was dropped before. In Swagger 2.0 and OpenAPI 3.0, a property whose type is a reference is written as the bare `$ref`, which allows no keywords next to it: put the tag on the referenced type alias, or use OpenAPI 3.1 or later.

Cached metadata of 2.x is not reused. The first run after the upgrade generates it again; there is nothing to delete.

### 6. New: an error code for the compiler process

The compiler runs in a process of its own, which `generateMetadata()` starts and ends. If that process fails, you get a `GeneratorError` with the code `GENERATOR_COMPILER_FAILED` and the original error as `cause`. While a parameter is resolved, the code is `GENERATOR_PARAMETER_GENERATION_FAILED`, as for any other error there.

## Known limits

- A type that is nested deeper than the resolver follows ends in `any` at that point. The types around it are kept.
- A generic that refers to itself with a growing type argument has no last level. It ends in `any` after a few:

  ```typescript
  interface Grow<T> {
      value: T;
      next?: Grow<T[]>;
  }
  ```

- In OpenAPI 2.0, a generic alias of a union (`type Result<T> = T | { error: string }`) can be an object schema without properties. OpenAPI 3.x documents have the full union.

## Migration checklist

- [ ] Check that the `tsconfig` you pass exists, and replace `baseUrl`, `target: "ES5"` and `moduleResolution: "node"`.
- [ ] Install `typescript@^7.1.2`. If you use `typescript-eslint`, add the TypeScript 6 alias.
- [ ] Write inline `compilerOptions` as in a `tsconfig.json`.
- [ ] Replace imports of removed exports of `@trapi/metadata`.
- [ ] Generate the document, compare it with the one of 2.x, and regenerate clients if schema names changed.

## See also

- [Installation](/guide/metadata-installation): requirements of `@trapi/metadata`
- [Configuration](/guide/metadata-configuration#tsconfig): the `tsconfig` option
- [API Reference](/guide/metadata-api-reference): the public exports
- [Supported TypeScript Types](/guide/advanced-type-support): what the resolver models
