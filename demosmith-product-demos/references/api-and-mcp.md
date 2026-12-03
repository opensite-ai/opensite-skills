# Demosmith MCP and REST API Reference

Source of truth: https://developers.demosmith.ai (index at `/llms.txt`, OpenAPI at `/openapi.json`). Verify against the live schema before relying on a field; this page summarizes what was current when the skill was written.

## Hosts
| Host | Use |
|---|---|
| `https://mcp.demosmith.ai/mcp` | MCP server for AI assistants (OAuth sign-in, or `Authorization: Bearer dsk_live_…` for header-only clients) |
| `https://platform.demosmith.ai/v1` | REST API with API keys |
| `https://app.demosmith.ai` | Web app: sign in, answer the agent, edit, share |

An unauthenticated MCP request returns `401` with `WWW-Authenticate: Bearer … resource_metadata=…`. That means "sign in through the client", not "the server is down".

## Auth and roles
- API keys: created on the Developers page by Owners/Admins of a paid plan; shown once (only a hash is stored); act as their creator inside the org; up to 10 active keys; revoking is immediate. Keep keys server-side only.
- Assistant scopes: `demos:read` (see demos, options, status) and `demos:write` (create, answer, cancel).
- Owners and Admins manage keys, webhooks and the signing secret; Editors can connect an assistant; Viewers cannot.
- Free trial and free usage cannot use the API or MCP (`402 paid_plan_required`).

## MCP tools
| Tool | Purpose | Key inputs |
|---|---|---|
| `list_demo_options` | Languages, voices, tones, music, resolutions | `language` to filter voices |
| `check_demo_prompt` | Free pre-flight of url + task; may ask questions | `url`, `task`, `check_id`, `answers` |
| `create_demo` | Create and start (spends minutes) | `url`, `task`, `language`, `voice`, `tone`, `subtitles`, `background_music`, `resolution`, `check_id`, `answers`, `idempotency_key` |
| `get_demo_status` | Status, stage, percent, `check_again_in_seconds` | `demo_id` |
| `answer_demo_question` | Answer a non-secret mid-run question | demo id, request id, value |
| `get_demo` | Finished demo with video links | `demo_id` |
| `list_demos` | Library, newest first | paging |
| `cancel_demo` | Cancel a running demo | `demo_id` |

MCP results come back as JSON text; parse it. Arguments are flat (no `options` object).

## REST endpoints
| Method and path | Purpose |
|---|---|
| `POST /demos/check` | Free check (`ready` or `needs_answers` with `check_id` + questions) |
| `POST /demos` | Create and start; returns `201` (or `200` for a repeated `idempotency_key`) |
| `GET /demos/{demo_id}` | Current state |
| `GET /demos` | List, newest first |
| `POST /demos/{demo_id}/cancel` | Cancel |
| `POST /demos/{id}/input-requests/{request_id}/answer` | `{"value": "…"}` for any input kind |
| `GET /demos/{id}/deliveries` | That demo's webhook deliveries (needs `webhooks:manage`, Owner/Admin) |
| `GET /options` | Languages, voices, tones, music, resolutions |
| `GET /me` | Who the key is and what the plan has left (check minutes before a batch) |
| `GET /media/{token}` | A video, download or thumbnail link form; the link itself is the credential, lasts 2 hours |
| `GET/POST /webhooks`, `GET/PATCH/DELETE /webhooks/{endpoint_id}` | List, add, change, pause, turn on or delete endpoints |
| `POST /webhooks/{endpoint_id}/test`, `GET /webhooks/{endpoint_id}/deliveries` | Send a signed ping; last 100 deliveries |

Create body (REST):
```json
{
  "url": "https://app.example.com/start",
  "task": "…up to 8000 characters…",
  "options": { "language": "en-US", "voice": "Jessica", "tone": "professional",
               "subtitles": false, "background_music": null, "resolution": "1080p" },
  "check_id": "…", "answers": [{ "question_id": "q1", "choice_id": "b" }],
  "site_login": { "username": "…", "password": "…" },
  "callback_url": "https://example.com/webhooks/demosmith",
  "metadata": { "release": "4.12" },
  "idempotency_key": "release-4.12-onboarding-en"
}
```
Limits: `url` ≤ 2048, `task` 5–8000 characters, `metadata` ≤ 20 keys with values ≤ 500 characters, `idempotency_key` ≤ 100. `site_login` is encrypted, used only by the recorder, never logged or returned. Assistants must never send it; over MCP use `later` and the `answer_url`.

Allow ~30 s for `POST /demos` (it reads the task first). With a `check_id` from a `ready` check it returns in about a second.

