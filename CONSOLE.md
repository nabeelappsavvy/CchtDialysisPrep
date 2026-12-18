# CCHT Dialysis Exam Prep — CONSOLE / state record

App: CCHT Exam Prep: Dialysis · Account: **AppSavvy** (GQ Lead bench
assignment 2026-12-18; the launch files had it unassigned — formal
account + pricing lock still owed from Gary/owner) · Bundle/package:
**not created** · Store records: **none** (no ASC app, no Play app) ·
Repo: **none** · Submitted: **never**.

## Exact current state — verified 2026-12-18 (bench build-out lane)

### Code
- Flutter source at `app/`: `lib/blueprint.dart` (NNCC blueprint math,
  mock allocation 75/35/22/18, ~74% line), `lib/main.dart` (home,
  practice, results, missed deck list, exam-info/disclaimer page),
  `lib/config.dart` (placeholders only — no invented ids/prices/counts;
  bankStatus now `DRAFT_SME_REVIEW_PENDING`).
- **No platform scaffolding**: no `android/` or `ios/` folder — deliberate
  off-Mac state; scaffold is a build-start step on the Mac.
- **QA fold state: FOLDED.** The QA 2026-12-17 07:55 staged patch
  (3 P1 / 14 P2 / 6 P3) is byte-identical in the live tree — md5 of
  `lib/blueprint.dart`, `lib/config.dart`, `lib/main.dart`,
  `assets/questions.json` all match `qa-loop/staged-2026-12-17-0755/`
  exactly (re-verified 2026-12-18; `git apply` correctly refuses because
  the changes are already present). No earlier record said the fold had
  landed — this line is that record.
- Re-verified on the folded tree 2026-12-18 (VM Flutter 3.50.3):
  `flutter analyze` = 1 info-only (material deprecation, same as
  baseline); `flutter test` = existing suite 6/6 PASS; QA probes
  (qa-loop/probes-2026-12-17-0755_test.dart) **48/48 PASS** on the folded
  tree (baseline was 23/48); `python3 tools/test_logic.py` = 10/10 PASS.
  Renders in `renders/` are UI mirrors, not device proof.

### Question bank — mechanical verification 2026-12-18
Tool: `tools/bank_mechanical_verify.py` → full output
`qa-loop/BANK-MECHANICAL-VERIFY-2026-12-18.json`. Bank:
`app/assets/questions.json`, bankVersion draft-0.4.0, **400 draft items**
(Clinical 200 · Technical 93 · Environment 59 · Role 48; cognitive
application 260 / comprehension 100 / knowledge 40 — inside NNCC
ranges). All 400 `original: true`, all 400 `smeReview: "pending"`.

**Machine-verified PASS (structural only — not quality claims):**
- Schema complete 400/400; IDs unique 400/400; `correctIndex` valid
  400/400; exactly 4 distinct choices 400/400; no empty
  stem/rationale/activity; no exact duplicate stems.
- Correct-answer positions exactly 100/100/100/100; length ranks
  104/101/100/95 (≈chance); blueprint + cognitive mix inside NNCC
  published ranges; formatting clean (no stray whitespace, double
  spaces, or missing terminal punctuation found); zero
  all/none-of-the-above items.
- Source citation present on 400/400 items (42 distinct sourceRef
  strings; families: MEI Core Curriculum, Kallenbach, CMS ESRD).

**What genuinely needs human SME/editor eyes — precise split:**
- **400/400 — medical accuracy.** Whether each stem's keyed answer and
  rationale are clinically correct cannot be machine-verified. This is
  the real SME core and the mock-unlock gate (approved items must meet
  75/35/22/18; current approved = 0, deficit 150).
- **400/400 — citation verification.** 0/400 carry a verified
  edition/page-level citation; 360/400 sourceRefs explicitly say
  "to verify at SME review", the other 40 name source + topic only.
  SME verifies each to edition/page/section.
- **400/400 — activity mapping normalization.** 396 distinct free-text
  activity labels (392 used exactly once) vs the 88 published NNCC
  activity statements: per-activity coverage is unverifiable as-is.
  SME/content maps every item to one of the 88.
