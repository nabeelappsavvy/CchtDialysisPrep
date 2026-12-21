# STAGED-CHANGELOG — CCHT Dialysis qa-loop

## 2026-12-21 05:55 — round 2026-12-21-0555 (staged-2026-12-21-0555/)
- lib/progress.dart: ProgressStore.load clamps negative persisted
  counters to 0 and filters blank missed-deck ids (D03/D04);
  applyResults dedupes by id first-wins, matching scoreAnswers, so a
  question scored correct is never also filed as missed (D06);
  recordSession counts only answers to the session's own questions
  (D07).
- lib/blueprint.dart: session builders (areaSession, weightedSession,
  mockQuestions) dedupe the bank by id first-wins via _dedupById,
  matching parseBankJson / MockReadiness (D09/D10/D11).
- test/qa_round_2026_12_21_probes_test.dart: new D01–D37 probes.
- staged-fix.patch (654 lines) git-applies clean on a pristine copy
  and is cmp-verified identical to the tested staged tree. Staged
  suite: 48 pass / 1 fail — the only remaining failure is D27, the
  bank padding-tail tell, which is a content defect (see the QA run
  report): NO mechanical bank fix is staged, because the Dec-17
  mechanical rebalance is what introduced the current dominant clause;
  the fix is the owed SME natural-distractor rewrite + re-audit, with
  the full mock still locked (0 approved items).
- Nothing submitted/committed/pushed; pristine tree untouched.
