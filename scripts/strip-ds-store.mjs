// Removes macOS Finder metadata (.DS_Store) from a build directory. Vite
// copies public/ wholesale; git ignores these files, but a local dist/
// uploaded by hand would include them. Used by vite.config.ts after build,
// on whatever folder the build actually wrote to (LEGACY-07).
import { existsSync, readdirSync, rmSync } from "node:fs";
import { basename, join } from "node:path";

export function stripDsStore(dir) {
  const removed = [];
  if (!existsSync(dir)) return removed;
  for (const file of readdirSync(dir, { recursive: true }))
    if (basename(file) === ".DS_Store") {
      rmSync(join(dir, file));
      removed.push(file);
    }
  return removed;
}
