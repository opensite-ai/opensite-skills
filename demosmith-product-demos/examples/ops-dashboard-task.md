# Worked Example: SaaS Operations Dashboard Demo

An anonymized version of a real task that produced a 2:39 narrated demo of an AI "chief of staff" operations product. Product, company and people names have been changed. It is shown here in its improved form: every `Narration:` line from the original run became an exact `Say:` line, and the "never narrate the recorder's own clicks" rule was added, which fixes the action-naming captions the original produced.

## Inputs
- **URL:** `https://app.example.com/today` (public, no login; the free check still asked, answered "public")
- **Options used in the original run:** `language: en-US`, `tone: professional`, `subtitles: true`, `resolution: 1080p`, Demosmith's default voice, `idempotency_key` set. New runs should use the house defaults instead (`voice: "Jessica"`, `subtitles: false`) unless the use case needs captions.
- **Result of the original run:** 2:39, about 41 minutes end to end. Frame OCR found no refusal or error text. Editor fixes were needed only for the wrong workspace brand cards and four action-naming captions.

## Why it is built this way
| Choice | Reason |
|---|---|
| Four screens only | Each extra screen is another place to wander; video length follows step count |
| "Type nothing anywhere" first | The app's assistant bar and mic produce scripted refusal notes |
| Sidebar allowed only in Scene 4 | Several sidebar items lead to unbuilt pages, and agent detail pages returned HTTP 500 |
| "Confirm the heading reads …" in Scene 2 | The goals engine opens on a different example business by default |
| "Hold on it immediately" in Scene 3 | Riley's wake-up line shows for only ~5 seconds |
| No narration of the LIVE counter or clock | Both drift during the slow recording |
| Hold then Undo in Scene 4 | Shows human control without changing state for later screens |
| "Northline Supply" → "the supplier" | Prevents the narrator confusing a supplier name with the product's North Star concept |

