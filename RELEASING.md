# Releasing orthotypography

Publishing requires explicit authorization covering the release. Merging a pull
request, a green CI run, or a documentation change does not authorize
publication.

Both registries publish `@orthotypography/core` at the version declared in
`package.json` and repeated in `jsr.json`; the release scripts refuse manifests
whose name, version, or license differ. JSR publishes the TypeScript source
directly; npm receives the ESM package that `npm run npm:build` compiles with
TypeScript into `npm/`. The same version must exist on both registries.

## Publication setup

- The JSR package is linked to this repository.
- npm publishes through trusted publishing (OIDC) from
  `.github/workflows/publish.yml` in the `release` environment. No npm token is
  stored in the repository or its environments; npm `11.5.1` or later on
  Node.js 24 is installed by the workflow for this purpose, and npm attaches
  provenance to each version.
- JSR publishes with `node scripts/jsr.ts publish`, authenticated by the
  workflow's OIDC token. The script runs the `jsr` command-line tool, which
  delegates to `deno publish`, with the Deno binary of the `deno` development
  dependency: both are pinned in `package-lock.json`. Without it, `jsr` 0.14.3
  downloads Deno 2.6.7, whose slow-type check rejects `ERROR_CODES`, which
  Deno 2.9 accepts. Deno thus remains the engine of JSR publication only.
- Keep the `release` environment protected and restricted to release tags.
- The repository variable `PUBLISH_ENABLED` stays absent or `false` outside an
  authorized publication window. The Publish workflow does nothing unless it
  equals `true`.

Renaming the Publish workflow file or the `release` environment breaks npm
trusted publishing until the package's trusted publisher is updated on npm.
Transferring or renaming the repository has the same effect on npm and also
requires updating the linked repository in the JSR package settings.

Since 2 October 2026, npm expires a trusted publisher configuration 48 hours
after its creation unless a successful publication has validated it; a
validated configuration does not expire. A configuration created for a renamed
or transferred repository therefore starts unvalidated. Before a release, check
in the npm package settings that the trusted publisher is active and matches
this repository, workflow, and environment; if it has expired, recreate it and
publish within 48 hours. This is what blocked the npm publication of
`0.2.0-alpha.0` after the repository moved to the `orthotypography`
organization.

## Preparing a release

1. Open a pull request that sets the version in `package.json`, `jsr.json`,
   and the root entries of `package-lock.json`, updates the
   installation example in `README.md`, moves the `Unreleased` entries of
   `CHANGELOG.md` under the new version, and records the prepared state in
   `docs/roadmap.md`.
2. Before merging, run `npm run check`, `npm test`, `npm run jsr:check`, and
   `npm run npm:check`, and confirm that CI passes.
3. After merging and once publication is authorized, create a GitHub release
   whose tag is exactly `v` followed by the version in `package.json`, targeting
   the merged commit on `main`. Prerelease versions must be marked as
   prereleases.
4. Set `PUBLISH_ENABLED` to `true` for the publication window only, and restore
   it afterwards.

The Publish workflow runs on the published GitHub release. It checks that the
tag matches `package.json`, repeats all four checks at the tag, publishes to JSR
and npm, and waits until both registries expose the version with the expected
npm distribution tag.

## npm distribution tags

npm trusted publishing cannot change distribution tags after publication, so
`scripts/release_metadata.ts` selects the tag passed to `npm publish`:

- every `0.x` version, prereleases included, is published as `latest`, so that
  an unversioned `npm install` resolves to the newest preview;
- from `1.0.0`, stable versions are published as `latest`, and prereleases as
  `alpha`, `beta`, or `next`, so they never displace a stable version.

The final workflow step fails unless npm reports the selected tag on the
published version. An explicit `--tag latest` also moves `latest` to a lower
version, so never publish an older `0.x` version after a newer one.

The `alpha` tag used up to `0.1.0-alpha.2` is no longer updated. Removing it is
a manual registry operation:

```sh
npm dist-tag rm @orthotypography/core alpha
```

## CI

The Publish workflow runs on a pinned runner image (`ubuntu-24.04`), while CI
uses `ubuntu-latest`, so that an image change shows up in CI before it can
affect a release. Move the Publish workflow to a newer image only after CI has
passed on it.

The CI workflow runs `npm run check` under Node.js 24 and the tests under
Node.js 22.18.0 and 24 on every pull request and push to `main`. JSR and npm
package checks run for changes to `src/`, `package.json`, `package-lock.json`,
`jsr.json`, the TypeScript configurations, `scripts/`, or the CI and Publish
workflows, and on a manual CI dispatch. Documentation-only
pull requests do not build packages.

## Partial publication recovery

The workflow resolves the exact version independently on JSR and npm before
publishing. A version already present is skipped; only a missing registry is
published. The final step waits for both registries to expose the version and
fails if the release remains incomplete.

A JSR publication can stall without failing; this happened with
`deno publish` before the move to Node.js, and has not yet been observed with
`node scripts/jsr.ts publish`. For
`0.2.0-alpha.0`, cancelling the run, waiting a few minutes, and rerunning it
published to JSR; the rerun skips any registry that already has the version.
For `0.2.0-alpha.1`, two runs stalled in this step, and the second was
cancelled after more than 40 minutes. The version had nevertheless reached
JSR: the third run skipped JSR and published to npm. Check JSR before
concluding that a stalled run published nothing.

To resume a partial publication, rerun the failed workflow. If the original run
is no longer available, dispatch `Publish` manually with the existing release
tag. The tag must still equal `v` followed by the version in `package.json`, and
`PUBLISH_ENABLED` must be `true`. Never increment the version merely to recover
the registry that is missing.

Before resuming, verify that the existing version belongs to this release. The
workflow treats an exact version found on a registry as immutable and
authoritative; it does not overwrite or replace it.
