# CCHT Dialysis — content expansion audit (2026-12-17, off-Mac)

Gary #9 bench item. **Content expansion only:** no Mac, no consoles, no
submit, no repo, no bundle. Goal-100 count stays **28** — bench quality,
not a launch. **No count claim and no pass claim** is made anywhere in UI,
listing draft, or this packet: numbers below are internal draft inventory
for SME/QA planning only, and every item is unreviewed.

## What changed

- Original seed 40 (`tools/expansion/seed40-backup.json`, preserved) expanded
  with 160 new original draft items authored in
  `tools/expansion/{clinical_a,clinical_b,technical,env_role}.py`, merged by
  `tools/expansion/build_bank.py` (deterministic, seed 20261217) into
  `app/assets/questions.json` (`bankVersion: draft-0.2.0`).
- IDs: Clinical C01–C100, Technical T01–T47, Environment E01–E29,
  Role R01–R24. Seed stems/rationales/correct answers preserved; seed
  distractors length-balanced (see audit below).
- Every item: paraphrased activity mapping, 4 choices, rationale,
  source-class reference (MEI Core Curriculum / Kallenbach / CMS ESRD
  guidance; edition/section explicitly marked "to verify at SME review"),
  `original: true`, **`smeReview: "pending"` on all items — none approved**.
- UI copy de-claimed: banner now "Draft question bank (original draft
  questions, expert review pending)… not a reviewed bank, no pass
  guaranteed"; per-area draft counts removed from home cards; full mock
  still locked until SME-approved items meet 75/35/22/18 (deficit 150,
  because pending items never count).

## Blueprint weighting (internal draft inventory)

| Area | Draft items | Share | NNCC range |
|---|---:|---:|---|
| Clinical | 100 | 50.0% | 48–52% |
| Technical | 47 | 23.5% | 21–25% |
| Environment | 29 | 14.5% | 13–17% |
| Role Responsibilities | 24 | 12.0% | 10–14% |

Cognitive mix: application 130 (65%), comprehension 50 (25%),
knowledge 20 (10%) — inside NNCC ranges (63–67 / 23–28 / 8–13).
Per area: Clinical 66/24/10, Technical 29/13/5, Environment 20/6/3,
Role 15/7/2 (application/comprehension/knowledge).

## Position + longest-choice audit

Seed defect found and fixed: correct choice was the longest in 37/40 seed
items (mean correct 63 chars vs mean distractor 31) — a giveaway tell.

After expansion + length balancing (neutral trailing clauses appended to
distractors in `build_bank.py`; short numeric/term choices left unpadded):

- Correct-answer positions: **50 / 50 / 50 / 50** overall; per area
  Clinical 25 each, Technical 12/12/12/11, Environment 7/7/7/8, Role 6 each.
- Correct-choice length rank: **50 longest / 50 second / 50 third /
  50 shortest**; strictly-longest correct in 46 items (~23%, chance ≈25%).
- Mean length: correct 65.3 chars, distractor 70.4 chars.
- ⚠️ SME polish owed: length-balancing clauses are functional, not elegant;
  SME/editor should rewrite padded distractors naturally while preserving
  the rank balance, then re-run the audit test.

## Verification (this pass)

- `python3 tools/test_logic.py` — **10 tests PASS**: blueprint math,
  Dart-constant parity, 111 vs 110 scoring line, allocation, bank
  shape/flags (all pending, original, 4 distinct choices), blueprint +
  cognitive mix inside NNCC ranges, exact position balance, longest-choice
  audit, no duplicate stems, no invented/count/pass claims in UI copy,
  mock locked until SME-approved.
- `python3 tools/render.py` — renders regenerated (home phone/tablet,
  practice, results) plus new `renders/practice-longest-phone.png`
  (longest stem+choices+rationale item) for overflow proof; zoom-checked,
  no clipping/overlap. Renders mirror the Dart UI; not store screenshots,
  not device proof.
- Not run (off-Mac, by design): `flutter analyze/test`, device QA,
  consoles, repo/bundle creation.

