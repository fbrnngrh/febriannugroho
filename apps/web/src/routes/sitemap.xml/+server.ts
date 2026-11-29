import { allPosts, postHref } from "#lib/content/posts.ts";
import { DECISIONS, SITE_URL } from "#lib/content/site.ts";

export const prerender = true;

export function GET() {
  // planned posts have no page yet
  const posts = allPosts().filter((p) => !p.planned);
  const pages: { path: string; lastmod?: string }[] = [
    { path: "/" },
    { path: DECISIONS.writingPath, lastmod: posts[0]?.date },
    ...posts.map((p) => ({ path: postHref(p.slug), lastmod: p.date })),
    { path: "/stack" },
    { path: "/contact" },
  ];
  const urls = pages
    .map(({ path, lastmod }) => `<url><loc>${SITE_URL}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`)
    .join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { "Content-Type": "application/xml" },
  });
}
