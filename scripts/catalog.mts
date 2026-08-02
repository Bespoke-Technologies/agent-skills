import { resolve } from "node:path";
import { generateCatalogue } from "../packages/catalog/src/generate.js";

const root = resolve(import.meta.dirname, "..");
const catalogue = await generateCatalogue(root);
process.stdout.write(`Generated ${catalogue.skills.length} skills.\n`);
