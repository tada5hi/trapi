# Installation

Add the package as a dependency:

```bash
npm install --save @trapi/swagger
```

## Requirements

- **Node.js** ≥ 24
- **TypeScript** ≥ 7.1.2 — only for [`@trapi/metadata`](/guide/metadata-installation), which uses the compiler API at runtime. `@trapi/swagger` itself does not need it.

`@trapi/swagger` takes finished metadata and does not depend on `@trapi/metadata`. Install that package too if you want to extract the metadata from TypeScript sources:

```bash
npm install --save @trapi/metadata
```

For the extraction you also need a decorator mapping — a shipped preset (`@trapi/preset-decorators-express` or `@trapi/preset-typescript-rest`), or your own:

```bash
npm install --save @trapi/preset-decorators-express @decorators/express
```

## Module Format

ESM-only. Same caveat as `@trapi/metadata`: set `"type": "module"` in your `package.json` or load via dynamic `import()` from CommonJS.

## Verify

```typescript
import { generateSwagger } from '@trapi/swagger';

const spec = await generateSwagger({
    version: 'v3',
    metadata: {
        entryPoint: 'src/controllers/**/*.ts',
        preset: '@trapi/preset-decorators-express',
    },
    data: { name: 'My API', version: '1.0.0' },
});

console.log(spec.openapi);  // '3.0.0'
```

Once that runs, continue to [Generating a Spec](/guide/swagger-generation).
