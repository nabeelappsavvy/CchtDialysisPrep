# CCHT Dialysis — build brief (off-Mac bench prep, 2026-12-17)

Status: **BENCH PREP ONLY.** No Mac, no consoles, no submit, no repo created
in this pass. Packet: `TEARDOWN.md` (competitor/ASO/truth) in this folder.

## Exact concept from Gary queue / launch files

- **CCHT Dialysis, Gary score 82** — `~/workspace/apps/LAUNCH-LIST-SOURCE-OF-TRUTH-2026-12-14.md`
  next-queue order: …Seizure Tracker 83 · Oraciones Católicas 83 ·
  **CCHT Dialysis 82** · Frases e Imágenes 82 · Quit Vaping 82 (Jan)…
  Same line in the daily-checklist cron body and
  `~/workspace/apps/spanish-dmv/pixel-audit-2026-12-15/fleet-queue.md` §6.
- Origin: approved 2026-12-13 among eight exam apps (own-first order:
  Examen Civique 84, **CCHT Dialysis Tech 82**, TCF Canada 80, CNOR 76,
  CEN 75, CST 72, VTNE 71, Water Operator 70). Source hunt:
  `~/workspace/apps/idea-hunts/2026-12-13-testpreppractice-portfolio.md`
  ("best find", queue ~65%).
- **Account: NOT assigned on record.** No AppSavvy/Airtech assignment found in
  launch list, pipeline file, hunt, or memory — decision owed (below).
  Zavvia is games-only, so it is AppSavvy or Airtech.
- No pre-existing folder/spec/bundle for this app before this packet
  (checked `~/workspace/apps/` 2026-12-17).

## What it is (truth packet summary — full detail in TEARDOWN.md)

US exam-prep app for the **Certified Clinical Hemodialysis Technician
(CCHT®)** credential, entry-level national certification for hemodialysis
patient care technicians, issued by the **Nephrology Nursing Certification
Commission (NNCC)**. Official facts only (NNCC CCHT page + blueprint +
test specifications, read 2026-12-17):

- Exam: **150 questions, 3 hours**; pass = standard score 95 ≈ **74% correct**.
- Four practice areas: **Clinical 48–52% (71–78 items), Technical 21–25%
  (32–38), Environment 13–17% (19–25), Role Responsibilities 10–14% (15–20)**.
- Cognitive levels: Knowledge 8–13%, Comprehension 23–28%,
  **Application 63–67%** — scenario-led, not recall-led.
- 88 published activity statements (Clinical 44, Technical 12,
  Environment 15, Role 17) = the content map. Do not copy NNCC text into
  questions; write original items mapped to activities.
- Eligibility (for in-app info page only): HS diploma/GED + completed
  hemodialysis technician training (classroom + supervised clinical);
  6 months / 1,000 hrs experience recommended, not required; CMS/state
  compliance. Exam fee $225 (NNCC, not ours). NNCC sells its own 50-question
  practice test for $30 / 90 days — we never claim to be it or affiliated.
- CCHT-A is a **separate advanced credential** (5 yrs / 5,000 hrs) — out of
  scope for v1 unless Gary rules otherwise; do not blur the two in listing.
- Recertification: 3-year cycle, 3,000 work hrs + 30 CE hrs (≥10 nephrology)
  per NNCC FAQ — recert audience is a possible later track, not a v1 claim.

## Hunt evidence (framing only — NOT verified demand)

From the 2026-12-13 hunt, Applyra US traffic/difficulty: iOS 55/22,
Android 63/6; heads were newcomers, Test Prep Practice LLC app #9 iOS;
hunt-estimated iOS 50–120/day, Android 80–180/day at leader #1–3;
hunt price framing **$9.99/mo vs $24.99/mo heads**.
⚠️ Standing rule: Applyra volume/difficulty/download numbers are
caution-only and never used for ASO decisions — treat the above as hunt
framing to re-verify at Gary pass, not as forecast or listing copy.

## Build spec (proposed — Gary to lock)

- **Tech:** Flutter, iOS + Android together, latest SDKs; first frame before
  heavy startup; offline-first, no account wall (competitor wedge).
- **Modes:** (1) Practice by area/activity with instant rationale;
  (2) Full mock — 150 Q / 180 min, weighted to blueprint midpoints
  (Clinical 75 · Technical 35 · Environment 22 · Role 18 = 150),
  score vs the real ~74% pass line, per-area breakdown;
  (3) Weak-area review / missed-question deck; (4) Exam-info page
  (eligibility, format, NNCC link-out, disclaimer).
