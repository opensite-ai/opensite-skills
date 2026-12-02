#!/usr/bin/env python3
"""Tests for check_task.py (stdlib unittest)."""

import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check_task import check, steps_without_say  # noqa: E402

GOOD = """Produce a demo. Type nothing anywhere. Never narrate the recorder's own clicks.
SCENE 1: HOME
1. Start at https://app.example.com/. Hold 4 s on "Welcome".
Say: "Everything is ready before you arrive."
2. Click "Reports". Fallback: https://app.example.com/reports
Say: "Reports are built overnight."
"""


class CheckTaskTests(unittest.TestCase):
    def test_good_task_passes(self):
        result = check(GOOD, [])
        self.assertTrue(result["ok"], result)
        self.assertEqual(result["steps_without_say"], 0)
        self.assertEqual(result["warnings"], [])

    def test_banned_words_fail(self):
        result = check(GOOD + "\nAvoid the prototype page that shows a 500 error.", [])
        self.assertFalse(result["ok"])
        joined = " ".join(result["errors"])
        for word in ("prototype", "500", "error"):
            self.assertIn(word, joined)

    def test_banned_word_boundaries(self):
        result = check(GOOD + "\nShow the mockingbird logo and the bugle icon.", [])
        self.assertTrue(result["ok"], result["errors"])

    def test_extra_words(self):
        result = check(GOOD + "\nOpen Project Falcon.", ["falcon"])
        self.assertFalse(result["ok"])

    def test_length_limits(self):
        self.assertFalse(check("hi", [])["ok"])
        self.assertFalse(check("a" * 8001, [])["ok"])
        long_ok = check(GOOD + " " + "word " * 1500, [])
        self.assertTrue(any("headroom" in w for w in long_ok["warnings"]))

    def test_missing_say_detected(self):
        text = 'Type nothing anywhere.\nSCENE 1\n1. Click "A".\n2. Click "B".\nSay: "B."\n'
        missing = steps_without_say(text)
        self.assertEqual(len(missing), 1)
        self.assertIn('Click "A"', missing[0])

    def test_no_typing_rule_warning(self):
        result = check(GOOD.replace("Type nothing anywhere.", ""), [])
        self.assertTrue(any("type nothing" in w for w in result["warnings"]))


if __name__ == "__main__":
    unittest.main()
