# Bench build-out — 2026-12-18 (CCHT Dialysis, AppSavvy bench)

- QA 07:55 fold: confirmed byte-identical in the live tree (md5 match on
  lib/blueprint.dart, lib/config.dart, lib/main.dart,
  assets/questions.json vs qa-loop/staged-2026-12-17-0755/). No earlier
  record of the fold landing existed; recorded in CONSOLE.md.
- Re-verification on folded tree (VM Flutter 3.50.3): analyze 1 info-only;
  existing tests 6/6 PASS; QA probes 48/48 PASS (baseline 23/48);
  tools/test_logic.py 10/10 PASS.
- Bank mechanical verification: tools/bank_mechanical_verify.py →
  qa-loop/BANK-MECHANICAL-VERIFY-2026-12-18.json. Structural PASS
  400/400; SME split quantified in CONSOLE.md (400 accuracy / 400
  citations / 400 activity-map / 131 tail-tell / 110 absolutes /
  19 near-dup pairs). No quality claims made.
- GOV: NNCC https://www.nncc-exam.org/certification fetched live
  2026-12-18 (loads, lists CCHT). LISTING.md created with disclaimer +
  source line; console read-back owed at submit.
- No consoles touched, no repo, no submit. Blockers in CONSOLE.md.