- **Content gate (hard):** every question original, mapped to one of the 88
  activity statements, scenario/application-weighted (~2/3), rationale +
  source reference per item, medical-accuracy review before it counts.
  **No question-count claim anywhere until the bank is built and QA-counted**
  — listing/screenshots carry `[N]` placeholder until then. Competitor
  counts (600+–1,500+ claimed) are their claims, not our target by default.
- **Monetization (proposed, Gary/owner to lock):** free tier = daily
  practice + sample mock section; premium = full bank + full mocks + review
  deck, zero ads. Hunt framing $9.99/mo undercuts $24.99 heads; current
  shelf also shows weekly-first pricing — see TEARDOWN.md. Ads prominent/
  adaptive/preloaded in free tier per fleet standard, interstitial cap
  1/3 min, never during a timed mock. RevenueCat, win-backs = launch gate.
- **Retention:** pushes wired fail-closed (never subscribers/unknown state,
  per-user timezone, usual open hour, never overnight, measured).
- **Localization:** US exam, English-first. Device-language rule still
  applies (phone language → market language → English) for UI chrome;
  question bank stays English (exam language) unless Gary orders otherwise.
  Localized listing/screenshots decision owed — do not machine-translate
  medical questions.
- **Icon/screenshots:** clean, competitor-studied, zoom-checked; screenshots
  are sales pages (mock score vs 74% line, per-area breakdown, rationale
  quality), no Pro/paywall/ads in frames, all form factors
  (Play phone+7"+10"; ASC 6.9" iPhone + 13" iPad if iPad-supported).
- **Legal/trademark:** CCHT® is NNCC's mark. Listing + in-app disclaimer:
  independent study tool, not affiliated/endorsed by NNCC, no pass
  guarantee, not medical/professional advice. No NNCC logo, no "official",
  no copied NNCC questions/blueprint text beyond short factual references.
  Terms/Privacy/EULA in place before submit.
- **Gates before any submit (fleet standard, unchanged):** Gary ASO hard
  pass + Pixel UI PASS + hard visual gate zoom-proof (QA + Gary, smallest +
  largest form factor, longest strings), sandbox purchase/restore/ATT,
  policy sweep in CONSOLE.md, GitHub repo+SHA+tag = exact build
  (repo created at build start, commit+push continuously), age rating
  Advertising=Yes read-back, automatic release, never reset ratings.
  Slot caps (owner order 2026-12-17): AppSavvy iOS 4 / Airtech iOS 4 new
  launches in review; Play 3/3 per account; updates max 5 separate.

## Decisions owed

1. **Account** (Gary/owner): AppSavvy or Airtech? Unassigned on record;
   determines bundle, RevenueCat/AdMob/Firebase projects, slot queue.
2. **Queue timing** (GQ Lead/Gary): CCHT sits behind the 83s and the
   ready-6 bench; confirm it enters build only on refill order, or is
   pulled forward (shelf is filling with 2027-titled newcomers — see
   teardown; time-sensitive rule may apply, Gary to call).
3. **Pricing lock** (Gary): $9.99/mo hunt framing vs weekly-first shelf
   norm; trial length; lifetime yes/no. No price in listing until locked.
4. **Question-bank size + SME review** (Gary/owner): target count and who
   medically reviews items (paid SME vs internal + source-cited rationales).
   Count claim stays `[N]` until built + counted + reviewed.
5. **CCHT-A / recert tracks**: v1 exclude (recommended) or Gary wants a
   second track at launch? Blurring risks wrong-audience reviews.
6. **Localization scope**: English-only listing vs Spanish listing/UI
   (US dialysis workforce) — Gary call; questions remain English either way.
7. **Name/subtitle/keywords final** (Gary hard pass): draft in TEARDOWN.md,
   nothing locked.

## GOV-SOURCE-LINK GATE (2026-12-17) — paste into FULL description, every locale
Disclaimer paragraph (already in description above where present; keep verbatim) + official source line below must appear together in the full description of EVERY planned locale (translated, URL unchanged). FAIL = no submit. See ~/workspace/apps/GOV-SOURCE-LINK-GATE.md. Live-200 GET verify + console read-back owed at submit.

Official source: Nephrology Nursing Certification Commission (NNCC) — CCHT certification: https://www.nncc-exam.org/certification
No LISTING.md yet — this block is mandatory in the listing when created, every locale. Disclaimer must name NNCC/C-NET; CMS is the federal regulator (cms.gov) if a gov link is also wanted.
