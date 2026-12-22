# Installation

Add the package as a dependency:

```bash
npm install --save @trapi/metadata
```

## Peer Requirements

- **Node.js** ≥ 24
- **TypeScript** ≥ 7.1.2 — required at runtime because TRAPI drives the TypeScript compiler API to analyse your source. The version from your project is used; TRAPI does not bundle one.

TypeScript is declared as a peer dependency, so your project's `typescript` version is the one TRAPI will use. The compiler is a native binary, which the `typescript` package installs for your platform through `optionalDependencies`. Install with optional dependencies, and on the platform you run on.

::: tip Using typescript-eslint?
`typescript-eslint` still needs TypeScript 6. Install that version under an alias that only ESLint uses, see [Migrating from 2.x to 3.0](/guide/migration-3.0#eslint-and-other-tools-that-need-typescript-6).
:::

## Module Format

`@trapi/metadata` is an ESM-only package. Your project must either set `"type": "module"` in `package.json` or load it via dynamic `import()` from CommonJS.

::: tip Authoring a custom preset?
You don't need `@trapi/metadata` for that. Install [**`@trapi/core`**](https://www.npmjs.com/package/@trapi/core) instead — it ships the IR types, handler/preset types, and authoring helpers (`controller(...)`, `into`, `append`, `flag`, `readString`, …) without pulling in the `typescript` peer dependency. See [Custom Presets](/guide/advanced-custom-presets).
:::

## Bundled With…

You normally install it alongside either `@trapi/swagger` (if you want OpenAPI output) or a consumer you've written yourself:

```bash
# Typical setup
npm install --save @trapi/metadata @trapi/swagger @trapi/preset-decorators-express @decorators/express
```

- `@decorators/express` — runtime decorator library (or [`typescript-rest`](https://github.com/thiagobustamante/typescript-rest), or [your own](/guide/advanced-custom-presets))
- `@trapi/preset-decorators-express` — preset that interprets the chosen decorator vocabulary
- `@trapi/swagger` — OpenAPI emitter
- The TRAPI marker decorators (`@Hidden`, `@Tags`, `@Description`, `@IsInt`, …) are recognised out of the box by both framework presets — no extra package is needed. Write the marker decorators inline yourself or copy from [`examples/decorators`](https://github.com/tada5hi/trapi/tree/master/examples/decorators)

## Verify

Once installed, a minimal smoke test:

```typescript
import { generateMetadata } from '@trapi/metadata';

const metadata = await generateMetadata({
    entryPoint: ['src/controllers/**/*.ts'],
    preset: '@trapi/preset-decorators-express',
});

console.log(metadata.controllers.length, 'controller(s) discovered');
```

If that runs without errors, continue to [Configuration](/guide/metadata-configuration).
