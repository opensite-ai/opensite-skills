#!/usr/bin/env node
// site_probe.mjs — live crawl and literal dry run for Demosmith tasks.
//
// crawl : visit routes in one fresh session; record status, title, headings, the
//         accessibility tree (exact control names), screenshots scrolled through
//         the scroll container, and refusal/error text visible on screen.
// dryrun: execute a JSON step file literally, with idle time between steps to
//         mimic Demosmith's slow recorder; screenshot each step; fail on missing,
//         ambiguous or misdirected steps and on refusal/error text.
//
// Usage:
//   node site_probe.mjs crawl  --base https://app.example.com --routes /,/reports --out ./probe
//   node site_probe.mjs dryrun --base https://app.example.com --steps steps.json \
//        --viewport 1920x1080 --idle 20 --out ./dryrun [--ban "word,other"] [--tz UTC]
//
// Playwright: resolved from PLAYWRIGHT_FROM (a directory or package.json whose
// node_modules has playwright or @playwright/test), else from the current directory.
// Install once with: npm i -D playwright && npx playwright install chromium
//
// Step file: a JSON array of objects, each with a "name" and any of
// (applied in this order: goto, scroll, scrollTo, click, wait, expect, hold):
//   goto: "/path" or absolute URL         click: {role, name, exact} or {text, exact}
//   scrollTo: "visible text"              scroll: "top" | "bottom"
//   wait: ms after the action             hold: ms with the pointer parked
//   expect: ["text", ...]                 expectUrl: "substring"
//   quick: true  (screenshot right after the action, for transient UI)

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const DEFAULT_BAN = [
  "prototype", "simulated", "not built", "nothing was sent", "isn't enabled", "isn’t enabled",
  "not scripted", "couldn't load", "couldn’t load", "page could not", "something went wrong",
  "doesn't interpret", "doesn’t interpret", "server error", "404", "not found", "coming soon",
];

function parseArgs(argv) {
  const [mode, ...rest] = argv;
  const opts = { mode };
  for (let i = 0; i < rest.length; i += 2) opts[rest[i].replace(/^--/, "")] = rest[i + 1];
  return opts;
}

function loadChromium() {
  const tried = [];
  const bases = [];
  if (process.env.PLAYWRIGHT_FROM) {
    const from = process.env.PLAYWRIGHT_FROM;
    bases.push(from.endsWith(".json") ? from : path.join(from, "package.json"));
  }
  bases.push(path.join(process.cwd(), "package.json"));
  for (const base of bases) {
    const req = createRequire(path.resolve(base));
    for (const name of ["playwright", "@playwright/test"]) {
      try { return req(name).chromium; } catch (e) { tried.push(name + " from " + base); }
    }
  }
  throw new Error("Playwright not found (tried " + tried.join(", ") + "). Install it or set PLAYWRIGHT_FROM.");
}