## Still owed (unchanged gates)

1. SME review: approve/reject/edit every item, verify each source reference
   to edition/page/section, polish padded distractors, re-run audits.
   Mock unlocks only when approved items meet 75/35/22/18; count claim
   stays `[N]` until approved + QA-counted.
2. Account assignment (AppSavvy vs Airtech), pricing lock, localization
   scope, CCHT-A/recert scope — Gary/owner decisions in BRIEF.md.
3. At build start: repo + commit/push, platform scaffolding, RevenueCat/
   AdMob/Firebase, Gary ASO + Pixel passes, hard visual gate.

## Update 2026-12-17 (second pass): draft 200 → 300

Off-Mac content expansion only: no Mac, no consoles, no submit, no repo,
no bundle. Goal-100 count stays **28**. Internal draft inventory only —
**no count claim and no pass claim** in UI/listing; every item unreviewed.

- Added 100 new original draft items in `tools/expansion/expansion300.py`
  (Clinical +50 → C101–C150, Technical +23 → T48–T70, Environment +15 →
  E30–E44, Role +12 → R25–R36), merged by `build_bank.py` (deterministic,
  seed 20261217; rerun byte-identical) into `app/assets/questions.json`
  (`bankVersion: draft-0.3.0`). Existing 200 stems/rationales/correct
  answers preserved; positions/length ranks rebalanced across all 300.
- Every item: paraphrased activity mapping, 4 distinct choices, rationale,
  source-class reference (MEI Core Curriculum / Kallenbach / CMS ESRD
  guidance; edition/section "to verify at SME review"), `original: true`,
  **`smeReview: "pending"` on all 300 — none approved**. Mock stays locked
  (approved deficit still 150); UI copy unchanged, still de-claimed.

### Blueprint weighting (internal draft inventory, 300)

| Area | Draft items | Share | NNCC range |
|---|---:|---:|---|
| Clinical | 150 | 50.0% | 48–52% |
| Technical | 70 | 23.3% | 21–25% |
| Environment | 44 | 14.7% | 13–17% |
| Role Responsibilities | 36 | 12.0% | 10–14% |

Cognitive mix: application 195 (65%), comprehension 75 (25%),
knowledge 30 (10%) — inside NNCC ranges (63–67 / 23–28 / 8–13).
Per area (application/comprehension/knowledge): Clinical 99/36/15,
Technical 44/19/7, Environment 29/11/4, Role 23/9/4.

### Position + longest-choice audit (300)

Length balancer upgraded to adaptive rank assignment (accounts for
distractors already longer than the correct choice as authored; a
padding-cap defect that left one item a rank short was found and fixed).

- Correct-answer positions: **75 / 75 / 75 / 75** overall; per area
  Clinical 38/37/38/37, Technical 17/18/17/18, Environment 11 each,
  Role 9 each.
- Correct-choice length rank: **75 longest / 75 second / 75 third /
  75 shortest**; strictly-longest correct in 70 items (~23%, chance ≈25%).
- Mean length: correct 67.3 chars, distractor 72.4 chars.
- ⚠️ SME polish owed (unchanged): length-balancing clauses are functional,
  not elegant; SME/editor rewrites padded distractors naturally while
  preserving rank balance, then re-runs the audit test.

### Verification (this pass)

- `python3 tools/test_logic.py` — **10 tests PASS** (updated to 300
  targets; "300 questions" added to banned UI-copy claims): blueprint
  math, Dart-constant parity, scoring line, allocation, bank shape/flags
  (all pending, original, 4 distinct choices), blueprint + cognitive mix
  inside NNCC ranges, exact position balance, exact longest-choice audit,
  no duplicate stems, no invented/count/pass claims, mock locked.
- `python3 tools/render.py` — renders regenerated; longest item (C10)
  `renders/practice-longest-phone.png` zoom-checked, no clipping/overlap.
  Renders mirror the Dart UI; not store screenshots, not device proof.
- Not run (off-Mac, by design): `flutter analyze/test`, device QA,
  consoles, repo/bundle creation.

