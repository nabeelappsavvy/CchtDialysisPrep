/// NNCC CCHT blueprint structure (facts read from NNCC, 2026-12-17):
/// 150 questions, 3 hours, pass = standard score 95, approx. 74% correct.
/// Four practice areas with published ranges; mock allocation uses the
/// blueprint midpoints from BRIEF.md (75/35/22/18 = 150).
library;

import 'dart:convert';
import 'dart:math' show Random;

enum Area { clinical, technical, environment, role }

extension AreaInfo on Area {
  String get id => name;
  String get label => switch (this) {
        Area.clinical => 'Clinical',
        Area.technical => 'Technical',
        Area.environment => 'Environment',
        Area.role => 'Role Responsibilities',
      };
  /// Published blueprint range, percent of exam.
  (int, int) get percentRange => switch (this) {
        Area.clinical => (48, 52),
        Area.technical => (21, 25),
        Area.environment => (13, 17),
        Area.role => (10, 14),
      };
  /// Published blueprint range, item count on a 150-question exam.
  (int, int) get itemRange => switch (this) {
        Area.clinical => (71, 78),
        Area.technical => (32, 38),
        Area.environment => (19, 25),
        Area.role => (15, 20),
      };
  /// Midpoint allocation used to assemble a full mock. Sums to 150.
  int get mockTarget => switch (this) {
        Area.clinical => 75,
        Area.technical => 35,
        Area.environment => 22,
        Area.role => 18,
      };
}

class ExamFacts {
  static const int totalQuestions = 150;
  static const int durationMinutes = 180; // 3 hours
  /// NNCC: standard score 95, approximately 74% correct. Approximate by
  /// design — never present as an exact or guaranteed pass mark.
  static const double approxPassPercent = 74.0;
  static int get approxPassCount =>
      (totalQuestions * approxPassPercent / 100).round(); // 111
}

class Question {
  final String id;
  final Area area;
  final String activity;
  final String cognitive; // knowledge | comprehension | application
  final String stem;
  final List<String> choices;
  final int correctIndex;
  final String rationale;
  final String sourceRef;
  final bool original;
  final String smeReview; // pending | approved | rejected

  const Question({
    required this.id,
    required this.area,
    required this.activity,
    required this.cognitive,
    required this.stem,
    required this.choices,
    required this.correctIndex,
    required this.rationale,
    required this.sourceRef,
    required this.original,
    required this.smeReview,
  });

  /// Tolerant parse (QA 2026-12-17): one corrupt/type-drifted bank item
  /// must never take down the whole bank. Drifted fields become empty /
  /// sentinel values so [isValid] rejects the item and loaders filter it.
  factory Question.fromJson(Map<String, dynamic> j) {
    String str(Object? v) => v is String ? v : '';
    Area area = Area.clinical;
    var areaOk = false;
    for (final a in Area.values) {
      if (a.name == j['area']) {
        area = a;
        areaOk = true;
      }
    }
    final rawChoices = j['choices'];
    final choices = rawChoices is List
        ? rawChoices.map((e) => e is String ? e : '').toList()
        : <String>[];
    final rawIndex = j['correctIndex'];
    final correctIndex = rawIndex is int
        ? rawIndex
        : (rawIndex is double && rawIndex == rawIndex.roundToDouble()
            ? rawIndex.toInt()
            : -1);
    return Question(
      id: str(j['id']),
      area: area,
      activity: areaOk ? str(j['activity']) : '',
      cognitive: str(j['cognitive']).trim().toLowerCase(),
      stem: str(j['stem']),
      choices: choices,
      correctIndex: correctIndex,
      rationale: str(j['rationale']),
      sourceRef: str(j['sourceRef']),
      original: j['original'] == true,
      smeReview: str(j['smeReview']).trim().toLowerCase(),
    );
  }

  bool get isValid =>
      id.trim().isNotEmpty &&
      choices.length == 4 &&
      choices.every((c) => c.trim().isNotEmpty) &&
      choices.map((c) => c.trim().toLowerCase()).toSet().length == 4 &&
      correctIndex >= 0 &&
      correctIndex < choices.length &&
      stem.trim().isNotEmpty &&
      activity.trim().isNotEmpty &&
      const {'knowledge', 'comprehension', 'application'}
          .contains(cognitive) &&
      const {'pending', 'approved', 'rejected'}.contains(smeReview) &&
      rationale.trim().isNotEmpty &&
      sourceRef.trim().isNotEmpty &&
      original;
}

