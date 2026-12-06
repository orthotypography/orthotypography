/**
 * The package's name and version, read from `package.json`, which npm builds
 * from, and checked against `jsr.json`, which JSR publishes from: a release
 * must carry the same name and version on both registries.
 */
import { readFileSync } from "node:fs";

/** Name and version shared by the npm and JSR manifests. */
export interface PackageManifest {
  readonly name: string;
  readonly version: string;
}

const root = new URL("../", import.meta.url);

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(new URL(path, root), "utf8"));
}

/** Returns the error of each field on which two manifests disagree. */
export function compareManifests(
  npm: Readonly<Record<string, unknown>>,
  jsr: Readonly<Record<string, unknown>>,
): string[] {
  const errors: string[] = [];
  for (const field of ["name", "version", "license"] as const) {
    if (npm[field] !== jsr[field]) {
      errors.push(
        `package.json ${field} ${JSON.stringify(npm[field])} differs from ` +
          `jsr.json ${field} ${JSON.stringify(jsr[field])}`,
      );
    }
  }
  return errors;
}

/** Reads the manifests, and throws if they disagree. */
export function readManifest(): PackageManifest {
  const npm = readJson("package.json");
  const errors = compareManifests(npm, readJson("jsr.json"));
  if (errors.length > 0) throw new Error(errors.join("\n"));
  const { name, version } = npm;
  if (typeof name !== "string" || typeof version !== "string") {
    throw new Error("package.json must declare a name and a version");
  }
  return { name, version };
}
