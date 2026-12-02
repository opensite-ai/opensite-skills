#!/usr/bin/env node
// rebrand_bumpers.mjs — replace the intro and outro cards of a finished Demosmith
// MP4 with your own branded cards (logo, name, colours, text), keeping the
// original audio and timing. Use when the workspace Brand Kit is wrong and you
// cannot (or should not) change it, or when one workspace serves several brands.
// The Demosmith MCP connector and REST API have no branding parameters; this
// works on the downloaded file instead.
//
// Usage:
//   node rebrand_bumpers.mjs --video demo.mp4 --out branded.mp4 [--name "Acme Ops"] \
//     [--tagline "Every move pointed at your biggest goal"] [--closing "acme.com"] \
//     [--logo logo.png|logo.svg] [--bg "#0b1220"] [--fg "#ffffff"] [--accent "#22c55e"] \
//     [--font "Inter, Helvetica, Arial, sans-serif"] [--intro-secs 4] [--outro-secs 4] \
//     [--fade 0.4] [--cards-only]
//
// Every element is optional: omit --name and --logo for an unbranded, headline-
// only card (e.g. --tagline "Proactive executive operations" --kicker "").
// Find the intro/outro lengths first: sample frames (qa_video.sh) and set each
// to the time of the last brand-card frame plus ~0.2 s; underestimating leaks the
// old brand, overestimating only covers a few frames of product. Requires ffmpeg/ffprobe and Playwright
// (resolved from PLAYWRIGHT_FROM, else the current directory).

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, "");
    if (k === "cards-only") { o[k] = true; continue; }
    o[k] = argv[++i];
  }
  return o;
}

function loadChromium() {
  const bases = [];
  if (process.env.PLAYWRIGHT_FROM) {
    const f = process.env.PLAYWRIGHT_FROM;
    bases.push(f.endsWith(".json") ? f : path.join(f, "package.json"));
  }
  bases.push(path.join(process.cwd(), "package.json"));
  for (const b of bases) {
    const req = createRequire(path.resolve(b));
    for (const n of ["playwright", "@playwright/test"]) {
      try { return req(n).chromium; } catch (e) { /* try next */ }
    }
  }
  throw new Error("Playwright not found; install it or set PLAYWRIGHT_FROM");
}

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function logoTag(logo) {
  if (!logo) return "";
  if (/^https?:/.test(logo)) return '<img class="logo" src="' + esc(logo) + '">';
  const ext = path.extname(logo).slice(1).toLowerCase();
  const mime = ext === "svg" ? "image/svg+xml" : ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "image/" + ext;
  const data = fs.readFileSync(logo).toString("base64");
  return '<img class="logo" src="data:' + mime + ";base64," + data + '">';
}

function cardHtml(o, kind) {
  const title = kind === "intro" ? (o.tagline || o.headline) : o.closing;
  const kicker = kind === "outro" ? (o.kicker || "") : "";
  return '<!doctype html><html><head><meta charset="utf-8"><style>' +
    "html,body{margin:0;width:100%;height:100%;}" +
    "body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2vh;" +
    "background:radial-gradient(ellipse at 50% 45%, " + o.accent + "33 0%, " + o.bg + " 60%);background-color:" + o.bg + ";" +
    "color:" + o.fg + ";font-family:" + o.font + ";}" +
    ".brand{display:flex;align-items:center;gap:1.6vh;font-weight:700;font-size:6vh;letter-spacing:-0.02em;}" +
    ".logo{height:8vh;width:auto;}" +
    ".title{font-size:" + ((o.logo || o.name) ? "4.2vh" : "7.5vh") + ";font-weight:600;max-width:80vw;text-align:center;line-height:1.15;letter-spacing:-0.02em;opacity:.95;}" +
    ".kicker{font-size:1.6vh;letter-spacing:.3em;text-transform:uppercase;opacity:.6;}" +
    ".rule{width:6vh;height:.35vh;background:" + o.accent + ";border-radius:1vh;}" +
    "</style></head><body>" +
    (kicker ? '<div class="kicker">' + esc(kicker) + "</div>" : "") +
    ((o.logo || o.name) ? '<div class="brand">' + logoTag(o.logo) + (o.name ? "<span>" + esc(o.name) + "</span>" : "") + "</div>" : "") +
    (title ? '<div class="title">' + esc(title) + "</div>" : "") +
    '<div class="rule"></div></body></html>';
}

function probe(video) {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height:format=duration", "-of", "json", video]).toString();
  const j = JSON.parse(out);
  return { w: j.streams[0].width, h: j.streams[0].height, d: Number(j.format.duration) };
}

const o = args(process.argv.slice(2));
if (!o.video || !o.out || !(o.name || o.logo || o.tagline || o.closing)) {
  console.error("usage: node rebrand_bumpers.mjs --video in.mp4 --out out.mp4 [--name NAME] [--logo FILE] [--tagline TEXT] [--closing TEXT] [options]");
  process.exit(2);
}
o.bg = o.bg || "#0b1220"; o.fg = o.fg || "#ffffff"; o.accent = o.accent || "#22c55e";
o.font = o.font || "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";
o.tagline = o.tagline || ""; o.closing = o.closing || ""; o.kicker = o.kicker === undefined ? "Thank you for watching" : o.kicker;
const intro = Number(o["intro-secs"] || 4), outro = Number(o["outro-secs"] || 4), fade = Number(o.fade || 0.4);

const { w, h, d } = probe(o.video);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rebrand-"));
const chromium = loadChromium();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h } });
for (const kind of ["intro", "outro"]) {
  await page.setContent(cardHtml(o, kind), { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(tmp, kind + ".png") });
}
await browser.close();
const outDir = path.dirname(path.resolve(o.out));
fs.copyFileSync(path.join(tmp, "intro.png"), path.join(outDir, path.basename(o.out, ".mp4") + "-intro.png"));
fs.copyFileSync(path.join(tmp, "outro.png"), path.join(outDir, path.basename(o.out, ".mp4") + "-outro.png"));
if (o["cards-only"]) { console.log("cards written next to " + o.out); process.exit(0); }

const outStart = Math.max(0, d - outro);
// Cards stay fully opaque across the whole original intro/outro and fade over
// the neighbouring product frames, so no trace of the old brand shows through.
const inEnd = intro + fade, outBegin = Math.max(0, outStart - fade);
// Each card is a looped still, faded in/out at the cut into the product footage,
// overlaid only during its window. Audio is copied untouched.
const filter =
  "[1:v]format=rgba,fade=t=out:st=" + intro + ":d=" + fade + ":alpha=1[ci];" +
  "[2:v]format=rgba,fade=t=in:st=0:d=" + fade + ":alpha=1,setpts=PTS+" + outBegin + "/TB[co];" +
  "[0:v][ci]overlay=0:0:eof_action=pass:enable='between(t,0," + inEnd + ")'[v1];" +
  "[v1][co]overlay=0:0:eof_action=pass:enable='gte(t," + outBegin + ")'[v]";
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", o.video,
  "-loop", "1", "-t", String(inEnd), "-i", path.join(tmp, "intro.png"),
  "-loop", "1", "-t", String(d - outBegin), "-i", path.join(tmp, "outro.png"),
  "-filter_complex", filter, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "18",
  "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", "-t", d.toFixed(3), "-movflags", "+faststart", o.out], { stdio: "inherit" });
console.log("wrote " + o.out + " (" + w + "x" + h + ", " + d.toFixed(1) + "s; intro 0-" + intro + "s, outro " + outStart.toFixed(1) + "s-end)");