/// Readiness of the question bank to run a true full mock. A full mock is
/// only runnable when every area holds at least its blueprint target of
/// SME-approved questions. Seed/pending items never unlock it.
class MockReadiness {
  final Map<Area, int> approvedByArea;
  const MockReadiness(this.approvedByArea);

  int deficitFor(Area a) {
    final have = approvedByArea[a] ?? 0;
    final need = a.mockTarget - have;
    return need > 0 ? need : 0;
  }

  int get totalDeficit =>
      Area.values.fold(0, (sum, a) => sum + deficitFor(a));
  bool get canRunFullMock => totalDeficit == 0;

  factory MockReadiness.fromBank(List<Question> bank) {
    final counts = {for (final a in Area.values) a: 0};
    final seen = <String>{};
    for (final q in bank) {
      // Duplicate ids must never unlock the mock by copies (QA 2026-12-17).
      if (q.smeReview == 'approved' && q.isValid && seen.add(q.id)) {
        counts[q.area] = counts[q.area]! + 1;
      }
    }
    return MockReadiness(counts);
  }
}

class AreaScore {
  final Area area;
  final int correct;
  final int total;
  const AreaScore(this.area, this.correct, this.total);
  double get percent => total == 0 ? 0 : correct * 100.0 / total;
}

class ScoreReport {
  final int correct;
  final int total;
  final List<AreaScore> byArea;
  const ScoreReport(this.correct, this.total, this.byArea);

  double get percent => total == 0 ? 0 : correct * 100.0 / total;
  /// Compared with NNCC's approximate 74% line. Wording in UI must keep
  /// the approximation explicit; this is a study signal, not a verdict.
  bool get atOrAboveApproxPassLine => percent >= ExamFacts.approxPassPercent;
  double get pointsVsPassLine => percent - ExamFacts.approxPassPercent;

  AreaScore? get weakestArea {
    final attempted = byArea.where((s) => s.total > 0).toList()
      ..sort((a, b) {
        final byPercent = a.percent.compareTo(b.percent);
        // Tie: the area with more evidence (larger total) is weakest.
        return byPercent != 0 ? byPercent : b.total.compareTo(a.total);
      });
    return attempted.isEmpty ? null : attempted.first;
  }
}

/// Score an answer sheet. [answers] maps question id -> chosen index;
/// unanswered questions count as incorrect (exam behaviour).
ScoreReport scoreAnswers(List<Question> questions, Map<String, int> answers) {
  var correct = 0;
  var total = 0;
  final seen = <String>{};
  final perArea = {for (final a in Area.values) a: [0, 0]}; // correct,total
  for (final q in questions) {
    if (!seen.add(q.id)) continue; // duplicate ids score once
    total++;
    perArea[q.area]![1]++;
    if (answers[q.id] == q.correctIndex) {
      correct++;
      perArea[q.area]![0]++;
    }
  }
  return ScoreReport(
    correct,
    total,
    [
      for (final a in Area.values)
        AreaScore(a, perArea[a]![0], perArea[a]![1])
    ],
  );
}

/// Blueprint-weighted practice selection: given a session size, allocate
/// questions across areas in mock-target proportions (largest remainder),
/// capped by availability, then fill any shortfall from remaining areas.
Map<Area, int> practiceAllocation(int sessionSize, Map<Area, int> available) {
  if (sessionSize <= 0) return {for (final a in Area.values) a: 0};
  final totalAvailable = Area.values
      .fold(0, (s, a) => s + ((available[a] ?? 0) < 0 ? 0 : available[a]!));
  if (sessionSize > totalAvailable) sessionSize = totalAvailable;
  final totalTarget =
      Area.values.fold(0, (s, a) => s + a.mockTarget); // 150
  final raw = {
    for (final a in Area.values)
      a: sessionSize * a.mockTarget / totalTarget
  };
  final alloc = {for (final a in Area.values) a: raw[a]!.floor()};
  var remainder = sessionSize - alloc.values.fold(0, (s, v) => s + v);
  final byFraction = Area.values.toList()
    ..sort((a, b) =>
        (raw[b]! - raw[b]!.floor()).compareTo(raw[a]! - raw[a]!.floor()));
  for (final a in byFraction) {
    if (remainder <= 0) break;
    alloc[a] = alloc[a]! + 1;
    remainder--;
  }
  // Cap by availability; redistribute shortfall to areas with spare items.
  var shortfall = 0;
  for (final a in Area.values) {
    final cap = (available[a] ?? 0) < 0 ? 0 : available[a]!;
    if (alloc[a]! > cap) {
      shortfall += alloc[a]! - cap;
      alloc[a] = cap;
    }
  }
  for (final a in Area.values) {
    if (shortfall <= 0) break;
    final spare = ((available[a] ?? 0) < 0 ? 0 : available[a]!) - alloc[a]!;
    final add = spare < shortfall ? spare : shortfall;
    if (add > 0) {
      alloc[a] = alloc[a]! + add;
      shortfall -= add;
    }
  }
  return alloc;
}

