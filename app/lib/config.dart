import 'dart:io' show Platform;

/// Bench configuration. Pricing is still a placeholder (Gary/owner lock
/// owed): no product id or price is invented in this file. AdMob IDs are
/// the production values created at the B3 console step (2026-12-18).
class AppConfig {
  /// Account LOCKED for bench purposes: AppSavvy (GQ Lead bench
  /// assignment 2026-12-18; formal Gary/owner lock still owed on
  /// record). Bundle/package locked at scaffold 2026-12-18 to the
  /// value recorded in the launch files (CONSOLE.md pre-staging plan
  /// + Gary packet proposal): com.appsavvy.cchtdialysis.
  static const String account = 'AppSavvy';
  static const String bundleId = 'com.appsavvy.cchtdialysis';

  /// RevenueCat public SDK keys (shared AppSavvy project; app entries
  /// created 2026-12-18, see tools/rc_setup_ccht.py). Products and the
  /// explicit offering are NOT created yet — they wait for the pricing
  /// lock (Gary/owner), so no paywall can sell anything in this build.
  static const String rcIosPublicKey = 'appl_iWeFRaqKTXoeqkaxMkGJLrmPISm';
  static const String rcAndroidPublicKey = 'goog_VjkoNudEnZSmtRCqPqRyvDNBwrD';

  // Prod AdMob units (pub-8563560653288486, created 2026-12-18, CONSOLE.md).
  // App IDs live in Info.plist (GADApplicationIdentifier) and
  // AndroidManifest.xml (APPLICATION_ID).
  static const _iosBanner = 'ca-app-pub-8563560653288486/1783641214';
  static const _iosInterstitial = 'ca-app-pub-8563560653288486/1042597154';
  static const _androidBanner = 'ca-app-pub-8563560653288486/2178072082';
  static const _androidInterstitial = 'ca-app-pub-8563560653288486/3094045420';
  static bool get usingTestAdIds => false;
  static String get bannerUnit => Platform.isIOS ? _iosBanner : _androidBanner;
  static String get interstitialUnit =>
      Platform.isIOS ? _iosInterstitial : _androidInterstitial;

  /// Fleet rule: interstitial cap 1 per 3 minutes, premium = zero ads.
  static const interstitialCapSeconds = 180;

  /// TODO(pricing): Gary locks price/trial/lifetime. Hunt framing was
  /// $9.99/mo vs $24.99/mo heads; shelf also shows weekly-first pricing.
  /// No price may appear in UI/listing until locked.
  static const String pricing = 'TODO_UNLOCKED';

  /// TODO(bank): target bank size + paid SME reviewer. Until the bank is
  /// built, QA-counted and SME-reviewed, listing copy keeps an [N]
  /// placeholder and the app labels its draft bank as draft.
  static const String bankStatus = 'DRAFT_SME_REVIEW_PENDING';

  static const String disclaimer =
      'Independent study tool. Not affiliated with or endorsed by the '
      'Nephrology Nursing Certification Commission (NNCC). CCHT is a '
      'certification mark of NNCC. Practice questions are original and do '
      'not reproduce exam content. No pass is guaranteed. This app is not '
      'medical or professional advice; always follow your facility '
      'protocols and RN/provider direction.';

  /// GOV-SOURCE-LINK GATE — official source (the certifying body's own
  /// domain; verified live 2026-12-18, page lists the CCHT credential).
  static const String officialSourceName =
      'Nephrology Nursing Certification Commission (NNCC)';
  static const String officialSourceUrl =
      'https://www.nncc-exam.org/certification';

  /// The exact GOV block carried by the store listing (LISTING.md) and
  /// the in-app Sources screen — one text, both halves of the gate.
  static const String sourcesBlock =
      'CCHT Exam Prep: Dialysis is an independent study tool. It is not '
      'affiliated with, endorsed by, or authorized by the Nephrology '
      'Nursing Certification Commission (NNCC) or C-NET. CCHT® is a '
      'registered mark of NNCC. No licence or exam pass is guaranteed '
      'by using this app. Content is for exam study only and is not '
      'medical or professional advice.\n\n'
      'Official source: Nephrology Nursing Certification Commission '
      '(NNCC) — CCHT certification: '
      'https://www.nncc-exam.org/certification';
}
