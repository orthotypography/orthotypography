import { appendFile } from "node:fs/promises";
import { readManifest } from "./manifest.ts";
import { npmDistTag } from "./release_metadata.ts";

export interface RegistryPresence {
  readonly jsr: boolean;
  readonly npm: boolean;
}

type Fetcher = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

function hasVersion(
  metadata: unknown,
  version: string,
  label: string,
): boolean {
  if (typeof metadata !== "object" || metadata === null) {
    throw new Error(`Invalid ${label} registry metadata`);
  }
  const versions = (metadata as { versions?: unknown }).versions;
  if (typeof versions !== "object" || versions === null) {
    throw new Error(`Invalid ${label} versions metadata`);
  }
  return Object.hasOwn(versions, version);
}

async function fetchMetadata(
  url: string,
  label: string,
  fetcher: Fetcher,
): Promise<unknown> {
  const response = await fetcher(url, {
    cache: "no-store",
    headers: {
      accept: "application/json",
      "cache-control": "no-cache",
    },
  });
  if (response.status === 404) return { versions: {} };
  if (!response.ok) {
    throw new Error(
      `${label} registry returned ${response.status} ${response.statusText}`,
    );
  }
  return await response.json();
}

async function versionEndpointExists(
  url: string,
  label: string,
  fetcher: Fetcher,
): Promise<boolean> {
  const response = await fetcher(url, {
    cache: "no-store",
    headers: {
      accept: "application/json",
      "cache-control": "no-cache",
    },
  });
  if (response.status === 404) return false;
  if (!response.ok) {
    throw new Error(
      `${label} registry returned ${response.status} ${response.statusText}`,
    );
  }
  return true;
}

/** Resolves whether an exact immutable version exists on both registries. */
export async function fetchRegistryPresence(
  packageName: string,
  version: string,
  fetcher: Fetcher = fetch,
): Promise<RegistryPresence> {
  const jsrUrl = `https://jsr.io/${packageName}/meta.json`;
  const npmVersionUrl = `https://registry.npmjs.org/${
    encodeURIComponent(packageName)
  }/${encodeURIComponent(version)}`;
  const [jsrMetadata, npm] = await Promise.all([
    fetchMetadata(jsrUrl, "JSR", fetcher),
    versionEndpointExists(npmVersionUrl, "npm", fetcher),
  ]);
  return {
    jsr: hasVersion(jsrMetadata, version, "JSR"),
    npm,
  };
}

/** Resolves the npm distribution tags of a package. */
export async function fetchNpmDistTags(
  packageName: string,
  fetcher: Fetcher = fetch,
): Promise<Readonly<Record<string, string>>> {
  const url = `https://registry.npmjs.org/-/package/${
    encodeURIComponent(packageName)
  }/dist-tags`;
  const response = await fetcher(url, {
    cache: "no-store",
    headers: {
      accept: "application/json",
      "cache-control": "no-cache",
    },
  });
  if (!response.ok) {
    throw new Error(
      `npm registry returned ${response.status} ${response.statusText}`,
    );
  }
  const tags: unknown = await response.json();
  if (
    typeof tags !== "object" || tags === null || Array.isArray(tags) ||
    Object.values(tags).some((value) => typeof value !== "string")
  ) {
    throw new Error("Invalid npm dist-tags metadata");
  }
  return tags as Readonly<Record<string, string>>;
}

async function writeOutputs(presence: RegistryPresence): Promise<void> {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (outputPath === undefined) {
    throw new Error("GITHUB_OUTPUT is not available.");
  }
  await appendFile(
    outputPath,
    `jsr_exists=${presence.jsr}\nnpm_exists=${presence.npm}\n`,
  );
}

async function requireBothRegistries(): Promise<void> {
  const manifest = readManifest();
  const distTag = npmDistTag(manifest.version);
  const attempts = 30;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const presence = await fetchRegistryPresence(
      manifest.name,
      manifest.version,
    );
    const tagged = presence.npm
      ? (await fetchNpmDistTags(manifest.name))[distTag]
      : undefined;
    if (presence.jsr && presence.npm && tagged === manifest.version) return;
    if (attempt === attempts) {
      throw new Error(
        `Incomplete release ${manifest.version}: ` +
          `JSR=${presence.jsr}, npm=${presence.npm}, ` +
          `npm ${distTag}=${tagged ?? "unverified"}`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 10_000));
  }
}

if (import.meta.main) {
  if (process.argv.slice(2).includes("--require-all")) {
    await requireBothRegistries();
  } else {
    const manifest = readManifest();
    const presence = await fetchRegistryPresence(
      manifest.name,
      manifest.version,
    );
    await writeOutputs(presence);
    console.log(
      `Release ${manifest.version}: JSR=${presence.jsr}, npm=${presence.npm}`,
    );
  }
}
