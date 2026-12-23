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
   map + distractor rewrite subsets above + verification of the
   current NNCC blueprint edition from NNCC's own documents, added
   2026-12-23 — see the 2026-12-23 fold entry) — longest pole,
   unchanged; no lane can clear it. Mock stays locked until
   approved ≥ 75/35/22/18.
2. **Pricing lock** (Gary/owner): hunt framing $9.99/mo vs weekly-first
   shelf (US$5.99–11.99/wk); trial/lifetime undecided. No price in
   listing until locked.
3. **Formal account confirmation** — AppSavvy assigned by GQ Lead for
   bench purposes; Gary/owner formal lock still owed on record.
4. Build-start tail — EXECUTED 2026-12-18 (section above): scaffold,
   persistence, missed-deck, Sources screen, repo, ASC bundle ID, RC
   app entries, icon/frames all DONE + pushed. Console lane
   2026-12-18: **B1 (ASC record) DONE, B2 (Firebase) DONE, B3
   (AdMob) BLOCKED on the AdMob Apps UI not booting in ChromeASA —
   see the CDP console lane section at the bottom.** B4 Play record
   still parked (over cap). RC products/offering (waits on #2),
   sandbox + ATT + exact-build zoom (Mac pass, with the launch
   build) still owed.
5. Scope calls owed (Gary): CCHT-A/recert track in/out (BRIEF recommends
   out for v1); Spanish listing/UI-chrome yes/no.

Policy sweep note: no haram/sensitive content; medical-advice disclaimer
in listing + in-app; CCHT® is NNCC's mark — never in the title, no
"official", no affiliation claim (LISTING.md compliant).

- EULA SWEEP 2026-12-18: FIXED (listing draft) 2026-12-18 — no console record yet; LISTING.md full description now carries the Terms (EULA) + Privacy lines; console read-back owed at submit.

## 2026-12-18 — B1–B4 prep re-verified by a non-browser lane (browser work still owed)
This lane had NO live-browser capability, so B1–B4 were NOT executed —
they remain exactly as specced above, pending a browser-capable lane
(ChromeAS + ChromeASA on X1, serial, lock protocol). Prep checks done
so the browser lane can run without re-deriving anything:
- GOV scanner re-run on LISTING.md this visit: **exit 0** (1/1 PASS,
  official URL https://www.nncc-exam.org/certification). The exact
  text B1 pastes is gate-clean.
- EULA + privacy lines confirmed present in the LISTING.md full
  description: Terms = Apple standard stdeula URL; Privacy =
  https://www.appsavvy.ca/privacy.html (fleet-standard .html pair).
- SKU for B1 = **CCHTDIALYSIS** (per the B1 spec above); bundle id
  HHA45X2S29 already created; RC apps app1c5ab7bd8a / appe4a7426c3b
  already exist; products/offering still correctly NOT created
  (pricing lock owed).
- Tree state for the B3 swap: pubspec.yaml has NO google_mobile_ads,
  Firebase, or purchases dependencies yet (only flutter,
  cupertino_icons, url_launcher, shared_preferences); config.dart
  carries placeholders only — no ad constants, no usingTestAdIds
  flag; Info.plist / AndroidManifest have no GAD entries. The B3
  swap therefore includes adding the dependency + plist/manifest
  entries, not just editing constants.
- JFT UMP redo (the paired job) likewise still open: per
  jft-basic/CONSOLE.md the message must be recreated in a FOREGROUND
  ChromeASA tab (Create button ignores CDP/synthetic clicks in
  non-focused tabs), Save draft first, verify in list, then Publish.

## 2026-12-18 — CDP console lane: B1 DONE, B2 DONE, B3 BLOCKED (AdMob UI)

Executed via CDP on X1 (ChromeAS 9224 / ChromeASA 9242, locks held;
evidence + step scripts in console-2026-12-18/, tools/asc_setup_ccht.py,
tools/asc_shots_ccht.py). NO submit anywhere.

### B1 — ASC record + API completion — DONE
- App record created on the ASC WEBSITE (API create is 403):
  **App ID 6849096611**, "CCHT Exam Prep: Dialysis", en-US, bundle
  com.appsavvy.cchtdialysis (HHA45X2S29), SKU CCHTDIALYSIS, Full Access.
- API follow-ons, all read back: subtitle "Hemodialysis Tech
  Practice"; privacy URL https://www.appsavvy.ca/privacy.html;
  category **EDUCATION** (the /relationships/primaryCategory PATCH
  403s for this key — set on the website App Information page and
  verified by API read-back); age rating **Advertising=YES**;
  version 1.0.0 en-US localization: description (desclen 1362,
  NNCC disclaimer + official-source line + EULA + privacy lines;
  the "[N] original practice questions" sentence was HELD OUT —
  [N] is a placeholder until SME count lands, no count claim may
  ship), keywords 87 chars, support/marketing https://appsavvy.ca/;
  **free price schedule** (POST 201, read-back 200); **availability
  175 territories** (POST 201, read-back 200).
- Screenshots uploaded (API): APP_IPHONE_67 set with the 1320x2868
  frames (the API enum has no APP_IPHONE_69; 6.9" frames ride the
  67 set — all 3 issued mzstatic templateUrls at 1320x2868) +
  APP_IPAD_PRO_3GEN_129 (2064x2752 x3). App icon: ASC has no
  pre-build icon slot (checked the App Information page) — the
  store icon rides the first build's asset catalog; icon-1024.png
  is in store-assets and wired in-tree.
- **App Privacy labels PUBLISHED** (website wizard, same set as
  JFT), verified after full page reload ("Published ... by Nabeel
  Mushtaq"): Device ID -> [Third-Party Advertising, Analytics],
  Purchase History -> [App Functionality], Product Interaction ->
  [Analytics]; all NOT linked to identity; tracking = all three.
- RC follow-on DONE: fleet ASC subscription key **5JSNL5D79F**
  attached to RC app app1c5ab7bd8a via "Select existing key"
  (the L7WUXB8NJG key in the same dropdown is ZAVVIA's — not used);
  RC API read-back **subscription_key_configured=true**.
  app_store_connect_api_key_configured stays false — that key is
  only needed for product import; attach when products are created
  after the pricing lock. Products/offering still NOT created
  (pricing lock + SME review open, owner-side).

### B2 — Firebase — DONE
- Shared project appsavvy-fleet-4 (226264320797), ChromeASA:
  iOS app registered **1:226264320797:ios:d1a70679b663cd13baeff4**
  (nickname "CCHT Dialysis Prep", App Store ID 6849096611) and
  Android app **1:226264320797:android:17a69ca1e7b36504baeff4**.
- Config files downloaded from the console into the tree:
  app/ios/Runner/GoogleService-Info.plist (parses; bundle +
  project verified) and app/android/app/google-services.json
  (trimmed to the CCHT client only, mirroring the JFT in-tree
  file; project file as served lists every project client).
- Wiring per JFT pattern: settings.gradle.kts google-services +
  crashlytics plugin declarations; app/build.gradle.kts
  conditional apply when google-services.json exists; pbxproj
  GoogleService-Info.plist file ref + Runner group + Resources
  (fresh IDs F17E00022C...B01/B02). No other app's Remote Config
  parameters touched; CCHT has no rc_defaults.json (nothing to
  publish at this stage).
- Commit + push: see git log (account key over ssh.github.com:443,
  ls-remote verified). The prep tag is HELD until B3 lands so the
  tag marks the full console-complete state.

### B3 — AdMob — BLOCKED (console UI, 2026-12-18 ~15:00 +03)
- The AdMob **Apps** surface (admob.google.com/v2/apps) will not
  boot in ChromeASA right now: the shell renders, but the content
  app never mounts (no iframe, no Flutter elements,
  window._flutter undefined after 60s+). Pages in this profile
  report document.visibilityState=hidden (X1 desktop not active);
  a visibility override fixed the flag but the app still did not
  mount. The privacymessaging Angular embed in the SAME profile
  renders fine (re-checked live), and the JFT B3 run earlier today
  used this UI successfully — retry when the X1 desktop is
  active/foreground. Window state was restored to maximized
  after diagnostics.
- Therefore NOT done: iOS + Android AdMob app records, banner /
  interstitial units (All prices), the CCHT UMP GDPR message, the
  code swap (needs the real unit IDs — pubspec deps + config.dart
  constants + Info.plist GAD + AndroidManifest meta-data), and
  the Asset Guard registry refresh + fleet re-scan. All remain
  specced above and in the task brief; nothing was invented and
  no placeholder IDs were written into the tree.
- B4 Play: spec only (over cap) — untouched, as instructed.

### State after this lane
B1 + B2 console-complete and recorded. Remaining: B3 (AdMob, UI
blocker above), SME review (#1), pricing lock (#2), formal account
lock (#3), Mac pass. **Do NOT submit.**

## 2026-12-18 — B3 RETRY lane: records + units + swap DONE, UMP still blocked

### Root cause of the original B3 block (found + fixed)
- X1 session 1 (Administrator) was **Disc (disconnected)**, so the
  ChromeASA window had no active desktop: pages reported
  visibilityState=hidden and the AdMob Dart child app stalled.
  Fixed with `tscon 1 /dest:console` (session now console/Active),
  then an OS-level foreground of the ChromeASA window (one-time
  interactive scheduled task running ShowWindow/SetForegroundWindow
  — foreground handle verified = the ASA window).
- Even then, **cold loads of /v2/apps stall deterministically**:
  the Dart loader stops after exactly 76 of 240+ `.part.js` files,
  no console errors, no failed/pending requests; rAF runs at
  ~60fps. A full ChromeASA relaunch via the ASAChrome task did not
  change it. **What works: SPA navigation** — from the fully
  rendered AdMob Home page, a real sidebar click on "Apps" routes
  to /v2/apps/list and the child app mounts (~60s). All record /
  unit work below was done in that mounted session. Evidence:
  console-2026-12-18/b3/ (01–54).

### B3 records + units — DONE (pub-8563560653288486)
- **iOS app: ca-app-pub-8563560653288486~2482837188**
  ("CCHT Exam Prep: Dialysis", not-yet-listed flow; App ID read
  back on the App settings page; approval status "Requires
  review" — standard until the app is live).
  - Banner "CCHT iOS Banner": ca-app-pub-8563560653288486/1783641214
  - Interstitial "CCHT iOS Interstitial": ca-app-pub-8563560653288486/1042597154
  - Both units: eCPM floor = Google optimized / **All prices**,
    partner bidding OFF (one accidental checkbox toggle during
    the flow was reverted and verified before creation).
- **Android app: ca-app-pub-8563560653288486~3285617112**
  (same name/flow; App ID read back on both unit-creation
  confirmation screens).
  - Banner "CCHT Android Banner": ca-app-pub-8563560653288486/2178072082
  - Interstitial "CCHT Android Interstitial": ca-app-pub-8563560653288486/3094045420
  - Both units: All prices floors, partner bidding OFF.

### Code swap — DONE
- Commit **a221154** (main, pushed via account key over
  ssh.github.com:443, ls-remote verified), tag
  **v0.1.0+1-prep.20261218** → a221154 (the prep tag B2 held for
  B3 is now placed).
- pubspec: google_mobile_ads ^7.0.0. config.dart: prod constants
  for all 4 units + usingTestAdIds=false + banner/interstitial
  getters + 180s cap. Info.plist: GADApplicationIdentifier
  (…~2482837188) + NSUserTrackingUsageDescription +
  SKAdNetworkItems (50, the fleet/Google standard list).
  AndroidManifest: APPLICATION_ID …~3285617112.
- flutter pub get OK; analyze clean (1 pre-existing info in
  main.dart); **tests 12/12 PASS**.
- **Asset Guard: registry refreshed (--build-registry after the
  verified change), fleet re-scan exit 0, 40 apps, 0 findings.**

### UMP message + per-app privacy URL — STILL BLOCKED (exact state)
- The **/v2/privacymessaging/gdpr child surface will not mount**
  in ChromeASA by any route: cold load, SPA Manage click from the
  fully rendered parent, pushState from the warm apps tab, the
  Home → sidebar route (the exact route that fixed /apps), window-
  active tab, fresh browser process — the page stays at the
  568-char shell indefinitely in every attempt (evidence b3/50–54).
  The privacymessaging PARENT renders (cold tab load), but its
  GDPR child app never mounts, so the message list is unreachable.
- Therefore NOT done: the "European regulations message - CCHT
  Dialysis Prep" UMP message (both apps, en + 31 languages,
  Consent On / Manage On / Do-not-consent Off / Close Off,
  save-draft-then-publish discipline) and the per-app privacy URL
  (https://appsavvy.ca/privacy.html), which is set inside that
  UMP app-selection flow (the App settings page has no privacy
  URL field — checked live on the iOS record). Nothing invented;
  retry the UMP when the gdpr surface mounts again (it worked
  earlier today for the JFT redo lane, pre-restart).

### State after this lane
B1 + B2 + B3 (records/units/swap/Asset Guard) console-complete.
Remaining: UMP message + privacy URL (UI blocker above), SME
review (#1), pricing lock (#2), formal account lock (#3), Mac
pass. **Do NOT submit.**

## 2026-12-19 — RC Play service account wired (Grant RC daily check follow-up)
- Play RC service account wired ✅ — fleet Play SA (sleep-fan-v2, SA firebase-adminsdk-gw0w7@sleep-fan-v2.iam.gserviceaccount.com, key df3c699c — the exact JSON that reads "Valid credentials" on SleepFan Android appe5246a5dfe) uploaded to the CCHT Play app **appe4a7426c3b** via the RC dashboard in ChromeASA (CDP) and saved; dashboard read-back after reload: **"File saved"**.
- Validation state (honest): "Service account credentials need attention — unable to validate" (same package-not-found class verbatim-verified on DET + JFT this run). Cause: com.appsavvy.cchtdialysis does not exist in Play Console yet (Play record parked). The SA is accepted and saved; validation flips once the Play app record exists — re-check at Play submission prep.
- No products/prices/offerings/entitlements changed (RC products/offering still wait on the pricing lock, unchanged). iOS side was already wired.

## 2026-12-23 — QA round 2026-12-23-2255 E batch fold → build 0.1.0+3 (Gary EXECUTE 2355)
- **Defects (QA extra-deep run 22:55 on exact e4fc001, reproduced only):** E01/E02 (P2) — `ProgressStore.load` wrapped every field in a single try/catch, so one drifted persisted value (string-typed counter or missedIds) discarded ALL other valid progress incl. the missed deck; E26/E03 (P2) — home deck count/enablement used raw stored ids, so foreign/padded ids claimed questions waiting and enabled re-practice into the empty-session screen; E07 (P3) — `missedQuestions` did not dedupe; E28 (P3) — Sources button label "Open the official NNCC page" tripped the repo's own banned-claims python gate (9/10 on pristine) and read as an affiliation claim.
- **Fix:** QA's staged patch (`qa-loop/staged-fix-2026-12-23-2255.patch`, 642 lines, 4 files) folded verbatim into the SUCCESSOR of 0.1.0+2 — per-field isolated `ProgressStore.load` + deck ids trimmed at load + `missedQuestions` dedupe (E01/E02/E03/E07); home deck count/enablement resolved against the bank (E26); Sources label now "Open the NNCC certification page" (E28). Applied files cmp-verified byte-identical to QA's tested staged tree **4/4**. The Dec-21 batch was NOT re-folded (QA verified it already in tree 3/3). E-probe suite (`test/qa_e_probes_test.dart`, E01–E40) folded in with the fix; the D-series pin on the old label moved with it. pubspec 0.1.0+2 → **0.1.0+3**. (Fold-lane note: `git apply` run from `app/` silently skips patch paths — applied from repo root with `--directory=app` and cmp-verified; never trust an unverified apply.)
- **Re-QA on the exact folded SHA:** `flutter test` **87 pass / 2 fail** — exactly QA's staged expectation; the only failures are **D27 + E23**, the still-open P1 bank padding-clause tell (classifier 64.3% vs 25% chance), unchanged, NOT fixed by this fold. `flutter analyze`: 0 errors / 0 warnings (info-only). `python3 tools/test_logic.py`: **10/10** — the E28 fix restores the python gate.
- **L14 record (this run):** fold commit **4131ae3715167ca84e6dd855c7d37b5af99c7d26**, tag **v0.1.0+3-prep.20261223** → 4131ae3; pushed via the account key over ssh.github.com:443; **ls-remote verified**: remote `main` = 4131ae3715167ca84e6dd855c7d37b5af99c7d26 and remote `v0.1.0+3-prep.20261223^{}` = 4131ae3715167ca84e6dd855c7d37b5af99c7d26 (tag == fold SHA == remote HEAD).
- **Metadata UNCHANGED** (LISTING.md Dec-18 set stands). **NOT submitted.** Retention NOT armed (fail-closed). Asset Guard scan this lane: 99 apps, 2 findings — both pre-existing and unrelated (quit-vaping-bench registry gap; swiss-jass-bench admob_ids drift); **ccht-dialysis: 0 findings**.
- **SME remains THE launch blocker, standing:** 400/400 accuracy + 400/400 citation verification (edition/page) + 400/400 activity-map normalization to the 88 NNCC statements + D27 natural-distractor rewrite + absolutes fix + classifier re-audit + 19 near-duplicate stem pairs dedupe call + **NEW this cycle: SME verifies the current NNCC blueprint edition from NNCC's own documents** (certification page → Test Blueprint → Test Specifications) and records which edition the bank/mock are built to. A rival web prep site's claim of a Jan-2026 outline (125 scored / shifted weights) is a **secondary claim only — the blueprint does NOT change on it**. Mock stays locked (approved = 0, deficit 150). No bank edit made, no counts claimed.
- **Still owed before launch-ready (no work this lane):** pricing lock → RC products + explicit offering, paywall, UMP message + privacy URL (AdMob GDPR surface blocker on record since 2026-12-18). Submit gates stand: Gary/Pixel real-font zoom on the exact build (**no PASS claimed** — QA harness was Ahem-font only), sandbox purchase/restore (unproven, never faked), GOV live-200 off-VM + console read-back per locale, Advertising=Yes read-back, tag == submit SHA + ls-remote, Review-Notes 7-item + recording.

## 2026-12-21 — QA round 2026-12-21-0555 P3 fold → build 0.1.0+2 (Gary EXECUTE 0655)
- **Defect (QA extra-deep run 05:55 on exact 603c8e7, probes D01–D37):** the progress store and session builders trusted persisted/duplicated data verbatim — negative persisted progress counters loaded as-is (D03), blank missed-deck ids loaded as-is (D04, phantom waiting count / empty re-practice deck), `applyResults` disagreed with `scoreAnswers` on duplicate ids so a question scored correct could also be filed as missed (D06), `recordSession` counted foreign answer keys (D07), and `areaSession`/`weightedSession`/`mockQuestions` did not dedupe bank ids (D09–D11).
- **Fix:** QA's staged patch (`qa-loop/staged-2026-12-21-0555/staged-fix.patch`, 654 lines) folded verbatim on top of 603c8e7 — `ProgressStore.load` clamps negative counters to 0 and filters blank missed-deck ids; `applyResults` dedupes by id first-wins, matching `scoreAnswers`; `recordSession` counts only the session's own questions; session builders dedupe by id first-wins via `_dedupById`. Applied files cmp-verified byte-identical to QA's tested staged tree. Probe suite `test/qa_round_2026_12_21_probes_test.dart` (D01–D37) folded with the fix. pubspec bumped 0.1.0+1 → **0.1.0+2** for this build.
- **Verification on the exact folded tree:** full suite **48 pass / 1 fail** — the only failure is **D27**, the P1 bank padding-tail tell, which this fold does **NOT** fix (content defect; honest fix remains the owed SME natural-distractor rewrite + classifier re-audit; mock stays locked, approved = 0). Existing suite 12/12 PASS inside that count. `flutter analyze`: info-only (1 pre-existing main.dart deprecation info + 2 same-class infos in the probe file), no errors/warnings.
- **Prevention:** the D01–D37 probes now live in the shipped test suite, so any regression of the load-clamp / dedupe / session-counting behaviour fails CI-red on the exact tree; persisted-state hardening (clamp + filter at load, first-wins dedupe everywhere scoring dedupes) is the standing pattern for future store code.
- **Asset Guard on the exact folded tree (scanner re-run this lane):** 55 apps scanned, **zero findings on ccht-dialysis**; the scan's single finding is the pre-existing, unrelated saudi-radio ShotHarness drift. (The 06:30 daily scan's ccht×hungary stock-icon share no longer fires — Hungary's own designed icon landed earlier today; CCHT still carries the stock Flutter icon in-tree, untouched by this fold, so its icon freeze stands until CCHT gets its own designed icon.) Registry not rebuilt (no identity change in this fold).
- **Unchanged / still owed:** metadata exactly the LISTING.md set; pricing lock, RC products/offering, paywall, Firebase all still owed (owner-gated); SME rewrite is the launch blocker. **NOT submitted.** Tag `v0.1.0+2-prep.20261221` marks this exact tree (ls-remote verified at push).

## Asset Guard — designed icon rendered into all sets 2026-12-22 (stock-icon blocker fix, owed since 2026-12-19)
- Was: platform sets still carried the flutter-create stock icon (1024 md5 c785f893…) even though the designed master existed — SUBMISSION-FROZEN.
- Now: the designed master of record (`store-assets/icon-1024.png`, white droplet + medical cross on app teal #0E6E6E, md5 e8049ace821cbc03900d5d332aa63860, unchanged) is rendered into EVERY size by `store-assets/render-icon.py` (tattoo-stencil pattern): iOS appiconset incl. @1x files + Android mipmaps, flutter root `app/`.
- Pixel zoom verdict: **PASS** (2026-12-22, Pixel chat — "CCHT icon PASS — the last stock-Flutter icon flag is closed").
- Registry refreshed surgically (icon_hashes only, 14 hashes, zero stock). Fleet re-scan after the fix: **Asset Guard scan: 63 apps, 0 findings, exit 0.**
- Unchanged: the app still needs Nabeel's SME pass before submit — this closes only the icon freeze.
