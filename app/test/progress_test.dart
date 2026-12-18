// Persistence + missed-deck logic (Gary packet 2026-12-18, item 4).
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:ccht_dialysis/blueprint.dart';
import 'package:ccht_dialysis/progress.dart';

Question q(String id, int correct) => Question(
      id: id,
      area: Area.clinical,
      activity: 'act',
      cognitive: 'knowledge',
      stem: 'stem $id',
      choices: const ['a', 'b', 'c', 'd'],
      correctIndex: correct,
      rationale: 'why',
      sourceRef: 'ref',
      original: true,
      smeReview: 'pending',
    );

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('applyResults', () {
    final bank = [q('Q1', 0), q('Q2', 1), q('Q3', 2)];

    test('wrong and unanswered join the deck, correct stays out', () {
      final next = ProgressStore.applyResults(
          {}, bank, {'Q1': 0, 'Q2': 0}); // Q1 right, Q2 wrong, Q3 blank
      expect(next, {'Q2', 'Q3'});
    });

    test('answering a deck question correctly clears it', () {
      final next = ProgressStore.applyResults(
          {'Q2', 'Q9'}, bank, {'Q1': 0, 'Q2': 1, 'Q3': 2});
      // Q2 cleared; Q9 was not in this session and is untouched.
      expect(next, {'Q9'});
    });
  });

  group('store round-trip', () {
    test('recordSession persists missed ids and counts', () async {
      SharedPreferences.setMockInitialValues({});
      final bank = [q('Q1', 0), q('Q2', 1)];
      var store = await ProgressStore.load();
      expect(store.missedIds, isEmpty);
      store = await store.recordSession(
          questions: bank, answers: {'Q1': 1, 'Q2': 1});
      expect(store.missedIds, {'Q1'});
      expect(store.sessionsCompleted, 1);
      expect(store.questionsAnswered, 2);

      final reloaded = await ProgressStore.load();
      expect(reloaded.missedIds, {'Q1'});
      expect(reloaded.sessionsCompleted, 1);
      expect(reloaded.missedQuestions(bank).map((e) => e.id), ['Q1']);
    });
  });
}