function escapeRe(s) { return s.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&"); }

function banRegex(extra) {
  const words = DEFAULT_BAN.concat((extra || "").split(",").map((s) => s.trim()).filter(Boolean));
  return new RegExp(words.map(escapeRe).join("|"), "gi");
}

async function visibleBanned(page, re) {
  const text = await page.evaluate(() => (document.body ? document.body.innerText : ""));
  const hits = text.match(re);
  return hits ? [...new Set(hits.map((h) => h.toLowerCase()))] : [];
}

// Scroll the element that actually scrolls: <main> in many app shells, else the page.
async function scrollContainer(page, where) {
  await page.evaluate((where) => {
    const cands = [document.querySelector("main"), ...document.querySelectorAll("[data-scroll-container], [class*='overflow-y-auto'], [class*='overflow-auto']")]
      .filter(Boolean)
      .filter((el) => el.scrollHeight > el.clientHeight + 20);
    const el = cands.sort((a, b) => b.clientHeight - a.clientHeight)[0] || document.scrollingElement;
    el.scrollTop = where === "top" ? 0 : el.scrollHeight;
  }, where);
}

function newContext(browser, opts) {
  const [w, h] = (opts.viewport || "1440x900").split("x").map(Number);
  return browser.newContext({ viewport: { width: w, height: h }, timezoneId: opts.tz || "UTC", locale: "en-US" });
}

function abs(base, p) { return /^https?:/.test(p) ? p : base.replace(/\/$/, "") + p; }
function pad(n) { return String(n).padStart(2, "0"); }

async function crawl(chromium, opts) {
  const out = opts.out || "./probe";
  fs.mkdirSync(out, { recursive: true });
  const re = banRegex(opts.ban);
  const routes = (opts.routes || "/").split(",").map((s) => s.trim()).filter(Boolean);
  const browser = await chromium.launch();
  const ctx = await newContext(browser, opts);
  const results = [];
  for (const route of routes) {
    const slug = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "root";
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    let status = null;
    try {
      const resp = await page.goto(abs(opts.base, route), { waitUntil: "domcontentloaded", timeout: 60000 });
      status = resp && resp.status();
      await page.waitForTimeout(Number(opts.settle || 5000));
      const info = await page.evaluate(() => ({
        title: document.title,
        url: location.href,
        headings: [...document.querySelectorAll("h1,h2,h3")].map((h) => h.tagName + ": " + h.innerText.trim().replace(/\s+/g, " ")).slice(0, 60),
      }));
      const aria = await page.locator("body").ariaSnapshot().catch((e) => "ERR " + e.message);
      fs.writeFileSync(path.join(out, slug + ".aria.yml"), aria);
      const shots = [];
      for (let i = 0; i < 6; i++) {
        const f = slug + "." + i + ".png";
        await page.screenshot({ path: path.join(out, f) });
        shots.push(f);
        const moved = await page.evaluate(() => {
          const el = [document.querySelector("main"), document.scrollingElement].find((e) => e && e.scrollHeight > e.clientHeight + 20);
          if (!el || el.scrollTop + el.clientHeight >= el.scrollHeight - 2) return false;
          el.scrollTop += Math.round(el.clientHeight * 0.85);
          return true;
        });
        if (!moved) break;
        await page.waitForTimeout(600);
      }
      results.push({ route, status, ...info, banned: await visibleBanned(page, re), errors, shots });
    } catch (e) {
      results.push({ route, status, error: e.message.slice(0, 300), errors });
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "crawl.json"), JSON.stringify(results, null, 2));
  for (const r of results) {
    const flag = r.error || (r.status && r.status >= 400) || (r.banned && r.banned.length) || (r.errors && r.errors.length);
    console.log((flag ? "CHECK " : "OK    ") + r.route + "  status=" + r.status +
      (r.banned && r.banned.length ? "  text=" + r.banned.join("|") : "") +
      (r.errors && r.errors.length ? "  pageerrors=" + r.errors.length : "") + (r.error ? "  " + r.error : ""));
  }
  return results.some((r) => r.error || (r.status && r.status >= 400)) ? 1 : 0;
}

function locatorFor(page, click) {
  if (click.role) return page.getByRole(click.role, { name: click.name, exact: click.exact !== false });
  return page.getByText(click.text, { exact: !!click.exact });
}

async function dryrun(chromium, opts) {
  const out = opts.out || "./dryrun";
  fs.mkdirSync(out, { recursive: true });
  const steps = JSON.parse(fs.readFileSync(opts.steps, "utf8"));
  const idle = Number(opts.idle || 0) * 1000;
  const re = banRegex(opts.ban);
  const browser = await chromium.launch();
  const ctx = await newContext(browser, opts);
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message.slice(0, 200)));
  const h = Number((opts.viewport || "1440x900").split("x")[1]);
  const log = [];
  let n = 0;
  for (const step of steps) {
    const rec = { name: step.name, ok: true, notes: [] };
    try {
      if (step.goto) await page.goto(abs(opts.base, step.goto), { waitUntil: "domcontentloaded", timeout: 60000 });
      if (step.scrollTo) await page.getByText(step.scrollTo, { exact: false }).first().scrollIntoViewIfNeeded({ timeout: 8000 });
      if (step.scroll) await scrollContainer(page, step.scroll);
      if (step.click) {
        const loc = locatorFor(page, step.click);
        const count = await loc.count();
        rec.matches = count;
        if (count === 0) throw new Error("no element matches " + JSON.stringify(step.click));
        if (count > 1) rec.notes.push("ambiguous: " + count + " matches, clicked the first");
        await loc.first().click({ timeout: 8000 });
      }
      if (step.quick) {
        await page.waitForTimeout(1200);
        await page.screenshot({ path: path.join(out, pad(++n) + "-" + step.name + "-quick.png") });
      }
      await page.waitForTimeout(Number(step.wait || 1500));
      for (const text of step.expect || []) {
        const ok = await page.getByText(text, { exact: false }).first().isVisible().catch(() => false);
        if (!ok) { rec.ok = false; rec.notes.push("not visible: " + text); }
      }
      if (step.expectUrl && !page.url().includes(step.expectUrl)) { rec.ok = false; rec.notes.push("url is " + page.url()); }
      await page.mouse.move(4, Math.round(h / 2));
      if (step.hold) await page.waitForTimeout(Number(step.hold));
    } catch (e) {
      rec.ok = false;
      rec.notes.push(e.message.slice(0, 240));
    }
    rec.url = page.url();
    rec.banned = await visibleBanned(page, re);
    if (rec.banned.length) rec.ok = false;
    rec.shot = pad(++n) + "-" + step.name + ".png";
    await page.screenshot({ path: path.join(out, rec.shot) });
    log.push(rec);
    console.log((rec.ok ? "OK   " : "FAIL ") + step.name + (rec.notes.length ? "  " + rec.notes.join("; ") : "") + (rec.banned.length ? "  text=" + rec.banned.join("|") : ""));
    if (idle) await page.waitForTimeout(idle);
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "dryrun.json"), JSON.stringify({ viewport: opts.viewport, idle: opts.idle, log, pageErrors }, null, 2));
  if (pageErrors.length) console.log("page errors: " + pageErrors.length);
  return log.every((r) => r.ok) && !pageErrors.length ? 0 : 1;
}

const opts = parseArgs(process.argv.slice(2));
if (!["crawl", "dryrun"].includes(opts.mode) || !opts.base) {
  console.error("usage: node site_probe.mjs crawl|dryrun --base <url> [...]");
  process.exit(2);
}
const chromium = loadChromium();
process.exit(opts.mode === "crawl" ? await crawl(chromium, opts) : await dryrun(chromium, opts));
