import assert from "node:assert/strict";
import { test } from "node:test";
import { firefox } from "playwright-core";

test("Threads preview clears the entire social row", async (t) => {
  const browser = await firefox.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  await page.goto("http://localhost:5173/");
  await page.locator("#svelte-announcer").waitFor({ state: "attached" });

  const row = page.getByRole("list", { name: "Find me elsewhere" });
  await row.getByRole("link", { name: /Threads/ }).focus();
  const preview = row.getByRole("tooltip");
  await preview.waitFor();
  const icons = await row.boundingBox();
  const card = await preview.boundingBox();
  assert.equal(card.y - (icons.y + icons.height), 8);
});
