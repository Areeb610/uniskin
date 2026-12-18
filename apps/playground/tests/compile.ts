import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const playgroundRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

// Run the CLI's JS entry with node rather than `.bin/tailwindcss`, which is a
// `.cmd` shim on Windows that execFile/spawn cannot start without a shell.
const tailwindCli = join(playgroundRoot, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
const tailwind = process.execPath;
const tw = (args: string[]) => [tailwindCli, ...args];

/** Compile one of the playground adapter stylesheets, return the CSS. */
/* Vitest runs test files in parallel workers, each lazily compiling the same
   adapters: give every worker its own output file so concurrent compiles
   cannot truncate a file another worker is reading. */
const outName = (name: string) => `${name}.${process.env.VITEST_WORKER_ID ?? "0"}.css`;

export function compileAdapter(name: string): string {
  const out = join(playgroundRoot, "tests", "__out__", outName(name));
  mkdirSync(dirname(out), { recursive: true });
  execFileSync(tailwind, tw(["-i", join(playgroundRoot, "skins", `${name}.css`), "-o", out]), {
    cwd: playgroundRoot,
    stdio: "pipe",
  });
  return readFileSync(out, "utf8");
}

/**
 * Compile one of the playground adapter stylesheets and return the CLI's
 * stderr — this is where the plugin's unsupported-slot warnings land.
 */
export function compileAdapterStderr(name: string, env?: NodeJS.ProcessEnv): string {
  const out = join(playgroundRoot, "tests", "__out__", outName(name));
  mkdirSync(dirname(out), { recursive: true });
  const res = spawnSync(
    tailwind,
    tw(["-i", join(playgroundRoot, "skins", `${name}.css`), "-o", out]),
    { cwd: playgroundRoot, env: { ...process.env, ...env }, encoding: "utf8" },
  );
  if (res.status !== 0) throw new Error(`tailwindcss failed:\n${res.stderr}`);
  return res.stderr;
}

/**
 * Compile a minimal project in a temp dir containing ONLY the given files.
 * Used to prove that classes appearing solely in .php/.vue/… sources are
 * picked up by Tailwind's automatic content detection.
 */
export function compileWithFiles(
  files: Record<string, string>,
  pluginOptions?: string,
  extraCss = "",
): string {
  const dir = mkdtempSync(join(tmpdir(), "uniskin-scan-"));
  const uniskinEntry = join(playgroundRoot, "node_modules", "uniskin", "dist", "index.js");
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, name), content);
  }
  writeFileSync(
    join(dir, "in.css"),
    `@import "tailwindcss";\n@plugin "${uniskinEntry.replaceAll("\\", "/")}"${pluginOptions ? ` { ${pluginOptions} }` : ""};\n${extraCss}`,
  );
  const out = join(dir, "out.css");
  execFileSync(tailwind, tw(["-i", join(dir, "in.css"), "-o", out]), {
    cwd: dir,
    stdio: "pipe",
  });
  return readFileSync(out, "utf8");
}
