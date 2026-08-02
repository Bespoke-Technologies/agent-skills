import { ZipArchive } from "archiver";
import { createWriteStream } from "node:fs";
import { access, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import * as yauzl from "yauzl";
import {
  buildDiscoveryDocument,
  computeDiscoveryDigest,
  DISCOVERY_INDEX_FILE,
  WELL_KNOWN_DIRECTORIES,
  type DiscoveryEntry,
} from "./discovery.js";
import { loadCatalog } from "./load.js";
import type { Catalogue } from "./types.js";

/**
 * The only approved brand artwork. `bas-logo-concept.png` is the supplied
 * logo; no substitute mark may be drawn to stand in for it.
 */
export const BRAND_ASSETS = ["BAS_LOGO_USAGE.md", "bas-logo-concept.png"] as const;

type PublicCatalogue = Omit<Catalogue, "skills"> & {
  skills: Array<
    Omit<Catalogue["skills"][number], "source"> & { source: { skillMarkdown: string } }
  >;
};

function toPublicCatalogue(catalogue: Catalogue): PublicCatalogue {
  return {
    generatedAt: catalogue.generatedAt,
    skills: catalogue.skills.map(({ source, ...skill }) => ({
      ...skill,
      source: { skillMarkdown: source.skillMarkdown },
    })),
  };
}

async function pathExists(path: string): Promise<boolean> {
  return access(path).then(
    () => true,
    () => false,
  );
}

const textFileExtension = /\.(?:cjs|css|html|js|json|md|mjs|ps1|py|sh|svg|ts|tsx|txt|ya?ml)$/i;

function normaliseArchiveContent(path: string, content: Buffer): Buffer {
  if (!textFileExtension.test(path)) return content;
  return Buffer.from(content.toString("utf8").replace(/\r\n?/g, "\n"), "utf8");
}

function readArchive(path: string): Promise<Map<string, Buffer>> {
  return new Promise((resolveArchive, rejectArchive) => {
    yauzl.open(path, { lazyEntries: true }, (openError, archive) => {
      if (openError) {
        rejectArchive(openError);
        return;
      }
      if (!archive) {
        rejectArchive(new Error(`${path}: could not open archive`));
        return;
      }

      const files = new Map<string, Buffer>();
      let settled = false;
      const fail = (error: Error) => {
        if (settled) return;
        settled = true;
        archive.close();
        rejectArchive(error);
      };

      archive.once("error", fail);
      archive.on("entry", (entry: yauzl.Entry) => {
        if (entry.fileName.endsWith("/")) {
          archive.readEntry();
          return;
        }
        if (entry.fileName.startsWith("/") || entry.fileName.split("/").includes("..")) {
          fail(new Error(`${path}: archive contains an unsafe entry path: ${entry.fileName}`));
          return;
        }
        if (files.has(entry.fileName)) {
          fail(new Error(`${path}: archive contains a duplicate entry: ${entry.fileName}`));
          return;
        }

        archive.openReadStream(entry, (streamError, stream) => {
          if (streamError) {
            fail(streamError);
            return;
          }

          const chunks: Buffer[] = [];
          stream.on("data", (chunk: Buffer | string) => {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          });
          stream.once("error", fail);
          stream.once("end", () => {
            files.set(entry.fileName, Buffer.concat(chunks));
            archive.readEntry();
          });
        });
      });
      archive.once("end", () => {
        if (settled) return;
        settled = true;
        resolveArchive(files);
      });
      archive.readEntry();
    });
  });
}

function writeArchive(destination: string, skillRoot: string): Promise<void> {
  return new Promise((resolveArchive, rejectArchive) => {
    const output = createWriteStream(destination);
    const archive = new ZipArchive({ zlib: { level: 9 } });
    output.on("close", resolveArchive);
    output.on("error", rejectArchive);
    archive.on("error", rejectArchive);
    archive.pipe(output);
    archive.directory(skillRoot, false);
    void archive.finalize();
  });
}

async function assertArchiveIsImmutable(existing: string, staged: string): Promise<boolean> {
  if (!(await pathExists(existing))) return false;

  const [publishedFiles, stagedFiles] = await Promise.all([
    readArchive(existing),
    readArchive(staged),
  ]);
  const filesMatch =
    publishedFiles.size === stagedFiles.size &&
    [...publishedFiles].every(([path, published]) => {
      const stagedContent = stagedFiles.get(path);
      return (
        stagedContent !== undefined &&
        normaliseArchiveContent(path, published).equals(
          normaliseArchiveContent(path, stagedContent),
        )
      );
    });

  if (!filesMatch) {
    throw new Error(
      `${existing}: published archive differs from the staged package; increment the skill version instead of replacing it`,
    );
  }

  return true;
}

async function stageDistribution(
  root: string,
  catalogue: PublicCatalogue,
  transactionRoot: string,
): Promise<string> {
  const publicRoot = join(transactionRoot, "public");
  await mkdir(join(publicRoot, "brand"), { recursive: true });
  const existingDownloads = join(root, "apps", "site", "public", "downloads");
  if (await pathExists(existingDownloads)) {
    await cp(existingDownloads, join(publicRoot, "downloads"), { recursive: true });
  }
  for (const asset of BRAND_ASSETS) {
    await cp(join(root, "assets", "brand", asset), join(publicRoot, "brand", asset));
  }
  await writeFile(join(publicRoot, "catalog.json"), `${JSON.stringify(catalogue, null, 2)}\n`);
  await writeFile(
    join(publicRoot, "llms.txt"),
    [
      "# Bespoke Agent Skills",
      "Evidence-backed agent workflows.",
      "",
      "/skills - searchable portable skill catalogue",
      "/workflow - delivery lifecycle",
      "/standards - publishing standard",
      "/docs - installation and contribution guidance",
      ...catalogue.skills.map((skill) => `/skills/${skill.slug} - ${skill.summary}`),
    ].join("\n") + "\n",
  );
  const discoveryEntries: DiscoveryEntry[] = [];
  for (const skill of catalogue.skills) {
    const archiveDir = join(publicRoot, "downloads", skill.slug, skill.version);
    await mkdir(archiveDir, { recursive: true });
    const archiveName = `${skill.slug}-${skill.version}.zip`;
    const stagedArchive = join(archiveDir, archiveName);
    const generatedArchive = join(transactionRoot, "archives", skill.slug, archiveName);
    await mkdir(join(transactionRoot, "archives", skill.slug), { recursive: true });
    await writeArchive(generatedArchive, join(root, "skills", skill.slug));
    const publishedArchive = join(
      root,
      "apps",
      "site",
      "public",
      "downloads",
      skill.slug,
      skill.version,
      archiveName,
    );
    const archiveAlreadyPublished = await assertArchiveIsImmutable(
      publishedArchive,
      generatedArchive,
    );
    if (!archiveAlreadyPublished) await cp(generatedArchive, stagedArchive);

    // Digest the staged bytes rather than the freshly generated ones: an
    // already-published archive is kept verbatim, and the CLI rejects any
    // entry whose digest does not match what the origin actually serves.
    discoveryEntries.push({
      name: skill.slug,
      description: skill.summary,
      type: "archive",
      url: `/downloads/${skill.slug}/${skill.version}/${archiveName}`,
      digest: computeDiscoveryDigest(await readFile(stagedArchive)),
      version: skill.version,
    });
  }

  const discovery = buildDiscoveryDocument(catalogue.generatedAt, discoveryEntries);
  for (const directory of WELL_KNOWN_DIRECTORIES) {
    const discoveryRoot = join(publicRoot, ".well-known", directory);
    await mkdir(discoveryRoot, { recursive: true });
    await writeFile(
      join(discoveryRoot, DISCOVERY_INDEX_FILE),
      `${JSON.stringify(discovery, null, 2)}\n`,
    );
    // The CLI rewrites a bare `/.well-known/<dir>/<name>` source onto
    // `<name>/SKILL.md`, so mirror the raw manifest under every directory.
    for (const skill of catalogue.skills) {
      const skillDir = join(discoveryRoot, skill.slug);
      await mkdir(skillDir, { recursive: true });
      await writeFile(join(skillDir, "SKILL.md"), skill.source.skillMarkdown);
    }
  }
  return publicRoot;
}

async function publishTransaction(options: {
  stagedCatalogue: string;
  catalogueTarget: string;
  stagedPublic: string;
  publicTarget: string;
  transactionRoot: string;
}): Promise<void> {
  const suffix = basename(options.transactionRoot);
  const catalogueBackup = `${options.catalogueTarget}.backup-${suffix}`;
  const publicBackup = `${options.publicTarget}.backup-${suffix}`;
  let catalogueBackedUp = false;
  let cataloguePublished = false;
  let publicBackedUp = false;
  let publicPublished = false;

  try {
    await mkdir(join(options.catalogueTarget, ".."), { recursive: true });
    if (await pathExists(options.catalogueTarget)) {
      await rename(options.catalogueTarget, catalogueBackup);
      catalogueBackedUp = true;
    }
    await rename(options.stagedCatalogue, options.catalogueTarget);
    cataloguePublished = true;

    if (await pathExists(options.publicTarget)) {
      await rename(options.publicTarget, publicBackup);
      publicBackedUp = true;
    }
    await rename(options.stagedPublic, options.publicTarget);
    publicPublished = true;

    await Promise.all([
      rm(catalogueBackup, { force: true }),
      rm(publicBackup, { recursive: true, force: true }),
    ]);
  } catch (error) {
    if (publicPublished) await rm(options.publicTarget, { recursive: true, force: true });
    if (publicBackedUp) await rename(publicBackup, options.publicTarget);
    if (cataloguePublished) await rm(options.catalogueTarget, { force: true });
    if (catalogueBackedUp) await rename(catalogueBackup, options.catalogueTarget);
    throw error;
  }
}

export async function generateCatalogue(root: string): Promise<PublicCatalogue> {
  const catalogue = toPublicCatalogue(await loadCatalog(join(root, "skills")));
  const transactionRoot = await mkdtemp(join(tmpdir(), "bas-generation-"));

  try {
    const stagedCatalogue = join(transactionRoot, "catalog.ts");
    await writeFile(
      stagedCatalogue,
      `// Generated by scripts/catalog.mts. Do not edit.\nexport const catalogue = ${JSON.stringify(catalogue, null, 2)} as const;\n`,
    );
    const stagedPublic = await stageDistribution(root, catalogue, transactionRoot);
    await publishTransaction({
      stagedCatalogue,
      catalogueTarget: join(root, "packages", "catalog", "generated", "catalog.ts"),
      stagedPublic,
      publicTarget: join(root, "apps", "site", "public"),
      transactionRoot,
    });
    return catalogue;
  } finally {
    await rm(transactionRoot, { recursive: true, force: true });
  }
}
