/* Margin regression test.
 * Run with Node (no dependencies):  node test.js
 * Covers the BUILD.md acceptance cases that do not need a browser:
 * selection IDs, persisted per-course progress, MYT deadline formatting,
 * data integrity against examples/, and cross-course isolation.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const root = __dirname;
let failures = 0;

function check(name, condition, detail) {
  if (condition) {
    console.log("PASS " + name);
  } else {
    failures++;
    console.error("FAIL " + name + (detail ? " — " + detail : ""));
  }
}

function makeStorageStub() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    key: (i) => Array.from(store.keys())[i] || null,
    get length() { return store.size; }
  };
}

function loadApp(storage) {
  const dataSrc = fs.readFileSync(path.join(root, "data.js"), "utf8");
  const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const sandbox = {
    window: { localStorage: storage, MARGIN_DATA: null },
    document: {
      readyState: "loading",
      addEventListener: () => {},
      querySelector: () => null
    }
  };
  new Function("window", "document", dataSrc)(sandbox.window, sandbox.document);
  const moduleStub = { exports: {} };
  new Function("window", "document", "module", appSrc)(sandbox.window, sandbox.document, moduleStub);
  return moduleStub.exports;
}

// ---------- 1. Selection IDs resolve for both courses ----------
{
  const win = loadApp(makeStorageStub());
  const des = win.findAssignment("des2100-a1");
  const bus = win.findAssignment("bus1100-a1");
  check("selection id des2100-a1 resolves", !!des && des.course.code === "DES2100");
  check("selection id bus1100-a1 resolves", !!bus && bus.course.code === "BUS1100");
  check("both assignments are named A1",
    des.assignment.assignmentId === "a1" && bus.assignment.assignmentId === "a1");
}

// ---------- 2. Deadlines in Malaysia time (UTC+8) ----------
{
  const win = loadApp(makeStorageStub());
  const des = win.findAssignment("des2100-a1");
  const bus = win.findAssignment("bus1100-a1");
  const desDate = win.formatMyt(des.assignment.deadline.iso);
  const busDate = win.formatMyt(bus.assignment.deadline.iso);
  check("DES2100 A1 due 4 December 2026", /4 December 2026/.test(desDate), desDate);
  check("DES2100 A1 due at 17:00", /17:00/.test(desDate), desDate);
  check("BUS1100 A1 due 7 December 2026", /7 December 2026/.test(busDate), busDate);
  check("BUS1100 A1 due at 12:00", /12:00/.test(busDate), busDate);
  check("Chinese deadline uses the Chinese date format", /2026年12月4日.*17:00/.test(win.formatMyt(des.assignment.deadline.iso, "zh")));
  // Timezone correctness even if the machine is not in UTC+8:
  const utcHour = new Date(des.assignment.deadline.iso).getUTCHours();
  check("deadline stored with +08:00 offset (09:00 UTC == 17:00 MYT)", utcHour === 9);
}

// ---------- 3. Checklist progress persisted per courseId + assignmentId ----------
{
  const storage = makeStorageStub();
  const win = loadApp(storage);
  const t = win;
  t.setChecked("des2100", "a1", "file-format", true);
  t.setChecked("bus1100", "a1", "file-format", true);
  t.setChecked("bus1100", "a1", "reconciled-inventory", true);

  const desProgress = t.getProgress("des2100", "a1");
  const busProgress = t.getProgress("bus1100", "a1");
  check("DES2100 progress saved under its own key",
    Object.keys(desProgress).length === 1 && desProgress["file-format"] === true,
    JSON.stringify(desProgress));
  check("BUS1100 progress saved separately",
    Object.keys(busProgress).length === 2 && busProgress["reconciled-inventory"] === true,
    JSON.stringify(busProgress));
  check("progress keys are course-scoped",
    storage.getItem("margin.progress.des2100.a1") !== null &&
    storage.getItem("margin.progress.bus1100.a1") !== null);
  check("unchecking removes an item",
    (t.setChecked("bus1100", "a1", "file-format", false),
      t.getProgress("bus1100", "a1")["file-format"] === undefined));
  check("invalid JSON progress falls back to empty object",
    (storage.setItem("margin.progress.des2100.a1", "{broken"),
      Object.keys(t.getProgress("des2100", "a1")).length === 0));
}

// ---------- 4. Evidence quotes match the supplied examples ----------
{
  const win = loadApp(makeStorageStub());
  const des = win.findAssignment("des2100-a1");
  const bus = win.findAssignment("bus1100-a1");

  const specSource = win.findSource("des2100-a1-spec");
  const rubricSource = win.findSource("des2100-a1-rubric");
  const discussSource = win.findSource("des2100-a1-discussion");
  const busSpecSource = win.findSource("bus1100-a1-spec");

  check("DES2100 rubric line for rationale says 30%",
    rubricSource.lines[2].includes("Design rationale: 30%."), rubricSource.lines[2]);
  check("DES2100 discussion lecturer line excludes bibliography",
    discussSource.lines[2].startsWith("Lecturer:") &&
    discussSource.lines[2].includes("excluded"), discussSource.lines[2]);
  check("DES2100 discussion student line is a guess",
    discussSource.lines[1].startsWith("Student:"), discussSource.lines[1]);

  for (const item of des.assignment.checklist.concat(
    des.assignment.rubric, des.assignment.clarifications)) {
    const src = win.findSource(item.evidence.sourceId);
    const line = src && src.lines[item.evidence.line - 1];
    check("evidence quote appears in " + item.evidence.sourceId + " line " + item.evidence.line,
      typeof line === "string" && line.includes(item.evidence.quote),
      line || "missing source");
  }
  for (const item of bus.assignment.checklist) {
    const src = win.findSource(item.evidence.sourceId);
    const line = src && src.lines[item.evidence.line - 1];
    check("BUS1100 evidence quote appears in " + item.evidence.sourceId,
      typeof line === "string" && line.includes(item.evidence.quote),
      line || "missing source");
  }

  const pdfItem = des.assignment.checklist.find((i) => i.id === "file-format");
  const xlsxItem = bus.assignment.checklist.find((i) => i.id === "file-format");
  check("DES2100 requires PDF", /PDF/.test(pdfItem.evidence.quote) && /PDF/.test(specSource.lines[1]));
  check("BUS1100 requires XLSX", /XLSX/.test(busSpecSource.lines[1]));
}

// ---------- 5. Examples files stay in sync with data.js sources ----------
{
  const pairs = [
    ["des2100-a1-spec", "DES2100-A1-spec.txt"],
    ["des2100-a1-rubric", "DES2100-A1-rubric.txt"],
    ["des2100-a1-discussion", "DES2100-A1-discussion.txt"],
    ["bus1100-a1-spec", "BUS1100-A1-spec.txt"]
  ];
  const dataSrc = fs.readFileSync(path.join(root, "data.js"), "utf8");
  const sandbox = { window: {} };
  new Function("window", dataSrc)(sandbox.window);
  for (const [sourceId, file] of pairs) {
    const example = fs.readFileSync(path.join(__dirname, "examples", file), "utf8")
      .trim().split(/\r?\n/);
    const source = sandbox.window.MARGIN_DATA.sources.find((s) => s.sourceId === sourceId);
    check("source " + sourceId + " matches examples/" + file,
      !!source && JSON.stringify(source.lines) === JSON.stringify(example),
      source ? "line mismatch" : "missing source");
  }
}

// ---------- 6. Static site files present, no absolute URLs in HTML ----------
{
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  check("index.html links styles.css relatively", html.includes('href="styles.css"'));
  check("index.html loads data.js and app.js relatively",
    html.includes('src="data.js"') && html.includes('src="app.js"'));
  check("no absolute http(s) asset URLs in index.html",
    !/src="https?:|href="https?:/.test(html));
  check("styles.css is non-empty", css.length > 500);
}

process.exit(failures ? 1 : 0);
