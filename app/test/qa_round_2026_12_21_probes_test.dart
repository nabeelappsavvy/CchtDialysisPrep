// Round 2026-12-21-0555 NEW probes (D-series): angles beyond Dec-17 C01-C40.
// Progress persistence drift, session-builder dedupe, allocation edges,
// bank-parse variants in new positions, padding-tail re-audit on the
// CURRENT bank, mock review/answer-change flows, visual overflow captures.
import 'dart:convert';
import 'dart:io';
import 'dart:math' show Random;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:ccht_dialysis/blueprint.dart';
import 'package:ccht_dialysis/config.dart';
import 'package:ccht_dialysis/main.dart';
import 'package:ccht_dialysis/progress.dart';

Question q(String id, Area area,
        {int correct = 0, String review = 'pending', String stem = ''}) =>
    Question(
      id: id,
      area: area,
      activity: 'activity',
      cognitive: 'application',
      stem: stem.isEmpty ? 'stem $id' : stem,
      choices: const ['a', 'b', 'c', 'd'],
      correctIndex: correct,
      rationale: 'why',
      sourceRef: 'source',
      original: true,
      smeReview: review,
    );

Map<String, dynamic> item(String id,
        {Object? correctIndex = 0,
        Object? area = 'clinical',
        Object? sme = 'pending',
        List<Object?>? choices}) =>
    {
      'id': id,
      'area': area,
      'activity': 'act',
      'cognitive': 'knowledge',
      'stem': 'stem $id',
      'choices': choices ?? const ['a', 'b', 'c', 'd'],
      'correctIndex': correctIndex,
      'rationale': 'why',
      'sourceRef': 'ref',
      'original': true,
      'smeReview': sme,
    };

