import 'package:ccht_dialysis/blueprint.dart';
import 'package:flutter_test/flutter_test.dart';

Question q(String id, Area area, {int correct = 0, String review = 'pending'}) =>
    Question(
      id: id,
      area: area,
      activity: 'activity',
      cognitive: 'application',
      stem: 'stem $id',
      choices: const ['a', 'b', 'c', 'd'],
      correctIndex: correct,
      rationale: 'why',
      sourceRef: 'source',
      original: true,
      smeReview: review,
    );

void main() {
  test('mock targets sum to 150 and sit inside blueprint ranges', () {
    var sum = 0;
    for (final a in Area.values) {
      sum += a.mockTarget;
      expect(a.mockTarget, greaterThanOrEqualTo(a.itemRange.$1));
      expect(a.mockTarget, lessThanOrEqualTo(a.itemRange.$2));
      final pct = a.mockTarget * 100 / ExamFacts.totalQuestions;
      expect(pct, greaterThanOrEqualTo(a.percentRange.$1.toDouble()));
      expect(pct, lessThanOrEqualTo(a.percentRange.$2.toDouble()));
    }
    expect(sum, 150);
    expect(ExamFacts.durationMinutes, 180);
    expect(ExamFacts.approxPassCount, 111); // ~74% of 150
  });

  test('scoring vs approx 74% line: 111/150 at line, 110 below', () {
    List<Question> bank(int n) =>
        [for (var i = 0; i < n; i++) q('q$i', Area.clinical)];
    final qs = bank(150);
    Map<String, int> answers(int correctCount) =>
        {for (var i = 0; i < correctCount; i++) 'q$i': 0};
    final at = scoreAnswers(qs, answers(111));
    expect(at.percent, closeTo(74.0, 0.001));
    expect(at.atOrAboveApproxPassLine, isTrue);
    final below = scoreAnswers(qs, answers(110));
    expect(below.atOrAboveApproxPassLine, isFalse);
    // Unanswered counts incorrect.
    expect(scoreAnswers(qs, const {}).correct, 0);
  });

  test('per-area breakdown and weakest area', () {
    final qs = [
      q('c1', Area.clinical),
      q('c2', Area.clinical),
      q('t1', Area.technical),
    ];
    final r = scoreAnswers(qs, {'c1': 0, 'c2': 1, 't1': 0});
    expect(r.correct, 2);
    expect(r.byArea.firstWhere((s) => s.area == Area.clinical).percent, 50);
    expect(r.weakestArea!.area, Area.clinical);
  });

  test('full mock stays locked until SME-approved bank meets targets', () {
    final seed = [for (var i = 0; i < 40; i++) q('s$i', Area.clinical)];
    final r = MockReadiness.fromBank(seed);
    expect(r.canRunFullMock, isFalse);
    expect(r.totalDeficit, 150); // pending items never count
    final full = [
      for (final a in Area.values)
        for (var i = 0; i < a.mockTarget; i++)
          q('${a.id}$i', a, review: 'approved')
    ];
    expect(MockReadiness.fromBank(full).canRunFullMock, isTrue);
  });

  test('blueprint-weighted practice allocation', () {
    final plenty = {for (final a in Area.values) a: 999};
    final alloc = practiceAllocation(20, plenty);
    expect(alloc.values.fold(0, (s, v) => s + v), 20);
    expect(alloc[Area.clinical], 10); // 75/150 of 20
    expect(alloc[Area.role], 2); // 18/150 of 20 = 2.4 -> 2
    // Availability cap redistributes instead of over-allocating.
    final scarce = {
      Area.clinical: 3,
      Area.technical: 50,
      Area.environment: 50,
      Area.role: 50,
    };
    final capped = practiceAllocation(20, scarce);
    expect(capped[Area.clinical], 3);
    expect(capped.values.fold(0, (s, v) => s + v), 20);
  });

  test('clock formatting for 3h mock', () {
    expect(formatClock(const Duration(hours: 3)), '3:00:00');
    expect(formatClock(const Duration(minutes: 9, seconds: 5)), '0:09:05');
  });
}
