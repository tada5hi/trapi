# Caching

The metadata package includes an optional cache layer keyed on a composite SHA-256 over **five contributors**:

1. **`CACHE_SCHEMA_VERSION`** — manually bumped whenever the on-disk shape changes (`Controller`/`Method`/`Parameter`/resolver type nodes/cache wrapper) or the generator produces different metadata from the same input.
2. **Source files** — file path + full text of every non-ignored source file in the TypeScript program. Catches any edit including same-length identifier renames.
3. **Compiler options** — stable JSON of `program.getCompilerOptions()`. Catches `tsconfig.json` changes (`target`, `strict`, `paths`, `jsx`, …).
4. **Resolved registry** — handler `match` / `marker` / `replaces` / `apply.toString()` for every kind, plus each finalizer's `toString()`. Catches local preset edits, preset upgrades, `extends`-chain changes.
5. **Preset name** — included verbatim for fast attribution.

The five parts are null-separated and folded into one sha256 hex digest (`composeCacheKey`). On a hit, controller and type-resolution work is skipped; the source-file walk that feeds the source-files hash still runs (it has to, to compute the key). Preset loading also runs on every call (even before the cache check) so its registry can contribute to the key — intentional, one `require` of cost.

**On-disk format.** Files live at `<directoryPath>/.trapi-metadata-<cacheKey>.json` (default `directoryPath`: `os.tmpdir()`). Each file embeds both `cacheKey` and `schemaVersion`; the reader cross-checks both, so collisions or schema drift fail closed.

**Atomicity.** Writes go to `<file>.<pid>.<rand>.tmp` and `rename` into place — concurrent generators see either the previous file or the new one, never a half-written truncation.

**Eviction.** `maxAgeMs` (default 7 days) is the only knob. After every successful save, files older than the cutoff are pruned opportunistically. Setting `maxAgeMs: 0` disables eviction.

**Bypass.** `strict` mode and `onUnmatchedDecorator` callbacks bypass the cache (read AND write) — strict reporting requires the handler dispatch to actually run, which a cache hit would skip.

`CacheOptions` fields: `enabled`, `directoryPath` (auto-created), `fileName?` (when set, collapses to a single-slot cache at that exact name), `maxAgeMs`.
