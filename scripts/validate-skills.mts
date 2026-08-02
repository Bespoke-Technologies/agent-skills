import { resolve } from "node:path";
import { loadCatalog } from "../packages/catalog/src/load.js";

const catalogue = await loadCatalog(resolve(import.meta.dirname, "..", "skills"));
process.stdout.write(`Validated ${catalogue.skills.length} skills.\n`);
