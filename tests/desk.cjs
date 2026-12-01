/* Run against a locally served checkout. Set NODE_PATH to an installation of playwright. */
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 840 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    const response = await page.goto(process.argv[2] || "http://127.0.0.1:8000/");
    assert.equal(response.status(), 200);
    const library = page.locator("#library-pane");
    const reader = page.locator("#reader-pane");
    const assistant = page.locator("#assistant-pane");
    const boxes = await Promise.all([library, reader, assistant].map(pane => pane.boundingBox()));
    if (width >= 1100) {
      assert(boxes[0].x + boxes[0].width <= boxes[1].x + 1);
      assert(boxes[1].x + boxes[1].width <= boxes[2].x + 1);
      assert(Math.max(...boxes.map(box => box.y)) - Math.min(...boxes.map(box => box.y)) <= 1);
    }
    const button = code => library.getByRole("button", { name: new RegExp(code) }).first();
    const checkboxes = assistant.locator('input[type="checkbox"]');
    await button("DES2100").click();
    await checkboxes.first().check();
    await assistant.locator("#rubric .evidence-btn").nth(1).click();
    const citation = reader.locator(".highlighted");
    assert.match(await citation.innerText(), /Design rationale: 30%/);
    await button("BUS1100").click();
    assert.equal(await checkboxes.first().isChecked(), false);
    assert.match(await assistant.locator(".deadline").innerText(), /12:00/);
    await assistant.locator("#checklist .evidence-btn").first().click();
    assert.match(await citation.innerText(), /single XLSX workbook/);
    await page.reload();
    assert.match(await assistant.locator(".codes").innerText(), /BUS1100/);
    await button("DES2100").click();
    assert.equal(await checkboxes.first().isChecked(), true);
    await page.locator("#lang-toggle").click();
    assert.match(await assistant.locator(".deadline").innerText(), /17:00/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.deepEqual(errors, []);
    console.log("PASS three-pane course switch, evidence, progress and language at " + width + "px");
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1280, 390]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
