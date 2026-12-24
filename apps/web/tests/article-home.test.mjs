import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright-core";

test("Home returns to the homepage after an article section jump", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const homepage = "http://localhost:5173/";
  await page.goto(homepage);
  await page.locator("#svelte-announcer").waitFor({ state: "attached" });
  await page.getByRole("link", { name: "How my agent fleet ships code" }).click();

  const article = page.getByRole("article");
  const home = article.getByRole("link", { name: "Home", exact: true });
  await home.waitFor();
  const contents = article.getByRole("navigation", { name: "On this page" });
  await contents.getByRole("link", { name: "Splitting the work across roles" }).click();
  await page.waitForURL("**#splitting-the-work-across-roles");
  await home.scrollIntoViewIfNeeded();
  await home.click();

  await page.waitForURL((url) => !url.hash);
  assert.equal(page.url(), homepage);
  await page.getByRole("heading", { name: "Writing", exact: true }).waitFor();
});
