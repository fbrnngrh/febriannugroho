import { test } from "node:test";
import { chromium } from "playwright-core";

test("Back from Work restores Writing without reopening Explore", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(5000);
  await page.goto("http://localhost:5173/blog", { waitUntil: "networkidle" });
  const writing = page.getByRole("heading", { name: "Writing", level: 1 });
  await writing.waitFor();
  await page.getByRole("button", { name: "Explore" }).tap();
  const menu = page.getByRole("dialog", { name: "Explore" });
  await menu.getByRole("link", { name: "Work" }).tap();
  await page.waitForURL("**/#work");
  await page.locator("main #work").waitFor();

  await page.goBack();
  await page.waitForURL("**/blog");
  await writing.waitFor();
  await menu.waitFor({ state: "hidden" });

  await page.goForward();
  await page.waitForURL("**/#work");
  await page.locator("main #work").waitFor();
});
