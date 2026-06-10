// Render check: screenshot levels 1 and 5 to runs/. Run: node harness/screenshot-test.js
const puppeteer = require("puppeteer-core");
const path = require("path");

(async () => {
  const browser = await puppeteer.launch({
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: "new",
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 700, height: 600 });
  const gameUrl = "file://" + path.resolve(__dirname, "../game/index.html");

  for (const lvl of [1, 5]) {
    await page.goto(`${gameUrl}?level=${lvl}`, { waitUntil: "load" });
    const state = await page.evaluate(() => window.__state);
    console.log(`L${lvl} state:`, JSON.stringify(state));
    await page.screenshot({ path: path.resolve(__dirname, `../runs/render-l${lvl}.png`) });
  }

  // Also verify __move works and win detection fires (L1: one push right)
  await page.goto(`${gameUrl}?level=1`, { waitUntil: "load" });
  await page.evaluate(() => window.__move("right"));
  const after = await page.evaluate(() => window.__state);
  console.log("L1 after right:", JSON.stringify({ steps: after.steps, won: after.won }));
  await page.screenshot({ path: path.resolve(__dirname, "../runs/render-l1-won.png") });

  await browser.close();
})();
