# Branding the Intro and Outro (Logo, Name, Colours)

## Can an agent set branding through the connector? No, not today.
Verified on 2026-12-02 against the live MCP server and the OpenAPI spec:

| Surface | Branding controls |
|---|---|
| MCP `create_demo` | `url`, `task`, `language`, `voice`, `tone`, `subtitles`, `background_music`, `resolution`, `check_id`, `answers`, `idempotency_key`. **No logo, name, colour, font, intro/outro style or title.** |
| Other MCP tools | `list_demo_options` returns languages, voices, tones, music and resolutions only. No MCP resources or prompts are exposed. |
| REST API (`/v1`, 17 operations) | `DemoOptions` has the same six fields; `additionalProperties: false` rejects extras. No brand-kit endpoints. `title` on the demo object is read-only and auto-generated. |
| Task text | Creative direction only ("add an outro that reminds viewers to visit our site" shapes narration). It cannot change the logo, colours or card design. |

Where branding actually lives (web app only):
- **Brand Kit** (workspace-wide, Owner/Admin): logo, brand colours, fonts, intro/outro cards, caption style, cursor style, pronunciations. Applied automatically to **every** demo in the workspace, including ones created through MCP or the API. Custom branding needs a paid plan (the trial adds a watermark).
- **Intro/outro style**: 16 animated styles in three groups (Title, Browser frame, Streaming & creator) plus three classic ones; Keynote is the default. One style covers both ends, and each uses the Brand Kit logo, brand colour and the demo's **title**. Chosen on the Create page or later in the editor; a single switch turns both off. Not exposed to MCP/API, so connector demos get the workspace default.
- **Editor** (per demo): change the intro/outro style, logo option, or turn them off; edits are charged as picture or narration edits.

So the title on the intro card comes from Demosmith's auto-generated demo title (it is derived from your task; e.g. a task about "Acme Ops" produced a title naming Acme Ops). Put the product name and one-line promise in the task's first sentence to steer it, but you cannot set it exactly.

## Hiding the company name or logo on the intro/outro
Verified from the Demosmith web app's public front-end code (2026-12-02), since the docs do not cover it:
- The 16 animated styles (Keynote is the default) render the Brand Kit's **organization name** (the company field of the brand profile) and its **logo**; with no uploaded logo a letter monogram appears next to the name. The brand profile requires a company name (2+ characters), so it cannot be blanked.
- The Create page's intro/outro section has a **"Use brand logo"** checkbox ("Display your brand logo in the intro sequence"; disabled until a logo is uploaded). Unchecking it drops the uploaded logo, not the company name.
- The editor stores per-demo intro settings: `enabled`, `style`, `theme`, `show_website_preview`, `text` (heading), `domain`, and `powered_by_text`; the outro has `enabled`, `style`, `theme`, `text`. The classic browser-frame intros (preview, centered, full split) show the domain (or company) and a "powered by" line, both overridable there. Preview each style in the editor ("5s motion preview") to find one whose layout suits you.
- None of these are reachable through MCP or the API; connector demos get the workspace default (Keynote, intro and outro on, logo on when one exists).

So, per demo, the options are:
1. **Turn intros/outros off** (Create page switch, or editor). The video opens straight on the product.
2. **Pick a different style and override its text/domain** in the editor, after previewing that the company line is acceptable.
3. **Neutral workspace:** set the Brand Kit company to a neutral word or your platform name and remove the logo. It applies to every demo in that workspace.
4. **Replace the cards in the MP4** with `scripts/rebrand_bumpers.mjs`. Omit `--name` and `--logo` for an unbranded, headline-only card, e.g. `--tagline "Proactive executive operations with Frontier Command" --closing "Thanks for watching" --kicker ""`. Fully dynamic per run, no app changes; tested.

## Full-bleed video (no desktop-background framing)
Demosmith composites the recorded browser as a rounded window over a background. The background can be an image (default `bg1.jpg`; the app's catalog has several), a video (plan-gated), a solid **colour** or a **gradient**: those four `background_type` values are all the app sends. There is no "none" or "fill frame" option in the Create page, editor or API, and MCP/API cannot set the background at all.
- **In the app:** choose a solid colour that matches the product's own background so the frame recedes, or use editor zooms on key moments (picture-only edits, a quarter of the video length).
- **After download:** `scripts/fill_frame.mjs` makes it full-bleed. It auto-detects the app window (low-saturation region inside the saturated background, median over several frames), insets a few pixels to drop the rounded corners, trims to 16:9, scales up with Lanczos, and applies this only between the intro and outro so the title cards stay intact. Audio is copied.
  ```bash
  node scripts/fill_frame.mjs --video demo.mp4 --out demo-full.mp4 --keep-intro 4.2 --keep-outro 4.2
  node scripts/fill_frame.mjs --video demo.mp4 --dry            # print the detected crop only
  node scripts/fill_frame.mjs --video demo.mp4 --out o.mp4 --rect 118,50,1684,949   # manual window rect
  ```
  Tested on a 1080p Demosmith video: window detected at 1684x949, scaled x1.158 to fill 1920x1080. Burned-in captions scale with it and remain readable; text is slightly softer than the original, so prefer 2K renders when you plan to fill. During click zooms the crop shows a tighter view of already-zoomed footage. Run `fill_frame.mjs` after `rebrand_bumpers.mjs` (the order keeps the new cards full-frame).

## What an agent can do
1. **Before creating:** ask the person which workspace and Brand Kit the connector is signed in to. If the kit is wrong, have them fix it in the app (Brand Kit → logo, colours, fonts) before `create_demo`. One workspace has one Brand Kit, so agencies serving several brands need either a kit change per run or separate workspaces (pricing is per workspace), each with its own connector sign-in.
2. **After creating, in the app:** change the intro/outro style, swap the logo option, or turn the cards off in the editor (no re-recording).
3. **After downloading, without the app:** replace the cards in the MP4 yourself with `scripts/rebrand_bumpers.mjs`. It renders branded cards from HTML (logo, name, tagline, closing line, background/text/accent colours, font) at the video's resolution with Playwright, overlays them over the original intro and outro windows, crossfades into the product footage, and copies the audio untouched:
   ```bash
   bash scripts/qa_video.sh demo.mp4 qa/            # find where the brand cards end (contact sheets)
   PLAYWRIGHT_FROM=/path/to/project-with-playwright \
   node scripts/rebrand_bumpers.mjs --video demo.mp4 --out demo-branded.mp4 \
     --name "Acme Ops" --logo logo.svg --tagline "Every move pointed at your biggest goal" \
     --closing "acme.com" --bg "#0b1220" --fg "#ffffff" --accent "#22c55e" \
     --intro-secs 4.2 --outro-secs 4.2
   ```
   Set `--intro-secs`/`--outro-secs` to the last brand-card frame plus ~0.2 s: too short leaks the old brand, too long covers a few product frames. Use `--cards-only` to preview the two PNGs first. Re-run `qa_video.sh` on the result with the old brand name as an extra term.
   Tested on a 2:39 Demosmith 1080p video whose intro/outro carried a different company's brand: the output kept the duration and audio, and no frame showed the old brand. Note the edited file lives outside Demosmith, so share links and the interactive demo still show the workspace branding.
4. **Ask Demosmith** (support@demosmith.ai) if per-demo branding via API/MCP is on their roadmap; re-check `describeTool("create_demo")` and the OpenAPI spec before assuming it still is not available.