## Demo object and lifecycle
`queued` → `in_progress` (`stage`: recording, analyzing, narrating, editing, rendering) → `completed` | `failed` | `canceled`; `input_required` while the recorder waits.
Fields: `id`, `status`, `stage`, `progress.percent`, `progress.eta_seconds`, `queue.position`, `title` (auto), `url`, `task`, `language`, `input_request`, `video`, `failure.message`, `app_url`, `source` (api, mcp, web), `metadata`, `check_again_in_seconds`, timestamps.
`video`: `url` (plays and seeks), `download_url` (MP4), `thumbnail_url`, `duration_seconds`, `expires_at` (2 hours; fetch again for fresh links). A demo being edited in the app stays `completed` with its current video until the edit is ready.

Observed timings: a 2:39 finished video took ~41 minutes end to end (about 27 minutes before editing, the ETA shown at creation). Poll no faster than `check_again_in_seconds`.

## Questions before and during a run
Before (from check or create): `needs_answers` with questions of kind `choice` or `login`. A login question offers "yes" (fields), "no, public", and `later`. Answer public sites with the public choice; never put a password in an answer.

During a run (`input_required`), `input_request.kind` is one of:
| kind | Meaning | How to answer |
|---|---|---|
| `login` | Username or password needed | Person types it at `answer_url` |
| `verification_code` | One-time code | Person types it at `answer_url` |
| `question` | A genuine choice between valid paths | `answer_demo_question` / answer endpoint |
| `confirmation` | Go-ahead before a committing action (send, delete, charge) | Answer yes/no; prefer tasks that never need it |

At most three questions per run; each has `expires_at`. An unanswered request expires; the agent continues if it can, otherwise the demo fails with a message. Answers are single use and never stored. The pause is usually trimmed from the video.

## Errors
Shape: `{"error": {"code", "message", "details"?}}`. Branch on `code`.
| Status | code | Meaning / action |
|---|---|---|
| 400 | `invalid_request` | `details.fields` maps field path → message |
| 401 | `unauthorized` | Missing, unknown or revoked key |
| 402 | `paid_plan_required` / `limit_reached` | Plan gate; `details.limit_code` (e.g. `render_2k`) |
| 403 | `forbidden` | Role not allowed |
| 404 | `not_found` | Wrong org or id |
| 409 | `conflict` | Demo can't change, same idempotency key still running, or duplicate webhook URL |
| 410 | `gone` | Question already answered or expired |
| 422 | `needs_answers` / `not_feasible` | Answer the questions / rewrite the task (`message` says why) |
| 422 | `login_not_accepted_here` | An assistant sent a secret; send the person to `details.answer_url` |
| 429 | `rate_limited` | Wait `Retry-After` seconds |
| 503 | `unavailable` | Retry shortly |

Rate limits: 300 requests/minute per key; 20/minute for `POST /demos` and `POST /demos/check` (assistants share them). Retry GETs freely, 429/503 after a wait, never other 4xx unchanged.

## Webhooks
- Org endpoints (Developers page or `POST /webhooks`) choose events; a new endpoint gets everything except `demo.progress` (opt in, or subscribe to `"*"`). A per-demo `callback_url` gets every event except `demo.progress`.
- Events: `demo.queued`, `demo.started`, `demo.progress`, `demo.input_required`, `demo.completed` (fresh 2-hour video links on every attempt), `demo.failed`, `demo.canceled`.
- Standard Webhooks signing: headers `webhook-id`, `webhook-timestamp`, `webhook-signature: v1,<base64 HMAC-SHA256 of "{id}.{timestamp}.{raw body}">` with the `whsec_…` secret (base64 after the prefix). Verify on the **raw** body; reject timestamps older than 5 minutes; dedupe on `webhook-id`.
- Answer 2xx within 10 s and do slow work after. Retries: 30 s, 2 min, 10 min, 30 min, 1 h, 3 h, 6 h, 12 h. Endpoints failing for 3+ days are disabled and admins emailed.
- Events can arrive out of order and `data.demo` can be ahead of `type`: act on `type`, compare `data.demo.updated_at`, or `GET /demos/{id}` when order matters.
- Rotating the secret signs with both secrets for 24 hours.

Minimal verification without a library (Python):
```python
import base64, hashlib, hmac, time
def verify(secret, headers, raw_body):
    if abs(time.time() - int(headers["webhook-timestamp"])) > 300:
        raise ValueError("stale")
    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f'{headers["webhook-id"]}.{headers["webhook-timestamp"]}.'.encode() + raw_body
    expected = "v1," + base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    if not any(hmac.compare_digest(expected, s) for s in headers["webhook-signature"].split()):
        raise ValueError("bad signature")
```

## Release-pipeline pattern
1. After deploy to staging, `POST /demos/check`; fail the job on `not_feasible`, surface `needs_answers` to a human.
2. `POST /demos` with `idempotency_key = "<release>-<flow>-<lang>"`, `metadata` (release, flow), and `callback_url`.
3. On `demo.completed`, download the MP4 immediately, run frame QA, then publish; on `demo.failed`, log `failure.message` (no minutes are charged; retry free).
4. One request per language for localized variants (same task; `Say:` lines are translated).
