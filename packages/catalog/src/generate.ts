import { ZipArchive } from "archiver";
import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { access, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { loadCatalog } from "./load.js";
import type { Catalogue } from "./types.js";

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

async function digest(path: string): Promise<string> {
  return createHash("sha256")
    .update(await readFile(path))
    .digest("hex");
}

async function assertArchiveIsImmutable(existing: string, staged: string): Promise<void> {
  if ((await pathExists(existing)) && (await digest(existing)) !== (await digest(staged))) {
    throw new Error(
      `${existing}: published archive differs from the staged package; increment the skill version instead of replacing it`,
    );
  }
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
  for (const asset of [
    "BAS_LOGO_USAGE.md",
    "bas-mark-dark.svg",
    "bas-mark-light.svg",
    "bas-wordmark-dark.svg",
    "bas-wordmark-light.svg",
  ]) {
    await cp(join(root, "assets", "brand", asset), join(publicRoot, "brand", asset));
  }
  await writeFile(join(publicRoot, "catalog.json"), `${JSON.stringify(catalogue, null, 2)}\n`);
  await writeFile(
    join(publicRoot, "llms.txt"),
    [
      "# Bespoke Agent Skills",
      "Reliable skills for serious AI work.",
      "",
      "/skills - searchable portable skill catalogue",
      "/workflow - delivery lifecycle",
      "/standards - publishing standard",
      "/docs - installation and contribution guidance",
      ...catalogue.skills.map((skill) => `/skills/${skill.slug} - ${skill.summary}`),
    ].join("\n") + "\n",
  );
  const index = {
    format: "open-agent-skills",
    generatedAt: catalogue.generatedAt,
    skills: catalogue.skills.map((skill) => ({
      name: skill.slug,
      version: skill.version,
      url: `/.well-known/skills/${skill.slug}/SKILL.md`,
      download: `/downloads/${skill.slug}/${skill.version}/${skill.slug}-${skill.version}.zip`,
    })),
  };
  await mkdir(join(publicRoot, ".well-known", "skills"), { recursive: true });
  await writeFile(
    join(publicRoot, ".well-known", "skills", "index.json"),
    `${JSON.stringify(index, null, 2)}\n`,
  );
  for (const skill of catalogue.skills) {
    const skillDir = join(publicRoot, ".well-known", "skills", skill.slug);
    await mkdir(skillDir, { recursive: true });
    await writeFile(join(skillDir, "SKILL.md"), skill.source.skillMarkdown);
    const archiveDir = join(publicRoot, "downloads", skill.slug, skill.version);
    await mkdir(archiveDir, { recursive: true });
    const archiveName = `${skill.slug}-${skill.version}.zip`;
    const stagedArchive = join(archiveDir, archiveName);
    await writeArchive(stagedArchive, join(root, "skills", skill.slug));
    await assertArchiveIsImmutable(
      join(root, "apps", "site", "public", "downloads", skill.slug, skill.version, archiveName),
      stagedArchive,
    );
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
