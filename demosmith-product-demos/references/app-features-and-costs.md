# App Features, Branding and Costs

The MCP connector and the API produce the narrated video. Everything below is configured in the web app (`https://app.demosmith.ai`), usually on a finished demo. Check plan limits with `GET /me` or the pricing page (`https://demosmith.ai/pricing.md`) before promising a feature.

## Brand Kit (check before every first run)
- Logo, colours, fonts, intro/outro cards and caption style apply to **every** video in the workspace, including ones created from MCP or the API.
- A workspace set up for another brand will put that brand's logo on your intro and outro. Ask the person which workspace and brand kit to use; if it is wrong, fix it in the editor afterwards or change the kit first. None of this is settable through MCP or the API: see [branding.md](branding.md).
- Intro/outro: 16 animated styles (Title, Browser frame, Streaming & creator) plus 3 classic; Keynote is the default; each uses the Brand Kit logo, brand colour and the demo title; one switch turns both off.
- **Pronunciations** tab: up to 100 words, "Written as" vs "Sounds like" (e.g. TESS-uh-layt), per language or all languages; captions keep the real spelling; applies to narration, the AI presenter and interactive demos. Add product names, acronyms said as words (SaaS) vs letters (CRM), and all-caps names, which voices otherwise read inconsistently.

## AI presenter
Six presenters, four corners, three sizes, 28 languages. Doubles AI minutes (a 2-minute demo uses 4) and needs at least 2 minutes left to start. If the presenter fails to render you pay the normal rate. Adding one to an existing video costs the same as a narration change.

## Editor
Edit narration, captions, voice, language, zooms, blur, trims, background image and sound without re-recording. Typical fixes: delete action-naming captions, trim an off-story first screen, swap intro/outro cards, re-voice in another language. The footage itself cannot be changed: a wrong recording needs a new run.

## Other outputs from one finished demo
| Output | What it is | Cost / plan |
|---|---|---|
| Interactive demo | Clickable, image-based walkthrough with step notes and engagement stats; sensitive fields blanked before going live | Counted when it goes live; Starter 5/mo, Pro 25/mo, Business unlimited |
| Docusmith docs | Markdown, HTML, plain text or PDF guide with screenshots, ready in 1–2 min | Half an AI minute for the first format of a version; other formats free |
| Product film | 16:9 1080p launch film under a minute: title, 3–7 real moments, end card, music, motion titles, no voiceover; styles Calm, Launch, Editorial, Studio, Pop | 2 AI minutes |
| Social pack | 1 motion graphic (15–30 s, music) + 5–8 silent clips, each in 9:16, 1:1, 16:9, in brand colours | 1 AI minute |
| Language versions | Same footage, new voiceover and captions in any of 31 languages | Edit-priced (half the length) |

## Cost model
- 1 AI minute = 1 minute of finished video (a 90 s demo = 1.5). Agent time is free; failed demos are free and retrying is free; the task check is free.
- Edits: narration, voice, timing, trims or language cost half the video's length; picture-only edits (blur, camera) cost a quarter. Example: a 1:40 demo is 1.67 minutes, plus 0.83 for a narration fix.
- Running out of minutes stops new demos; nothing is deleted.

## Plans (Nov 2026; verify on the pricing page)
| Plan | Price | AI min/mo | Demos/mo | Export | Versions/video |
|---|---|---|---|---|---|
| Trial | $0, 3 days | 2 total | 1 | 1080p, watermark | 1 |
| Starter | $40 ($33 yearly) | 20 | 10 | 1080p | 2 |
| Pro | $99 ($83 yearly) | 50 | 50 | 1440p (2K) | 5 |
| Business | $250 ($208 yearly) | 150 | unlimited | 4K | 10 |
| Enterprise | custom | custom | unlimited | 4K | custom |
API and MCP are on every paid plan, not the trial. No SSO/SAML or custom data residency on any tier.

## Security notes worth repeating to users
- Logins go in the login fields (or `site_login` / `answer_url`), never in the task: a password in the prompt is ordinary text and cannot be redacted.
- Mid-run codes are held in memory, used once, deleted, and never sent to a model.
- The video shows everything the recorder sees: use sample data. Shared demos are link-only unless listed in the public gallery. Deleted demos stop working at once and are purged within 30 days.
- Demosmith does not train models on your data.