### Still owed (unchanged gates)

SME review of all 300 (approve/reject/edit, verify source references,
polish padded distractors, re-run audits) before any count claim or mock
unlock; account/pricing/localization/CCHT-A decisions per BRIEF.md;
repo/scaffolding/Gary/Pixel/visual gates at build start.

## Update 2026-12-17 (third pass): draft 300 → 400

Off-Mac content expansion only: no Mac, no consoles, no submit, no repo,
no bundle. Goal-100 count stays **28**. Internal draft inventory only —
**no count claim and no pass claim** in UI/listing; every item unreviewed.

- Added 100 new original draft items in `tools/expansion/expansion400.py`
  (Clinical +50 → C151–C200, Technical +23 → T71–T93, Environment +15 →
  E45–E59, Role +12 → R37–R48), merged by `build_bank.py` (deterministic,
  seed 20261217; rerun byte-identical, md5 e4a7da1da4c55830c44835b395955e31)
  into `app/assets/questions.json` (`bankVersion: draft-0.4.0`). Existing
  300 ids/stems/rationales/correct answers verified preserved (0
  mismatches); positions/length ranks rebalanced across all 400.
- Every item: paraphrased activity mapping, 4 distinct choices, rationale,
  source-class reference (MEI Core Curriculum / Kallenbach / CMS ESRD
  guidance; edition/section "to verify at SME review"), `original: true`,
  **`smeReview: "pending"` on all 400 — none approved**. Mock stays locked
  (approved deficit still 150); UI copy unchanged, still de-claimed.

### Blueprint weighting (internal draft inventory, 400)

| Area | Draft items | Share | NNCC range |
|---|---:|---:|---|
| Clinical | 200 | 50.0% | 48–52% |
| Technical | 93 | 23.25% | 21–25% |
| Environment | 59 | 14.75% | 13–17% |
| Role Responsibilities | 48 | 12.0% | 10–14% |

Cognitive mix: application 260 (65%), comprehension 100 (25%),
knowledge 40 (10%) — inside NNCC ranges (63–67 / 23–28 / 8–13).
Per area (application/comprehension/knowledge): Clinical 132/48/20,
Technical 59/25/9, Environment 38/15/6, Role 31/12/5.

### Position + longest-choice audit (400)

- Correct-answer positions: **100 / 100 / 100 / 100** overall; per area
  Clinical 50 each, Technical 24/23/23/23, Environment 14/15/15/15,
  Role 12 each.
- Correct-choice length rank: **100 longest / 100 second / 100 third /
  100 shortest**; strictly-longest correct in 93 items (~23%, chance ≈25%).
- Mean length: correct 68.3 chars, distractor 72.9 chars.
- ⚠️ SME polish owed (unchanged): length-balancing clauses are functional,
  not elegant; SME/editor rewrites padded distractors naturally while
  preserving rank balance, then re-runs the audit test.

### Verification (this pass)

- `python3 tools/test_logic.py` — **10 tests PASS** (updated to 400
  targets; "400 questions" added to banned UI-copy claims): blueprint
  math, Dart-constant parity, scoring line, allocation, bank shape/flags
  (all pending, original, 4 distinct choices), blueprint + cognitive mix
  inside NNCC ranges, exact position balance, exact longest-choice audit,
  no duplicate stems, no invented/count/pass claims, mock locked.
- `python3 tools/render.py` — renders regenerated; longest item (C16)
  `renders/practice-longest-phone.png` zoom-checked, no clipping/overlap.
  Renders mirror the Dart UI; not store screenshots, not device proof.
- Not run (off-Mac, by design): `flutter analyze/test`, device QA,
  consoles, repo/bundle creation.

### Still owed (unchanged gates)

SME review of all 400 (approve/reject/edit, verify source references,
polish padded distractors, re-run audits) before any count claim or mock
unlock; account/pricing/localization/CCHT-A decisions per BRIEF.md;
repo/scaffolding/Gary/Pixel/visual gates at build start.
