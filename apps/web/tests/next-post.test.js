import { expect, test } from "bun:test";

async function links(path, selector) {
  const html = await Bun.file(`${import.meta.dir}/../build${path}.html`).text();
  const hrefs = [];
  new HTMLRewriter().on(selector, {
    element(link) {
      hrefs.push(link.getAttribute("href"));
    },
  }).transform(html);
  return hrefs;
}

test("Next post follows Writing order and wraps after the last article", async () => {
  const posts = await links("/blog", 'a[href^="/blog/"]');
  expect(posts.length).toBeGreaterThan(1);
  for (const [index, post] of posts.entries()) {
    const next = await links(post, "a.next-card");
    expect(next, post).toEqual([posts[(index + 1) % posts.length]]);
  }
});