String formatClock(Duration d) {
  if (d.isNegative) d = Duration.zero;
  final h = d.inHours;
  final m = d.inMinutes.remainder(60).toString().padLeft(2, '0');
  final s = d.inSeconds.remainder(60).toString().padLeft(2, '0');
  return '$h:$m:$s';
}


/// Parse a question-bank document. Malformed top-level JSON throws
/// [FormatException] (home shows its error + retry state); individual
/// corrupt/type-drifted/duplicate items are filtered, never fatal.
List<Question> parseBankJson(String raw) {
  final doc = jsonDecode(raw);
  if (doc is! Map<String, dynamic> || doc['questions'] is! List) {
    throw const FormatException('Question bank document is malformed');
  }
  final seen = <String>{};
  final out = <Question>[];
  for (final e in doc['questions'] as List) {
    if (e is! Map<String, dynamic>) continue;
    final q = Question.fromJson(e);
    if (q.isValid && seen.add(q.id)) out.add(q);
  }
  return out;
}

List<Question> _shuffled(List<Question> qs, Random rng) =>
    List<Question>.of(qs)..shuffle(rng);

/// Interleave per-area queues proportionally so a session is never
/// grouped area-by-area (QA 2026-12-17: mixed practice was always
/// C01..C10, T01..T05, ... in fixed bank order).
List<Question> _interleave(Map<Area, List<Question>> queues) {
  final total = queues.values.fold(0, (s, q) => s + q.length);
  final taken = {for (final a in Area.values) a: 0};
  final out = <Question>[];
  while (out.length < total) {
    Area? best;
    var bestDeficit = -1.0;
    for (final a in Area.values) {
      final queue = queues[a]!;
      if (taken[a]! >= queue.length) continue;
      // Area furthest behind its proportional share goes next.
      final deficit =
          queue.length * (out.length + 1) / total - taken[a]!;
      if (deficit > bestDeficit) {
        bestDeficit = deficit;
        best = a;
      }
    }
    out.add(queues[best!]![taken[best]!]);
    taken[best] = taken[best]! + 1;
  }
  return out;
}

/// First copy of an id wins (QA 2026-12-21): session builders dedupe
/// exactly like parseBankJson / scoreAnswers / MockReadiness, so a
/// bank list carrying duplicate ids can never deal the same question
/// twice in one session or shrink a mock's scored total.
List<Question> _dedupById(List<Question> qs) {
  final seen = <String>{};
  return [for (final q in qs) if (seen.add(q.id)) q];
}

/// Area practice in shuffled order (never always starting at item 1).
List<Question> areaSession(List<Question> bank, Area area, {Random? random}) =>
    _shuffled(_dedupById(bank.where((q) => q.area == area).toList()),
        random ?? Random());

/// Blueprint-weighted mixed session: shuffled within area, interleaved.
List<Question> weightedSession(List<Question> bank, int size,
    {Random? random}) {
  bank = _dedupById(bank);
  final rng = random ?? Random();
  final available = {
    for (final a in Area.values) a: bank.where((q) => q.area == a).length
  };
  final alloc = practiceAllocation(size, available);
  return _interleave({
    for (final a in Area.values)
      a: _shuffled(bank.where((q) => q.area == a).toList(), rng)
          .take(alloc[a]!)
          .toList()
  });
}

/// Full-mock assembly: SME-approved only, shuffled + interleaved.
List<Question> mockQuestions(List<Question> bank, {Random? random}) {
  bank = _dedupById(bank);
  final rng = random ?? Random();
  return _interleave({
    for (final a in Area.values)
      a: _shuffled(
              bank
                  .where((q) => q.area == a && q.smeReview == 'approved')
                  .toList(),
              rng)
          .take(a.mockTarget)
          .toList()
  });
}
