import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Only these public resources may enter the hosting directory.
const publicFiles = ["index.html", "agenda/index.html", "css", "js", "assets"];

export async function buildSite(root) {
  const output = path.join(root, "dist");
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  for (const entry of publicFiles) {
    const destination = path.join(output, entry);
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(path.join(root, entry), destination, {
      recursive: true,
      filter: (source) => !path.basename(source).startsWith(".")
    });
  }
  return output;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const output = await buildSite(root);
  console.log(`Site preparado em ${output}`);
}
