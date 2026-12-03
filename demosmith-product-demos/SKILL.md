---
name: demosmith-product-demos
description: >
  Plan, script, verify, generate, and QA narrated product demo videos with
  Demosmith, the autonomous AI demo agent (MCP server, REST API, or web app).
  Covers connecting the MCP connector, mapping which routes and controls of a
  web app actually work before recording, writing a Demosmith task that the
  recorder follows and the voiceover cannot leak, exact voiceover lines with
  Say:, options (language, voice, tone, subtitles, music, resolution), the free
  task check, webhooks, cost model, Brand Kit, pronunciations, AI presenter,
  and frame-level QA of the finished MP4. Use when asked to make, script,
  re-record, localize, or automate a product demo or walkthrough video, to
  write a Demosmith prompt, or to wire Demosmith into a release pipeline.
license: MIT
compatibility: >
  Best with the Demosmith MCP connector (paid Demosmith plan) or a Demosmith
  API key, shell access, Node.js with Playwright for live dry runs, and ffmpeg
  plus tesseract for video QA. Works for any web app reachable at a URL.
metadata:
  opensite-category: ai
  opensite-scope: shared
  opensite-visibility: public
allowed-tools: "Read Grep Glob Bash"
---
# Demosmith Product Demos

## Skill Resources
- Activation and cross-agent notes: [references/activation.md](references/activation.md)
- MCP tools, REST API, statuses, errors, webhooks: [references/api-and-mcp.md](references/api-and-mcp.md)
- Writing the task (prompt anatomy, `Say:` lines, neutral constraints): [references/task-writing.md](references/task-writing.md)
- App-only features, Brand Kit, presenter, editor and cost model: [references/app-features-and-costs.md](references/app-features-and-costs.md)
- Branding the intro/outro (what the connector can and cannot do, and the MP4 fallback): [references/branding.md](references/branding.md)
- Hard-won lessons from a real end-to-end run: [references/lessons-learned.md](references/lessons-learned.md)
- Task template: [templates/demo-task.md](templates/demo-task.md)
- Runbook template: [templates/demo-runbook.md](templates/demo-runbook.md)
- Worked example (SaaS ops dashboard, 2:39 video): [examples/ops-dashboard-task.md](examples/ops-dashboard-task.md)
- Dry-run step file for that task (anonymized labels; shows the format): [examples/dryrun-steps.json](examples/dryrun-steps.json)
- Helpers: `scripts/check_task.py` (lint a task; tests in `scripts/test_check_task.py`), `scripts/site_probe.mjs` (live crawl and dry run; set `PLAYWRIGHT_FROM` to a project that has Playwright), `scripts/qa_video.sh` (frame and OCR QA of the MP4), `scripts/rebrand_bumpers.mjs` (replace intro/outro cards: your logo/name/colours, or headline-only with no brand), `scripts/fill_frame.mjs` (full-bleed: crop away the desktop-background framing)

## Task Focus for $ARGUMENTS
Treat `$ARGUMENTS` as the target: a product URL, the flow to show, the audience, or an existing demo id to check or re-run.

## What Demosmith Is (and Is Not)
Demosmith opens a **fresh cloud browser** at the URL you give it, clicks, types and scrolls through the product by following a plain-language **task** (5–8000 characters), records one continuous session, then cuts dead time, zooms on clicks, **writes the narration from your task text**, adds AI voiceover and captions (31 languages), and renders an MP4 (1080p default, 2K on Pro, 4K on Business).

- It records the real UI. It does not read your docs or marketing site: the task is the only context.
- A run takes roughly 5–45 minutes, far longer than the finished video because the agent is slow and careful.
- From the MCP connector or API you get the narrated video. Interactive demos, Docusmith docs, product films and social clips are made in the web app from a finished demo.
- Billing is by AI minutes of **finished video length**, never by agent time. Failed demos cost nothing.

## Choose the Interface
| Situation | Use |
|---|---|
| A person asks an AI agent for a demo in chat or in a coding agent | MCP connector `https://mcp.demosmith.ai/mcp` (OAuth sign-in) |
| Release pipelines, per-customer demos, CI after deploy | REST API `https://platform.demosmith.ai/v1` with a `dsk_live_` key, plus webhooks |
| Editing, Brand Kit, pronunciations, presenter, interactive demo, docs, films, clips | Web app `https://app.demosmith.ai` |

Details and schemas: [references/api-and-mcp.md](references/api-and-mcp.md).

