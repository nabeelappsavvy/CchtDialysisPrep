#!/usr/bin/env python3
"""VM verification mirror for blueprint.dart (no Dart/Flutter on this VM).
Asserts the same constants/logic as app/test/blueprint_test.dart and that
the Dart source carries the same numbers, so the two cannot drift silently.
Run: python3 tools/test_logic.py
"""
import json, pathlib, re, unittest
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
AREAS = {  # label, pct range, item range, mock target
    "clinical": ("Clinical", (48, 52), (71, 78), 75),
    "technical": ("Technical", (21, 25), (32, 38), 35),
    "environment": ("Environment", (13, 17), (19, 25), 22),
    "role": ("Role Responsibilities", (10, 14), (15, 20), 18),
}
TOTAL, MINUTES, PASS_PCT = 150, 180, 74.0

def allocation(size, available):
    raw = {a: size * t / TOTAL for a, (_, _, _, t) in AREAS.items()}
    alloc = {a: int(v // 1) for a, v in raw.items()}
    rem = size - sum(alloc.values())
    for a in sorted(AREAS, key=lambda a: -(raw[a] - alloc[a])):
        if rem <= 0: break
        alloc[a] += 1; rem -= 1
    short = 0
    for a in AREAS:
        if alloc[a] > available[a]:
            short += alloc[a] - available[a]; alloc[a] = available[a]
    for a in AREAS:
        if short <= 0: break
        add = min(available[a] - alloc[a], short)
        if add > 0: alloc[a] += add; short -= add
    return alloc

class Blueprint(unittest.TestCase):
    def test_targets(self):
        self.assertEqual(sum(t for *_, t in AREAS.values()), 150)
        for _, (plo, phi), (ilo, ihi), t in AREAS.values():
            self.assertTrue(ilo <= t <= ihi)
            self.assertTrue(plo <= t * 100 / TOTAL <= phi)
        self.assertEqual(round(TOTAL * PASS_PCT / 100), 111)

    def test_dart_constants_match(self):
        dart = (ROOT / "app/lib/blueprint.dart").read_text()
        for needle in ["totalQuestions = 150", "durationMinutes = 180",
                       "approxPassPercent = 74.0", "Area.clinical => 75",
                       "Area.technical => 35", "Area.environment => 22",
                       "Area.role => 18"]:
            self.assertIn(needle, dart)

    def test_scoring_line(self):
        self.assertGreaterEqual(111 * 100 / 150, PASS_PCT)
        self.assertLess(110 * 100 / 150, PASS_PCT)

    def test_allocation(self):
        plenty = {a: 999 for a in AREAS}
        a = allocation(20, plenty)
        self.assertEqual(sum(a.values()), 20)
        self.assertEqual(a["clinical"], 10)
        self.assertEqual(a["role"], 2)
        scarce = {"clinical": 3, "technical": 50, "environment": 50, "role": 50}
        c = allocation(20, scarce)
        self.assertEqual((c["clinical"], sum(c.values())), (3, 20))

class Bank(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.doc = json.loads((ROOT / "app/assets/questions.json").read_text())
        cls.qs = cls.doc["questions"]

    def test_bank_shape_and_flags(self):
        self.assertIn("EXPANDED DRAFT", self.doc["status"])
        self.assertIn("no count or pass claim", self.doc["status"])
        ids = [q["id"] for q in self.qs]
        self.assertEqual(len(ids), len(set(ids)))
        for q in self.qs:
            self.assertIn(q["area"], AREAS)
            self.assertEqual(len(q["choices"]), 4)
            self.assertEqual(len(set(q["choices"])), 4)
            self.assertTrue(0 <= q["correctIndex"] < 4)
            self.assertTrue(q["original"])
            self.assertEqual(q["smeReview"], "pending")  # none pre-approved
            for f in ("stem", "rationale", "sourceRef", "activity"):
                self.assertGreater(len(q[f].strip()), 10, (q["id"], f))
            self.assertIn(q["cognitive"],
                          ("knowledge", "comprehension", "application"))

    def test_bank_mix(self):
        # Blueprint-weighted toward 400 (internal draft count only).
        by_area = Counter(q["area"] for q in self.qs)
        self.assertEqual(by_area, {"clinical": 200, "technical": 93,
                                   "environment": 59, "role": 48})
        for area, n in by_area.items():  # inside NNCC % ranges
            lo, hi = AREAS[area][1]
            self.assertTrue(lo <= n * 100 / len(self.qs) <= hi, (area, n))
        cog = Counter(q["cognitive"] for q in self.qs)
        self.assertEqual(cog, {"application": 260, "comprehension": 100,
                               "knowledge": 40})  # 65/25/10, inside NNCC ranges
        pos = Counter(q["correctIndex"] for q in self.qs)
        self.assertEqual(pos, {0: 100, 1: 100, 2: 100, 3: 100})
        for area in AREAS:  # per-area positions near-balanced too
            sub = Counter(q["correctIndex"] for q in self.qs if q["area"] == area)
            self.assertLessEqual(max(sub.values()) - min(sub.values()), 1, (area, sub))

    def test_longest_choice_audit(self):
        # Correct choice must not be a length tell: length-rank balanced.
        ranks = Counter()
        for q in self.qs:
            lens = [len(c) for c in q["choices"]]
            ranks[sum(1 for x in lens if x > lens[q["correctIndex"]])] += 1
        # QA fold 2026-12-17 rebalance: 104/101/100/95 (SME rewrite still gate)
        self.assertEqual(ranks, {0: 104, 1: 101, 2: 100, 3: 95}, ranks)
        strict_longest = sum(
            len(q["choices"][q["correctIndex"]]) >
            max(len(c) for j, c in enumerate(q["choices"]) if j != q["correctIndex"])
            for q in self.qs)
        self.assertTrue(75 <= strict_longest <= 125, strict_longest)  # ~25%

    def test_no_duplicate_stems_or_choices(self):
        stems = [q["stem"].strip().lower() for q in self.qs]
        self.assertEqual(len(stems), len(set(stems)))

    def test_no_invented_claims_in_ui_copy(self):
        ui = (ROOT / "app/lib/main.dart").read_text()
        for banned in ["guaranteed pass", "pass guaranteed", "official NNCC",
                       "real exam questions", "1000+", "600+", "1500+", "200 questions", "300 questions", "400 questions",
                       "bank.length} original"]:
            self.assertNotIn(banned.lower(), ui.lower())
        self.assertIn("approximately 74%", ui)
        self.assertIn("expert review pending", ui.lower())

    def test_mock_locked_until_sme_approved(self):
        approved = Counter(q["area"] for q in self.qs
                           if q["smeReview"] == "approved")
        deficit = sum(max(0, t - approved[a])
                      for a, (_, _, _, t) in AREAS.items())
        self.assertEqual(deficit, 150)

if __name__ == "__main__":
    unittest.main(verbosity=2)
