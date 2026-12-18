/// Bench configuration. Every account/pricing value is a TODO placeholder:
/// no bundle id, ad unit, product id or price is invented in this pass.
class AppConfig {
  /// TODO(account): Gary/owner assigns AppSavvy or Airtech (unassigned on
  /// record 2026-12-17). Bundle id, RevenueCat, AdMob and Firebase projects
  /// follow that decision. Zavvia is games-only.
  static const String account = 'TODO_UNASSIGNED';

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
}
