# Staged fixes 2026-12-17 07:55 — CCHT Dialysis (QA run)

Applies to pristine source-prep v0.1.0+1 with `git apply -p1
staged-fix.patch` from `app/` (verified byte-identical to this staged
lib/ + assets/questions.json). Staged suite 54/54 (48 QA probes
C01–C40 incl. textScale variants + 6 existing), `flutter analyze lib`
1 info-only (material deprecation). Nothing submitted/committed/
pushed; pristine tree untouched (md5 before/after identical).

## What was wrong → fixed
- P1 Padding-tail tell: length-balancing clauses ("and note it in the
  treatment record" ×226, "and reassess at the end of the treatment"
  ×163, "before the next scheduled assessment round" ×90) appeared on
  479 distractors and 0 correct choices across 230/400 items; picking
  the unique tail-less choice was correct in 86 items. Scores and the
  ~74% pass-line signal were inflated by elimination. Staged bank
  mechanically rebalanced with a 30-phrase tail pool assigned to any
  choice incl. correct (deterministic solver, target correct-length
  rank balanced): tails now on 105 correct / 546 distractors, length
  ranks 104/101/100/95, strictly-longest correct 104/400 (~26%),
  positions still 100/100/100/100, unique tail-less-correct down to
  74. ⚠️ Reduced, not eliminated: SME/editor must still rewrite
  distractors naturally (and verify every edited choice) before mock
  unlock or any count claim — mock stays locked, all items still
  `smeReview: pending`.
- P1 Bank integrity: one corrupt/type-drifted item (unknown area,
  string/double correctIndex, non-list choices, missing field) threw
  in strict `Question.fromJson` casts and took down the whole bank —
  the `isValid` filter was never reached. Duplicate ids scored twice
  and duplicate approved copies unlocked the full mock. `fromJson` is
  now tolerant (drift → invalid item, filtered), `parseBankJson`
  filters corrupt/duplicate items and throws only on a malformed
  top-level document, `isValid` rejects duplicate/empty choices and
  unknown cognitive/activity, `smeReview` is case/whitespace
  normalized, scoring and mock-readiness dedupe by id.
- P1 HARD VISUAL GATE: AppBar titles truncated at 320pt ts1/ts2/ts3
  (Ahem), practice longest item overflowed 33px right at 320 ts3
  (AppBar clock + chip row), Role Responsibilities title truncated
  ts3. Short AppBar titles with full title as body heading, FittedBox
  scale-down on title + clock, wrapping `_Tag` replaces Chip, nav
  buttons stack at large text/narrow width, exam-fact rows stack.
- P2 Sessions were fixed bank order, grouped by area (mixed practice
  was always C01–C10, T01–T05, E01–E03, R01–R02; area practice
  always started at item 1). Now shuffled within area and
  interleaved proportionally (`areaSession`/`weightedSession`/
  `mockQuestions` in blueprint.dart).
- P2 Practice Next was ungated — questions could be skipped past
  their rationale and counted missed. Next now requires Check answer
  in practice (mock skipping stays exam behaviour); reveal state is
  per-question.
- P2 Double-tap Next skipped a question; step guard added (also
  finish-once guard for timer-expiry/tap race, push guard on home).
- P2 No Previous/review in a timed mock; added, answers preserved.
- P2 Next question kept the previous scroll offset (stem off-screen);
  scroll resets to top on step.
- P2 `practiceAllocation` negative/zero session size and negative
  availability produced negative allocations; clamped, sum =
  min(size, available).
- P2 Results did not distinguish "Not answered" from a wrong answer;
  now shows Your answer / Not answered per missed question.
- P2 Mock timer was decrement-only (background throttling grants
  extra time); now tick decrement capped by wall-clock deadline.
- P3 `formatClock` negative durations printed `0:-1:-30`; clamped.
- P3 Config bank status stale `SEED_…` for a 400-item draft bank;
  now `DRAFT_SME_REVIEW_PENDING`.
- P3 Choice tiles exposed no selected state; `ListTile.selected` set.
- P3 NNCC address was dead plain text; now SelectableText (real
  link-out owed with url_launcher at account wiring).
- P3 iPad/landscape content full-bleed stretched; constrained to
  760pt max width.
- P3 Home recreated the bank future in `build` and its error state
  had no retry; future cached in state, Retry button added.

## Still owed (not staged)
SME review of all 400 items incl. natural distractor rewrite (tail
tell reduced not eliminated), absolutes tell (only/always/never skew
to distractors), 19 near-duplicate stem pairs (worst Jaccard 0.94,
C33/C176), activity field is 396 free-text labels not mapped to the
88 NNCC activity statements (blueprint coverage by activity
unverifiable) · account (AppSavvy vs Airtech)/pricing/bundle
decisions · platform scaffolding, RevenueCat/AdMob/Firebase/ATT,
persistence (process death loses a mock), missed-question retry
deck (BRIEF mode 3), UI localization/device-language chrome, real
NNCC link-out · Gary ASO + Pixel passes, hard visual gate zoom proof
on an exact build, repo/SHA/tag gate before any submit.
