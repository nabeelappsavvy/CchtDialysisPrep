# CCHT Dialysis Exam Prep — CONSOLE / state record

App: CCHT Exam Prep: Dialysis · Account: **AppSavvy** (GQ Lead bench
assignment 2026-12-18; the launch files had it unassigned — formal
account + pricing lock still owed from Gary/owner) · Bundle/package:
**com.appsavvy.cchtdialysis** (locked at scaffold 2026-12-18 — the
value recorded in this file's pre-staging plan + the Gary packet;
see the build-start section below) · Store records: **none yet**
(ASC bundle ID created; app record specced as B1 below) · Repo:
**github.com/nabeelappsavvy/CchtDialysisPrep** · Submitted: **never**.

## Exact current state — verified 2026-12-18 (bench build-out lane)

### Code
- Flutter source at `app/`: `lib/blueprint.dart` (NNCC blueprint math,
  mock allocation 75/35/22/18, ~74% line), `lib/main.dart` (home,
  practice, results, missed deck list, exam-info/disclaimer page),
  `lib/config.dart` (placeholders only — no invented ids/prices/counts;
  bankStatus now `DRAFT_SME_REVIEW_PENDING`).
- **Platform scaffolding**: none at the time of the fold verification
  below; ADDED 2026-12-18 by the build-start lane (see the EXECUTED
  section) — `android/` + `ios/` now exist, package
  com.appsavvy.cchtdialysis.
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

## Console pre-staging plan (written pre-build-start; execution state
## is in the EXECUTED 2026-12-18 section below — steps 1, 7 partial
## and the API halves of 2/4 are done, the rest is specced as B1–B4)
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

## Build-start tail — EXECUTED 2026-12-18 (Gary EXECUTE packet 10:55)

Done by this lane, in the packet's order. All commits pushed,
ls-remote verified (repo `nabeelappsavvy/CchtDialysisPrep`).

1. **Scaffold DONE.** `flutter create --platforms=ios,android
   --org com.appsavvy` around the exact folded tree (VM Flutter
   3.50.3). Folded files byte-identical after scaffold (md5 vs the
   pre-scaffold snapshot in `backup-prescaffold-2026-12-18/`).
   Package/bundle: the launch files record `com.appsavvy.cchtdialysis`
   (pre-staging plan below + Gary packet, as a proposal) — that
   recorded value was LOCKED and used everywhere (Android
   namespace + applicationId + MainActivity package, iOS
   PRODUCT_BUNDLE_IDENTIFIER ×3 + RunnerTests). Launcher labels
   "CCHT Prep". Scaffold defect found + fixed: flutter create
   overwrote `test/widget_test.dart` with the template counter test —
   replaced with a real home smoke test (bank loads, draft banner,
   mock locked). Commit `d1bf489`, tag `v0.1.0+1-scaffold.20261218`.
2. **Repo DONE.** Created via the signed-in ChromeASA GitHub session
   (own tab, closed after; tools/gh_create_repo.mjs), first commit =
   the exact folded tree + scaffold, pushed via the account key over
   ssh.github.com:443, ls-remote = local HEAD at every step.
3. **Sources screen DONE — GOV gate in-app half PASS.** New
   SourcesScreen carrying `AppConfig.sourcesBlock` = the listing's
   exact block (NNCC disclaimer + https://www.nncc-exam.org/
   certification), entry points on Home + Exam Info, tappable link
   (url_launcher) with copyable fallback. Scanner re-run on
   LISTING.md + the extracted in-app block
   (qa-loop/gov-inapp-block-2026-12-18.txt via
   tools/gov_inapp_check.py): **2/2 PASS, exit 0**. Unit test pins
   the block. Store-half console read-back still owed at submit.
   Commit `df5f070`.
4. **Persistence + missed-deck DONE.** lib/progress.dart
   (shared_preferences): missed-ID deck + session counts, pure fold
   (wrong/unanswered join, correct clears), best-effort never-throws
   storage; Home shows the deck with live count and re-practice
   entry; every finished session records. App suite 12/12, QA
   probes 48/48, analyze 1 info-only. Defect caught by the probes
   on the first cut (results navigation awaited storage) — fixed
   fire-and-forget, recorded in commit `8976b13`. Retention/push
   stays NOT armed (no notification plugin or entitlement signal
   in a pre-console build) — arm fail-closed at launch build.
5. **Consoles — API items DONE, browser items specced (below).**
   - ASC bundle ID CREATED via API (acct1 key): **HHA45X2S29**,
     com.appsavvy.cchtdialysis, UNIVERSAL, seedId 4X5L28KLL3.
     Script tools/asc_bundleid_ccht.py. App-record lookup = 0.
   - RevenueCat app entries CREATED via API (shared AppSavvy
     project projc51ffe9f): App Store app **app1c5ab7bd8a**, Play
     app **appe4a7426c3b**; public SDK keys written into
     app/lib/config.dart (iOS appl_ sha256[:12] 52e2523c1bf1;
     Android goog_ sha256[:12] 6481489b66ad). Script
     tools/rc_setup_ccht.py. Products/offering NOT created —
     pricing lock owed (no invented product IDs/durations).
   - ChromeASA was busy with another lane's live session this run
     and the fleet rule is serial on that profile, so Firebase,
     AdMob and the ASC record were NOT forced — they are specced
     exactly below (B1–B4), JFT-style.
