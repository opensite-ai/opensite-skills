# Writing a Demosmith Task

The task is the **only** context the agent gets: it does not read your docs, marketing site or codebase. It is also the **source of the narration**. Every word you write can end up spoken or captioned.

## Fields
- `url`: where the recorder starts (a deep link is fine). Logins never go in the task.
- `task`: 5–8000 characters. Aim for 3,500–7,500 for a 2–3 minute video; shorter tasks make shorter videos.
- Uploads: write "upload a sample PDF file" (samples exist for PNG, JPG, PDF, TXT, DOCX, CSV, XLSX, JSON, MP4).

## Anatomy (Demosmith's own guidance plus what worked in practice)
1. **Goal and audience** (2–3 sentences): product, who it is for, the one message, target length, tone. Name the people and company exactly as they appear on screen.
2. **Opening line**: a hook spoken in the first 10 seconds, as an exact `Say:` line.
3. **Recorder rules** (before any scene, unconditional): what never to touch; how to wait, scroll and hold; which values never to narrate; disambiguation rules.
4. **Scenes**: numbered steps with exact labels in double quotes, waits, scrolls, closes, a fallback URL, and one `Say:` line per step.
5. **Closing line**: an exact `Say:` line.
6. **Grounding line**: "Describe only what is on screen."

## Browser instructions vs creative direction
Demosmith executes concrete browser verbs precisely: **click, hover, scroll, type, point, show, pause** ("Click the View Review button", "Scroll the right sidebar until the benchmark is visible", "Pause on the confirmation for two seconds").
Phrases like "keep it confident", "polished SaaS style", "mention review protection", "add an outro" are **creative direction**: they guide editing and narration but are not frame-perfect.
Zoom placement and exact video length are not controlled by the prompt: zooms land on clicks; length follows the number of steps. Adjust both in the editor.

Write steps as **user goals plus the exact visible label** ("Open the deal named Acme Corp", "Click the tab \"Acme (Live)\" in the row of tabs under the title"). Never use pixel positions or colours alone ("the blue button top right").

## Controlling the voiceover: `Say:`
- `Say: "Unhappy customers stay private. Happy ones go straight to Google."` under a step makes Demosmith speak those exact words, in order, while that step is on screen.
- Steps **without** a `Say:` line still get a short line **naming the action**. In practice this produced captions like "I'll click Insights in the header." Give every step a `Say:` line, and add the rule "Never narrate the recorder's own clicks, scrolling or navigation."
- Keep lines to one or two sentences (130–150 spoken words per minute; ~390–450 words for 3 minutes, minus breathing room).
- Lines are translated faithfully for other languages. A step the recorder cannot reach loses its line instead of playing over the wrong screen.
- A free-form `Narration:` label worked well as guidance (captions followed it closely), but Demosmith may paraphrase it, and unlabelled steps still get action-naming lines. Use `Say:` when wording matters.

## Words that must never appear in the task
Because narration is generated from the task, never include: prototype, mock, mocked, fake, synthetic, simulated, sample data, demo data, placeholder, not built, unbuilt, pending, coming soon, broken, bug, error, 500, canned, internal codenames, staging hostnames, ticket numbers. Express constraints neutrally:

| Instead of | Write |
|---|---|
| "Don't click Partners, it's not built" | "In the left sidebar click only \"Goals\", and only in Scene 4." |
| "Avoid the agent pages, they 500" | "Do not open individual team member pages." |
| "The chat box gives canned prototype replies" | "Type nothing anywhere, including the \"Ask anything\" bar at the bottom of every page." |
| "The page shows the wrong demo client first" | "The page first shows a different example business; click the tab \"Acme (Live)\" before narrating." |

Keep the reasons in a separate runbook for humans.

## Recorder rules that prevented real failures
- **Type nothing anywhere; never click a microphone, attachment, send, download or export control.** Demosmith fills fields with plausible data by default; in apps with assistant chat boxes that produces refusal replies on camera.
- **Click only the controls named in the scenes.** Name the allowed sidebar items explicitly.
- **Wait ~5 s after each page load; pause 2–3 s on each key screen; move the pointer to an empty area before holds** (hover states dim neighbouring cards).
- **Only the main content area scrolls** (common in app shells); say so, and say "stop as soon as the named content is in view" instead of pixel distances, which differ across viewports.
- **One panel open at a time; close each with its X** (name the X's accessible label when it has one).
- **Never narrate live counters, clocks or playback timers.** The recorder is slow; values will differ from what you saw.
- **Disambiguate duplicate labels by location** ("the Goals link in the left sidebar, not the Goals chip in the bottom bar").
- **Transient UI:** if a line or toast shows for ~5 s, tell the recorder to hold on it immediately after the click.
- **Default states that are off-story:** tell the recorder to switch first and confirm the heading before narrating ("Confirm the heading reads …").

## Pacing and length
| Finished length | Scenes | Key screens |
|---|---|---|
| 0:45–1:00 | 1–2 | 3–4 |
| 2:00–3:00 | 3–4 | 8–12 |
| 4:00+ | split into several videos | |
A ~7,300-character, 4-scene task produced a 2:39 video. Put the most screen time on the differentiators.

## Honesty
Narrate only what is on screen. No invented customers, measured results, integrations, certifications or "production ready" claims. Fixed on-screen numbers are fine to quote; extrapolations are not.

## Pre-flight checklist
- [ ] `python3 scripts/check_task.py task.txt` passes (length, banned words, `Say:` coverage, no-typing rule)
- [ ] Every quoted label exists live exactly once (or is disambiguated)
- [ ] Every scene has a fallback URL and ends on a stable screen
- [ ] No step relies on a time-limited state you have not told it to catch immediately
- [ ] Dry run passed at 1920x1080 with 20 s idles and at 1440x900
- [ ] Brand Kit, voice (house default "Jessica") and subtitles (house default off) confirmed with the person
