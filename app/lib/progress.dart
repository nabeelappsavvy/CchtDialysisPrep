/// Persistent practice progress (Gary packet 2026-12-18: persistence +
/// missed-deck re-practice is the retention core of this app).
///
/// Stored on-device only, via shared_preferences: the set of missed
/// question IDs (the re-practice deck) plus aggregate session counts.
/// No question content, no answers, nothing leaves the device.
library;

import 'package:shared_preferences/shared_preferences.dart';

import 'blueprint.dart';

class ProgressStore {
  static const String missedKey = 'ccht.missedIds.v1';
  static const String sessionsKey = 'ccht.sessionsCompleted.v1';
  static const String answeredKey = 'ccht.questionsAnswered.v1';

  final Set<String> missedIds;
  final int sessionsCompleted;
  final int questionsAnswered;

  const ProgressStore({
    this.missedIds = const {},
    this.sessionsCompleted = 0,
    this.questionsAnswered = 0,
  });

  /// Best-effort by design: progress is a study aid, never a reason
  /// for the app to fail. A storage error loads defaults / skips the
  /// write instead of throwing into the UI.
  static Future<ProgressStore> load() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      // QA 2026-12-23: per-field isolation — one drifted/corrupt
      // value loads as that field's default only; it must never wipe
      // the other fields (a string-typed counter previously discarded
      // a valid missed deck, and vice versa).
      int counter(String key) {
        try {
          final v = prefs.getInt(key) ?? 0;
          return v < 0 ? 0 : v; // QA 2026-12-21: clamp negatives
        } catch (_) {
          return 0;
        }
      }

      Set<String> deck() {
        try {
          // QA 2026-12-21: blank ids filtered. QA 2026-12-23: ids are
          // also trimmed — a padded id (' C01 ') can never resolve
          // against the bank and would phantom the home deck count.
          return (prefs.getStringList(missedKey) ?? const [])
              .map((id) => id.trim())
              .where((id) => id.isNotEmpty)
              .toSet();
        } catch (_) {
          return {};
        }
      }

      return ProgressStore(
        missedIds: deck(),
        sessionsCompleted: counter(sessionsKey),
        questionsAnswered: counter(answeredKey),
      );
    } catch (_) {
      return const ProgressStore();
    }
  }

  Future<void> save() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setStringList(missedKey, missedIds.toList()..sort());
      await prefs.setInt(sessionsKey, sessionsCompleted);
      await prefs.setInt(answeredKey, questionsAnswered);
    } catch (_) {
      // Non-fatal: the in-memory store still drives this session.
    }
  }

  /// Pure fold of one finished session into the missed deck: a question
  /// answered wrong — or not answered at all — joins the deck; a
  /// question answered correctly leaves it. IDs not in this session
  /// are untouched. This is what makes deck re-practice self-clearing.
  static Set<String> applyResults(
    Set<String> current,
    List<Question> questions,
    Map<String, int> answers,
  ) {
    final next = Set<String>.of(current);
    // QA 2026-12-21: first copy of an id wins, exactly as in
    // scoreAnswers — a question scored correct must never also be
    // filed as missed because a duplicate copy carried another key.
    final seen = <String>{};
    for (final q in questions) {
      if (!seen.add(q.id)) continue;
      if (answers[q.id] == q.correctIndex) {
        next.remove(q.id);
      } else {
        next.add(q.id);
      }
    }
    return next;
  }

  /// Record a finished session, persist, and return the updated store.
  Future<ProgressStore> recordSession({
    required List<Question> questions,
    required Map<String, int> answers,
  }) async {
    final updated = ProgressStore(
      missedIds: applyResults(missedIds, questions, answers),
      sessionsCompleted: sessionsCompleted + 1,
      // QA 2026-12-21: count only answers to this session's questions;
      // foreign keys in the map must not inflate the total.
      questionsAnswered: questionsAnswered +
          answers.keys
              .where(questions.map((q) => q.id).toSet().contains)
              .length,
    );
    await updated.save();
    return updated;
  }

  /// The missed deck, in bank order, resolved against the live bank
  /// (IDs whose questions left the bank simply drop out).
  /// QA 2026-12-23: dedupe first-wins, like every other consumer of a
  /// bank list (parseBankJson / scoreAnswers / the session builders).
  List<Question> missedQuestions(List<Question> bank) {
    final seen = <String>{};
    return [
      for (final q in bank)
        if (missedIds.contains(q.id) && seen.add(q.id)) q
    ];
  }
}
