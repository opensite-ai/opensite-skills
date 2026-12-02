#!/usr/bin/env node
// fill_frame.mjs — make a finished Demosmith MP4 full-bleed: crop away the
// desktop-background framing around the recorded app window and scale the
// window up to fill the whole frame. Demosmith renders the product inside a
// rounded window over a background image/video/colour/gradient, and offers no
// "no background" option (and none at all through MCP or the API).
//
// Usage:
//   node fill_frame.mjs --video demo.mp4 --out full.mp4 [--keep-intro 4.2] [--keep-outro 4.2]
//        [--rect x,y,w,h] [--inset 8] [--samples 6] [--dry]
//
// --keep-intro/--keep-outro leave the first/last N seconds untouched (the full-
// frame title cards). Without --rect the window is detected automatically by
// sampling frames and finding the low-saturation app window inside the saturated
// background; check the printed rect, or pass --rect after looking at a frame.
// The crop is trimmed to the output aspect ratio (no stretching) and inset a few
// pixels to drop the rounded corners and border. Audio is copied untouched.
// Requires ffmpeg/ffprobe. During Demosmith's click zooms the window already
// fills more of the frame, so the fixed crop simply shows a tighter view.

import { execFileSync } from "node:child_process";

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, "");
    if (k === "dry") { o.dry = true; continue; }
    o[k] = argv[++i];
  }
  return o;
}

function probe(video) {
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height:format=duration", "-of", "json", video]).toString());
  return { W: j.streams[0].width, H: j.streams[0].height, D: Number(j.format.duration) };
}

function frameAt(video, t, W, H) {
  return execFileSync("ffmpeg", ["-v", "error", "-ss", String(t), "-i", video, "-frames:v", "1",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: W * H * 3 + 1024 });
}

// The app window is dark-to-neutral and low saturation; the backdrop is a
// saturated gradient/photo. Scan inward along several rows/columns and take the
// median edge so captions or bright UI do not throw the result off.
function detectRect(buf, W, H) {
  const isWin = (x, y) => {
    const i = (y * W + x) * 3, r = buf[i], g = buf[i + 1], b = buf[i + 2];
    return Math.max(r, g, b) - Math.min(r, g, b) < 28;
  };
  const med = (a) => a.sort((p, q) => p - q)[Math.floor(a.length / 2)];
  const rows = [0.3, 0.4, 0.5, 0.6].map((f) => Math.round(H * f));
  const cols = [0.3, 0.4, 0.5, 0.6, 0.7].map((f) => Math.round(W * f));
  const L = med(rows.map((y) => { let x = 0; while (x < W / 2 && !isWin(x, y)) x++; return x; }));
  const R = med(rows.map((y) => { let x = W - 1; while (x > W / 2 && !isWin(x, y)) x--; return x; }));
  const T = med(cols.map((x) => { let y = 0; while (y < H / 2 && !isWin(x, y)) y++; return y; }));
  const B = med(cols.map((x) => { let y = H - 1; while (y > H / 2 && !isWin(x, y)) y--; return y; }));
  return { x: L, y: T, w: R - L + 1, h: B - T + 1 };
}

const o = args(process.argv.slice(2));
if (!o.video || (!o.out && !o.dry)) {
  console.error("usage: node fill_frame.mjs --video in.mp4 --out out.mp4 [--keep-intro S] [--keep-outro S] [--rect x,y,w,h]");
  process.exit(2);
}
const { W, H, D } = probe(o.video);
const keepIn = Number(o["keep-intro"] || 0), keepOut = Number(o["keep-outro"] || 0);
let rect;
if (o.rect) {
  const [x, y, w, h] = o.rect.split(",").map(Number);
  rect = { x, y, w, h };
} else {
  const n = Number(o.samples || 6);
  const start = keepIn + 2, end = D - keepOut - 2;
  const found = [];
  for (let i = 0; i < n; i++) found.push(detectRect(frameAt(o.video, start + ((end - start) * (i + 0.5)) / n, W, H), W, H));
  const med = (k) => found.map((r) => r[k]).sort((a, b) => a - b)[Math.floor(found.length / 2)];
  rect = { x: med("x"), y: med("y"), w: med("w"), h: med("h") };
  if (rect.w > W * 0.98 && rect.h > H * 0.98) { console.log("no framing detected; nothing to do"); process.exit(0); }
}
// Inset to drop rounded corners/border, then trim to the output aspect ratio.
const inset = Number(o.inset || 8);
let { x, y, w, h } = { x: rect.x + inset, y: rect.y + inset, w: rect.w - 2 * inset, h: rect.h - 2 * inset };
const target = W / H;
if (w / h > target) { const nw = Math.round(h * target); x += Math.round((w - nw) / 2); w = nw; }
else { const nh = Math.round(w / target); y += Math.round((h - nh) / 2); h = nh; }
w -= w % 2; h -= h % 2;
console.log("detected window " + JSON.stringify(rect) + " -> crop " + [x, y, w, h].join(",") + " -> " + W + "x" + H + " (x" + (W / w).toFixed(3) + ")");
if (o.dry) process.exit(0);

const a = keepIn, b = Math.max(keepIn, D - keepOut);
const filter = "[0:v]split[base][src];[src]crop=" + w + ":" + h + ":" + x + ":" + y + ",scale=" + W + ":" + H +
  ":flags=lanczos,setsar=1[full];[base][full]overlay=0:0:enable='between(t," + a + "," + b + ")'[v]";
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", o.video, "-filter_complex", filter, "-map", "[v]", "-map", "0:a?",
  "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", o.out], { stdio: "inherit" });
console.log("wrote " + o.out + " (full-bleed between " + a + "s and " + b.toFixed(1) + "s)");