## The task (7280 characters)
```text
Produce a professional product demo video, about 2:30 long, of Beacon Command by Acme: a team of AI agents that keeps the client's North Star goals front and center, acts proactively around the clock, and brings the executive only the decisions that need a human. Story: the client is Harbor Hospitality (4 venues), the executive is Sam, and Riley is the Chief of Staff agent. Tone: confident, professional, concrete. Scene 2 (North Star) and Scene 3 (Meeting Room) get the most screen time.

Opening line, in the first 10 seconds. Say: "What if your team had already worked all night, and every move pointed at your biggest goal?"

RECORDER RULES (every scene, no exceptions)
- Type nothing anywhere: no text fields, chat, search or filter boxes, including the "Tell Riley what you want" bar and the chips above it at the bottom of every page. Never click a microphone, attachment, send, download or export control.
- Click only the controls named in the scenes. In the left sidebar click only "Goals", and only in Scene 4. Leave every other sidebar item, the "Jump" button, the workspace and user menus, the scenario label and any settings panel alone, and do not open individual team member pages.
- Wait about 5 seconds after each page load before the first click. Pause 2 to 3 seconds on each key screen so zooms land. Only the main content area scrolls: scroll inside it slowly and stop as soon as the named content is in view. Move the pointer to an empty area before each hold.
- Never narrate values that change while recording (the "LIVE" agents-working counter, the header clock, briefing timers). Say "the team is working right now" instead. Quote only fixed names, codes and numbers shown on screen.
- Never narrate the recorder's own clicks, scrolling or navigation.
- In narration, "North Star" means the client's goal engine. If a card says "Northline Supply", call it "the supplier".

SCENE 1: TODAY (about 20 s)
1. Start at https://app.example.com/today. Hold 4 s on "Good morning, Sam.", Riley's briefing band and "3 things need you this morning." Then hold 4 s on the right-hand column "In motion & watches": its header "Since Friday your team made 19 moves" and the rows below it, including the "Bayside wine attach breakdown" watch and the "Midtown pre-shift hold window". Click nothing in this column.
Say: "Riley, the Chief of Staff, has the briefing ready before Sam types a word. Since Friday the team has made nineteen moves; twelve are already done, and only three need a human. Even the wine-attach goal already has a standing watch on it."
2. Click the link "North Star" in the briefing band, beside "Meeting room". Fallback: https://app.example.com/northstar
Say: "So what is all of this work aimed at?"

SCENE 2: THE NORTHSTAR ENGINE (about 60 s)
1. Wait 5 s, then click the tab "Harbor Hospitality (Live)" in the row of tabs under the page title. Touch no other tab in that row. Confirm the heading reads "Harbor Hospitality Group · 4 Venues", then hold 5 s on the four tiles: "Composite North Star pace", "Lagging business outcome", "Critical variances & blockers" and "Brain context graph signals".
Say: "North Star is the master context layer. The client's goals sit at the root, every agent reads from them, and revenue is treated as the result of goals the team can actually move. One variance is already flagged, with a drafted fix."
2. Scroll down until the causal graph columns "North Star goals" and "Primary causal drivers" are in view. Click the goal card "Group Dinner Wine Attach Mastery" (code G-004). Hold 4 s while the other goals fade and a red line runs to the driver "Bayside New-Cohort Varietal Confidence".
Say: "Select the wine-attach goal and the graph shows exactly which driver is holding it back."
3. Scroll down to the schedule chart below the graph. Hold 3 s on its first row, "W-03 06:00 Watch Trigger & Ava R-311 Cohort Isolation", complete at 06:12.
Say: "A standing watch fired at 6:00, and Ava had isolated the cause by 6:12, long before anyone logged in."
4. Scroll to the very bottom. Hold 5 s on "Proactive executive escalation" and its numbered steps (06:00 watch, 06:12 report, 07:21 voice brief, 07:48 morning deck), then 4 s on "Continuous pursuit · R-2207" with the drafted note to Dana Lee. Click no button in these two cards.
Say: "Nobody has to discover a problem by checking a chart. The team escalates before the dashboard is opened, drafts the unblock message and keeps pursuing it. Sam only approves."
5. Scroll back to the top and click the link "Enter Meeting Room". Fallback: https://app.example.com/meeting-room
Say: "Now meet the team that does the work."

SCENE 3: THE MEETING ROOM (about 55 s)
Keep only one panel open at a time; close each with its X before the next click.
1. Wait 5 s. Hold 4 s on Riley, the line "Everything urgent from overnight is already handled." and the row of agent cards along the bottom.
Say: "This is where the Chief of Staff meets Sam, with the overnight work already done."
2. Click "Wake up · Morning Briefing" (top left). Riley's new line appears at once and stays for about five seconds, so hold on it immediately, then hold 3 s on the "Staged for your quick nod" panel that opens on the right. Close it with its X ("Close deliverables drawer").
Say: "Since nine last night the team completed fourteen moves on its own, with zero unplanned spend, and staged three deliverables that only need a quick sign-off."
3. Click "14 Done Overnight" on the left edge. Hold 5 s on the time-stamped cards from Ava, Omar, Finn and Bea. Do not click "Inspect". Close it with its X ("Close overnight ledger drawer").
Say: "Each card is time-stamped and attributed to the agent that did the work."
4. Click "Live Telemetry Bento" (top left). Hold 5 s on the governance rings and the log. Close it with its X ("Close live telemetry bento").
Say: "The engine runs around the clock inside guardrails: authority, spending ceilings and accuracy are tracked, and unplanned spend stays at zero."
5. Click the "Eli" card in the bottom row. Hold 4 s on Eli's line about the G-004 attach goal.
Say: "Even content planning is tied back to the client's goal."

SCENE 4: THE GOAL ITSELF (about 20 s)
1. Click "Goals" in the left sidebar, not the "Goals" chip in the bottom bar. Fallback: https://app.example.com/goals/g-004. Wait 5 s. Hold 4 s on "Better answers at the table", the 30.0% target by 31 Jan 2027 and Riley's quote.
Say: "Every goal is a live mission with a target, an owner, a lead agent and a daily measure."
2. Scroll to the bottom, where "Next moves queued" sits beside "Guardrails & Standing Authority". Click "Hold before 15:30", wait 2 s and hold 2 s on "Held by you", then click "Undo hold" and hold 3 s on the "Does on its own", "Asks first" and "Never" columns.
Say: "Agents act on standing authority that spells out what they do on their own, what they ask about first and what they never do, and one click puts any move on hold."
3. Scroll back to the top and rest there for the closing line.

Closing line. Say: "Beacon Command keeps your North Star in front of every agent, works around the clock toward it, and always leaves the final call to you."

Describe only what is on screen. Do not claim real customers, measured business results or live integrations.
```
