/**
 * recorder.mjs — drive the real product and keep what the edit needs.
 *
 * A tutorial does not record a screen as video. At every moment that matters the recorder takes a sharp still in
 * the light theme and the dark theme, and notes where the pointer is, what was clicked and what the camera
 * should look at. The compositor (render.mjs) then draws the motion between the stills. That gives
 *   - light and dark cuts of the same take, with identical timing;
 *   - crisp 2x text instead of a compressed screen capture;
 *   - a text fingerprint per take, so a run can tell "the product changed" from "the date changed".
 *
 * Any step that no longer works throws: a tutorial never silently films the wrong screen.
 */
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { themeInitScript, installEnvPathMasking, waitForPageSettled, assertAppReady, visibleText, CAPTURE_CLOCK } from "../../screenshots/capture.mjs";
import { normalizeLines } from "../../screenshots/lib/fingerprint.mjs";

export async function createRecorder({ browser, baseUrl, ids, outDir, viewport = { width: 1440, height: 900 }, scale = 2 }) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  // No service worker: its requests would not pass through a tutorial's page.route().
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: "light", serviceWorkers: "block", locale: "en-US", timezoneId: "UTC", reducedMotion: "reduce" });
  await context.addInitScript(themeInitScript("light"));
  await installEnvPathMasking(context);
  const page = await context.newPage();
  await page.clock.setFixedTime(CAPTURE_CLOCK);

  const beats = [];
  const text = new Set();
  let n = 0;

  const setTheme = (theme) => page.evaluate((dark) => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, theme === "dark");

  const box = async (target) => {
    if (!target) return null;
    if (!target.boundingBox) return target; // already a rectangle
    await target.waitFor({ state: "visible", timeout: 15_000 });
    const b = await target.boundingBox();
    if (!b) throw new Error("target has no box on screen");
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  };

  /** One still in both themes. `read: false` skips the text fingerprint (typing frames). */
  async function still({ read = true } = {}) {
    const name = String(n++).padStart(3, "0");
    for (const theme of ["light", "dark"]) {
      await setTheme(theme);
      if (read) await assertAppReady(page, {}, theme);
      // "disabled" finishes the colour transitions the theme switch starts; half-faded text was filmed without it.
      await page.screenshot({ path: resolve(outDir, `${name}-${theme}.png`), animations: "disabled" });
    }
    await setTheme("light");
    if (read) for (const l of normalizeLines(await visibleText(page, { x: 0, y: 0, width: viewport.width, height: viewport.height }))) text.add(l);
    return name;
  }

  const api = {
    page, ids, beats, viewport,

    /** Open a route and wait until `ready` (text in the page) shows. Films nothing. */
    async open(route, ready) {
      await page.goto(baseUrl + route, { waitUntil: "domcontentloaded", timeout: 60_000 });
      await page.waitForFunction(() => (document.body?.innerText || "").trim().length > 40, null, { timeout: 45_000 });
      // Inserted through a constructed sheet: the board's CSP blocks inline styles.
      await page.evaluate(() => {
        const s = new CSSStyleSheet();
        s.replaceSync("*{scrollbar-width:none!important;caret-color:transparent!important;transition:none!important;animation-duration:0s!important}");
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, s];
      });
      if (ready) await page.getByText(ready).first().waitFor({ state: "visible", timeout: 30_000 });
      await waitForPageSettled(page, route);
      await page.mouse.move(viewport.width - 4, viewport.height - 4);
    },

    /** Hold on the current screen. `focus`: what the camera frames; `mark`: what gets an outline. Locators or rectangles. */
    async show({ caption, focus, mark, hold = 0 } = {}) {
      beats.push({ img: await still(), caption, focus: await box(focus), mark: await box(mark), hold });
    },

    /** Move the pointer to `target` and click it; the next beat shows the result. `at`: where to draw the click, when the target is much larger than what the viewer sees. */
    async click(target, { caption, focus, at, settle = 900, hold = 0 } = {}) {
      const b = await box(at ?? target);
      beats.push({ img: await still(), caption, focus: await box(focus), hold, pointer: { x: b.x + b.w / 2, y: b.y + b.h / 2 }, click: true });
      await target.click();
      await page.waitForTimeout(settle);
    },

    /** Move the pointer to `target` without clicking, to show where something is. */
    async point(target, { caption, focus, hold = 0 } = {}) {
      const b = await box(target);
      beats.push({ img: await still(), caption, focus: await box(focus), hold, pointer: { x: b.x + b.w / 2, y: b.y + b.h * 0.7 } });
    },

    /** Type into the focused field, a still every few characters. */
    async type(value, { caption, focus, chunk = 3 } = {}) {
      const frames = [];
      const f = await box(focus);
      for (let i = 0; i < value.length; i += chunk) {
        await page.keyboard.type(value.slice(i, i + chunk));
        await page.waitForTimeout(40);
        frames.push(await still({ read: false }));
      }
      beats.push({ frames, caption, focus: f });
    },

    /** Press a shortcut; `label` is what the viewer sees on the key caps. */
    async press(key, label, { caption, settle = 700 } = {}) {
      beats.push({ img: await still(), caption, keys: label });
      await page.keyboard.press(key);
      await page.waitForTimeout(settle);
    },

    /** A command that was really run, with its real output (terminal formats). */
    terminal(command, output, { caption } = {}) {
      beats.push({ term: { command, output }, caption });
      for (const l of normalizeLines(output.split("\n"))) text.add(l);
    },

    async finish(extra = {}) {
      await context.close();
      const take = { viewport, beats, text: [...text].sort(), ...extra };
      writeFileSync(resolve(outDir, "take.json"), JSON.stringify(take, null, 1));
      return take;
    },
  };
  return api;
}
