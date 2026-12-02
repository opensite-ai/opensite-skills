# Activation Guide

## Best-Fit Tasks
- Making a narrated product demo, walkthrough, onboarding or launch video of a web app with Demosmith, through its MCP connector, REST API, or web app.
- Writing or fixing a Demosmith task/prompt: scenes, exact voiceover lines with `Say:`, neutral constraints, pacing, and the 8000-character limit.
- Deciding which routes and controls of an app are safe to show before recording (live crawl, dry run, refusal-text scan).
- Wiring Demosmith into a release pipeline with API keys, idempotency keys and signed webhooks.
- QA of a finished demo MP4 (frame sampling, OCR, contact sheets) and deciding between an editor fix and a re-run.
- Branding the intro and outro (logo, name, colours, or brand-free): what the connector cannot set, Brand Kit and editor options, and replacing the cards in the MP4.
- Full-bleed output: removing the desktop-background framing around the recorded app.
- Best trigger phrases: "make a demo video of", "generate a product demo with Demosmith", "write a Demosmith prompt", "re-record the demo in Spanish", "make a demo after each deploy".

## Explicit Invocation
- `Use $demosmith-product-demos to make a 2–3 minute narrated demo of https://app.example.com showing the onboarding flow, using only routes that work in production.`

## When NOT to Use
- Recording a screen yourself with Playwright or ffmpeg and no Demosmith account: use `automation-builder`.
- Mobile-only or desktop-only apps: Demosmith records web products reachable at a URL.

## Cross-Agent Notes
- Start with `SKILL.md`, then load only the references you need: `api-and-mcp.md` for calls and errors, `task-writing.md` before writing a task, `lessons-learned.md` before the first run.
- MCP argument names are flat; REST nests them under `options`. Load the live tool schema before calling.
- Claude Code: add the server with `--scope user` or it only loads in the directory where it was added.
- Codex: `[mcp_servers.demosmith] url = "https://mcp.demosmith.ai/mcp"` in `~/.codex/config.toml`, then `codex mcp login demosmith`.
- Cursor and other header-only clients: an API key from the Developers page as `Authorization: Bearer`.
- The standard metadata and this guide are portable across skills-compatible agents; Claude-specific frontmatter is optional and degrades cleanly elsewhere.
