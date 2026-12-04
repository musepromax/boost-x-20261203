// main.ts — entry program for the Boost-X Dec 3 entry.
// Copies POSTS.json from this repository into the output directory
// (MAKEFUN_OUTPUT_DIR, default /output), byte for byte, and exits 0.
// Nothing written here is scored: the house reads POSTS.json from the
// repository and the posts themselves from X.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(fileURLToPath(new URL(".", import.meta.url)));
const source = join(repoRoot, "POSTS.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "POSTS.json");

if (!existsSync(source)) {
  console.error(`error: POSTS.json not found at ${source}`);
  process.exit(1);
}

// Validate the list before copying it: a malformed POSTS.json copied
// silently would fail the entry at the gate instead of here.
let posts: unknown;
try {
  posts = JSON.parse(readFileSync(source, "utf8")).posts;
} catch (err) {
  console.error(`error: POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
const urlPattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
if (
  !Array.isArray(posts) ||
  posts.length < 1 ||
  posts.length > 4 ||
  !posts.every((p) => typeof p === "string" && urlPattern.test(p))
) {
  console.error(
    "error: POSTS.json must hold a \"posts\" list of 1 to 4 x.com status URLs",
  );
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
console.log(`copied POSTS.json to ${target}`);