String doc(List<Object?> items) =>
    jsonEncode({'bankVersion': 't', 'questions': items});

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('D-progress persistence drift', () {
    test('D01 string-typed counters load as defaults, never throw', () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.sessionsKey: 'seven',
        ProgressStore.answeredKey: 'many',
      });
      final s = await ProgressStore.load();
      expect(s.sessionsCompleted, 0);
      expect(s.questionsAnswered, 0);
    });

    test('D02 string-typed missedIds loads as empty deck, never throws',
        () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.missedKey: 'Q1,Q2',
      });
      final s = await ProgressStore.load();
      expect(s.missedIds, isEmpty);
    });

    test('D03 negative persisted counters are clamped at load', () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.sessionsKey: -5,
        ProgressStore.answeredKey: -3,
      });
      final s = await ProgressStore.load();
      expect(s.sessionsCompleted, greaterThanOrEqualTo(0));
      expect(s.questionsAnswered, greaterThanOrEqualTo(0));
    });

    test('D04 blank missed ids are filtered at load', () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.missedKey: ['Q1', '', '   '],
      });
      final s = await ProgressStore.load();
      expect(s.missedIds, {'Q1'});
    });

    test('D05 huge counters survive a recordSession increment', () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.sessionsKey: 4611686018427387903, // 2^62 - 1
        ProgressStore.answeredKey: 4611686018427387903,
      });
      var s = await ProgressStore.load();
      s = await s.recordSession(questions: [q('Q1', Area.clinical)], answers: {'Q1': 0});
      expect(s.sessionsCompleted, 4611686018427387904);
      expect(s.questionsAnswered, 4611686018427387904);
    });

    test('D06 applyResults agrees with scoreAnswers on duplicate ids',
        () {
      // Same id, conflicting keys: scoreAnswers scores the FIRST copy;
      // the deck fold must not then file the question as missed.
      final qs = [q('x', Area.clinical, correct: 0), q('x', Area.clinical, correct: 1)];
      final report = scoreAnswers(qs, {'x': 0});
      expect(report.correct, 1); // control: first copy wins in scoring
      final deck = ProgressStore.applyResults({}, qs, {'x': 0});
      expect(deck.contains('x'), isFalse,
          reason: 'scored correct but filed as missed');
    });

    test('D07 recordSession counts only answers to session questions',
        () async {
      SharedPreferences.setMockInitialValues({});
      var s = await ProgressStore.load();
      s = await s.recordSession(
          questions: [q('Q1', Area.clinical)],
          answers: {'Q1': 0, 'ghost-from-another-bank': 1});
      expect(s.questionsAnswered, 1);
    });

    test('D08 out-of-range answer indices count as missed, never crash',
        () {
      final qs = [q('Q1', Area.clinical), q('Q2', Area.technical)];
      final deck = ProgressStore.applyResults({}, qs, {'Q1': 99, 'Q2': -1});
      expect(deck, {'Q1', 'Q2'});
      expect(scoreAnswers(qs, {'Q1': 99, 'Q2': -1}).correct, 0);
    });
  });

  group('D-session builders / allocation edges', () {
    test('D09 areaSession never returns duplicate ids', () {
      final bank = [
        q('a', Area.clinical),
        q('a', Area.clinical),
        q('b', Area.clinical),
      ];
      final s = areaSession(bank, Area.clinical, random: Random(1));
      expect(s.map((e) => e.id).toSet().length, s.length);
    });

    test('D10 weightedSession never returns duplicate ids', () {
      final bank = [for (var i = 0; i < 19; i++) q('c$i', Area.clinical),
        q('c0', Area.clinical)];
      final s = weightedSession(bank, 20, random: Random(1));
      // 20 entries hold only 19 unique ids: the session must deal the
      // 19 unique questions, never the duplicate twice.
      expect(s.map((e) => e.id).toSet().length, s.length);
      expect(s.length, 19);
    });

    test('D11 mockQuestions never returns duplicate ids', () {
      final bank = <Question>[];
      for (final a in Area.values) {
        // Exactly mockTarget entries per area, one id duplicated.
        bank.add(q('${a.id}-dup', a, review: 'approved'));
        bank.add(q('${a.id}-dup', a, review: 'approved'));
        for (var i = 2; i < a.mockTarget; i++) {
          bank.add(q('${a.id}-$i', a, review: 'approved'));
        }
      }
      final s = mockQuestions(bank, random: Random(1));
      // Pool holds mockTarget-1 unique approved ids per area: the mock
      // must deal only unique questions (146), never pad to 150 with
      // duplicate copies (scored total would silently shrink).
      expect(s.map((e) => e.id).toSet().length, s.length,
          reason: 'mock holds duplicate ids; scored total would shrink');
      expect(s.length, 146);
    });

    test('D12 allocation size 1 and 3 keep exact sums', () {
      final plenty = {for (final a in Area.values) a: 999};
      expect(practiceAllocation(1, plenty).values.fold(0, (s, v) => s + v), 1);
      expect(practiceAllocation(1, plenty)[Area.clinical], 1);
      expect(practiceAllocation(3, plenty).values.fold(0, (s, v) => s + v), 3);
    });

    test('D13 allocation huge size clamps to total availability', () {
      final avail = {for (final a in Area.values) a: 10};
      final alloc = practiceAllocation(1 << 40, avail);
      expect(alloc.values.fold(0, (s, v) => s + v), 40);
    });

    test('D14 allocation with one negative-availability area redistributes',
        () {
      final avail = {
        Area.clinical: -10,
        Area.technical: 50,
        Area.environment: 50,
        Area.role: 50,
      };
      final alloc = practiceAllocation(20, avail);
      expect(alloc[Area.clinical], 0);
      expect(alloc.values.fold(0, (s, v) => s + v), 20);
    });

    test('D15 weightedSession zero/negative size is empty; huge is bank-capped',
        () {
      final bank = [for (var i = 0; i < 10; i++) q('c$i', Area.clinical)];
      expect(weightedSession(bank, 0, random: Random(1)), isEmpty);
      expect(weightedSession(bank, -3, random: Random(1)), isEmpty);
      expect(weightedSession(bank, 9999, random: Random(1)).length, 10);
    });

    test('D16 zero-total score report is safe', () {
      final r = scoreAnswers(const [], const {});
      expect(r.percent, 0);
      expect(r.weakestArea, isNull);
      expect(r.atOrAboveApproxPassLine, isFalse);
    });

    test('D17 formatClock huge and sub-second durations', () {
      expect(formatClock(const Duration(hours: 100)), '100:00:00');
      expect(formatClock(const Duration(seconds: 61, milliseconds: 999)),
          '0:01:01');
    });
  });

  group('D-bank parse variants (new positions)', () {
    test('D18 duplicate id: invalid first copy does not block valid second',
        () {
      final out = parseBankJson(doc([
        item('x', correctIndex: 'bad'),
        item('x'),
      ]));
      expect(out.map((e) => e.id), ['x']);
    });

    test('D19 duplicate id: first valid copy wins', () {
      final out = parseBankJson(doc([
        item('x'),
        {...item('x'), 'stem': 'different stem'},
      ]));
      expect(out.length, 1);
      expect(out.single.stem, 'stem x');
    });

    test('D20 non-map entries are skipped, valid neighbours survive', () {
      final out = parseBankJson(doc(['junk', 42, null, item('ok')]));
      expect(out.map((e) => e.id), ['ok']);
    });

    test('D21 malformed top-level shapes throw FormatException', () {
      expect(() => parseBankJson('[]'), throwsFormatException);
      expect(() => parseBankJson('{"questions": {}}'), throwsFormatException);
      expect(() => parseBankJson('{"other": []}'), throwsFormatException);
      expect(() => parseBankJson('not json'), throwsFormatException);
    });

    test('D22 correctIndex drift variants: 2.0 ok, 1.5/true/string rejected',
        () {
      final out = parseBankJson(doc([
        item('a', correctIndex: 2.0),
        item('b', correctIndex: 1.5),
        item('c', correctIndex: true),
        item('d', correctIndex: '1'),
      ]));
      expect(out.map((e) => e.id), ['a']);
      expect(out.single.correctIndex, 2);
    });

    test('D23 choices differing only by case/whitespace are duplicates', () {
      final out = parseBankJson(doc([
        item('x', choices: ['Alpha', ' alpha ', 'beta', 'gamma']),
      ]));
      expect(out, isEmpty);
    });

    test('D24 uppercase area is rejected; capitalised smeReview normalised',
        () {
      final out = parseBankJson(doc([
        item('a', area: 'Clinical'),
        item('b', sme: ' Approved '),
      ]));
      expect(out.map((e) => e.id), ['b']);
      expect(out.single.smeReview, 'approved');
    });
  });

  group('D-bank content re-audit (current bank)', () {
    late List<Question> bank;
    setUpAll(() {
      bank = parseBankJson(
          File('assets/questions.json').readAsStringSync());
    });

    test('D25 control: Dec-17 padding clauses are gone', () {
      const old = [
        'and note it in the treatment record',
        'and reassess at the end of the treatment',
        'before the next scheduled assessment round',
      ];
      for (final cl in old) {
        final n = bank.fold(
            0,
            (s, qq) =>
                s + qq.choices.where((c) => c.contains(cl)).length);
        expect(n, lessThan(10), reason: '$cl still on $n choices');
      }
    });

    test('D26 control: strictly-longest correct stays near chance', () {
      var longest = 0;
      for (final qq in bank) {
        final cl = qq.choices[qq.correctIndex].length;
        if (qq.choices.every((c) => c.length <= cl) &&
            qq.choices.where((c) => c.length == cl).length == 1) {
          longest++;
        }
      }
      expect(longest / bank.length, lessThan(0.30),
          reason: '$longest/${bank.length} strictly-longest correct');
    });

    test('D27 no dominant padding clause identifies the key', () {
      // Find the most common >=4-word choice suffix; a formatting-only
      // classifier (sole carrier -> pick it; sole non-carrier -> pick it)
      // must not beat chance materially on the items it covers.
      final suffixCount = <String, int>{};
      for (final qq in bank) {
        for (final c in qq.choices) {
          final w = c.split(' ');
          if (w.length >= 4) {
            final s = w.sublist(w.length - 4).join(' ');
            suffixCount[s] = (suffixCount[s] ?? 0) + 1;
          }
        }
      }
      final top = suffixCount.entries.reduce(
          (a, b) => a.value >= b.value ? a : b);
      expect(top.value, greaterThan(50),
          reason: 'audit precondition: a dominant suffix exists');
      // Recover the full clause for the top suffix.
      String? clause;
      for (final qq in bank) {
        for (final c in qq.choices) {
          if (c.endsWith(top.key)) clause = c.substring(
              c.toLowerCase().indexOf('and '), );
        }
      }
      // Use the dominant full tail phrase as written in the bank.
      const tail = 'and follow up before discharge';
      var covered = 0, right = 0, soleNonRight = 0, soleNon = 0;
      for (final qq in bank) {
        final carriers = [
          for (var i = 0; i < 4; i++)
            if (qq.choices[i].contains(tail)) i
        ];
        if (carriers.length == 1) {
          covered++;
          if (carriers.single == qq.correctIndex) right++;
        } else if (carriers.length == 3) {
          covered++;
          soleNon++;
          final non = [0, 1, 2, 3].firstWhere((i) => !carriers.contains(i));
          if (non == qq.correctIndex) {
            right++;
            soleNonRight++;
          }
        }
      }
      expect(covered, greaterThan(100),
          reason: 'audit precondition: tail covers many items');
      expect(right / covered, lessThan(0.40),
          reason:
              'formatting classifier right $right/$covered; sole-non-carrier '
              '$soleNonRight/$soleNon — the key is identifiable by the '
              'padding clause alone (clause=$clause)');
    });
  });

  group('D-flows (widget)', () {
    testWidgets('D28 mock: Previous + answer change scores the new answer',
        (t) async {
      SharedPreferences.setMockInitialValues({});
      final qs = [q('m1', Area.clinical, correct: 0), q('m2', Area.technical, correct: 1)];
      await t.pumpWidget(MaterialApp(
          home: PracticeScreen(
              title: 'Mock', questions: qs, timed: const Duration(hours: 1))));
      await t.pump();
      expect(find.text('1:00:00'), findsOneWidget);
      await t.tap(find.text('b')); // wrong for m1 (correct a)
      await t.pump();
      await t.tap(find.text('Next'));
      await t.pump();
      expect(find.textContaining('Question 2 of 2'), findsOneWidget);
      await t.tap(find.text('Previous'));
      await t.pump();
      expect(find.textContaining('Question 1 of 2'), findsOneWidget);
      await t.tap(find.text('a')); // change to correct
      await t.pump();
      await t.tap(find.text('Next'));
      await t.pump();
      await t.tap(find.text('See results'));
      await t.pumpAndSettle();
      expect(find.textContaining('1 of 2'), findsWidgets);
    });

    testWidgets('D29 mock timer counts down under fake time', (t) async {
      SharedPreferences.setMockInitialValues({});
      final qs = [q('m1', Area.clinical)];
      await t.pumpWidget(MaterialApp(
          home: PracticeScreen(
              title: 'Mock',
              questions: qs,
              timed: const Duration(hours: 3))));
      await t.pump();
      expect(find.text('3:00:00'), findsOneWidget);
      await t.pump(const Duration(seconds: 65));
      expect(find.text('2:58:55'), findsOneWidget);
    });

    testWidgets('D30 practice: revealed answer is locked after Previous',
        (t) async {
      SharedPreferences.setMockInitialValues({});
      final qs = [q('p1', Area.clinical, correct: 0), q('p2', Area.technical, correct: 1)];
      await t.pumpWidget(
          MaterialApp(home: PracticeScreen(title: 'P', questions: qs)));
      await t.pump();
      await t.tap(find.text('a'));
      await t.pump();
      await t.tap(find.text('Check answer'));
      await t.pump();
      expect(find.text('Correct'), findsOneWidget);
      await t.scrollUntilVisible(find.text('Next'), 120);
      await t.tap(find.text('Next'));
      await t.pump();
      await t.tap(find.text('Previous'));
      await t.pump();
      await t.tap(find.text('b')); // locked tile: must not change selection
      await t.pump();
      final tiles = t.widgetList<ListTile>(find.byType(ListTile)).toList();
      expect(tiles[0].selected, isTrue);
      expect(tiles[1].selected, isFalse);
    });

    testWidgets('D31 results distinguish wrong from not-answered', (t) async {
      final wrong = q('w', Area.clinical, correct: 0);
      final blank = q('u', Area.technical, correct: 1);
      final report = scoreAnswers([wrong, blank], {'w': 1});
      await t.pumpWidget(MaterialApp(
          home: ResultsScreen(
              report: report, missed: [wrong, blank], answers: {'w': 1})));
      await t.pump();
      await t.scrollUntilVisible(find.textContaining('Your answer:'), 120);
      expect(find.textContaining('Your answer:'), findsOneWidget);
      await t.scrollUntilVisible(find.text('Not answered'), 120);
      expect(find.text('Not answered'), findsOneWidget);
    });

    testWidgets('D32 empty session shows the empty state', (t) async {
      await t.pumpWidget(const MaterialApp(
          home: PracticeScreen(title: 'Empty', questions: [])));
      await t.pump();
      expect(find.text('No questions available yet.'), findsOneWidget);
      expect(t.takeException(), isNull);
    });

    testWidgets('D33 GOV: Sources screen carries block + tappable action',
        (t) async {
      await t.pumpWidget(const MaterialApp(home: SourcesScreen()));
      await t.pump();
      expect(find.textContaining('not affiliated with, endorsed by, or authorized by'),
          findsOneWidget);
      expect(find.textContaining(AppConfig.officialSourceUrl), findsWidgets);
      expect(find.text('Open the NNCC certification page'), findsOneWidget);
      expect(t.takeException(), isNull);
    });
  });

  group('D-visual overflow captures (programmatic, Ahem-class)', () {
    Future<void> cap(WidgetTester t, Widget home, Size size, double ts) async {
      t.view.physicalSize = size;
      t.view.devicePixelRatio = 1.0;
      addTearDown(t.view.reset);
      await t.pumpWidget(MaterialApp(
        builder: (c, w) => MediaQuery(
            data: MediaQuery.of(c)
                .copyWith(textScaler: TextScaler.linear(ts)),
            child: w!),
        home: home,
      ));
      await t.pump();
    }

    testWidgets('D34 home 320pt ts1/ts2/ts3 no exception', (t) async {
      SharedPreferences.setMockInitialValues({});
      for (final ts in [1.0, 2.0, 3.0]) {
        await cap(t, const HomeScreen(), const Size(320, 568), ts);
        await t.pump(const Duration(milliseconds: 300));
        expect(t.takeException(), isNull, reason: 'home ts$ts');
      }
    });

    testWidgets('D35 practice longest bank item 320pt ts1/ts2/ts3', (t) async {
      SharedPreferences.setMockInitialValues({});
      final bank = parseBankJson(
          File('assets/questions.json').readAsStringSync());
      var longest = bank.first;
      var best = -1;
      for (final qq in bank) {
        final len = qq.stem.length +
            qq.choices.fold<int>(0, (s, c) => s + c.length) +
            qq.activity.length;
        if (len > best) {
          best = len;
          longest = qq;
        }
      }
      for (final ts in [1.0, 2.0, 3.0]) {
        await cap(
            t,
            PracticeScreen(title: 'Practice', questions: [longest]),
            const Size(320, 568),
            ts);
        expect(t.takeException(), isNull,
            reason: 'longest item ${longest.id} ts$ts');
      }
    });

    testWidgets('D36 practice landscape 568x320 ts1 + ts3', (t) async {
      SharedPreferences.setMockInitialValues({});
      final qs = [q('L1', Area.clinical), q('L2', Area.role)];
      for (final ts in [1.0, 3.0]) {
        await cap(t, PracticeScreen(title: 'Practice', questions: qs),
            const Size(568, 320), ts);
        expect(t.takeException(), isNull, reason: 'landscape ts$ts');
      }
    });

    testWidgets('D37 results + sources + exam info at iPad 1024 ts1 and 320 ts3',
        (t) async {
      SharedPreferences.setMockInitialValues({});
      final qs = [q('r1', Area.clinical), q('r2', Area.role, correct: 2)];
      final report = scoreAnswers(qs, {'r1': 1});
      await cap(
          t,
          ResultsScreen(report: report, missed: qs, answers: {'r1': 1}),
          const Size(1024, 768),
          1.0);
      expect(t.takeException(), isNull, reason: 'results iPad');
      await cap(t, const SourcesScreen(), const Size(320, 568), 3.0);
      expect(t.takeException(), isNull, reason: 'sources 320 ts3');
      await cap(t, const ExamInfoScreen(), const Size(320, 568), 3.0);
      expect(t.takeException(), isNull, reason: 'examinfo 320 ts3');
      await cap(t, const ExamInfoScreen(), const Size(1024, 768), 1.0);
      expect(t.takeException(), isNull, reason: 'examinfo iPad');
    });
  });
}
