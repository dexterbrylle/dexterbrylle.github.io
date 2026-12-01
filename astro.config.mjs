import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { readdirSync, readFileSync } from "node:fs";
import { modifiedDate } from "./src/lib/content-dates.mjs";
import { rasterizeOg } from "./scripts/rasterize-og.mjs";
import homelab from "./src/data/homelab.json" with { type: "json" };
import { hairlineLight, hairlineDark } from "./src/lib/shiki-themes.mjs";

// Notes marked `unlisted: true` in frontmatter stay out of the sitemap.
const notesDir = new URL("./src/content/blog/", import.meta.url);
const unlistedNotes = readdirSync(notesDir)
  .filter((file) => file.endsWith(".md") && /^unlisted:\s*true\s*$/m.test(readFileSync(new URL(file, notesDir), "utf8").split("---")[1] ?? ""))
  .map((file) => `/notes/${file.replace(/\.md$/, "")}/`);

const routeSources = new Map([
  ["/", ["src/pages/index.astro", "src/data/site.json", "src/content/blog", "src/content/projects"]],
  ["/about/", ["src/pages/about.astro", "src/data/profile.json"]],
  ["/notes/", ["src/pages/notes/index.astro", "src/data/site.json", "src/content/blog"]],
  ["/building/", ["src/pages/building/index.astro", "src/data/site.json", "src/content/projects"]],
  ...(homelab.items.length ? [["/homelab/", ["src/pages/homelab.astro", "src/data/homelab.json"]]] : []),
]);
for (const [collection, section] of [["blog", "notes"], ["projects", "building"]]) {
  for (const file of readdirSync(`src/content/${collection}`).filter((file) => file.endsWith(".md") && !file.startsWith("_"))) {
    routeSources.set(`/${section}/${file.replace(/\.md$/, "")}/`, [`src/content/${collection}/${file}`]);
  }
}

export default defineConfig({
  integrations: [
    sitemap({
      filter: (page) => routeSources.has(new URL(page).pathname) && !unlistedNotes.includes(new URL(page).pathname),
      serialize: (item) => {
        const paths = routeSources.get(new URL(item.url).pathname);
        const lastmod = paths && modifiedDate(...paths);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    { name: "hairline-og", hooks: { "astro:build:done": async ({ dir }) => { await rasterizeOg(dir); } } },
  ],
  site: "https://dexterbrylle.com",
  output: "static",
  // Keep v6 whitespace handling between inline elements (v7 defaults to "jsx").
  compressHTML: true,
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: {
      themes: { light: hairlineLight, dark: hairlineDark },
      defaultColor: false,
    },
  },
});
