import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

type RootManifest = {
  packageManager?: string;
  scripts?: Record<string, string>;
};

async function readRootManifest(): Promise<RootManifest> {
  const text = await readFile(resolve(process.cwd(), "package.json"), "utf8");
  return JSON.parse(text) as RootManifest;
}

describe("workspace contract", () => {
  test("declares the required release commands and pinned package manager", async () => {
    const manifest = await readRootManifest();

    expect(manifest.packageManager).toMatch(/^pnpm@10\./);
    expect(Object.keys(manifest.scripts ?? {})).toEqual(
      expect.arrayContaining([
        "format:check",
        "lint",
        "typecheck",
        "test",
        "test:catalog",
        "test:skills",
        "build",
        "test:e2e",
        "test:a11y",
        "test:commands",
        "lighthouse",
      ]),
    );
  });
});
