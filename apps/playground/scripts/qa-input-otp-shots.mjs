// Screenshots the input-otp playground section in every skin x mode x width.
// Usage (preview server on :4199): node scripts/qa-input-otp-shots.mjs
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const out = "../../docs/qa/input-otp";
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const a of ["default", "shadcn", "daisyui", "bootstrap", "flowbite", "radix"]) {
  for (const m of ["light", "dark"]) {
    for (const w of [360, 768, 1280]) {
      const p = await b.newPage({ viewport: { width: w, height: 900 } });
      await p.goto(`http://localhost:4199/?adapter=${a}&theme=${m}`);
      await p.waitForLoadState("networkidle");
      await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      // put the third cell of the basic group in a focused state for the ring
      const slot = p.locator("#otp-basic .ui-input-otp-slot").nth(2);
      await slot.focus();
      const box = await p.locator("#otp-demo").evaluate((n) => {
        const r = n.getBoundingClientRect();
        return { y: r.top + globalThis.scrollY, height: r.height };
      });
      await p.screenshot({
        path: `${out}/${a}-${m}-${w}.png`,
        fullPage: true,
        clip: { x: 0, y: Math.max(box.y - 50, 0), width: w, height: Math.min(box.height + 90, 1400) },
      });
      await p.close();
    }
  }
}
await b.close();
