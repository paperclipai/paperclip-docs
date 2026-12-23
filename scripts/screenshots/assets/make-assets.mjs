#!/usr/bin/env node
/**
 * make-assets.mjs — render every Larkspoon image/PDF/CSV the seed uploads, into assets/out/.
 * Pure content: SVG/HTML templates rendered by Playwright's Chromium (no network). Idempotent.
 * The outputs are committed; rerun only after changing a template:
 *   npm run screenshots:assets
 * PAPERCLIP_SCREENSHOT_CHROMIUM points at a specific Chromium build; otherwise Playwright picks its own.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../lib/browser.mjs";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "out");
mkdirSync(OUT, { recursive: true });

const TEAL = "#14b8a6", DEEP = "#0f766e", CREAM = "#fdf6e9", INK = "#1f2937", CORAL = "#f97366", MUSTARD = "#f4b942";
const FONT = `font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;`;

// ── Logo: a lark perched on a spoon handle, single colour ─────────────────────
const LARK = (c = TEAL) => `
  <g fill="${c}">
    <path d="M38 196 C 80 176, 150 150, 212 116 L 220 128 C 160 164, 90 192, 44 210 Z"/>
    <ellipse cx="226" cy="112" rx="20" ry="13" transform="rotate(-28 226 112)"/>
    <path d="M96 128 C 96 96, 120 76, 150 78 C 168 62, 192 64, 198 80 L 214 84 L 198 92 C 196 118, 176 140, 146 146 L 132 170 L 124 168 L 132 146 C 112 144, 98 140, 96 128 Z"/>
    <path d="M100 124 L 52 112 L 98 108 Z"/>
  </g>
  <circle cx="184" cy="82" r="4.5" fill="#fff"/>
  <path d="M120 112 C 136 118, 156 116, 170 104" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>`;
const logoSvg = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  ${bg ? `<rect width="256" height="256" rx="56" fill="${bg}"/>` : ""}${LARK(bg ? "#fff" : TEAL)}</svg>`;

// ── Human portraits (flat, head and shoulders) ────────────────────────────────
const person = ({ bg, skin, hair, shirt, style }) => {
  const hairShapes = {
    bob: `<path d="M68 96 C 64 52, 96 34, 128 34 C 164 34, 194 56, 188 102 L 190 150 L 170 150 L 168 96 L 88 96 L 86 150 L 66 150 Z" fill="${hair}"/>`,
    short: `<path d="M80 92 C 78 54, 104 40, 130 40 C 160 40, 182 58, 176 94 C 168 74, 150 66, 128 68 C 106 68, 90 76, 80 92 Z" fill="${hair}"/>`,
    curly: `<g fill="${hair}"><circle cx="92" cy="74" r="22"/><circle cx="118" cy="56" r="24"/><circle cx="146" cy="56" r="24"/><circle cx="168" cy="76" r="22"/><circle cx="84" cy="100" r="16"/><circle cx="174" cy="100" r="16"/></g>`,
    bun: `<g fill="${hair}"><circle cx="128" cy="34" r="20"/><path d="M78 98 C 76 58, 100 46, 128 46 C 158 46, 182 60, 178 98 C 168 78, 150 70, 128 70 C 106 70, 88 78, 78 98 Z"/></g>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <rect width="256" height="256" fill="${bg}"/>
  <path d="M40 256 C 44 200, 84 178, 128 178 C 172 178, 212 200, 216 256 Z" fill="${shirt}"/>
  <rect x="112" y="150" width="32" height="36" rx="10" fill="${skin}"/>
  <ellipse cx="128" cy="110" rx="48" ry="54" fill="${skin}"/>
  ${hairShapes[style]}
  <circle cx="110" cy="114" r="4" fill="${INK}"/><circle cx="146" cy="114" r="4" fill="${INK}"/>
  <path d="M114 138 C 122 145, 134 145, 142 138" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
</svg>`;
};
const PEOPLE = {
  nora: { bg: "#ccfbf1", skin: "#f1c7a5", hair: "#c2763a", shirt: DEEP, style: "bob" },
  sam: { bg: "#fde68a", skin: "#8d5a3b", hair: "#1f1a17", shirt: "#4338ca", style: "short" },
  ines: { bg: "#fbcfe8", skin: "#d8a07a", hair: "#3b2416", shirt: "#be185d", style: "bun" },
  theo: { bg: "#dbeafe", skin: "#f3d2b8", hair: "#8a5a2b", shirt: "#ea580c", style: "curly" },
};

// ── Shared HTML chrome for app screens / ads ─────────────────────────────────
const page = (w, h, body, extraCss = "") => `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0} html,body{width:${w}px;height:${h}px;overflow:hidden;${FONT};color:${INK}}
  ${extraCss}</style></head><body>${body}</body></html>`;

const KITCHEN = (w = 1200, h = 800) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="${w}" height="${h}">
  <rect width="1200" height="800" fill="${CREAM}"/>
  <rect x="0" y="560" width="1200" height="240" fill="#f3e3c3"/>
  <rect x="120" y="90" width="300" height="220" rx="16" fill="#d6f3ee" stroke="${DEEP}" stroke-width="6"/>
  <line x1="270" y1="90" x2="270" y2="310" stroke="${DEEP}" stroke-width="6"/><line x1="120" y1="200" x2="420" y2="200" stroke="${DEEP}" stroke-width="6"/>
  <circle cx="900" cy="150" r="70" fill="${MUSTARD}" opacity=".9"/>
  <rect x="160" y="470" width="880" height="40" rx="12" fill="${DEEP}"/>
  <rect x="200" y="510" width="26" height="200" fill="${DEEP}"/><rect x="974" y="510" width="26" height="200" fill="${DEEP}"/>
  <!-- people -->
  <g><circle cx="330" cy="300" r="52" fill="#f1c7a5"/><path d="M280 292 C 278 240, 380 236, 382 292 C 360 270, 300 270, 280 292Z" fill="#c2763a"/>
     <path d="M250 470 C 254 380, 300 356, 330 356 C 362 356, 404 380, 410 470Z" fill="${TEAL}"/></g>
  <g><circle cx="600" cy="280" r="56" fill="#8d5a3b"/><path d="M548 268 C 552 220, 650 218, 652 268 C 630 252, 570 252, 548 268Z" fill="#1f1a17"/>
     <path d="M512 470 C 516 370, 566 340, 600 340 C 636 340, 684 370, 688 470Z" fill="${CORAL}"/></g>
  <g><circle cx="860" cy="330" r="40" fill="#f3d2b8"/><g fill="#8a5a2b"><circle cx="836" cy="304" r="16"/><circle cx="860" cy="294" r="18"/><circle cx="884" cy="304" r="16"/></g>
     <path d="M800 470 C 804 400, 836 376, 860 376 C 886 376, 918 400, 922 470Z" fill="${MUSTARD}"/></g>
  <!-- phone with list -->
  <rect x="560" y="380" width="96" height="150" rx="14" fill="${INK}"/><rect x="568" y="392" width="80" height="126" rx="8" fill="#fff"/>
  <g fill="${TEAL}"><rect x="576" y="404" width="64" height="9" rx="4"/><rect x="576" y="422" width="52" height="9" rx="4" opacity=".7"/><rect x="576" y="440" width="58" height="9" rx="4" opacity=".7"/><rect x="576" y="458" width="44" height="9" rx="4" opacity=".7"/></g>
  <!-- bowls -->
  <ellipse cx="420" cy="468" rx="60" ry="16" fill="#fff"/><ellipse cx="780" cy="468" rx="54" ry="14" fill="#fff"/>
  <path d="M370 456 C 390 430, 450 430, 470 456Z" fill="${CORAL}" opacity=".85"/><path d="M736 456 C 752 434, 808 434, 824 456Z" fill="#86c46d"/>
</svg>`;

const phone = (title, inner) => `<div style="width:390px;height:780px;border-radius:44px;background:${INK};padding:14px;box-shadow:0 20px 50px rgba(0,0,0,.18)">
  <div style="width:100%;height:100%;border-radius:32px;background:#fff;overflow:hidden;display:flex;flex-direction:column">
    <div style="height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;font-size:14px;font-weight:600"><span>9:41</span><span>●●● ▮</span></div>
    <div style="padding:8px 22px 14px;font-size:26px;font-weight:800">${title}</div>
    <div style="flex:1;padding:0 22px 22px;display:flex;flex-direction:column;gap:12px">${inner}</div></div></div>`;
const row = (txt, who, checked = false) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:#f5faf9">
  <div style="width:22px;height:22px;border-radius:7px;border:2px solid ${TEAL};background:${checked ? TEAL : "#fff"}"></div>
  <div style="flex:1;font-size:16px;${checked ? "text-decoration:line-through;color:#9ca3af" : ""}">${txt}</div>
  <div style="width:26px;height:26px;border-radius:50%;background:${who};color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center"></div></div>`;
const screenFrame = (caption, phoneHtml) => page(1080, 1350, `<div style="width:1080px;height:1350px;background:${CREAM};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:48px">
  <div style="font-size:52px;font-weight:800;color:${DEEP};text-align:center;max-width:880px;line-height:1.1">${caption}</div>${phoneHtml}</div>`);

const ONBOARDING = {
  "onboarding-1-plan.png": screenFrame("Plan the week together", phone("This week", ["Mon · Lemon chicken traybake", "Tue · Black bean tacos", "Wed · Miso salmon, rice", "Thu · Leftovers night", "Fri · Homemade pizza"].map((d, i) =>
    `<div style="padding:14px;border-radius:14px;background:${i === 1 ? "#ccfbf1" : "#f5faf9"};font-size:16px;font-weight:${i === 1 ? 700 : 500}">${d}</div>`).join(""))),
  "onboarding-2-list.png": screenFrame("One list, sorted by aisle", phone("Grocery list", `<div style="font-size:13px;font-weight:700;color:#6b7280;letter-spacing:.06em">PRODUCE</div>
    ${row("Lemons ×3", TEAL)}${row("Coriander", CORAL)}<div style="font-size:13px;font-weight:700;color:#6b7280;letter-spacing:.06em;margin-top:8px">DAIRY</div>
    ${row("Oat milk", MUSTARD)}${row("Greek yoghurt", TEAL, true)}${row("Cheddar", CORAL)}`)),
  "onboarding-3-invite.png": screenFrame("Invite your household", phone("Family", `<div style="padding:18px;border-radius:16px;background:#ccfbf1;font-size:16px;line-height:1.5">Send a link. They tap it, and they're in.</div>
    ${["Nora · owner", "Sam", "Mia (14)"].map((n, i) => `<div style="display:flex;gap:12px;align-items:center;font-size:17px"><div style="width:40px;height:40px;border-radius:50%;background:${[TEAL, CORAL, MUSTARD][i]}"></div>${n}</div>`).join("")}
    <div style="margin-top:auto;padding:16px;border-radius:16px;background:${TEAL};color:#fff;text-align:center;font-weight:700;font-size:17px">Copy invite link</div>
    <div style="text-align:center;color:#6b7280;font-size:14px">3 of 6 seats used</div>`)),
};

const ADS = [
  ["ad-01-list.png", "Stop texting the grocery list", TEAL],
  ["ad-02-everyone.png", "One list. Everyone.", DEEP],
  ["ad-03-milk.png", "Who's buying milk?", CORAL],
  ["ad-04-dinner.png", "Dinner, sorted, for everyone", "#6366f1"],
  ["ad-05-kids.png", "Kids can add, you approve", MUSTARD],
  ["ad-06-price.png", "Up to 6 people, one price", "#0ea5e9"],
];
const ad = (headline, color) => page(1080, 1080, `<div style="width:1080px;height:1080px;background:${color};display:flex;flex-direction:column;padding:80px;color:#fff;position:relative;overflow:hidden">
  <div style="display:flex;align-items:center;gap:18px;font-size:34px;font-weight:800"><div style="width:64px;height:64px">${logoSvg("#ffffff22").replace('width="256" height="256"', 'width="64" height="64"')}</div>Larkspoon</div>
  <div style="font-size:92px;font-weight:900;line-height:1.02;margin-top:90px;max-width:820px">${headline}</div>
  <div style="font-size:36px;margin-top:40px;opacity:.92">Family Plans · one meal plan and one list for up to 6 people</div>
  <div style="position:absolute;right:-60px;bottom:-40px;width:560px;height:560px;border-radius:50%;background:rgba(255,255,255,.14)"></div>
  <div style="position:absolute;left:80px;bottom:80px;padding:22px 34px;border-radius:999px;background:#fff;color:${color};font-size:32px;font-weight:800">Try Family free for 14 days</div></div>`);

const OAT = page(780, 1000, `<div style="width:780px;height:1000px;background:#e5e7eb;display:flex;align-items:center;justify-content:center">${phone("Grocery list", `
  <div style="font-size:13px;font-weight:700;color:#6b7280;letter-spacing:.06em">DAIRY</div>${row("Oat milk", TEAL)}${row("Oat milk", CORAL)}${row("Butter", MUSTARD)}
  <div style="font-size:13px;font-weight:700;color:#6b7280;letter-spacing:.06em;margin-top:8px">BAKERY</div>${row("Sourdough", TEAL)}
  <div style="margin-top:auto;font-size:13px;color:#b91c1c">Phone B was offline · synced 12:07</div>`)}</div>`);

const PNL = page(794, 1123, `<div style="padding:72px;${FONT}">
  <div style="display:flex;align-items:center;gap:14px;margin-bottom:28px"><div style="width:44px;height:44px">${logoSvg().replace('width="256" height="256"', 'width="44" height="44"')}</div><div style="font-size:22px;font-weight:800">Larkspoon</div></div>
  <h1 style="font-size:30px;margin-bottom:6px">Profit and loss: last month</h1><div style="color:#6b7280;margin-bottom:28px">Prepared by Iris (CFO agent) · reviewed by Inés Ferreira · closed on working day 3</div>
  <table style="width:100%;border-collapse:collapse;font-size:15px">${[["Subscription revenue (927 × $6.99)", "6,479.73"], ["App store fees (15%)", "−971.96"], ["Refunds", "−88.07"], ["<b>Net revenue</b>", "<b>5,419.70</b>"],
    ["Infrastructure (hosting, database, CDN)", "−612.40"], ["AI and agent spend", "−686.20"], ["Payment processing", "−94.18"], ["Tools and seats", "−140.00"], ["<b>Operating profit</b>", "<b>3,886.92</b>"]]
    .map(([k, v], i) => `<tr style="border-bottom:1px solid #e5e7eb;${i === 3 || i === 8 ? "background:#f0fdfa" : ""}"><td style="padding:10px 6px">${k}</td><td style="padding:10px 6px;text-align:right;font-variant-numeric:tabular-nums">$${v.replace(/^(<b>)?−/, "$1−")}</td></tr>`).join("")}</table>
  <p style="margin-top:28px;font-size:14px;color:#374151;line-height:1.6">Cost per active household: $1.40 (AI + infrastructure ÷ 927). Operating margin 71.7%. Refunds ran at 1.4% of revenue.</p></div>`);

const CSV = {
  "close-checklist.csv": "step,owner,status,done_on\nExport Stripe payouts,Iris,done,day 1\nMatch App Store and Play payouts,Iris,done,day 1\nReconcile refunds,Inés Ferreira,done,day 2\nAccrue AI and hosting invoices,Iris,done,day 2\nP&L draft,Iris,done,day 3\nReview and sign-off,Inés Ferreira,done,day 3\n",
  "loadtest-500-households.csv": "minute,households,rps,p50_ms,p95_ms,errors\n1,500,388,61,171,0\n2,500,402,63,176,0\n3,500,411,64,181,0\n4,500,409,64,179,0\n5,500,415,66,184,0\n",
  "beta-feedback-tags.csv": "reply_id,theme,quote\n1,stop texting,\"I stopped texting my partner the list\"\n2,who added,\"Want to see who added the 3rd bag of rice\"\n3,kids,\"Let my 13-year-old add snacks without paying\"\n4,duplicates,\"Saw milk twice after the train\"\n5,stop texting,\"The list is the feature, honestly\"\n",
  "needs-review.csv": "list_id,item,quantity_a,quantity_b\n18233,eggs,6,12\n20991,rice,1 kg,2 kg\n",
};


const LANDING = `<!doctype html><html><head><meta charset="utf-8"><title>Family Plans · Larkspoon</title><style>body{margin:0;font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1f2937;background:#fdf6e9}header{padding:48px 40px;background:#14b8a6;color:#fff}h1{font-size:40px;margin:0 0 12px}p{font-size:18px;line-height:1.5}a.cta{display:inline-block;margin-top:16px;padding:14px 22px;border-radius:999px;background:#fff;color:#0f766e;font-weight:700;text-decoration:none}section{padding:28px 40px;border-bottom:1px solid #f0e4cc}h2{font-size:22px;margin:0 0 8px}.price{font-weight:700;color:#b45309}</style></head><body>
<header><h1>Stop texting the grocery list.</h1><p>One meal plan and one list for everyone at home. Add "oat milk" from the bus; it's on the list before you get to the shop.</p><a class="cta" href="#">Try Family free for 14 days</a></header>
<section><h2>What you share</h2><p>Your week of dinners, one grocery list sorted by aisle, and the recipes behind them.</p></section>
<section><h2>What it costs</h2><p>One plan for the whole family, up to 6 people. <span class="price">Price coming soon.</span> Your Solo plan moves over, so you never pay twice.</p></section>
<section><h2>How to invite</h2><p>Send a link. They tap it, and they're in. No account setup for kids under 16.</p></section>
<section><h2>Questions</h2><p><b>Can everyone edit?</b> Yes. You can see who added what.<br><b>What if two of us add the same thing?</b> You'll see it once.<br><b>How many people?</b> Up to 6.</p></section></body></html>`;
const NEWSLETTER = `<!doctype html><html><head><meta charset="utf-8"><title>Larkspoon weekly</title><style>body{margin:0;background:#f3f4f6;font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1f2937}.m{max-width:560px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden}.h{background:#0f766e;color:#fff;padding:24px}.b{padding:24px;font-size:16px;line-height:1.55}h2{font-size:18px;margin:20px 0 6px}</style></head><body><div class="m"><div class="h"><b>Larkspoon weekly</b><h1 style="margin:6px 0 0;font-size:26px">Miso salmon, a batch-cooking tip, and a sneak peek</h1></div><div class="b">
<h2>Recipe of the week</h2><p>Miso salmon traybake with greens and rice. 25 minutes, one tray, four servings.</p>
<h2>Tip</h2><p>Cook rice for two dinners at once. Larkspoon adds it to the list once, not twice.</p>
<h2>Coming soon</h2><p>Family beta testers are sharing one plan and one list. Want in? Reply to this email.</p></div></div></body></html>`;

writeFileSync(resolve(OUT, 'landing-copy.html'), LANDING);
writeFileSync(resolve(OUT, 'newsletter-week-2.html'), NEWSLETTER);
const browser = await launchBrowser();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const p = await ctx.newPage();
async function png(name, html, w, h) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(html, { waitUntil: "load" });
  await p.screenshot({ path: resolve(OUT, name), omitBackground: false });
  console.log("png", name);
}
await png("logo.png", page(256, 256, logoSvg(TEAL)), 256, 256);
for (const [k, v] of Object.entries(PEOPLE)) await png(`user-${k}.png`, page(256, 256, person(v)), 256, 256);
for (const [k, v] of Object.entries(ONBOARDING)) await png(k, v, 1080, 1350);
await png("kitchen-table@2x.png", page(1200, 800, KITCHEN()), 1200, 800);
await png("family-hero@2x.png", page(1200, 800, KITCHEN()), 1200, 800);
for (const [n, h, c] of ADS) await png(n, ad(h, c), 1080, 1080);
await png("two-oat-milks.png", OAT, 780, 1000);
await p.setContent(PNL, { waitUntil: "load" });
await p.pdf({ path: resolve(OUT, "P&L last month.pdf"), width: "210mm", height: "297mm", printBackground: true });
console.log("pdf P&L last month.pdf");
for (const [k, v] of Object.entries(CSV)) writeFileSync(resolve(OUT, k), v);
await browser.close();