## Connect the MCP Server (Claude Code)
1. Add it **at user scope** so it loads in every project: `claude mcp add --scope user --transport http demosmith https://mcp.demosmith.ai/mcp`. Without `--scope`, Claude Code writes **local** scope for the current directory only, and the connector will not load in sessions started elsewhere.
2. Run `/mcp`, pick demosmith, sign in, allow access. Needs a paid plan and an Owner, Admin or Editor role.
3. A server added mid-session usually does not expose its tools until `/mcp` connects it or the session restarts (`claude --continue` resumes the conversation). Confirm with the tool list before promising anything.
4. Never work around a missing connector by probing the REST API without a key, reading credential stores, or pasting tokens. Tell the user exactly which command to run.

Tools: `list_demo_options`, `check_demo_prompt`, `create_demo`, `get_demo_status`, `answer_demo_question`, `get_demo`, `list_demos`, `cancel_demo`. Load the real input schemas before calling; MCP argument names are flat (`language`, `voice`, `tone`, ...) while the REST API nests them under `options`.

## End-to-End Workflow
Follow these phases in order. Phases 1–4 are where demo quality is decided; skipping them is how demos end up showing error pages or "this is a prototype" notes.

### Phase 1 — Recon the live product, not just the code
1. List every route the app exposes and which are real. In a codebase, find the route map, "not built"/placeholder pages, feature flags, and any canned replies (`not scripted`, `prototype`, `isn't enabled`, `simulated`, `coming soon`).
2. Crawl the **deployed** URL in a fresh browser session: `node scripts/site_probe.mjs crawl --base <url> --routes /a,/b,... --out <dir>`. It records HTTP status, headings, the accessibility tree (exact control names), screenshots scrolled through the scroll container, and any refusal-style text on screen.
3. Take a time-lapse of the start page (what changes in the first minutes of a fresh session: clocks, counters, auto-playing media, arrivals).
4. Treat every route as broken until it loads live. Code review alone missed an HTTP 500 that every detail page returned in production.

### Phase 2 — Map what is safe to show
Classify every control you might use: **works-showcase**, **works-minor**, **refusal/canned note**, **broken**, **leads to an unbuilt page**, **risky for an agent** (press-and-hold, hover-only, drag, keyboard chord, download), and **changes state** (one-way approvals, revokes, sends). Verify each live with before/after screenshots. Use only works-showcase controls, plus reversible state changes (hold then undo) when they make a point.

Scan the **whole frame** for each beat, not only the clicked control: a caption like "Renew is a simulated step" sitting next to the content you want ruins the shot.

### Phase 3 — Write the task
Follow [references/task-writing.md](references/task-writing.md) and start from [templates/demo-task.md](templates/demo-task.md). The essentials:
- **Narration is generated from the task text.** Never put words you would not want spoken in it: prototype, mock, fake, synthetic, simulated, sample data, not built, broken, bug, error, 500, canned, placeholder, internal codenames. State constraints neutrally ("click only the controls named below").
- **Script every voiceover line with `Say: "..."`** on the step it belongs to. Steps without one get an auto line that names the action, which comes out as captions like "I'll click Live Telemetry Bento." Also add the rule "never narrate the recorder's own clicks or navigation".
- Put **"type nothing anywhere; never click a microphone, attachment, send, download or export control"** before the scenes when the app has chat boxes or canned assistants.
- Name exact on-screen labels in double quotes, disambiguate duplicates by location ("the Goals link in the left sidebar, not the Goals chip in the bottom bar"), and give a full fallback URL per scene.
- Tell it what to wait for, where to scroll (inside the scroll container), what to close, and to pause 2–3 s per key screen. Never use pixel coordinates.
- Never narrate values that drift while recording (live counters, clocks, playback timers). Quote only static names and numbers.
- Keep the route set tight: 3–4 screens for a 2–3 minute video. Video length follows the number of steps you ask for.
- Lint it: `python3 scripts/check_task.py task.txt` (length, banned words, missing `Say:` lines, missing no-typing rule).

### Phase 4 — Dry run the task literally
Encode the task as a step file and run `node scripts/site_probe.mjs dryrun --base <url> --steps steps.json --viewport 1920x1080 --idle 20 --out <dir>`, then again at 1440x900 with `--idle 5`. The long idle simulates the slow recorder so timers and counters drift the way they will on camera. Fix every step that fails, matches more than one element, lands somewhere unexpected, or shows refusal text. Then read the screenshots yourself.

