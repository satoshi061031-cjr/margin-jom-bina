const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function verify() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 820 } });
    await page.goto(process.argv[2] || "http://127.0.0.1:8000/");
    const handles = page.getByRole("separator");
    const paneWidths = () => page.locator(".desk > .pane").evaluateAll(panes => panes.map(p => Math.round(p.getBoundingClientRect().width)));
    for (const [index, delta] of [[0, 65], [1, -50]]) {
      const before = await paneWidths();
      const handle = handles.nth(index);
      const rect = await handle.boundingBox();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + delta, y, { steps: 5 });
      await page.mouse.up();
      const after = await paneWidths();
      assert(Math.abs(after[index] - before[index] - delta) <= 2, JSON.stringify({before, after, delta}));
      assert(Math.abs(after[2 - 2 * index] - before[2 - 2 * index]) <= 2);
      await handle.focus();
      await page.keyboard.press("ArrowRight");
      assert(Math.abs((await paneWidths())[index] - after[index] - 16) <= 2);
    }
    const saved = await paneWidths();
    await page.reload();
    assert.deepEqual(await paneWidths(), saved);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await handles.count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 1280, height: 820 });
    await handles.first().waitFor();
    await page.waitForFunction(w => Math.abs(document.getElementById("library-pane").offsetWidth - w) <= 1, saved[0]);
    assert.deepEqual(await paneWidths(), saved);
    console.log("PASS both mouse splitters, keyboard adjustments, refresh and narrow-to-wide restore");
  } finally {
    await browser.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
