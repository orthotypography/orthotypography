# Contributing to Orthotypography

Thank you for helping improve Orthotypography.

## Before contributing

For substantial changes, open an issue first so that the proposed behavior,
documentary sources, affected language or style presets, and compatibility
requirements can be discussed before implementation.

Every orthotypographic rule should be traceable to an identified authority.
Contributions should include relevant positive examples, negative examples,
exceptions, and tests whenever applicable.

## Development

The project is developed with [Node.js](https://nodejs.org/) 24, or 22.18 at
least, which runs the TypeScript sources, tests, and scripts directly. Node.js is
not required to consume the published packages: source code must remain
portable to the supported JavaScript runtimes and browsers unless a
runtime-specific entry point explicitly states otherwise. `src/` is type-checked
without Node.js types (`tsconfig.build.json`) so that it cannot depend on a
runtime API. Because Node.js strips types rather than compiling them, write only
erasable TypeScript syntax (no enums, namespaces, or constructor parameter
properties) and import relative modules with their `.ts` extension; TypeScript's
`erasableSyntaxOnly` option enforces this.

The scripts are defined in [`package.json`](package.json):

```sh
npm ci                   # install the development tools
npm run check            # formatting, lint, type checks, API documentation, and coverage matrix
npm run format           # format the code with dprint
npm run matrix           # regenerate the coverage matrix table
npm test                 # test suite (node:test), then the performance tests
npm run test:performance # linear growth of the pipeline cost only
npm run jsr:check        # JSR dry run
npm run npm:check        # npm build, smoke test, and pack dry run
npm run bench            # pipeline timing on repeated corpus text
```

Formatting is done by dprint with Deno's style, linting by oxlint with the rules
of `deno lint`'s recommended set, and type checking by TypeScript. Run `check`
and `test` for every source change. Run `jsr:check` and `npm:check` as well when
a change affects the public API, dependencies, or packaging. The formatter
configuration does not include Markdown, so check changed Markdown files
explicitly.

`npm test` includes generic pipeline invariants
(`tests/invariants_test.ts`) and corpus snapshots (`tests/corpus_test.ts`). A
behavior change that alters the corpus output requires `npm run corpus:update`
and a review of the resulting diff in `tests/fixtures/corpus/snapshots.json`. An
invariant violation found in existing code is reported in an issue and listed in
`KNOWN_VIOLATIONS` (`tests/support/invariants.ts`) until it is fixed.

`npm test` then runs `tests/performance/`, alone so that other test files do
not disturb its timing. `tests/performance/scaling_test.ts` times every case of
`tests/support/scaling.ts`, inputs that stress the logical run, dense matches,
protected nodes, the change ledger, and `applyTextChanges`, on two inputs, the
second sixteen times longer, by processor time. It fails when the cost grows
more than 64 times, which a linear cost (16 times) stays far below and a
quadratic one (256 times) far above. A rule that brings a new costly pattern
adds a case there. `npm run bench -- --scaling` measures the same cases at
larger sizes, to locate a growth. For changes that may affect performance,
compare `npm run bench` before and after the change on the same machine; the
values of [`docs/performances-v0.1.md`](docs/performances-v0.1.md) were measured
under Deno.

Tests declare the rules and catalogue exceptions they cover with
`covers(ruleId, [exceptionIds])` (`tests/support/coverage.ts`), called with
literal arguments. `tests/coverage_test.ts` fails when an executable rule, or
one of its exceptions that the core can test, has no covering test. The table of
the coverage matrix is generated from these declarations, the catalogue, the
preset, and `docs/data/matrice-in-2002.json`: run `npm run matrix` after a
change to any of them, since `npm run check` fails on a stale table.

`npm run currency:update -- --write` refreshes the ISO 4217 currency data from its
official source; submit the regenerated data in a dedicated change.

## Pull requests

Work on a dedicated branch based on the current `main` and keep each pull
request focused on one task. Describe the checks you ran and any known
limitation. Add user-facing changes to the `Unreleased` section of
[`CHANGELOG.md`](CHANGELOG.md).

A behavioral rule change should:

- cite the authority and locator that justify it in the catalogue;
- distinguish the documentary catalogue entry from the executable rule, and
  state its default mode and preset membership;
- cover positive cases, negative cases, protected content, and text split across
  segments, and check idempotence where applicable, declaring them with
  `covers`;
- give each exception a stable ID and an English description in the catalogue,
  and a French label in `docs/data/matrice-in-2002.json`;
- update the relevant documents in `docs/`, and regenerate the coverage matrix.

The engine stays independent of Markdown or HTML parsers and editor APIs; those
adapters belong in
[orthotypography-integrations](https://github.com/orthotypography/orthotypography-integrations).

French is accepted only in `docs/`. Code, comments, API documentation, tests,
commit messages, pull requests, and the other repository files are written in
English, except for linguistic data under test and source titles.

## License of contributions

By submitting a contribution to this repository, you agree that your
contribution is licensed under the MIT License that applies to this project.

You represent that you have the right to submit the contribution under those
terms. If you contribute on behalf of an employer or another organization, you
are responsible for ensuring that you have the necessary authorization.

See [LICENSE](LICENSE) for the complete license text.
