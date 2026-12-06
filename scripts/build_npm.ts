/**
 * Builds the npm package into `npm/`: the library compiled by TypeScript
 * (`tsconfig.build.json`), its declarations, the sources the declaration maps
 * point to, the documentation, and a `package.json` derived from the
 * repository's.
 *
 * Run with `npm run npm:build`.
 */
import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { readManifest } from "./manifest.ts";

const ROOT = new URL("../", import.meta.url);
const OUT = new URL("npm/", ROOT);
const DOCUMENTS = [
  "CHANGELOG.md",
  "LICENSE",
  "README.md",
  "RELEASING.md",
] as const;
const ENTRY_POINTS = {
  ".": "mod",
  "./catalogue": "catalogue/mod",
  "./registry": "registry/mod",
} as const;

const { name, version } = readManifest();
if (name !== "@orthotypography/core") {
  throw new Error(`Unexpected package name: ${name}`);
}
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
  throw new Error(`Invalid package version: ${version}`);
}
const repository = JSON.parse(
  await readFile(new URL("package.json", ROOT), "utf8"),
);

await rm(OUT, { recursive: true, force: true });

execFileSync(process.execPath, [
  fileURLToPath(new URL("node_modules/typescript/bin/tsc", ROOT)),
  "--project",
  fileURLToPath(new URL("tsconfig.build.json", ROOT)),
], { stdio: "inherit" });

// TypeScript rewrites the `.ts` extensions of relative imports in the
// JavaScript it emits, not in the declarations; point those at the `.js`
// files too, as consumers' tools expect. The lengths are equal, so the
// declaration maps stay exact.
for (const file of await readdir(new URL("types/", OUT), { recursive: true })) {
  if (file.endsWith(".d.ts.map")) {
    // The maps point at the repository's `src/`; the package has its copy
    // one level up from `types/`.
    const url = new URL(`types/${file}`, OUT);
    const map = JSON.parse(await readFile(url, "utf8"));
    map.sources = map.sources.map((source: string) =>
      source.replace(/^((?:\.\.\/)*)\.\.\/src\//, "$1src/")
    );
    await writeFile(url, JSON.stringify(map));
    continue;
  }
  if (!file.endsWith(".d.ts")) continue;
  const url = new URL(`types/${file}`, OUT);
  const text = await readFile(url, "utf8");
  await writeFile(
    url,
    text.replace(
      /((?:from|import)\s*\(?\s*)(["'])(\.\.?\/[^"']*)\.ts\2/g,
      "$1$2$3.js$2",
    ),
  );
}

// The declaration maps lead editors to the TypeScript sources.
await cp(new URL("src/", ROOT), new URL("src/", OUT), { recursive: true });

for (const document of DOCUMENTS) {
  await cp(new URL(document, ROOT), new URL(document, OUT));
}
await mkdir(new URL("docs/", OUT), { recursive: true });
for (
  const entry of await readdir(new URL("docs/", ROOT), { withFileTypes: true })
) {
  if (entry.isFile() && entry.name.endsWith(".md")) {
    await cp(
      new URL(`docs/${entry.name}`, ROOT),
      new URL(`docs/${entry.name}`, OUT),
    );
  }
}

const published = {
  name,
  version,
  description: repository.description,
  keywords: repository.keywords,
  author: repository.author,
  homepage: repository.homepage,
  repository: repository.repository,
  license: repository.license,
  bugs: repository.bugs,
  type: "module",
  module: "./esm/mod.js",
  types: "./types/mod.d.ts",
  // The same shape as the packages built by dnt until 0.2.0-alpha.1: one
  // `import` condition per entry point.
  exports: Object.fromEntries(
    Object.entries(ENTRY_POINTS).map(([subpath, path]) => [subpath, {
      import: {
        types: `./types/${path}.d.ts`,
        default: `./esm/${path}.js`,
      },
    }]),
  ),
  // The library is ECMAScript 2022 with no runtime API; this range is the
  // one the published package has always declared, not the Node.js versions
  // the repository is developed with.
  engines: { node: ">=18" },
};

await writeFile(
  new URL("package.json", OUT),
  `${JSON.stringify(published, null, 2)}\n`,
);
