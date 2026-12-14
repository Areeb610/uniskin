import { ADAPTERS, type AdapterName } from "./config";
import empty from "../recipes/snippets/empty.html?raw";
import invoices from "../recipes/snippets/invoices.html?raw";
import navbar from "../recipes/snippets/navbar.html?raw";
import settings from "../recipes/snippets/settings.html?raw";
import "./site.css";

const RECIPES = [
  { id: "navbar", title: "App navbar", note: "Brand, sections, a primary action and the signed-in user.", markup: navbar },
  { id: "settings", title: "Settings form", note: "Labelled fields, a prefixed input and a switch in one card.", markup: settings },
  { id: "invoices", title: "Invoice list", note: "Summary figures above a table with status badges.", markup: invoices },
  { id: "empty", title: "Empty state", note: "What to show before there is any data.", markup: empty },
];

const params = new URLSearchParams(location.search);
const wanted = params.get("adapter") ?? "";
let adapter: AdapterName = (ADAPTERS as readonly string[]).includes(wanted)
  ? (wanted as AdapterName)
  : "default";
let dark = document.documentElement.classList.contains("dark");

function srcdoc(markup: string): string {
  return `<!doctype html><html lang="en" class="${dark ? "dark" : "light"}" data-theme="${dark ? "dark" : "light"}"><head><meta charset="utf-8">
<link rel="stylesheet" href="/adapters/${adapter}.css">
<style>
  :root{color-scheme:light}html.dark{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;padding:1rem;background:var(--ui-surface);color:var(--ui-surface-fg);font-family:var(--ui-font-sans)}
</style></head><body>${markup}</body></html>`;
}

function fit(frame: HTMLIFrameElement) {
  const body = frame.contentDocument?.body;
  if (body) frame.style.height = `${Math.ceil(body.getBoundingClientRect().height)}px`;
}

const frames: Array<{ frame: HTMLIFrameElement; markup: string }> = [];
const list = document.getElementById("recipe-list")!;

for (const recipe of RECIPES) {
  const section = document.createElement("section");
  section.className = "recipe";
  section.id = recipe.id;

  const head = document.createElement("div");
  head.className = "recipe-head";
  const title = document.createElement("h2");
  title.textContent = recipe.title;
  const note = document.createElement("p");
  note.textContent = recipe.note;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "recipe-copy";
  copy.textContent = "Copy markup";
  copy.setAttribute("aria-label", `Copy ${recipe.title} markup`);
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(recipe.markup);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Copy failed: select the code below";
    }
    setTimeout(() => (copy.textContent = "Copy markup"), 2000);
  });
  head.append(title, note, copy);

  const frame = document.createElement("iframe");
  frame.className = "ex-frame recipe-frame";
  frame.title = `${recipe.title} preview`;
  frame.addEventListener("load", () => fit(frame));
  frame.srcdoc = srcdoc(recipe.markup);
  frames.push({ frame, markup: recipe.markup });

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Show markup";
  const pre = document.createElement("pre");
  pre.className = "code ex-code";
  const code = document.createElement("code");
  code.textContent = recipe.markup;
  pre.append(code);
  details.append(summary, pre);

  section.append(head, frame, details);
  list.append(section);
}

addEventListener("resize", () => frames.forEach(({ frame }) => fit(frame)));

const radios = [...document.querySelectorAll<HTMLButtonElement>(".seg [role='radio']")];
const appearance = document.getElementById("page-appearance")!;

function apply() {
  document.documentElement.classList.toggle("dark", dark);
  appearance.setAttribute("aria-checked", String(dark));
  for (const radio of radios) {
    const selected = radio.dataset.adapter === adapter;
    radio.setAttribute("aria-checked", String(selected));
    radio.tabIndex = selected ? 0 : -1;
  }
}

function update() {
  apply();
  for (const { frame, markup } of frames) frame.srcdoc = srcdoc(markup);
  const url = new URL(location.href);
  url.searchParams.set("adapter", adapter);
  url.searchParams.set("dark", dark ? "1" : "0");
  history.replaceState(null, "", url);
}

radios.forEach((radio, index) => {
  radio.addEventListener("click", () => {
    adapter = radio.dataset.adapter as AdapterName;
    update();
  });
  radio.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = radios[(index + step + radios.length) % radios.length];
    next.focus();
    next.click();
  });
});

appearance.addEventListener("click", () => {
  dark = !dark;
  localStorage.setItem("uniskin-appearance", dark ? "dark" : "light");
  update();
});

apply();
