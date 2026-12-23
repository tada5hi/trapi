# Testing

## Setup

- **Framework**: Vitest 5
- **Coverage**: v8 provider (built-in)
- **Pattern**: `*.spec.ts` and `*.test.ts` files in `test/unit/` directories
- **Config**: Per-package `test/vitest.config.ts`

## Running Tests

```bash
# All packages
npx nx run-many -t test

# Single package
npx nx run @trapi/metadata:test
npx nx run @trapi/swagger:test

# With coverage
npx nx run @trapi/metadata:test:coverage
```

## Coverage Thresholds

The `@trapi/metadata` package enforces coverage minimums:

| Metric     | Threshold |
|------------|-----------|
| Branches   | 58%       |
| Functions  | 77%       |
| Lines      | 73%       |
| Statements | 73%       |

The `@trapi/swagger` package: branches 58%, functions 77%, lines 70%, statements 70%.

Coverage excludes: `.d.ts` files, decorator mapper functions, resolver TS-specific functions, validator utilities.

## Test Structure

Tests are organized by module:

```
packages/metadata/test/
├── vitest.config.ts
├── helpers/
│   └── compiler.ts     # createTestCompiler()
├── parity/             # Recorded results of the parity corpus
├── unit/
│   ├── cache.spec.ts
│   ├── public-api.spec.ts # Runtime exports of the package
│   ├── decorator/
│   ├── filesystem/     # Order of the source files
│   ├── generator/
│   │   ├── metadata.spec.ts          # Core metadata generation
│   │   ├── generate-metadata.spec.ts # generateMetadata() entry-point scenarios
│   │   ├── reference-types.spec.ts   # Reference type resolution
│   │   ├── controller.spec.ts        # Controller-level metadata (tags, paths, methods, JSDoc)
│   │   ├── parameters.spec.ts        # Parameter extraction (query, body, form, path, defaults)
│   │   ├── responses.spec.ts         # Response descriptions, examples, produces
│   │   ├── security.spec.ts          # Security scheme extraction and inheritance
│   │   ├── complex-types.spec.ts     # Circular refs, generics, intersections, nullable, Record
│   │   ├── conditional-types.spec.ts # Conditional and mapped type resolution
│   │   ├── utility-types.spec.ts     # Partial/Pick/Omit/Record/NonNullable/... coverage
│   │   ├── never-type.spec.ts        # never in returns, unions, and exhaustive checks
│   │   ├── error-paths.spec.ts       # Invalid inputs, empty metadata, edge cases
│   │   ├── lifecycle.spec.ts         # Compiler process ends after success, errors and a crash
│   │   ├── request-budget.spec.ts    # Number of requests to the compiler process
│   │   ├── finalize.spec.ts          # Finalizer order (preset, extends, inline registry), cache
│   │   ├── success-response.spec.ts  # successProduces, no-content statuses, reason phrases
│   │   └── description-status.spec.ts # Preset @Description status resolution
│   ├── resolver/
│   │   ├── parity.spec.ts             # Parity corpus against its recorded results
│   │   ├── order-independence.spec.ts # Same type, whatever was resolved before it
│   │   └── written-order.spec.ts      # Order of written and computed unions
│   └── utils/
└── data/         # Test fixtures (controller files with decorators), data/parity for the corpus

packages/swagger/test/
├── vitest.config.ts
├── helpers/
│   ├── metadata-builder.ts  # Typed factory functions for inline metadata fixtures
│   └── schema-validator.ts  # OAI JSON Schema validation (Draft-04 + 2020-12)
├── schemas/
│   ├── v2.0-schema.json     # Official OAI Swagger 2.0 JSON Schema
│   ├── v3.0-schema.json     # Official OAI OpenAPI 3.0 JSON Schema
│   ├── v3.0-schema.yaml     # YAML copy of the 3.0 schema
│   └── v3.1-schema.json     # Official OAI OpenAPI 3.1 JSON Schema (also used for 3.2 output)
├── unit/
│   ├── specification/  # Endpoint specification tests
│   └── utils/
└── data/         # Test fixtures (pre-built metadata.json)
```

