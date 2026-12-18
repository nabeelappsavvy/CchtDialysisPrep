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
      return ProgressStore(
        missedIds: (prefs.getStringList(missedKey) ?? const []).toSet(),
        sessionsCompleted: prefs.getInt(sessionsKey) ?? 0,
        questionsAnswered: prefs.getInt(answeredKey) ?? 0,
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
    for (final q in questions) {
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
      questionsAnswered: questionsAnswered + answers.length,
    );
    await updated.save();
    return updated;
  }

  /// The missed deck, in bank order, resolved against the live bank
  /// (IDs whose questions left the bank simply drop out).
  List<Question> missedQuestions(List<Question> bank) =>
      bank.where((q) => missedIds.contains(q.id)).toList();
}
