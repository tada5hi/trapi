# Changelog

## [3.0.1](https://github.com/tada5hi/trapi/compare/cli-v3.0.0...cli-v3.0.1) (2027-01-01)


### Bug Fixes

* **deps:** bump the minorandpatch group with 2 updates ([#1007](https://github.com/tada5hi/trapi/issues/1007)) ([ff110f8](https://github.com/tada5hi/trapi/commit/ff110f85a9d536db3aef65953401879fce1f9d2b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^3.0.0 to ^3.0.1
    * @trapi/swagger bumped from ^3.0.0 to ^3.0.1

## [3.0.0](https://github.com/tada5hi/trapi/compare/cli-v2.3.1...cli-v3.0.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* **metadata:** `@trapi/metadata` requires `typescript` >=7.1.2. A tsconfig that is named but missing, or that is invalid, throws a `ConfigError` instead of falling back to default options; options removed in typescript 7 (`baseUrl`, `target: ES5`, `moduleResolution: node`) are invalid. Inline `tsconfig.compilerOptions` use the tsconfig.json notation.
* **metadata:** `@trapi/metadata` only exports `generateMetadata`, its option types, the error classes with their codes and guards, and the cache file constants. The resolver, the generator classes, the decorator orchestrator, the JSDoc and initializer helpers, the tsconfig loaders, the cache internals and the context interfaces are internal. Types that ended in `any` are resolved, so documents and schema names can change.

### Features

* **cli:** add a polling backend to trapi watch ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **core:** look up presets from the working directory first ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **core:** report an incompatible handler target with an issue code ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **metadata:** add normalizeUnicode for ignore and allow ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **metadata:** read validator tags from properties and name parameter decorators ([#1000](https://github.com/tada5hi/trapi/issues/1000)) ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))
* **metadata:** resolve checker types directly and reduce the public api ([#991](https://github.com/tada5hi/trapi/issues/991)) ([4854976](https://github.com/tada5hi/trapi/commit/485497637a8f279cb42f31e2d54a3f1b2c81ef0c))
* **metadata:** use the typescript 7.1 compiler api ([#992](https://github.com/tada5hi/trapi/issues/992)) ([399c98e](https://github.com/tada5hi/trapi/commit/399c98ee9817347ac0914180c1ed983254c9c8f4))


### Bug Fixes

* **cli:** reload typescript configs and ignore own outputs in trapi watch ([6e06a45](https://github.com/tada5hi/trapi/commit/6e06a45a270807e6f92fb039e7355d17bec17f5c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.3.1 to ^3.0.0
    * @trapi/swagger bumped from ^2.3.1 to ^3.0.0

## [2.3.1](https://github.com/tada5hi/trapi/compare/cli-v2.3.0...cli-v2.3.1) (2026-12-11)


### Bug Fixes

* **deps:** bump dependencies to latest versions ([#975](https://github.com/tada5hi/trapi/issues/975)) ([2d66446](https://github.com/tada5hi/trapi/commit/2d66446ee3f8f9130c99e9817b9bf49676732b93))
* **deps:** bump the minorandpatch group across 1 directory with 12 updates ([#974](https://github.com/tada5hi/trapi/issues/974)) ([6af2bea](https://github.com/tada5hi/trapi/commit/6af2beabb5fd1543af876ba8c5a55d55a5088eb1))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.3.0 to ^2.3.1
    * @trapi/swagger bumped from ^2.3.0 to ^2.3.1

## [2.3.0](https://github.com/tada5hi/trapi/compare/cli-v2.2.0...cli-v2.3.0) (2026-11-15)


### Miscellaneous Chores

* **cli:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.2.0 to ^2.3.0
    * @trapi/swagger bumped from ^2.2.0 to ^2.3.0

## [2.2.0](https://github.com/tada5hi/trapi/compare/cli-v2.1.2...cli-v2.2.0) (2026-11-13)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#952](https://github.com/tada5hi/trapi/issues/952)) ([3d7087d](https://github.com/tada5hi/trapi/commit/3d7087d90efa1821ecccecce203f64bd740cf28e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.1.2 to ^2.2.0
    * @trapi/swagger bumped from ^2.1.2 to ^2.2.0

## [2.1.2](https://github.com/tada5hi/trapi/compare/cli-v2.1.1...cli-v2.1.2) (2026-09-08)


### Miscellaneous Chores

* **cli:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.1.1 to ^2.1.2
    * @trapi/swagger bumped from ^2.1.1 to ^2.1.2

## [2.1.1](https://github.com/tada5hi/trapi/compare/cli-v2.1.0...cli-v2.1.1) (2026-09-07)


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 13 updates ([#905](https://github.com/tada5hi/trapi/issues/905)) ([a4e4c06](https://github.com/tada5hi/trapi/commit/a4e4c066f72e128c5646aad1f28837b82e488fca))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.1.0 to ^2.1.1
    * @trapi/swagger bumped from ^2.1.0 to ^2.1.1

## [2.1.0](https://github.com/tada5hi/trapi/compare/cli-v2.0.5...cli-v2.1.0) (2026-09-07)


### Features

* stable path operationIds, OpenAPI 3 content types, swagger.transform hook ([#902](https://github.com/tada5hi/trapi/issues/902)) ([8314456](https://github.com/tada5hi/trapi/commit/83144562af3bb1e7e526d91513014af2bb29ef12))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.5 to ^2.1.0
    * @trapi/swagger bumped from ^2.0.5 to ^2.1.0

## [2.0.5](https://github.com/tada5hi/trapi/compare/cli-v2.0.4...cli-v2.0.5) (2026-08-18)


### Bug Fixes

* **deps:** bump @types/node, nx and validup ([367b823](https://github.com/tada5hi/trapi/commit/367b8238d9254ec1855e8e530b1a3b081695324c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.4 to ^2.0.5
    * @trapi/swagger bumped from ^2.0.4 to ^2.0.5

## [2.0.4](https://github.com/tada5hi/trapi/compare/cli-v2.0.3...cli-v2.0.4) (2026-07-31)


### Miscellaneous Chores

* **cli:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.3 to ^2.0.4
    * @trapi/swagger bumped from ^2.0.3 to ^2.0.4

## [2.0.3](https://github.com/tada5hi/trapi/compare/cli-v2.0.2...cli-v2.0.3) (2026-07-22)


### Bug Fixes

* **deps:** bump locter to v4.1.0 ([0604934](https://github.com/tada5hi/trapi/commit/06049348c1077ef69b0a9de059a25aba9f40be7c))
* **deps:** bump the minorandpatch group with 2 updates ([#868](https://github.com/tada5hi/trapi/issues/868)) ([df36e63](https://github.com/tada5hi/trapi/commit/df36e639c4f772401ca1370d2373baa2968ac945))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.2 to ^2.0.3
    * @trapi/swagger bumped from ^2.0.2 to ^2.0.3

## [2.0.2](https://github.com/tada5hi/trapi/compare/cli-v2.0.1...cli-v2.0.2) (2026-07-21)


### Bug Fixes

* **deps:** bump locter to v4 beta and migrate to the read/write API ([#861](https://github.com/tada5hi/trapi/issues/861)) ([e5c7021](https://github.com/tada5hi/trapi/commit/e5c7021e0a632143d50e9ce9ed4182b65709fbcb))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.1 to ^2.0.2
    * @trapi/swagger bumped from ^2.0.1 to ^2.0.2

## [2.0.1](https://github.com/tada5hi/trapi/compare/cli-v2.0.0...cli-v2.0.1) (2026-06-04)


### Bug Fixes

* **deps:** bump locter to v3 and remaining minor/patch updates ([9acd603](https://github.com/tada5hi/trapi/commit/9acd603dda3b24f3b94e1e563e878be26978d0aa))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.0 to ^2.0.1
    * @trapi/swagger bumped from ^2.0.0 to ^2.0.1

## [2.0.0](https://github.com/tada5hi/trapi/compare/cli-v0.1.2-beta.3...cli-v2.0.0) (2026-05-08)


### Miscellaneous Chores

* **cli:** Synchronize main versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.0-beta.4 to ^2.0.0
    * @trapi/swagger bumped from ^2.0.0-beta.4 to ^2.0.0

## [0.1.2-beta.3](https://github.com/tada5hi/trapi/compare/cli-v0.1.2-beta.2...cli-v0.1.2-beta.3) (2026-05-07)


### Features

* **cli:** config file, subcommands, and styled output ([#827](https://github.com/tada5hi/trapi/issues/827)) ([4b9b595](https://github.com/tada5hi/trapi/commit/4b9b595179ccfa580ccdc41cbff6705cff9948c3))

## [0.1.2-beta.2](https://github.com/tada5hi/trapi/compare/cli-v0.1.1-beta.2...cli-v0.1.2-beta.2) (2026-05-06)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.0-beta.3 to ^2.0.0-beta.4
    * @trapi/swagger bumped from ^2.0.0-beta.3 to ^2.0.0-beta.4

## [0.1.1-beta.2](https://github.com/tada5hi/trapi/compare/cli-v0.1.2-beta.0...cli-v0.1.1-beta.2) (2026-05-05)


### ⚠ BREAKING CHANGES

* **swagger:** generateSwagger no longer accepts MetadataGenerateOptions. Callers must invoke generateMetadata themselves and pass the result via options.metadata.

### Features

* **swagger:** decouple from @trapi/metadata, accept only pre-built Metadata ([#817](https://github.com/tada5hi/trapi/issues/817)) ([6bc5238](https://github.com/tada5hi/trapi/commit/6bc5238f55950797f8d78d3d41266fecf2bb0911))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.0-beta.2 to ^2.0.0-beta.3
    * @trapi/swagger bumped from ^2.0.0-beta.2 to ^2.0.0-beta.3

## [0.1.2-beta.0](https://github.com/tada5hi/trapi/compare/cli-v0.1.1-beta.0...cli-v0.1.2-beta.0) (2026-05-04)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.0-beta.1 to ^2.0.0-beta.2
    * @trapi/swagger bumped from ^2.0.0-beta.1 to ^2.0.0-beta.2

## [0.1.1-beta.0](https://github.com/tada5hi/trapi/compare/cli-v0.1.0-beta.0...cli-v0.1.1-beta.0) (2026-04-30)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^2.0.0-beta.0 to ^2.0.0-beta.1
    * @trapi/swagger bumped from ^2.0.0-beta.0 to ^2.0.0-beta.1

## 0.1.0-beta.0 (2026-04-30)


### ⚠ BREAKING CHANGES

* **presets:** multi path support

### Features

* **cli:** add @trapi/cli package with  command ([#800](https://github.com/tada5hi/trapi/issues/800)) ([adc0510](https://github.com/tada5hi/trapi/commit/adc05109b545efa7eb308774f73ee05ec82e47ec))


### Bug Fixes

* **deps:** bump the minorandpatch group across 1 directory with 4 updates ([#802](https://github.com/tada5hi/trapi/issues/802)) ([e8466da](https://github.com/tada5hi/trapi/commit/e8466da4e9f4a56733d26462ca43527ccbe2e653))


### Code Refactoring

* **presets:** make framework presets self-contained ([#804](https://github.com/tada5hi/trapi/issues/804)) ([dc896b4](https://github.com/tada5hi/trapi/commit/dc896b4caefbba51bc6a3df24a2e709abd7946c9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @trapi/metadata bumped from ^1.3.0 to ^2.0.0-beta.0
    * @trapi/swagger bumped from ^1.3.0 to ^2.0.0-beta.0
