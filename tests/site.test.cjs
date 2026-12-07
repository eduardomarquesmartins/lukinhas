const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class NodeMock {
  constructor(id = "") {
    this.id = id;
    this.hidden = false;
    this.inert = false;
    this.attrs = {};
    this.handlers = {};
    this.children = [];
    this.tagName = "DIV";
    this.style = {};
  }
  addEventListener(type, fn) { (this.handlers[type] ||= []).push(fn); }
  fire(type, event = {}) { (this.handlers[type] || []).forEach((fn) => fn({ target: this, preventDefault() { this.defaultPrevented = true; }, ...event })); }
  setAttribute(name, value) { this.attrs[name] = value; }
  getAttribute(name) { return this.attrs[name] ?? null; }
  focus() { this.ownerDocument.activeElement = this; }
  contains(node) { return node === this || this.children.some((child) => child.contains(node)); }
  querySelector(selector) { return this.queries?.[selector] || null; }
  querySelectorAll() { return this.focusables || []; }
}

function makeApp() {
  const ids = ["nav-toggle", "mobile-drawer", "lightbox-modal"];
  const nodes = Object.fromEntries(ids.map((id) => [id, new NodeMock(id)]));
  const docHandlers = {};
  const document = {
    body: new NodeMock("body"),
    activeElement: null,
    getElementById(id) { return nodes[id] || null; },
    querySelectorAll() { return []; },
    addEventListener(type, fn) { (docHandlers[type] ||= []).push(fn); },
    fire(type, event) { (docHandlers[type] || []).forEach((fn) => fn({ preventDefault() { this.defaultPrevented = true; }, ...event })); }
  };
  document.body.children = [new NodeMock("site"), nodes["lightbox-modal"]];
  nodes["mobile-drawer"].hidden = true;
  nodes["lightbox-modal"].hidden = true;
  nodes["lightbox-modal"].queries = { ".lightbox-close": new NodeMock("close") };
  const close = nodes["lightbox-modal"].queries[".lightbox-close"];
  const prev = new NodeMock("prev"), next = new NodeMock("next");
  nodes["lightbox-modal"].focusables = [close, prev, next];
  const links = [new NodeMock("link1"), new NodeMock("link2")];
  nodes["mobile-drawer"].children = links;
  nodes["mobile-drawer"].querySelectorAll = () => links;
  nodes["mobile-drawer"].querySelector = () => links[0];
  const attachDocument = (node) => {
    node.ownerDocument = document;
    node.children.forEach(attachDocument);
    Object.values(node.queries || {}).forEach(attachDocument);
    (node.focusables || []).forEach(attachDocument);
  };
  [document.body, ...Object.values(nodes), close, prev, next, ...links].forEach(attachDocument);

  const window = { RESENHA_CONFIG: { agenda: [], tracks: [{}], gallery: [], contacts: [], brand: { name: "" }, links: {} }, PagodeAudioEngine: {} };
  const source = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const transformed = source.replace(
    '  document.addEventListener("DOMContentLoaded", init);',
    "  window.__test = { openModal, closeModal, closeMobileDrawer, setupNavigationAndModals, formatAgendaDoc, isValidAgendaDate, els };"
  );
  vm.runInNewContext(transformed, { window, document, console, Date, Array, String, Number, Math, Promise, setTimeout, clearTimeout });
  return { api: window.__test, document, nodes, links, close, prev, next };
}

test("lightbox focuses on entry, inerts page, traps Tab and restores state/focus", () => {
  const { api, document, nodes, close, next } = makeApp();
  const page = document.body.children[0];
  page.inert = false;
  const opener = new NodeMock("opener");
  opener.ownerDocument = document;
  document.activeElement = opener;
  api.openModal(nodes["lightbox-modal"]);
  assert.equal(nodes["lightbox-modal"].hidden, false);
  assert.equal(document.activeElement, close);
  assert.equal(page.inert, true);
  api.setupNavigationAndModals();
  document.activeElement = next;
  document.fire("keydown", { key: "Tab", shiftKey: false });
  assert.equal(document.activeElement, close);
  document.activeElement = close;
  document.fire("keydown", { key: "Tab", shiftKey: true });
  assert.equal(document.activeElement, next);
  api.closeModal(nodes["lightbox-modal"]);
  assert.equal(page.inert, false);
  assert.equal(document.activeElement, opener);
});

test("mobile Escape and choosing a link close menu and return focus to toggle", () => {
  const { api, document, nodes, links } = makeApp();
  api.setupNavigationAndModals();
  const menu = nodes["mobile-drawer"], toggle = nodes["nav-toggle"];
  menu.hidden = false;
  document.activeElement = links[0];
  document.fire("keydown", { key: "Escape" });
  assert.equal(menu.hidden, true);
  assert.equal(document.activeElement, toggle);
  menu.hidden = false;
  document.activeElement = links[1];
  links[1].fire("click");
  assert.equal(menu.hidden, true);
  assert.equal(document.activeElement, toggle);
});

test("drawer close does not steal focus when focus is outside or menu already closed", () => {
  const { api, document, nodes } = makeApp();
  const outside = new NodeMock("outside");
  document.activeElement = outside;
  api.closeMobileDrawer();
  assert.equal(document.activeElement, outside);
  nodes["mobile-drawer"].hidden = false;
  document.activeElement = outside;
  api.closeMobileDrawer();
  assert.equal(document.activeElement, outside);
});

test("remote calendar dates must be real Gregorian dates", () => {
  const { api } = makeApp();
  assert.equal(api.isValidAgendaDate("2024-02-29"), true);
  assert.equal(api.isValidAgendaDate("2023-02-29"), false);
  assert.equal(api.isValidAgendaDate("2026-13-01"), false);
  assert.equal(api.formatAgendaDoc("x", { date: "2023-02-29" }).month, "AGENDA");
  assert.equal(api.formatAgendaDoc("x", { date: "2024-02-29" }).day, "29");
});