- **131 items — residual formatting tell.** The dominant padding clause
  ("and follow up before discharge") sits on 573/1,600 choices
  (105 correct / 468 distractor); in 62 items the correct choice is the
  sole tail-carrier and in 69 the sole non-carrier, so the key is
  identifiable by formatting alone. Natural distractor rewrite owed
  (editor/SME), then re-run the audit.
- **110 items — absolutes imbalance.** only/always/never appear 134× in
  distractors vs 7× in correct choices; 110 items carry ≥1 absolute in
  a distractor. Rewrite owed in the same pass.
- **19 near-duplicate stem pairs** (Jaccard > 0.55; worst C33/C176
  0.94, E16/E46 0.86, C74/C200 0.80) — dedupe/merge decision owed;
  ≤38 items involved. Plus 1 correct-answer text shared by 2 items.

Nothing above is a quality claim: the bank is a structurally sound,
unreviewed draft. No count claim, no pass claim anywhere in UI/listing
(`[N]` placeholder held).

### Listing
- `LISTING.md` created 2026-12-18 from Gary's locked draft set
  (GARY-REVIEW-2026-12-17-0855): name `CCHT Exam Prep: Dialysis`,
  subtitle `Hemodialysis Tech Practice`, keywords 100/100
  (`technician,certification,questions,mock,clinical,nephrology,patient,care,renal,vascular`).
- GOV-SOURCE-LINK prep: disclaimer + official-source line in the full
  description (LISTING.md). Official body = NNCC; URL
  https://www.nncc-exam.org/certification (body's own domain) fetched
  live 2026-12-18 — loads and lists the CCHT credential. Console
  read-back per locale owed at submit.
- Icon: none on disk. Store frames: none (renders only).

## Console pre-staging plan (no consoles touched in this pass)
When the build-start order lands, in this order:
1. GitHub repo created (package/bundle name baked in), first commit of
   the exact folded tree + this record; commit/push continuously.
2. ASC (AppSavvy, ChromeAS on X1): create app record + bundle id
   (proposed `com.appsavvy.cchtdialysis` — PROPOSAL only, lock at
   creation), name/subtitle/keywords from LISTING.md, age rating with
   Advertising = Yes read-back.
3. Play (AppSavvy, ChromeASA): create app, title/short/full from
   LISTING.md; Play is over cap (9/3) — record creation only when GQ
   Lead orders; no release submitted from staging.
4. RevenueCat (AppSavvy project): products per pricing lock (owed);
   explicit offering + win-backs = launch gate.
5. AdMob (publisher in ChromeASA): app record + banner/interstitial
   units; app-ads.txt + linking verified before launch-ready.
6. Firebase (AppSavvy): iOS+Android apps, configs in tree, Remote
   Config defaults, Crashlytics/Analytics.
7. In-app: dedicated Sources screen (disclaimer + NNCC source block,
   same text as listing), persistence (shared_preferences), missed-deck
   re-practice, retention arming fail-closed, ATT/sandbox proof.
8. Scaffold android/ios on the Mac, icon + selling frames all form
   factors, Gary + Pixel zoom gate on the exact build, then submit only
   on a slot + GQ Lead order.

## Real remaining blockers (2026-12-18)
1. **SME review of all 400 items** (accuracy + citations + 88-activity
   map + distractor rewrite subsets above) — longest pole, unchanged;
   no lane can clear it. Mock stays locked until approved ≥ 75/35/22/18.
2. **Pricing lock** (Gary/owner): hunt framing $9.99/mo vs weekly-first
   shelf (US$5.99–11.99/wk); trial/lifetime undecided. No price in
   listing until locked.
3. **Formal account confirmation** — AppSavvy assigned by GQ Lead for
   bench purposes; Gary/owner formal lock still owed on record.
4. Build-start tail (lane, after 1–3 or in parallel on order):
   scaffold, persistence, missed-deck, Sources screen, repo, consoles/
   prod IDs, icon/frames, sandbox, zoom. None started.
5. Scope calls owed (Gary): CCHT-A/recert track in/out (BRIEF recommends
   out for v1); Spanish listing/UI-chrome yes/no.

Policy sweep note: no haram/sensitive content; medical-advice disclaimer
in listing + in-app; CCHT® is NNCC's mark — never in the title, no
"official", no affiliation claim (LISTING.md compliant).
