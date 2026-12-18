import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const adapters = ["default", "shadcn", "daisyui", "bootstrap", "flowbite", "radix"];

// On Windows `pnpm` is a `.cmd` shim, which Node can only start through a shell.
const isWindows = process.platform === "win32";
const quote = (arg) => (/[\s"]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg);
const pnpm = (args, options) =>
  isWindows
    ? spawnSync(["pnpm", ...args.map(quote)].join(" "), { ...options, shell: true })
    : spawnSync("pnpm", args, options);

mkdirSync(join(root, "public/adapters"), { recursive: true });

for (const name of adapters) {
  const result = pnpm(
    [
      "exec",
      "tailwindcss",
      "-i",
      join(root, "skins", `${name}.css`),
      "-o",
      join(root, `public/adapters/${name}.css`),
      "--minify",
    ],
    { cwd: root, stdio: "inherit" },
  );
  if (result.error) {
    console.error(`build-css: could not run pnpm for the ${name} skin: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}
