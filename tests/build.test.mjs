import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, access, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildSite } from "../scripts/build.mjs";

test("build publishes only public resources and removes stale files", async () => {
  const temp = path.join(os.tmpdir(), "opencode");
  await mkdir(temp, { recursive: true });
  const root = await mkdtemp(path.join(temp, "resenha-build-"));
  try {
    for (const file of [
      "index.html", "agenda/index.html", "css/styles.css", "js/app.js",
      "assets/images/photo.webp", "assets/.private", "FIREBASE-SETUP.md",
      "secrets.txt", "CONTEUDO/raw.png", "dist/stale.txt"
    ]) {
      await mkdir(path.dirname(path.join(root, file)), { recursive: true });
      await writeFile(path.join(root, file), file);
    }
    const output = await buildSite(root);
    for (const file of ["index.html", "agenda/index.html", "css/styles.css", "js/app.js", "assets/images/photo.webp"]) {
      assert.equal(await readFile(path.join(output, file), "utf8"), file);
    }
    for (const file of ["stale.txt", "secrets.txt", "FIREBASE-SETUP.md", "CONTEUDO", "assets/.private"]) {
      await assert.rejects(access(path.join(output, file)), { code: "ENOENT" });
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
