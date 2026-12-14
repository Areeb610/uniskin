import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { buildLlmsTxt } from "./src/llms";

const root = dirname(fileURLToPath(import.meta.url));

const framesDir = join(root, "frames");
const frames = Object.fromEntries(
  readdirSync(framesDir)
    .filter((file) => file.endsWith(".html"))
    .map((file) => [`frames/${basename(file, ".html")}`, join(framesDir, file)]),
);

/* /llms.txt is generated from the vocabulary doc, so it cannot drift. */
const llmsTxt: Plugin = {
  name: "llms-txt",
  generateBundle() {
    const vocabulary = readFileSync(join(root, "../../docs/vocabulary.md"), "utf8");
    this.emitFile({ type: "asset", fileName: "llms.txt", source: buildLlmsTxt(vocabulary) });
  },
};

export default defineConfig({
  plugins: [llmsTxt],
  build: {
    rollupOptions: {
      input: {
        main: join(root, "index.html"),
        builder: join(root, "builder/index.html"),
        recipes: join(root, "recipes/index.html"),
        ...frames,
      },
    },
  },
});
