# Changelog

## [3.0.1](https://github.com/tada5hi/trapi/compare/core-v3.0.0...core-v3.0.1) (2027-01-01)


### Bug Fixes

* **deps:** bump the minorandpatch group with 2 updates ([#1007](https://github.com/tada5hi/trapi/issues/1007)) ([ff110f8](https://github.com/tada5hi/trapi/commit/ff110f85a9d536db3aef65953401879fce1f9d2b))
* **deps:** bump the minorandpatch group with 3 updates ([#1008](https://github.com/tada5hi/trapi/issues/1008)) ([9d1bb61](https://github.com/tada5hi/trapi/commit/9d1bb618b33cbad3c12ab1e719b393c1a4bb1eea))

## [3.0.0](https://github.com/tada5hi/trapi/compare/core-v2.3.1...core-v3.0.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* **metadata:** `IResolverCache` has two new methods, `getMarkedType()` and `setMarkedType()`.

### Features

* **cli:** add a polling backend to trapi watch ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **core:** look up presets from the working directory first ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **core:** report an incompatible handler target with an issue code ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **metadata:** add normalizeUnicode for ignore and allow ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **metadata:** read validator tags from properties and name parameter decorators ([#1000](https://github.com/tada5hi/trapi/issues/1000)) ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))


### Bug Fixes

* **cli:** reload typescript configs and ignore own outputs in trapi watch ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **deps:** bump the minorandpatch group with 2 updates ([#988](https://github.com/tada5hi/trapi/issues/988)) ([88223b2](https://github.com/tada5hi/trapi/commit/88223b2e3069036ff51c5814e0f55fc02174da72))
* **metadata:** keep inherited properties and order controllers by path ([#997](https://github.com/tada5hi/trapi/issues/997)) ([67cd7da](https://github.com/tada5hi/trapi/commit/67cd7dad442596c856fc3c4e9b8bc41efc90e8a8))

## [2.3.1](https://github.com/tada5hi/trapi/compare/core-v2.3.0...core-v2.3.1) (2026-12-11)


### Bug Fixes

* **deps:** bump dependencies to latest versions ([#975](https://github.com/tada5hi/trapi/issues/975)) ([2d66446](https://github.com/tada5hi/trapi/commit/2d66446ee3f8f9130c99e9817b9bf49676732b93))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#974](https://github.com/tada5hi/trapi/issues/974)) ([6af2bea](https://github.com/tada5hi/trapi/commit/6af2beabb5fd1543af876ba8c5a55d55a5088eb1))

## [2.3.0](https://github.com/tada5hi/trapi/compare/core-v2.2.0...core-v2.3.0) (2026-11-15)


### Features

* preset finalize hooks, success media types, strict readers ([#961](https://github.com/tada5hi/trapi/issues/961)) ([78da6da](https://github.com/tada5hi/trapi/commit/78da6da27672d46f9a0ce2a4dd40791f60bff081))


### Bug Fixes

* **core,metadata:** diamond preset duplicates, last duplicate success response ([#963](https://github.com/tada5hi/trapi/issues/963)) ([a5819a3](https://github.com/tada5hi/trapi/commit/a5819a356612ac49f2c3112df0b16cf529c8ccc0))

## [2.2.0](https://github.com/tada5hi/trapi/compare/core-v2.1.2...core-v2.2.0) (2026-11-13)


### Features

* **core,metadata,swagger:** handler-set success status, context parameter types, any http auth scheme ([#955](https://github.com/tada5hi/trapi/issues/955)) ([3d3e120](https://github.com/tada5hi/trapi/commit/3d3e120d5078716d2c4d21af51195e214f500a7a))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#952](https://github.com/tada5hi/trapi/issues/952)) ([3d7087d](https://github.com/tada5hi/trapi/commit/3d7087d90efa1821ecccecce203f64bd740cf28e))
* **deps:** bump zod from 4.5.4 to 4.6.7 ([#940](https://github.com/tada5hi/trapi/issues/940)) ([66f6753](https://github.com/tada5hi/trapi/commit/66f6753c344035fb4d03b999e91b361260d95e4d))

## [2.1.2](https://github.com/tada5hi/trapi/compare/core-v2.1.1...core-v2.1.2) (2026-09-08)


### Miscellaneous Chores

* **core:** Synchronize main versions

## [2.1.1](https://github.com/tada5hi/trapi/compare/core-v2.1.0...core-v2.1.1) (2026-09-07)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#905](https://github.com/tada5hi/trapi/issues/905)) ([a4e4c06](https://github.com/tada5hi/trapi/commit/a4e4c066f72e128c5646aad1f28837b82e488fca))

## [2.1.0](https://github.com/tada5hi/trapi/compare/core-v2.0.5...core-v2.1.0) (2026-09-07)


### Bug Fixes

* tsconfig extends resolution, v3 tag cascade, operationId propagation ([#899](https://github.com/tada5hi/trapi/issues/899)) ([3cc293b](https://github.com/tada5hi/trapi/commit/3cc293bf882fb663a916cae8d887dfeefeb9b28e)), closes [#895](https://github.com/tada5hi/trapi/issues/895)

## [2.0.5](https://github.com/tada5hi/trapi/compare/core-v2.0.4...core-v2.0.5) (2026-08-18)


### Bug Fixes

* **deps:** bump @types/node, nx and validup ([367b823](https://github.com/tada5hi/trapi/commit/367b8238d9254ec1855e8e530b1a3b081695324c))

## [2.0.4](https://github.com/tada5hi/trapi/compare/core-v2.0.3...core-v2.0.4) (2026-07-31)


### Bug Fixes

* **deps:** bump validup to v1 and migrate to @validup/zod ([a63582b](https://github.com/tada5hi/trapi/commit/a63582bc9bc5bf9aec00c0ab4b9cfc93e32dd67c))

## [2.0.3](https://github.com/tada5hi/trapi/compare/core-v2.0.2...core-v2.0.3) (2026-07-22)


### Bug Fixes

* **deps:** bump locter to v4.1.0 ([0604934](https://github.com/tada5hi/trapi/commit/06049348c1077ef69b0a9de059a25aba9f40be7c))
* **deps:** bump the minorandpatch group with 2 updates ([#868](https://github.com/tada5hi/trapi/issues/868)) ([df36e63](https://github.com/tada5hi/trapi/commit/df36e639c4f772401ca1370d2373baa2968ac945))

## [2.0.2](https://github.com/tada5hi/trapi/compare/core-v2.0.1...core-v2.0.2) (2026-07-21)


### Bug Fixes

* **deps:** bump locter to v4 beta and migrate to the read/write API ([#861](https://github.com/tada5hi/trapi/issues/861)) ([e5c7021](https://github.com/tada5hi/trapi/commit/e5c7021e0a632143d50e9ce9ed4182b65709fbcb))
* **deps:** bump the minorandpatch group across 1 directory with 10 updates ([#863](https://github.com/tada5hi/trapi/issues/863)) ([1897fdc](https://github.com/tada5hi/trapi/commit/1897fdc26c3abfac2034bbebc924bcb7ae11322c))

## [2.0.1](https://github.com/tada5hi/trapi/compare/core-v2.0.0...core-v2.0.1) (2026-06-04)


### Bug Fixes

* **deps:** bump locter to v3 and remaining minor/patch updates ([9acd603](https://github.com/tada5hi/trapi/commit/9acd603dda3b24f3b94e1e563e878be26978d0aa))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#849](https://github.com/tada5hi/trapi/issues/849)) ([4bfa470](https://github.com/tada5hi/trapi/commit/4bfa470e49cf5a581228326a31301df35ecaee64))
* **deps:** bump the minorandpatch group across 1 directory with 5 updates ([#838](https://github.com/tada5hi/trapi/issues/838)) ([5721721](https://github.com/tada5hi/trapi/commit/57217210eca89b00e868773b42ca6fa28ece0e9b))

## [2.0.0](https://github.com/tada5hi/trapi/compare/core-v2.0.0-beta.4...core-v2.0.0) (2026-05-08)


### Miscellaneous Chores

* **core:** Synchronize main versions

## [2.0.0-beta.4](https://github.com/tada5hi/trapi/compare/core-v2.0.0-beta.3...core-v2.0.0-beta.4) (2026-05-06)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 3 updates ([#820](https://github.com/tada5hi/trapi/issues/820)) ([35b9e59](https://github.com/tada5hi/trapi/commit/35b9e594ef3e48e5c22df350c184ca41862390e2))

## 2.0.0-beta.3 (2026-05-05)


### ⚠ BREAKING CHANGES

* **swagger:** generateSwagger no longer accepts MetadataGenerateOptions. Callers must invoke generateMetadata themselves and pass the result via options.metadata.
* **core:** `@trapi/metadata` no longer exports the framework-neutral domain types or decorator machinery. Import them from `@trapi/core` instead. Preset packages must declare `@trapi/core` as a `peerDependency` (not `@trapi/metadata`). Preset loading errors now throw `CoreError` (with codes from `CoreErrorCode`) rather than `MetadataError` / `ConfigError`.

### Features

* **core:** extract @trapi/core for framework-neutral types and decorator machinery ([#814](https://github.com/tada5hi/trapi/issues/814)) ([d37facf](https://github.com/tada5hi/trapi/commit/d37facfd040876cee16c58688047a2a2d8262751))
* **swagger:** decouple from @trapi/metadata, accept only pre-built Metadata ([#817](https://github.com/tada5hi/trapi/issues/817)) ([6bc5238](https://github.com/tada5hi/trapi/commit/6bc5238f55950797f8d78d3d41266fecf2bb0911))
