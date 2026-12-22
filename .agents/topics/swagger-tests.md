# Swagger spec compliance tests

The following test files verify OpenAPI compliance. They use inline metadata, unless a row names the fixture `metadata.json`:

| File | What it tests |
|------|--------------|
| `ref-sibling-properties.spec.ts` | `$ref` is the only key in a schema object, in V2 and V3.0 (3.1 and 3.2 allow siblings, which is not covered here) |
| `nullable-types.spec.ts` | V2 `x-nullable`, V3 `nullable`, nullable refs |
| `enum-compliance.spec.ts` | String/numeric/mixed enums, `x-enum-varnames`, V3 `anyOf` |
| `multiple-responses.spec.ts` | Multiple status codes, void 204, response examples |
| `security-schemes.spec.ts` | Basic, API key, OAuth2 flows, AND/OR security |
| `file-upload.spec.ts` | V2 `type: file` formData, V3 multipart requestBody |
| `intersection-types.spec.ts` | V2 flattened properties, V3 `allOf` |
| `additional-properties.spec.ts` | V2 boolean vs V3 typed schema |
| `edge-cases.spec.ts` | Empty required arrays, void responses, spec structure |
| `error-paths.spec.ts` | Duplicate body params, body+form and bodyProp+form conflict, cookie filtering, hidden methods |
| `schema-validation.spec.ts` | V2/V3 output validated against official OAI JSON Schemas |
| `config-variations.spec.ts` | specificationExtra merging, collectionFormat, info defaults |
| `generate-swagger.spec.ts` | `generateSwagger()` entry point: pre-built metadata for V2 and V3, rejection of missing or malformed metadata |
| `never-type.spec.ts` | `never` returns emit no schema |
| `union-composition.spec.ts` | Union vs discriminated-union emission |
| `union-type-endpoint.spec.ts` | Union parameter and return types, from the fixture `metadata.json` |
| `primitive-endpoint.spec.ts`, `parameterized-endpoint.spec.ts`, `type-endpoint.spec.ts`, `abstract-entity-endpoint.spec.ts` | Documents generated from the fixture `metadata.json` |
| `v3.spec.ts` | `Version.V3` gives a 3.0.0 document |
| `tag-cascade.spec.ts` | Controller→method tag/response cascade in V3, omitted empty `tags` |
| `path-variables.spec.ts` | Undeclared path-template variables synthesized as required path parameters; `data.pathParameters` descriptions for synthesized and declared path parameters |
| `parameter-flags.spec.ts` | `allowEmptyValue` emitted only for query parameters (V3) and nowhere in V2; `allowReserved` never emitted; the only `validateV31Spec` coverage of a document carrying operation parameters — the v3.0 schema is Draft-04 and cannot catch the query-only rule |
| `content-types.spec.ts` | Consumes/produces resolution: method, controller cascade, document defaults, form-data |
| `metadata-immutability.spec.ts` | Emission leaves `Metadata` byte-identical; repeated and cross-version emission from one object is stable; the `@BodyProp` merge runs once per operation rather than accumulating across mounts |
| `body-bodyprop-named-type.spec.ts` | `@Body` of a non-object-literal type plus `@BodyProp` keeps both halves: V3 composes with `allOf` (refObject, refAlias, `any`, `object`), V2 flattens a refObject (through `referenceTypes`, with full property/model annotation fidelity) or an alias chain onto one; an intersection or an open `any`/`object` body is also flattened — `getSchemaForIntersectionType` carries `required` across but not per-member property annotations. A `refObject` body rejects in both emitters if its `refName` has no matching (or a wrong-kind) `referenceTypes` entry, rather than V3 composing a dangling/wrong `$ref`. A body with no object shape at all (scalar, array, **union**, alias over any of them, **cyclic alias**) is rejected by both emitters with `SWAGGER_BODY_PROP_TYPE_CONFLICT` rather than emitting an unsatisfiable schema or losing a half. The V2/V3 parity is the point: cases are asserted for both emitters, except the missing or wrong-kind reference (V3) and the intersection (V2) |
| `success-response.spec.ts` | A schema-less `204` emits no body (V2/V3/V3.1); a `200` with its own `produces` next to a `409`: V3 scopes it per response, V2 lists it operation-wide |
| `v2-parameter-types.spec.ts` | Swagger 2.0 non-body parameters carry an inline `type`: `refEnum`/`refAlias` dereferenced, cyclic aliases guarded, `object`/unmodellable shapes floored to `string`, body parameters keep their `$ref` |
