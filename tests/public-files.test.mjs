import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

test("HTML and CSS reference existing local resources", async () => {
  const missing = [];
  for (const file of ["index.html", "agenda/index.html", "css/styles.css", "css/agenda-admin.css"]) {
    const content = await readFile(path.join(root, file), "utf8");
    const pattern = file.endsWith(".css")
      ? /url\(["']?([^)'"\s]+)/g
      : /(?:src|href)="([^"]+)"/g;
    for (const match of content.matchAll(pattern)) {
      const reference = match[1];
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
      const relative = reference.split(/[?#]/)[0];
      if (!relative) continue;
      const resolved = relative.startsWith("/")
        ? path.join(root, relative.slice(1))
        : path.resolve(root, path.dirname(file), relative);
      try {
        await access(resolved);
      } catch {
        missing.push(`${file}: ${reference}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test("Hosting publishes only the prepared directory", async () => {
  const config = JSON.parse(await readFile(path.join(root, "firebase.json"), "utf8"));
  assert.equal(config.hosting.public, "dist");
  assert.ok(config.hosting.predeploy.includes("node scripts/build.mjs"));
  const headers = config.hosting.headers.find((entry) => entry.source === "**").headers;
  assert.ok(headers.some(({ key, value }) => key === "X-Content-Type-Options" && value === "nosniff"));
  assert.ok(headers.some(({ key, value }) => key === "Referrer-Policy" && value === "strict-origin-when-cross-origin"));
});
