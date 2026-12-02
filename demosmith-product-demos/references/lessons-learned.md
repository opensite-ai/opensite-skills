# Lessons Learned From a Real End-to-End Run

Context: a narrated 2:39 demo of a stateful SaaS operations dashboard (an AI "chief of staff" product with a goals engine, a meeting-room view, and several half-built sections) generated through the Demosmith MCP connector from Claude Code. Each lesson below cost real time; read them before your first run.

## Setup and access
1. **The connector was installed but invisible.** `claude mcp add` defaults to **local** scope, keyed to the directory it ran in. Added from a parent folder, it never loaded in the project session. Fix: `--scope user`, or add it from the project root. Check with `claude mcp get demosmith` from the project directory.
2. **New servers do not appear mid-session.** Even after `claude mcp add` and `Connected`, the running session had no tools until `/mcp` sign-in (or `claude --continue` after a restart). Save your work to disk before asking the person to restart.
3. **A 401 from the MCP URL is normal before OAuth.** It means "sign in through the client". Do not fall back to the REST API without a key, and never read credential stores to get one.

## Discovering what is safe to show
4. **The code lied about production.** Every agent detail page returned HTTP 500 live (a server component called a function exported from a `"use client"` module). Only a live crawl caught it. Crawl every route on the deployed URL in a fresh session.
5. **Canned assistants are everywhere.** The always-present chat bar, the mic, "Type instead", and several action buttons produced "no answer is scripted / simulated / isn't enabled" notes. The simplest reliable rule: **type nothing, ever**, and only click controls verified to produce real content.
6. **Same-frame text counts.** A beautiful "done while you were away" list sat beside "Renew is a simulated step: no provider is contacted." The beat was dropped even though nothing there needed a click. Scan the whole visible frame for refusal text, not just the clicked element.
7. **Off-story defaults.** The goals page opened on a different example business each time. The task told the recorder to click the right tab and confirm the heading; the wrong business was still on screen for ~5 s (trim in the editor).
8. **Selection state leaks between steps.** Selecting a goal dimmed unrelated cards; opening a Kanban tab afterwards showed half the cards faded under narration that described all of them. Order steps so each one starts from a clean state, or drop the step.
9. **Duplicate labels.** "Goals" existed as a sidebar link and as a chip in the bottom bar (which opens a menu). Name the location every time.
10. **Viewport matters.** At 1440 px a drawer clipped the hero quote; at 1920 it did not. Record at 1080p and dry-run both widths.

## Writing the task
11. **The voiceover is written from the task.** Any "prototype", "not built" or "500" in the constraints can be spoken. Constraints were rewritten as neutral recorder rules; reasons moved to a human runbook.
12. **Unscripted steps get action-naming lines.** Four captions came out as "I'll click Wake up Morning Briefing", "I'll click Live Telemetry Bento", etc. Demosmith's documented fix is an exact `Say: "…"` line on every step, plus "never narrate the recorder's own clicks".
13. **Never narrate drifting values.** The header clock and "LIVE n of 11 agents" counter changed during recording. A ~2:40 video took ~41 minutes to produce, and the recording phase alone ran far past any timer you can see in a quick script.
14. **Transient lines need "hold immediately".** A 5-second quote after "Wake up" would have been missed with "wait 6 s, then hold". The recorder caught it once the task said to hold right after the click.
15. **Prefer reversible proof of control.** A real "Hold before 15:30" then "Undo hold" showed human authority without changing state for later scenes; one-way approvals were avoided.
16. **Tight scope wins.** The final task used four screens (start page → goals engine → meeting room → one goal) at ~7,300 characters and produced 2:39. Earlier drafts with more stops ran long and gave the recorder more places to wander.

## Verification
17. **Multi-agent reviews still left gaps.** A large draft/judge/verify workflow ended with six open major issues (timing, a dimmed step, overclaims, length). A final hand pass plus a literal dry run fixed them. Always finish with your own dry run of the exact final text.
18. **Simulate the slow recorder.** Dry runs with 20 s idles between steps exposed drifted counters and expired transient lines that a fast script hides.
19. **OCR false positives (and negatives).** Grepping frames for "Partners|Playbooks" matched every frame because those words were in the always-visible sidebar. Grep only for refusal/error phrases, action narration ("I'll click") and off-story content, then look at the contact sheets. Inactive tab labels also match, so confirm each hit visually. And check that OCR actually read text: some tesseract builds silently fail on absolute paths through symlinked dirs like macOS `/tmp`, which looks like a clean result.

## Generation and QA
20. **The free check asked about login even for a public site.** Answer the "public" choice; use `later` only when a login is really needed.
21. **Create once, with an idempotency key.** Minutes are spent per finished minute; a duplicate costs the same again.
22. **Poll politely.** Respect `check_again_in_seconds`; use shell `sleep` in loops so harness script time limits do not kill the wait.
23. **Download within 2 hours.** Video links expire; `get_demo` returns fresh ones.
24. **The workspace Brand Kit is applied silently.** The finished video opened and closed on a different brand's logo. The connector has no branding parameters at all. Ask about Brand Kit before creating, fix the cards in the editor, or replace them in the MP4 with `scripts/rebrand_bumpers.mjs` (see `branding.md`).
25. **Report honestly.** "Ready to submit" ≠ "the video meets the brief". The claim was made only after frame sampling and OCR, with remaining editor fixes listed.
