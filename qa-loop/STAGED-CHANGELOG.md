# STAGED-CHANGELOG — CCHT Dialysis qa-loop

## 2026-12-23 22:55 — round 2026-12-23-2255 (staged-2026-12-23-2255/)
- lib/progress.dart: ProgressStore.load is now per-field isolated —
  one drifted/corrupt persisted value loads as that field's default
  only, never wiping the other fields (E01/E02); missed ids are
  trimmed at load, not just blank-filtered (E03); missedQuestions
  dedupes first-wins like parseBankJson / scoreAnswers / the session
  builders (E07).
- lib/main.dart: home missed-deck count + re-practice enablement use
  the deck resolved against the live bank (missedQuestions), never
  the raw stored id set — foreign/stale ids no longer claim "N
  question(s) waiting" or enable re-practice into the empty-session
  screen (E26); Sources button label 'Open the official NNCC page' →
  'Open the NNCC certification page' (the old label tripped the
  repo's own banned-claims python gate, E28/python).
- test/qa_e_probes_test.dart: new E01–E40 probes (40).
- test/qa_round_2026_12_21_probes_test.dart: D-series Sources pin
  updated to the new button label (pin moves with the fix).
- staged-fix-2026-12-23-2255.patch (642 lines, 4 files) git-applies
  clean on a pristine HEAD extract and is cmp-verified identical to
  the tested staged tree (4/4). Staged full suite: 87 pass / 2 fail —
  both fails are D27/E23, the bank padding-clause content tell, by
  design: NO mechanical bank fix staged (the Dec-17 mechanical
  rebalance manufactured the current clause; fix = owed SME
  natural-distractor rewrite + re-audit, mock still locked 0/400
  approved). Staged analyze: 0 errors / 0 warnings (info only).
  Python tools/test_logic.py on the staged tree: 10/10 (pristine
  HEAD: 9/10).
- Nothing submitted/committed/pushed; pristine tree untouched.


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
