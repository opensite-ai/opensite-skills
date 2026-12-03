# Demo Runbook: {{Product}} ({{date}})

Human-only companion to the Demosmith task. The task stays neutral; the reasons live here.

## Request
- **Start URL:** {{url}}
- **Task file:** {{path}} ({{N}} characters; limit 8,000)
- **Options:** language {{en-US}}, tone {{professional}}, subtitles {{off (house default)}}, resolution {{1080p}}, voice {{Jessica (house default)}}, music {{none/low}}
- **Brand Kit / workspace:** {{confirmed with …}}
- **Idempotency key:** {{product-flow-lang-date}}

## Storyline
Key message: {{…}}

| # | Route | Clicks | Proves | Secs |
|---|---|---|---|---|
| 1 | {{/start}} | {{…}} | {{…}} | {{20}} |

## What the task keeps the recorder away from, and why
| Avoid | Why (evidence: file:line, screenshot, or live check) |
|---|---|
| {{Typing into the assistant bar}} | {{Returns "…not scripted…" (path:line)}} |
| {{Sidebar items X, Y}} | {{Unbuilt page}} |
| {{Detail pages}} | {{HTTP 500 in production on {{date}}}} |

## Known live bugs found while preparing
1. {{…}}

## Verification
- Live crawl: {{date, routes, statuses}}
- Dry runs: {{1920x1080 idle 20 s: N/N steps}}, {{1440x900: N/N}}; refusal-text scan clean on visited screens
- Free check: {{ready / questions asked and answers}}

## Result
- Demo id: {{…}}  App link: {{https://app.demosmith.ai/demos/…}}  Duration: {{…}}
- Frame QA (`scripts/qa_video.sh`): {{clean / findings}}
- Editor fixes still needed: {{brand cards, action-naming captions, trims}}

## QA checklist
- [ ] No error, not-built, refusal or "simulated" text in any frame
- [ ] Correct brand on intro and outro
- [ ] No captions narrating the recorder's clicks
- [ ] No text typed into any box; no profile/settings pages
- [ ] Off-story default screens trimmed
- [ ] Narration matches what is on screen; no drifting values quoted
