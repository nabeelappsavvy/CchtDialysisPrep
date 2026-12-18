# CCHT Dialysis — build-ahead status (2026-12-17, off-Mac)

Gary #9 bench item (score 82). **Build-ahead source only:** no Mac, no
consoles, no submit, no repo, no bundle id created in this pass.
Goal-100 count stays 28 — this is bench quality, not a launch.

**Update 2026-12-17 (content expansion):** seed 40 expanded toward 200,
then 300, then 400 blueprint-weighted draft items (Clinical 200 ·
Technical 93 · Environment 59 · Role 48; application/comprehension/
knowledge 260/100/40), all SME-pending, position/longest-choice audits
exactly balanced (100/100/100/100), no count/pass claims, mock still locked.
Full detail: `EXPANSION-AUDIT-2026-12-17.md`. Sections below describing
the seed 40 are superseded by that audit where they conflict.

## Built

- `app/` Flutter source (no account-bound deps yet):
  - `lib/blueprint.dart` — NNCC facts (150 Q · 180 min · standard score 95
    ≈ 74% ≈ 111/150), 4 areas with published %/item ranges, mock midpoint
    allocation **Clinical 75 · Technical 35 · Environment 22 · Role 18 =
    150**, scoring vs the approx. 74% line, per-area breakdown, weakest
    area, blueprint-weighted practice allocation (largest-remainder +
    availability cap/redistribution), mock-readiness gate.
  - `lib/main.dart` — Home (blueprint areas, seed/SME banner, mock card),
    practice by area + mixed 20 (instant rationale + reference in practice;
    no reveal in timed mock), results (score bar with 74% line marker,
    per-area, missed-question review deck), exam-facts/eligibility page,
    disclaimer. Dark mode, scrollable, ≥56dp tap targets.
  - `lib/config.dart` — account/pricing/bank TODO placeholders only; no
    invented ids, prices or counts.
  - `test/blueprint_test.dart` — Dart tests for the above (run when
    Flutter is available; VM has no Dart/Flutter).
- `app/assets/questions.json` — **40 original seed questions**
  (Clinical 20 · Technical 9 · Environment 6 · Role 5, roughly blueprint
  weighted; application 24/40 = 60%, comprehension 11, knowledge 5 —
  NNCC cognitive target is application 63–67%, to tighten as bank grows).
  Every item: paraphrased activity mapping, 4 choices, balanced correct
  positions (11/11/8/10), rationale, source-class reference,
  `original: true`, **`smeReview: "pending"` on all 40**.
- Full mock is **locked in-app** until SME-approved items meet the full
  75/35/22/18 allocation (deficit currently 150). Seed items never unlock
  it, and UI copy says so. No question-count claim, no pass claim anywhere;
  74% is always worded "approximately".
- `tools/test_logic.py` — VM verification mirror (8 tests, PASS
  2026-12-17): blueprint math, Dart-constant parity, 111 vs 110 scoring
  line, allocation, bank shape/flags/mix, no-invented-claims copy scan,
  mock locked with seed.
- `tools/render.py` + `renders/` — PIL renders (home/practice/results
  phone 390 wide, home tablet 834 wide), zoom-checked; one choice-text
  clipping defect found and fixed in the render. Renders mirror the Dart
  UI for review; they are not store screenshots and not device proof.

## Not done / owed (in order)

1. **TODO(account):** Gary/owner assigns AppSavvy or Airtech (unassigned
   on record; Zavvia games-only). Then bundle id, repo + commit/push,
   RevenueCat/AdMob/Firebase, platform folders (android/ios scaffolding
   deliberately not generated off-Mac in this pass).
2. **TODO(pricing):** Gary locks price/trial/lifetime (hunt framing
   $9.99/mo vs $24.99 heads; shelf weekly-first). Free/premium split,
   ads (never in timed mock), win-backs per fleet standard.
3. **TODO(bank/SME):** target bank size and who medically reviews items.
   All draft items must be SME-reviewed (approve/reject/edit per item)
   before the mock unlocks or any count claim replaces the `[N]`
   placeholder. Verify each source reference to edition/page at review;
   polish length-balanced distractors and re-run position/longest audits.
4. **TODO(analyze/device):** `flutter analyze` + `flutter test` + device
   QA (smallest/largest form factor, longest strings, dark mode, large
   text) on Mac/CI at build start — not run here (no Flutter on VM).
5. Gary ASO hard pass + Pixel UI pass, icon/screenshots (all form
   factors), localization scope call, CCHT-A/recert scope call — per
   BRIEF.md decisions owed. Nothing here pre-empts those.