## Test Patterns

- Tests import `describe`, `it`, `expect`, etc. explicitly from `vitest`
- **Metadata tests** use fixture controller files in `test/data/` decorated with TRAPI decorators, then verify the extracted metadata structure
- **Swagger tests (legacy)** load pre-built `metadata.json` via `locter`, generate specs, and assert with `jsonata` expressions
- **Swagger tests (spec compliance)** construct metadata inline using `test/helpers/metadata-builder.ts` factory functions, generate specs, and assert directly on the output objects. This pattern is self-contained, tests exactly one behavior per test, and doesn't depend on shared fixture files.
- Tests that need the TypeScript compiler use `createTestCompiler()` (`packages/metadata/test/helpers/compiler.ts`): one compiler process per spec file, ended in `afterAll`

### Resolver and compiler process

A change to the type resolver or to the access to the compiler has to keep these specs green:

- **Parity corpus** (`resolver/parity.spec.ts`): every fixture method in `test/data/parity/` against its recorded result in `test/parity/expected.json`. After an intended change, run the spec with `UPDATE_PARITY=1` and review the difference. See [type-first resolution](topics/type-first-resolution.md).
- **Order independence** (`resolver/order-independence.spec.ts`): every finite input of the corpus gives the same type alone and after all other methods of its fixture, in both orders. A named type is cached, so its content must not depend on what reached it first.
- **Lifecycle** (`generator/lifecycle.spec.ts`): the compiler process ends after success, an error and a crash, and a crash is reported instead of giving an incomplete result.
- **Request budget** (`generator/request-budget.spec.ts`): an upper limit for the requests to the compiler process per fixture. Requests decide the duration of a run and, unlike time, are the same on every machine. It also limits the source files whose syntax tree is fetched; more of them means that dependency declaration files are read as trees. If it fails, look for a question that is asked per node instead of together; see [TypeScript API](topics/typescript-api.md#cost).

## Assertion Conventions

### Assert the exact shape — never branch on type

**Bad** — conditional assertions silently pass when no branch matches:
```typescript
if (type.typeName === 'refAlias') {
    expect(alias.type.typeName).toEqual('nestedObjectLiteral');
} else if (type.typeName === 'refObject') {
    expect(obj.properties).toContain('name');
}
// If typeName is neither → zero assertions run, test passes silently
```

**Good** — assert the concrete shape directly:
```typescript
expect(type.typeName).toEqual('refAlias');
const alias = type as RefAliasType;
expect(alias.type.typeName).toEqual('nestedObjectLiteral');
```

### Why this matters

The metadata resolver's output shape for a given input is deterministic. Tests should pin the exact shape, not hedge across possibilities. If the output shape changes, the test should fail explicitly — not silently pass through a different branch.

### Rules

1. **No `if/else` on `typeName`** — assert the expected `typeName` directly with `expect().toEqual()`. If the shape genuinely varies, write separate tests for each case.
2. **No helpers that return `undefined` on mismatch** — helpers that silently return `undefined` when the type doesn't match (e.g., `findObjectLiteral`) mask failures. Assert the type before unwrapping.
3. **Always verify leaf values** — don't stop at `expect(method).toBeDefined()`. Assert property names, property types, required flags, and ref names.
4. **Test fixture types must be used as return types** — if a type alias is defined in a test fixture, it must appear as an actual method return type. Unused type aliases don't test resolution.
5. **Verify `refName` on reference types** — always check `refName` to confirm the right type alias or object was resolved.

## Swagger Spec Compliance Tests

The specs in `packages/swagger/test/unit/specification/` use inline metadata to verify OpenAPI compliance, for the V2 and the V3 emitter. What each file covers: [swagger tests](topics/swagger-tests.md). Only `validateV31Spec` catches a parameter field that is not allowed at its location; the bundled v3.0 schema does not.
