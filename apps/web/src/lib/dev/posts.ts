import type { Component } from "svelte";
import * as demo from "../content/posts.ts";
import type { PostMetadata } from "../content/posts.ts";

export * from "../content/posts.ts";

const mode = import.meta.env.MODE;
const worst = Object.values(
  import.meta.glob<{ default: Component; metadata: PostMetadata }>("./*.md", { eager: true }),
);

export function getPost(slug: string) {
  return demo.getPost(slug) ?? (mode === "worst-case" ? worst.find((m) => m.metadata.slug === slug) : undefined);
}

export function allPosts() {
  if (mode === "empty") return [];
  if (mode === "one") return demo.allPosts().slice(0, 1);
  return [...worst.map((m) => m.metadata), ...demo.allPosts()].sort((a, b) => b.date.localeCompare(a.date));
}