6. **Icon + frames DONE (staged).** store-assets/icon-1024.png
   (flat teal, white droplet + clinical cross; no flag, no NNCC
   mark) + 15 selling frames (ASC 6.9" + 13" iPad; Play phone +
   7" + 10") from tools/build_store_assets.py — headline treatment,
   no Pro/paywall/ads, no count/pass claims. TWO honest caveats:
   (a) frames are composed from the UI renders, not device captures
   of the exact build — recapture + Gary/Pixel 100%+ zoom gate on
   the exact launch build is still owed; (b) the home render shows
   the app's own draft-bank banner (the current build honestly
   displays it); launch frames are recaptured post-SME when the
   banner is gone by design.

### Browser-lane requirements (exact specs; API lane above is done)
- B1. ASC app record — ChromeAS on X1 (AppSavvy ASC profile, lock
  protocol): App Store Connect > Apps > + > New App: name "CCHT
  Exam Prep: Dialysis", primary locale en-US, bundle
  com.appsavvy.cchtdialysis (id HHA45X2S29), SKU CCHTDIALYSIS,
  Full Access. Once the record exists, ALL remaining ASC steps are
  API-completable (acct1 asc.py): appInfo en-US name + subtitle
  "Hemodialysis Tech Practice", primary category EDUCATION, age
  rating with Advertising=YES read-back recorded, FREE app price
  schedule, version 1.0.0 en-US localization pasted from
  LISTING.md (full description incl. the NNCC official-source line,
  keywords = the 100/100 Gary set, support URL
  https://appsavvy.ca/) WITH scanner exit 0 on the ASC text +
  read-back; privacy labels (Advertising YES — Identifiers/Device
  ID, Analytics YES, Purchases YES, tracking YES); availability
  175 territories; screenshots from store-assets/screenshots/ +
  icon-1024. Subscription group "Premium" + IAPs ONLY after the
  pricing lock lands (product IDs/durations come from that lock —
  do not invent); IAP review screenshot from the exact paywall at
  that point. Follow-on: attach the fleet ASC subscription key to
  RC app app1c5ab7bd8a → subscription_key_configured=true read-back;
  create the RC products + explicit offering `ccht premium` +
  win-back on the annual product (ASC-side) per the pricing lock.
- B2. Firebase — ChromeASA on X1 (AppSavvy Google profile, CDP
  9242, lock protocol): register the iOS app (bundle
  com.appsavvy.cchtdialysis) + Android app (same package) in the
  SHARED project appsavvy-fleet-4 (HSK + B1 + JFT pattern);
  GoogleService-Info.plist → app/ios/Runner/, google-services.json
  → app/android/app/ (google-services gradle wiring per the HSK/B1
  sibling trees), Crashlytics on. Remote Config: publish fleet
  defaults ONLY if absent; never change HSK/B1/JFT parameters.
- B3. AdMob — ChromeASA on X1, ONLY when the ChromeASA lock is
  free (serial, never concurrent; do NOT mint a new account):
  under publisher pub-8563560653288486 create the iOS app record
  "CCHT Exam Prep: Dialysis" (bundle com.appsavvy.cchtdialysis,
  not-yet-listed flow) + adaptive banner unit + interstitial unit
  + UMP/GDPR message (fleet pattern, privacy URL
  https://appsavvy.ca/privacy.html), and the Android app record +
  banner + interstitial in the same visit. Return app IDs + unit
  IDs for the swap: add google_mobile_ads, Info.plist
  GADApplicationIdentifier, AndroidManifest APPLICATION_ID,
  config.dart ad constants, usingTestAdIds=false. After the swap:
  Asset Guard registry refresh + fleet re-scan exit 0 (same run).
- B4. Play app record — ChromeASA (Play Console, AppSavvy): create
  the app (en-US, Education, ads YES, free) when Play proceeds;
  Play is over cap (9/3) so iOS leads. Data safety per the B1
  privacy labels.

### State after this lane (2026-12-18)
STRICT-READY MINUS SME: everything a lane can do without the SME
review, the pricing lock, or a free ChromeASA/ChromeAS window is
done and pushed. Remaining blockers are the list below (SME #1,
pricing #2, formal account lock #3, browser items B1–B4, and the
Mac pass: sandbox purchase/restore + ATT + exact-build zoom).
**Do NOT submit; mock stays locked (approved = 0).**

## Real remaining blockers (2026-12-18)
1. **SME review of all 400 items** (accuracy + citations + 88-activity
   map + distractor rewrite subsets above) — longest pole, unchanged;
   no lane can clear it. Mock stays locked until approved ≥ 75/35/22/18.
2. **Pricing lock** (Gary/owner): hunt framing $9.99/mo vs weekly-first
   shelf (US$5.99–11.99/wk); trial/lifetime undecided. No price in
   listing until locked.
3. **Formal account confirmation** — AppSavvy assigned by GQ Lead for
   bench purposes; Gary/owner formal lock still owed on record.
4. Build-start tail — EXECUTED 2026-12-18 (section above): scaffold,
   persistence, missed-deck, Sources screen, repo, ASC bundle ID, RC
   app entries, icon/frames all DONE + pushed. Still owed from the
   tail: browser items B1–B4 (ASC record, Firebase, AdMob, Play
   record), RC products/offering (waits on #2), sandbox + ATT +
   exact-build zoom (Mac pass, with the launch build).
5. Scope calls owed (Gary): CCHT-A/recert track in/out (BRIEF recommends
   out for v1); Spanish listing/UI-chrome yes/no.

Policy sweep note: no haram/sensitive content; medical-advice disclaimer
in listing + in-app; CCHT® is NNCC's mark — never in the title, no
"official", no affiliation claim (LISTING.md compliant).