### Phase 5 — Free check, then create exactly once
1. Confirm the URL and task with the person (each demo spends their minutes).
2. `check_demo_prompt` (free). It may return `needs_answers` with a `check_id`. The common question is whether login is required: answer `b` (public) when it is public, or `later` so the person types credentials on Demosmith's secure page. Relay any genuine choice to the person.
3. Check the Brand Kit with the person before creating: it is applied automatically to intro and outro cards, and a wrong workspace brand ships a different company's logo. The connector and API have **no branding parameters** (logo, name, colours, intro/outro style); see [references/branding.md](references/branding.md) for the app-side fixes and the `rebrand_bumpers.mjs` fallback.
4. `create_demo` once, with `check_id`, `answers`, the house defaults (`voice: "Jessica"`, `subtitles: false`) unless the use case says otherwise, other options, and an `idempotency_key` so a retry cannot create a second demo.
5. Poll `get_demo_status`, waiting at least `check_again_in_seconds` (often 30–60 s), never faster. Stages: queued → recording → analyzing → narrating → editing → rendering → completed. Expect 20–45 minutes for a 2–3 minute video (a 2:39 video took about 41). Use shell `sleep` in loops so harness script time limits do not kill the wait.
6. On `input_required`: for login or verification codes give the person the `answer_url`; never accept passwords or codes in chat. Other questions go through `answer_demo_question`.

### Phase 6 — QA the finished video before calling it done
1. `get_demo` → download `video.download_url` immediately (links expire in 2 hours; `get_demo` again for fresh ones).
2. `bash scripts/qa_video.sh demo.mp4 <outdir> ["off-story|terms"]` samples frames, builds contact sheets, and OCR-greps every second for refusal, error and action-narration text ("I'll click"). Pass off-story names (a wrong default client or brand) as extra terms, never always-visible chrome words such as sidebar labels. A hit on a tab label can be a false positive: confirm on the contact sheet.
3. Look at every contact sheet: wrong brand cards, off-story default states, clipped drawers, captions that narrate clicks, text typed into boxes, profile or error pages.
4. Report honestly: what passed, what to fix in the editor, and what still needs a human watch-through.

## House Defaults (override per use case)
Always pass these explicitly on `create_demo` so the choice is recorded (the house voice matches Demosmith's own default, but Demosmith's subtitle default is on):

| Option | House default | Demosmith default | Override when |
|---|---|---|---|
| `voice` | **`"Jessica"`** | Jessica | The brand or audience calls for a different voice; or Jessica is missing from `list_demo_options` for the chosen language (pick the closest match for that language and say so) |
| `subtitles` | **`false`** | true | The video will autoplay muted (LinkedIn, X, Reels), accessibility is required, or the audience is non-native; captions are burned in, so decide before creating |

State the chosen voice and subtitle setting when confirming the URL and task with the person.

## Options Quick Reference
| Option | Values | Notes |
|---|---|---|
| `language` | 31 locales, e.g. `en-US`, `es-ES`, `de-DE`, `ja-JP` | Narration and captions; your `Say:` lines are translated faithfully |
| `voice` | name from `list_demo_options` (house default Jessica, which is also Demosmith's default) | Filter by language; 68 English-capable voices as of Dec 2026 |
| `tone` | conversational, professional, casual, friendly, authoritative | professional suits B2B and executive audiences |
| `subtitles` | false (house default) / true (Demosmith default) | Burned-in captions; cannot be removed from the MP4 afterwards |
| `background_music` | track name from `list_demo_options` or null | Keep it low under narration |
| `resolution` | 1080p (default), 2k | 2K needs Pro; 4K exists only in the app on Business |

## Cost and Iteration Rules
- 1 AI minute = 1 minute of finished video. A 2:39 demo costs about 2.65 minutes; an AI presenter doubles it.
- Editor changes to narration, voice, timing, trims or language cost half the video's length; picture-only changes (blur, camera) cost a quarter. The recording itself cannot be edited: wrong footage means a new run at full price.
- So: fix narration problems (wording, "I'll click" lines, branding cards) in the editor; re-run only when the footage is wrong. Ask before spending minutes on a re-run.

## Branding
The MCP connector and REST API cannot set the logo, name, colours or intro/outro style: those come from the workspace Brand Kit and the app's intro/outro picker, applied to every demo. Before creating, confirm the Brand Kit; after creating, fix cards in the editor, or rebrand the downloaded MP4 with `node scripts/rebrand_bumpers.mjs --video demo.mp4 --out branded.mp4 --name "Acme" --logo logo.svg --bg "#0b1220" --accent "#22c55e" --intro-secs 4.2 --outro-secs 4.2`. The intro also always shows the Brand Kit company name (required field); for a brand-free intro, turn intros off, or replace the cards with a headline-only card (`rebrand_bumpers.mjs` without `--name`/`--logo`). For full-screen product footage without the desktop-background frame (no app or API option exists), run `node scripts/fill_frame.mjs --video in.mp4 --out full.mp4 --keep-intro 4.2 --keep-outro 4.2`. Details: [references/branding.md](references/branding.md).

## Guardrails
- Confirm URL and task before `create_demo`; never create more than one demo per request without asking.
- Never put credentials, internal hostnames, or customer data in the task. Use sample data for anything a viewer should not see.
- Never claim the video meets the brief until frames have been checked.
- Narration must stay grounded in what is on screen: no invented customers, results, integrations or readiness claims.
