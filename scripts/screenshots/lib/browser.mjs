/**
 * browser.mjs — launch Chromium for captures and asset renders.
 *
 * Uses PAPERCLIP_SCREENSHOT_CHROMIUM when set, otherwise Playwright's own browser
 * resolution. A missing browser fails with both ways to fix it.
 */
import { chromium } from "@playwright/test";
import { CHROMIUM_EXECUTABLE } from "../config.mjs";

export async function launchBrowser() {
  try {
    // Sandboxed (opaque-origin) iframes, such as the HTML artifact preview, run out of process under site
    // isolation and are then painted at 1/DPR scale in 2x screenshots; keep them in process.
    const args = ["--disable-site-isolation-trials", "--disable-features=IsolateOrigins,site-per-process"];
    return await chromium.launch(CHROMIUM_EXECUTABLE ? { executablePath: CHROMIUM_EXECUTABLE, args } : { args });
  } catch (err) {
    if (!/Executable doesn't exist|ENOENT/.test(err.message)) throw err;
    const where = CHROMIUM_EXECUTABLE ? `PAPERCLIP_SCREENSHOT_CHROMIUM=${CHROMIUM_EXECUTABLE}` : "Playwright's default browser";
    throw new Error(`Chromium not found (${where}). Run \`npx playwright install chromium\`, or point PAPERCLIP_SCREENSHOT_CHROMIUM at an installed Chromium executable.`);
  }
}
