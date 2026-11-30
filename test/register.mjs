import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function resolveFile(abs) {
  if (path.extname(abs) && existsSync(abs)) return abs;
  for (const ext of [".ts", ".tsx", ".json", ".js", ".mjs"]) {
    if (existsSync(abs + ext)) return abs + ext;
  }
  for (const index of ["index.ts", "index.tsx", "index.js"]) {
    const candidate = path.join(abs, index);
    if (existsSync(candidate)) return candidate;
  }
  return abs;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const file = resolveFile(path.join(root, "src", specifier.slice(2)));
      return nextResolve(pathToFileURL(file).href, context);
    }
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !path.extname(specifier)) {
      const parent = context.parentURL ? fileURLToPath(context.parentURL) : root;
      const file = resolveFile(path.resolve(path.dirname(parent), specifier));
      return nextResolve(pathToFileURL(file).href, context);
    }
    return nextResolve(specifier, context);
  },
});
