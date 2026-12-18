import { spawn } from "node:child_process";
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
    ? spawn(["pnpm", ...args.map(quote)].join(" "), { ...options, shell: true })
    : spawn("pnpm", args, options);

mkdirSync(join(root, "public/adapters"), { recursive: true });

const children = [];
for (const name of adapters) {
  children.push(
    pnpm(
      [
        "exec",
        "tailwindcss",
        "-i",
        join(root, "skins", `${name}.css`),
        "-o",
        join(root, `public/adapters/${name}.css`),
        "--watch",
      ],
      { cwd: root, stdio: "inherit" },
    ),
  );
}
children.push(pnpm(["exec", "vite"], { cwd: root, stdio: "inherit" }));

const shutdown = () => {
  for (const child of children) child.kill("SIGTERM");
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
for (const child of children) {
  child.on("error", (error) => {
    console.error(`dev: could not run pnpm: ${error.message}`);
    shutdown();
  });
  child.on("exit", (code) => code && process.exit(code));
}
