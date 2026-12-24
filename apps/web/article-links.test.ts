import { expect, test } from "bun:test";

test("shared section links have a target before hydration", async () => {
  const article = Bun.file(new URL("./build/blog/how-my-agent-fleet-ships-code.html", import.meta.url));
  const ids: (string | null)[] = [];
  await new HTMLRewriter()
    .on("article h2", {
      element(heading) {
        ids.push(heading.getAttribute("id"));
      },
    })
    .transform(new Response(article))
    .text();

  expect(ids).toContain("two-human-gates-and-the-retro-loop");
});
