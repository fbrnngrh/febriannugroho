import adapter from "@sveltejs/adapter-static";
import { mdsvex } from "mdsvex";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

const WORST_CASE_MODES = ["worst-case", "one", "empty"];
const WORST_CASE_SWAPS: Record<string, string> = {
  "/src/lib/content/site.ts": "/src/lib/dev/site.ts",
  "/src/lib/content/posts.ts": "/src/lib/dev/posts.ts",
  "/src/lib/data/github-contributions.json": "/src/lib/dev/github-contributions.ts",
};

function worstCaseData(): Plugin {
  return {
    name: "worst-case-data",
    enforce: "pre",
    apply: (_, { command, mode }) => command === "serve" && WORST_CASE_MODES.includes(mode),
    async resolveId(source, importer, options) {
      if (!importer || importer.includes("/src/lib/dev/")) return;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      const match = Object.entries(WORST_CASE_SWAPS).find(([from]) => resolved?.id.endsWith(from));
      return match && resolved!.id.replace(match[0], match[1]);
    },
  };
}

export default defineConfig({
  plugins: [
    worstCaseData(),
    tailwindcss(),
    mdsvex({ extensions: [".md"], heading_ids: true }),
    sveltekit({
      adapter: adapter({ fallback: "404.html" }),
      prerender: {
        // /#work/<id> opens the project dialog; it is not an element id
        handleMissingId: ({ id, message }) => {
          if (id.startsWith("work/")) return;
          throw new Error(message);
        },
      },
    }),
  ],
});
