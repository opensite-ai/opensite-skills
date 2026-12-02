#!/usr/bin/env python3
"""Lint a Demosmith task before sending it.

Checks the 5-8000 character limit, words that must never reach the voiceover,
the no-typing rule, Say: coverage per numbered step, and a few brittle
patterns (pixel coordinates, missing fallback URLs).

Usage:
    python3 check_task.py task.txt [--extra WORD ...] [--json]
    cat task.txt | python3 check_task.py -

Exit code 0 when there are no errors (warnings allowed), 1 otherwise.
Stdlib only; Python 3.8+.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from typing import Any, Dict, List, Optional

MAX_CHARS = 8000
SOFT_MAX_CHARS = 7600
MIN_CHARS = 5

# Words that leak into narration and undermine a product demo.
BANNED = [
    "prototype", "mock", "mocked", "fake", "synthetic", "simulated", "sample data",
    "demo data", "placeholder", "not built", "unbuilt", "pending", "coming soon",
    "broken", "bug", "buggy", "error", "500", "canned", "stub", "stubbed",
    "lorem ipsum", "todo", "wip",
]

NO_TYPING_RE = re.compile(r"type nothing|do not type|don't type|never type", re.I)
STEP_RE = re.compile(r"^\s*\d+[.)]\s+\S")
SAY_RE = re.compile(r"\bSay:\s*[\"“]", re.I)
URL_RE = re.compile(r"https?://\S+")
PIXEL_RE = re.compile(r"\b\d{2,4}\s?px\b|\bpixels?\b|\bx\s?=\s?\d+", re.I)
SCENE_RE = re.compile(r"^\s*SCENE\b", re.I | re.M)
NO_NARRATE_RE = re.compile(r"(never|do not|don't) narrate the recorder", re.I)


def find_banned(text: str, extra: List[str]) -> Dict[str, int]:
    hits: Dict[str, int] = {}
    for word in BANNED + [w.lower() for w in extra]:
        pattern = r"(?<![\w-])" + re.escape(word) + r"(?![\w-])"
        count = len(re.findall(pattern, text, re.I))
        if count:
            hits[word] = count
    return hits


def steps_without_say(text: str) -> List[str]:
    """Return the first line of each numbered step that has no Say: line before the next step."""
    missing: List[str] = []
    current: Optional[str] = None
    has_say = False
    for line in text.splitlines():
        is_step = bool(STEP_RE.match(line))
        if is_step or SCENE_RE.match(line):
            if current is not None and not has_say:
                missing.append(current)
            current = line.strip() if is_step else None
            has_say = bool(SAY_RE.search(line))
            continue
        if SAY_RE.search(line):
            has_say = True
    if current is not None and not has_say:
        missing.append(current)
    return missing


def check(text: str, extra: List[str]) -> Dict[str, Any]:
    errors: List[str] = []
    warnings: List[str] = []
    n = len(text)
    if n < MIN_CHARS:
        errors.append(f"task is {n} characters; Demosmith needs at least {MIN_CHARS}")
    if n > MAX_CHARS:
        errors.append(f"task is {n} characters; Demosmith rejects more than {MAX_CHARS}")
    elif n > SOFT_MAX_CHARS:
        warnings.append(f"task is {n} characters; leave headroom under {MAX_CHARS} for edits")

    for word, count in sorted(find_banned(text, extra).items()):
        errors.append(f'banned word "{word}" appears {count}x; the voiceover is written from the task')

    if not NO_TYPING_RE.search(text):
        warnings.append("no 'type nothing anywhere' rule; add it before the scenes if the app has any text box or assistant")

    missing = steps_without_say(text)
    for step in missing:
        warnings.append(f"step without a Say: line (gets an auto action-naming line): {step[:90]}")

    if not NO_NARRATE_RE.search(text):
        warnings.append("no 'never narrate the recorder's own clicks' rule")

    if PIXEL_RE.search(text):
        warnings.append("pixel coordinates or distances found; describe visible targets instead")

    if SCENE_RE.search(text) and len(URL_RE.findall(text)) < 2:
        warnings.append("fewer than 2 URLs; give a fallback URL per scene")

    return {
        "characters": n,
        "steps_without_say": len(missing),
        "say_lines": len(SAY_RE.findall(text)),
        "errors": errors,
        "warnings": warnings,
        "ok": not errors,
    }


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Lint a Demosmith task before sending it.")
    parser.add_argument("path", help="task file, or - for stdin")
    parser.add_argument("--extra", nargs="*", default=[], help="extra banned words (codenames, hostnames)")
    parser.add_argument("--json", action="store_true", help="print JSON")
    args = parser.parse_args(argv)

    if args.path == "-":
        text = sys.stdin.read()
    else:
        with open(args.path, encoding="utf-8") as handle:
            text = handle.read()
    result = check(text.strip(), args.extra)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(f"{result['characters']} characters, {result['say_lines']} Say: lines")
        for e in result["errors"]:
            print(f"ERROR   {e}")
        for w in result["warnings"]:
            print(f"WARNING {w}")
        print("OK" if result["ok"] else "FAILED")
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
