// Round 2026-12-23-2255 NEW probes (E-series): angles beyond C (Dec-17)
// and D (Dec-21). Partial-corruption isolation in ProgressStore.load,
// padded/foreign missed ids vs the home deck count, missedQuestions
// dedupe, engine edges not yet pinned, bank re-audit (still-open
// content), widget flows (foreign-deck home, double-tap, timer) and
// the programmatic visual overflow harness.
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
        {int correct = 0, String review = 'pending'}) =>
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
  TestWidgetsFlutterBinding.ensureInitialized();

  group('E-progress partial corruption isolation', () {
    test('E01 one drifted counter must not wipe a valid missed deck',
        () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.sessionsKey: 'seven', // string drift
        ProgressStore.answeredKey: 12,
        ProgressStore.missedKey: ['C01', 'C02'],
      });
      final s = await ProgressStore.load();
      expect(s.missedIds, {'C01', 'C02'},
          reason: 'deck lost because one counter drifted');
      expect(s.questionsAnswered, 12);
    });

    test('E02 drifted missedIds must not wipe valid counters', () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.sessionsKey: 7,
        ProgressStore.answeredKey: 42,
        ProgressStore.missedKey: 'C01,C02', // string drift
      });
      final s = await ProgressStore.load();
      expect(s.sessionsCompleted, 7,
          reason: 'counters lost because the deck value drifted');
      expect(s.questionsAnswered, 42);
      expect(s.missedIds, isEmpty);
    });

    test('E03 padded missed ids are trimmed at load', () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.missedKey: [' C01 ', 'C02'],
      });
      final s = await ProgressStore.load();
      expect(s.missedIds, {'C01', 'C02'},
          reason: 'padded id survives verbatim and can never resolve '
              'against the bank');
    });

    test('E04 save/load roundtrip preserves deck and counters', () async {
      SharedPreferences.setMockInitialValues({});
      const s = ProgressStore(
          missedIds: {'C02', 'C01'}, sessionsCompleted: 3,
          questionsAnswered: 25);
      await s.save();
      final back = await ProgressStore.load();
      expect(back.missedIds, {'C01', 'C02'});
      expect(back.sessionsCompleted, 3);
      expect(back.questionsAnswered, 25);
    });

    test('E05 out-of-range answer index files missed and counts once',
        () async {
      SharedPreferences.setMockInitialValues({});
      const s = ProgressStore();
      final qs = [q('Q1', Area.clinical, correct: 1)];
      final deck = ProgressStore.applyResults({}, qs, {'Q1': 7});
      expect(deck, {'Q1'});
      final after = await s.recordSession(questions: qs, answers: {'Q1': 7});
      expect(after.questionsAnswered, 1);
      expect(after.missedIds, {'Q1'});
    });

    test('E06 double-typed counters load as defaults, never throw',
        () async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.sessionsKey: 2.5,
        ProgressStore.missedKey: ['C01'],
      });
      final s = await ProgressStore.load();
      expect(s.sessionsCompleted, 0);
    });
  });

  group('E-missed deck resolution', () {
    test('E07 missedQuestions dedupes a duplicate-carrying bank', () {
      const s = ProgressStore(missedIds: {'Q1'});
      final bank = [
        q('Q1', Area.clinical),
        q('Q1', Area.clinical),
        q('Q2', Area.technical),
      ];
      expect(s.missedQuestions(bank).length, 1,
          reason: 'builders/scoring dedupe first-wins; the deck '
              'resolver did not');
    });

    test('E08 missedQuestions keeps bank order, drops foreign ids', () {
      const s = ProgressStore(missedIds: {'Q2', 'ZZZ', 'Q1'});
      final bank = [q('Q1', Area.clinical), q('Q2', Area.technical)];
      expect(s.missedQuestions(bank).map((e) => e.id), ['Q1', 'Q2']);
    });
  });

  group('E-engine edges', () {
    test('E09 weightedSession size 0 and negative are empty', () {
      final bank = [q('Q1', Area.clinical)];
      expect(weightedSession(bank, 0), isEmpty);
      expect(weightedSession(bank, -5), isEmpty);
    });

    test('E10 areaSession of an absent area is empty', () {
      expect(areaSession([q('Q1', Area.clinical)], Area.role), isEmpty);
    });

    test('E11 mockQuestions deals only approved, capped by target', () {
      final bank = [
        for (var i = 0; i < 80; i++)
          q('C$i', Area.clinical, review: 'approved'),
        q('T0', Area.technical, review: 'approved'),
        q('T1', Area.technical), // pending: never dealt
      ];
      final mock = mockQuestions(bank, random: Random(7));
      expect(mock.length, 76); // 75 clinical cap + 1 technical
      expect(mock.every((e) => e.smeReview == 'approved'), isTrue);
    });

    test('E12 scoreAnswers: negative / out-of-range answers are wrong, '
        'no crash', () {
      final qs = [q('Q1', Area.clinical, correct: 2)];
      expect(scoreAnswers(qs, {'Q1': -1}).correct, 0);
      expect(scoreAnswers(qs, {'Q1': 99}).correct, 0);
      expect(scoreAnswers(qs, {'Q1': 2}).correct, 1);
    });

    test('E13 weakestArea null when nothing attempted', () {
      final r = scoreAnswers(const [], const {});
      expect(r.total, 0);
      expect(r.percent, 0);
      expect(r.weakestArea, isNull);
    });

    test('E14 formatClock edges', () {
      expect(formatClock(Duration.zero), '0:00:00');
      expect(formatClock(const Duration(seconds: 59)), '0:00:59');
      expect(formatClock(const Duration(hours: 3)), '3:00:00');
      expect(formatClock(const Duration(seconds: -5)), '0:00:00');
      expect(formatClock(const Duration(hours: 27, minutes: 1, seconds: 2)),
          '27:01:02');
    });

    test('E15 pass-line arithmetic', () {
      expect(ExamFacts.approxPassCount, 111);
      const at = ScoreReport(111, 150, []);
      const below = ScoreReport(110, 150, []);
      expect(at.atOrAboveApproxPassLine, isTrue);
      expect(below.atOrAboveApproxPassLine, isFalse);
    });

    test('E16 parseBankJson filters 3/5-choice and negative-index items',
        () {
      Map<String, dynamic> item(String id,
              {List<Object?>? choices, Object? correctIndex = 0}) =>
          {
            'id': id,
            'area': 'clinical',
            'activity': 'act',
            'cognitive': 'knowledge',
            'stem': 'stem $id',
            'choices': choices ?? const ['a', 'b', 'c', 'd'],
            'correctIndex': correctIndex,
            'rationale': 'why',
            'sourceRef': 'ref',
            'original': true,
            'smeReview': 'pending',
          };
      final raw = jsonEncode({
        'questions': [
          item('ok'),
          item('three', choices: const ['a', 'b', 'c']),
          item('five', choices: const ['a', 'b', 'c', 'd', 'e']),
          item('neg', correctIndex: -1),
          {...item('wsstem'), 'stem': '   '},
        ]
      });
      // whitespace stem needs its own doc since item() fixes the stem
      final parsed = parseBankJson(raw);
      expect(parsed.map((e) => e.id), ['ok']);
    });

    test('E17 practiceAllocation zero availability and single-area', () {
      final zero = practiceAllocation(20, {for (final a in Area.values) a: 0});
      expect(zero.values.fold(0, (s, v) => s + v), 0);
      final one = practiceAllocation(20, {
        Area.clinical: 5,
        Area.technical: 0,
        Area.environment: 0,
        Area.role: 0,
      });
      expect(one[Area.clinical], 5);
      expect(one.values.fold(0, (s, v) => s + v), 5);
    });

    test('E18 weightedSession(20) deals blueprint proportions 10/5/3/2',
        () {
      final bank = [
        for (var i = 0; i < 200; i++) q('C$i', Area.clinical),
        for (var i = 0; i < 93; i++) q('T$i', Area.technical),
        for (var i = 0; i < 59; i++) q('E$i', Area.environment),
        for (var i = 0; i < 48; i++) q('R$i', Area.role),
      ];
      final s = weightedSession(bank, 20, random: Random(3));
      expect(s.length, 20);
      final counts = <Area, int>{};
      for (final e in s) counts[e.area] = (counts[e.area] ?? 0) + 1;
      expect(counts[Area.clinical], 10);
      expect(counts[Area.technical], 5);
      expect(counts[Area.environment], 3);
      expect(counts[Area.role], 2);
    });

    test('E19 areaSession shuffle preserves the dealt id set', () {
      final bank = [for (var i = 0; i < 30; i++) q('C$i', Area.clinical)];
      for (var seed = 0; seed < 5; seed++) {
        final s = areaSession(bank, Area.clinical, random: Random(seed));
        expect(s.map((e) => e.id).toSet().length, 30);
      }
    });
  });

  group('E-bank re-audit (still-open content)', () {
    Future<List<Question>> bank() async =>
        parseBankJson(File('assets/questions.json').readAsStringSync());

    test('E20 bank loads 400, positions exactly 100/100/100/100', () async {
      final b = await bank();
      expect(b.length, 400);
      final pos = <int, int>{};
      for (final e in b) pos[e.correctIndex] = (pos[e.correctIndex] ?? 0) + 1;
      expect(pos, {0: 100, 1: 100, 2: 100, 3: 100});
    });

    test('E21 fixed-position picker scores at chance on the real bank',
        () async {
      final b = await bank();
      for (var pick = 0; pick < 4; pick++) {
        final answers = {for (final e in b) e.id: pick};
        expect(scoreAnswers(b, answers).correct, 100,
            reason: 'always picking position $pick');
      }
    });

    test('E22 longest-answer picker stays near chance', () async {
      final b = await bank();
      final answers = <String, int>{};
      for (final e in b) {
        var best = 0;
        for (var i = 1; i < 4; i++) {
          if (e.choices[i].length > e.choices[best].length) best = i;
        }
        answers[e.id] = best;
      }
      final correct = scoreAnswers(b, answers).correct;
      expect(correct, inInclusiveRange(75, 125),
          reason: 'longest-picker got $correct/400');
    });

    test('E23 padding-clause classifier back near chance (D27 re-audit)',
        () async {
      const clause = 'and follow up before discharge';
      final b = await bank();
      var covered = 0, right = 0;
      for (final e in b) {
        final carriers =
            e.choices.where((c) => c.contains(clause)).length;
        if (carriers == 1) {
          covered++;
          if (e.choices[e.correctIndex].contains(clause)) right++;
        } else if (carriers == 3) {
          covered++;
          if (!e.choices[e.correctIndex].contains(clause)) right++;
        }
      }
      expect(covered, greaterThan(0));
      final acc = right / covered;
      expect(acc, lessThan(0.40),
          reason: 'formatting-only classifier right '
              '${(acc * 100).toStringAsFixed(1)}% on $covered covered items');
    });

    test('E24 GOV sources block pins (NNCC)', () {
      expect(AppConfig.sourcesBlock, contains('not affiliated with'));
      expect(AppConfig.sourcesBlock, contains('endorsed by'));
      expect(AppConfig.sourcesBlock, contains('authorized by'));
      expect(AppConfig.sourcesBlock, contains('No licence or exam pass '
          'is guaranteed'));
      expect(AppConfig.officialSourceUrl,
          'https://www.nncc-exam.org/certification');
      expect(AppConfig.disclaimer, contains('Not affiliated with'));
      expect(AppConfig.disclaimer, contains('No pass is guaranteed'));
    });

    test('E25 config honesty pins: no price, draft bank, prod ad units',
        () {
      expect(AppConfig.pricing, 'TODO_UNLOCKED');
      expect(AppConfig.bankStatus, 'DRAFT_SME_REVIEW_PENDING');
      expect(AppConfig.usingTestAdIds, isFalse);
      expect(AppConfig.bannerUnit, startsWith('ca-app-pub-8563560653288486/'));
      expect(AppConfig.interstitialCapSeconds, 180);
    });
  });

  // Home loads the bank from the real asset bundle: fake-async
  // pumpAndSettle deadlocks on it (see widget_test.dart). Load via
  // runAsync, then work in fake async.
  Future<void> pumpHome(WidgetTester t,
      {Size size = const Size(800, 1200), double ts = 1}) async {
    t.view.physicalSize = size;
    t.view.devicePixelRatio = 1.0;
    addTearDown(t.view.reset);
    await t.runAsync(() async {
      await t.pumpWidget(MaterialApp(
          home: MediaQuery(
              data: MediaQueryData(
                  size: size, textScaler: TextScaler.linear(ts)),
              child: const HomeScreen())));
      await Future<void>.delayed(const Duration(seconds: 2));
    });
    await t.pump();
  }

  group('E-widget flows', () {
    testWidgets('E26 home: foreign-only missed deck must not claim a '
        'waiting question or enable an empty re-practice', (t) async {
      SharedPreferences.setMockInitialValues({
        ProgressStore.missedKey: ['ZZZ-foreign'],
      });
      await pumpHome(t);
      // Desired: the deck resolves against the bank — nothing is
      // actually waiting, so no count claim and no enabled button.
      expect(find.textContaining('question(s) waiting'), findsNothing,
          reason: 'home claims a waiting question the bank cannot serve');
    });

    testWidgets('E27 home double-tap on an area tile pushes one session',
        (t) async {
      SharedPreferences.setMockInitialValues({});
      await pumpHome(t);
      final tile = find.widgetWithText(ListTile, 'Clinical');
      await t.tap(tile);
      await t.tap(tile);
      await t.pumpAndSettle();
      expect(find.byType(PracticeScreen), findsOneWidget);
    });

    testWidgets('E28 timed practice auto-finishes at expiry', (t) async {
      SharedPreferences.setMockInitialValues({});
      final qs = [q('Q1', Area.clinical), q('Q2', Area.technical)];
      await t.pumpWidget(MaterialApp(
          home: PracticeScreen(
              title: 'Mock', questions: qs,
              timed: const Duration(seconds: 2))));
      await t.pump(const Duration(seconds: 3));
      await t.pumpAndSettle();
      expect(find.byType(ResultsScreen), findsOneWidget);
    });

    testWidgets('E29 mock double-tap Next in one frame advances once',
        (t) async {
      SharedPreferences.setMockInitialValues({});
      t.view.physicalSize = const Size(800, 1200);
      t.view.devicePixelRatio = 1.0;
      addTearDown(t.view.reset);
      final qs = [
        q('Q1', Area.clinical),
        q('Q2', Area.technical),
        q('Q3', Area.role),
      ];
      await t.pumpWidget(MaterialApp(
          home: PracticeScreen(
              title: 'Mock', questions: qs,
              timed: const Duration(hours: 1))));
      await t.pumpAndSettle();
      final next = find.text('Next');
      await t.tap(next);
      await t.tap(next);
      await t.pump();
      expect(find.textContaining('Question 2 of 3'), findsOneWidget);
    });
  });

  group('E-visual overflow harness (programmatic, Ahem-class font)',
      () {
    Future<void> shot(WidgetTester t, Widget w, Size size, double ts) async {
      t.view.physicalSize = size;
      t.view.devicePixelRatio = 1.0;
      addTearDown(t.view.reset);
      await t.pumpWidget(MediaQuery(
          data: MediaQueryData(
              size: size, textScaler: TextScaler.linear(ts)),
          child: MaterialApp(home: w)));
      await t.pumpAndSettle();
      expect(t.takeException(), isNull,
          reason: 'overflow/exception at ${size.width}x${size.height} ts$ts');
    }

    testWidgets('E30 home 320x568 ts3', (t) async {
      SharedPreferences.setMockInitialValues({});
      await pumpHome(t, size: const Size(320, 568), ts: 3);
      expect(t.takeException(), isNull);
    });
    testWidgets('E31 home tablet 1024x768 ts2', (t) async {
      SharedPreferences.setMockInitialValues({});
      await pumpHome(t, size: const Size(1024, 768), ts: 2);
      expect(t.takeException(), isNull);
    });
    testWidgets('E32 practice longest bank stem 320x568 ts2', (t) async {
      // Synthetic longest-shape question (stem/choices at bank max
      // length) — the Dec-21 D35 pattern.
      final long = Question(
        id: 'L1',
        area: Area.clinical,
        activity: 'a' * 60,
        cognitive: 'application',
        stem: 's' * 220,
        choices: ['c' * 120, 'd' * 118, 'e' * 119, 'f' * 121],
        correctIndex: 0,
        rationale: 'r' * 200,
        sourceRef: 'ref',
        original: true,
        smeReview: 'pending',
      );
      await shot(t, PracticeScreen(title: 'Clinical', questions: [long]),
          const Size(320, 568), 2);
    });
    testWidgets('E33 practice landscape 568x320 ts3', (t) async {
      final long = q('Q1', Area.clinical);
      await shot(t, PracticeScreen(title: 'Clinical', questions: [long]),
          const Size(568, 320), 3);
    });
    testWidgets('E34 mock header timer 320x568 ts3', (t) async {
      final qs = [q('Q1', Area.clinical)];
      await shot(
          t,
          PracticeScreen(
              title: 'Mock', questions: qs, timed: const Duration(hours: 3)),
          const Size(320, 568), 3);
    });
    testWidgets('E35 results all areas + missed 320x568 ts3', (t) async {
      final qs = [
        q('Q1', Area.clinical),
        q('Q2', Area.technical),
        q('Q3', Area.environment),
        q('Q4', Area.role),
      ];
      final report = scoreAnswers(qs, {'Q1': 1});
      await shot(
          t,
          ResultsScreen(report: report, missed: qs, answers: {'Q1': 1}),
          const Size(320, 568), 3);
    });
    testWidgets('E36 results tablet landscape 1024x768 ts2', (t) async {
      final qs = [q('Q1', Area.clinical)];
      final report = scoreAnswers(qs, const {});
      await shot(t, ResultsScreen(report: report, missed: qs),
          const Size(1024, 768), 2);
    });
    testWidgets('E37 sources 320x568 ts1', (t) async {
      await shot(t, const SourcesScreen(), const Size(320, 568), 1);
    });
    testWidgets('E38 exam info 320x568 ts2', (t) async {
      await shot(t, const ExamInfoScreen(), const Size(320, 568), 2);
    });
    testWidgets('E39 empty practice 320x568 ts3', (t) async {
      await shot(t, const PracticeScreen(title: 'X', questions: []),
          const Size(320, 568), 3);
    });
    testWidgets('E40 home landscape phone 568x320 ts1', (t) async {
      SharedPreferences.setMockInitialValues({});
      await pumpHome(t, size: const Size(568, 320), ts: 1);
      expect(t.takeException(), isNull);
    });
  });
}
