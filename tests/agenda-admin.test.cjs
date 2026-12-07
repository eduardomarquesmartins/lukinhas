const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
function load(configured = false) {
  const nodes = new Map();
  const context = vm.createContext({
    URL, console: { error() {} },
    document: {
      getElementById(id) {
        if (!nodes.has(id)) nodes.set(id, { hidden: true, value: "", classList: { add() {}, remove() {} }, addEventListener() {} });
        return nodes.get(id);
      },
      querySelector() { return null; }, querySelectorAll() { return []; }
    },
    window: { isResenhaFirebaseConfigured: () => configured }
  });
  vm.runInContext(fs.readFileSync("js/agenda-admin.js", "utf8"), context);
  return { context, nodes, run: (code) => vm.runInContext(code, context) };
}
test("real calendar dates and safe URLs", () => {
  const { run } = load();
  assert.equal(run('isRealDate("2024-02-29")'), true);
  for (const date of ["2026-02-29", "2026-04-31", "0000-01-01", "2026-13-01"]) {
    assert.equal(run(`isRealDate("${date}")`), false);
    assert.equal(run(`parseDateParts("${date}").brDate`), "Sem data");
  }
  for (const url of ["javascript:alert(1)", "data:text/html,a", "//example.com", "https://user:pass@example.com"]) {
    assert.equal(run(`isSafeUrl(${JSON.stringify(url)})`), false);
  }
  assert.equal(run('isSafeUrl("https://example.com/tickets")'), true);
});
test("unconfigured bootstrap disables login", () => {
  const { nodes } = load();
  assert.equal(nodes.get("login-submit-btn").disabled, true);
  assert.equal(nodes.get("setup-warning").hidden, false);
});
test("configured bootstrap import rejection leaves a persistent error and disables login", async () => {
  const { nodes } = load(true);
  // Flush the dynamic-import rejection and bootstrap catch microtasks.
  await new Promise((resolve) => setImmediate(resolve));
  const error = nodes.get("login-error");
  assert.equal(error.hidden, false);
  assert.match(error.textContent, /Não foi possível iniciar o painel Firebase/);
  assert.equal(nodes.get("login-submit-btn").disabled, true);
  assert.equal(nodes.get("dashboard-section").hidden, true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(error.hidden, false);
  assert.match(error.textContent, /Não foi possível iniciar o painel Firebase/);
});
test("validateShow rejects invalid UF, oversized event and unsafe custom URL", () => {
  const { context, run } = load();
  context.payload = {
    date: "2026-12-05", uf: "RS", event: "Show", city: "Cidade",
    status: "Completo", variant: "olive", ctaAction: "whatsapp", ctaUrl: ""
  };
  assert.equal(run("validateShow(payload)"), true);
  assert.equal(run('validateShow({ ...payload, uf: "R" })'), false);
  assert.equal(run('validateShow({ ...payload, event: "x".repeat(161) })'), false);
  assert.equal(run('validateShow({ ...payload, ctaAction: "custom", ctaUrl: "javascript:alert(1)" })'), false);
});
test("current config builds all sample payloads without errors", () => {
  const { run, context } = load();
  vm.runInContext(fs.readFileSync("js/config.js", "utf8"), context);
  const samples = run("buildSamples(window.RESENHA_CONFIG.agenda)");
  assert.equal(samples.length, run("window.RESENHA_CONFIG.agenda.length"));
  assert.ok(samples.length > 0);
  assert.equal(new Set(samples.map((sample) => sample.id)).size, samples.length);
  for (const sample of samples) {
    context.payload = sample.data;
    assert.equal(run("validateShow(payload)"), true);
    assert.match(sample.id, /^sample-/);
  }
});
test("sample imports are stable and preserve edited existing documents", async () => {
  const { context, run } = load();
  context.items = [{ id: "show-test", month: "DEZEMBRO", day: "05", uf: "RS", event: "Show", city: "Cidade", status: "Completo", variant: "olive", ctaAction: "booking" }];
  context.items.push({ ...context.items[0], id: "show-second", day: "12" });
  const samples = run("buildSamples(items)");
  assert.equal(samples[0].id, "sample-show-test");
  assert.equal(samples[0].data.date, "2026-12-05");
  const store = new Map();
  let writing = false;
  const operations = [];
  context.samples = samples;
  context.db = {};
  context.api = {
    doc: (_db, _collection, id) => id,
    serverTimestamp: () => "server",
    runTransaction: async (_db, callback) => {
      writing = false;
      operations.length = 0;
      return callback({
        get: async (id) => { assert.equal(writing, false); operations.push("read"); return { exists: () => store.has(id) }; },
        set: (id, data) => { writing = true; operations.push("write"); store.set(id, data); }
      });
    }
  };
  assert.equal((await run("importMissingSamples(samples, db, api)")).created, 2);
  assert.deepEqual(operations, ["read", "read", "write", "write"]);
  store.get("sample-show-test").event = "Edited";
  const again = await run("importMissingSamples(samples, db, api)");
  assert.equal(again.created, 0);
  assert.equal(again.skipped, 2);
  assert.deepEqual(operations, ["read", "read"]);
  assert.equal(store.get("sample-show-test").event, "Edited");
});
