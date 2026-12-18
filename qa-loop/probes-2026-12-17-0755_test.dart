// QA probes 2026-12-17 07:55 — CCHT Dialysis (reproduced-only).
// Compiles against pristine source; asserts desired behaviour.
import 'dart:convert';
import 'dart:io';

import 'package:ccht_dialysis/blueprint.dart';
import 'package:ccht_dialysis/config.dart';
import 'package:ccht_dialysis/main.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_test/flutter_test.dart';

Question q(String id, Area area,
        {int correct = 0,
        String review = 'pending',
        String? stem,
        List<String> choices = const ['alpha', 'beta', 'gamma', 'delta'],
        String activity = 'Recognize and respond to a long activity name here',
        String cognitive = 'application'}) =>
    Question(
      id: id,
      area: area,
      activity: activity,
      cognitive: cognitive,
      stem: stem ?? 'Stem for $id: what should the technician do next?',
      choices: choices,
      correctIndex: correct,
      rationale: 'Rationale for $id explains the safe action in detail.',
      sourceRef: 'MEI Core Curriculum — section to verify at SME review',
      original: true,
      smeReview: review,
    );

Map<String, dynamic> bankJson() => jsonDecode(
    File('assets/questions.json').readAsStringSync()) as Map<String, dynamic>;
List<Map<String, dynamic>> bankItems() =>
    (bankJson()['questions'] as List).cast<Map<String, dynamic>>();

Future<void> pumpHome(WidgetTester t) async {
  rootBundle.clear();
  await t.pumpWidget(const CchtApp());
  for (var i = 0; i < 30; i++) {
    await t.pump();
    if (find.byType(ListView).evaluate().isNotEmpty) return;
    await t.runAsync(
        () async => Future<void>.delayed(const Duration(milliseconds: 200)));
  }
  await t.pump();
}

Widget wrap(Widget child, {double ts = 1, Size size = const Size(390, 844)}) {
  return MaterialApp(
    home: MediaQuery(
      data: MediaQueryData(size: size, textScaler: TextScaler.linear(ts)),
      child: child,
    ),
  );
}

Future<void> setSize(WidgetTester t, Size s) async {
  t.view.physicalSize = s;
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.reset);
}

bool titleTruncated(WidgetTester t, String text) {
  final finder = find.descendant(
      of: find.byType(AppBar), matching: find.byType(Text));
  if (finder.evaluate().isEmpty) return true;
  for (final e in finder.evaluate()) {
    final para = e.renderObject as RenderParagraph;
    if (para.didExceedMaxLines) return true;
  }
  return false;
}

void main() {
  // ---------- content bank audit (controls + tells) ----------
  test('C01 bank shape: 400 draft, all pending/original, ids unique', () {
    final items = bankItems();
    expect(items.length, 400);
    expect(items.map((e) => e['id']).toSet().length, 400);
    expect(items.every((e) => e['smeReview'] == 'pending'), isTrue);
    expect(items.every((e) => e['original'] == true), isTrue);
  });
  test('C02 blueprint + cognitive mix inside NNCC ranges', () {
    final items = bankItems();
    double share(String k, String v) =>
        items.where((e) => e[k] == v).length * 100 / items.length;
    expect(share('area', 'clinical'), inInclusiveRange(48, 52));
    expect(share('area', 'technical'), inInclusiveRange(21, 25));
    expect(share('area', 'environment'), inInclusiveRange(13, 17));
    expect(share('area', 'role'), inInclusiveRange(10, 14));
    expect(share('cognitive', 'application'), inInclusiveRange(63, 67));
    expect(share('cognitive', 'comprehension'), inInclusiveRange(23, 28));
    expect(share('cognitive', 'knowledge'), inInclusiveRange(8, 13));
  });
  test('C03 answer positions balanced 100 each', () {
    final items = bankItems();
    for (var i = 0; i < 4; i++) {
      expect(items.where((e) => e['correctIndex'] == i).length, 100);
    }
  });
  test('C04 correct strictly-longest near chance (<=30%)', () {
    final items = bankItems();
    var strict = 0;
    for (final e in items) {
      final choices = (e['choices'] as List).cast<String>();
      final cl = choices[e['correctIndex'] as int].length;
      final others = [
        for (var i = 0; i < 4; i++)
          if (i != e['correctIndex']) choices[i].length
      ];
      if (cl > others.reduce((a, b) => a > b ? a : b)) strict++;
    }
    expect(strict / items.length, lessThanOrEqualTo(0.30),
        reason: 'strictly-longest correct in $strict/400');
  });
  test('C05 no padding-tail tell: generic tails not distractor-only', () {
    final items = bankItems();
    const tails = [
      'and note it in the treatment record',
      'and reassess at the end of the treatment',
      'before the next scheduled assessment round',
      'and document it for the care team',
      'and review it with the supervising nurse',
      'as part of the routine treatment plan',
      'and check again later in the session',
      'while monitoring the patient closely',
      'and record the findings in the chart',
      'before the treatment is completed',
      'and confirm it against the prescription',
      'as directed by facility protocol',
      'and observe the patient for changes',
      'during the remainder of the session',
      'and report any change that develops',
      'with continued monitoring throughout',
      'and follow up before discharge',
      'as part of standard unit practice',
      'and verify it at the next check',
      'while keeping the patient informed',
      'and update the treatment record accordingly',
      'before the patient leaves the unit',
      'and reassess before the session ends',
      'in line with the care plan for today',
      'and check the patient again shortly',
      'while following the unit protocol',
      'and confirm the plan with the nurse',
      'before the next treatment begins',
      'and monitor for any further change',
      'as part of the documented care plan',
    ];
    bool hasTail(String c) =>
        tails.any((t) => c.toLowerCase().endsWith(t));
    var correctTails = 0, distractorTails = 0, uniqueNonTail = 0;
    for (final e in items) {
      final choices = (e['choices'] as List).cast<String>();
      final ci = e['correctIndex'] as int;
      if (hasTail(choices[ci])) correctTails++;
      distractorTails +=
          choices.where((c) => hasTail(c)).length - (hasTail(choices[ci]) ? 1 : 0);
      if (choices.where((c) => !hasTail(c)).length == 1 &&
          !hasTail(choices[ci])) {
        uniqueNonTail++;
      }
    }
    // A tail must not be a near-perfect distractor marker, and picking the
    // unique tail-less choice must not be a reliable strategy.
    expect(correctTails, greaterThan(80),
        reason: 'tails on correct=$correctTails distractor=$distractorTails');
    expect(uniqueNonTail, lessThan(80),
        reason: 'unique tail-less choice is correct in $uniqueNonTail items');
  });
  test('C06 no duplicate stems / duplicate choices within item', () {
    final items = bankItems();
    expect(items.map((e) => (e['stem'] as String).toLowerCase()).toSet().length,
        items.length);
    for (final e in items) {
      final choices = (e['choices'] as List).cast<String>();
      expect(choices.map((c) => c.toLowerCase().trim()).toSet().length, 4,
          reason: e['id'] as String);
    }
  });

  // ---------- engine edges ----------
  test('C07 practiceAllocation clamps negative/zero session size', () {
    final plenty = {for (final a in Area.values) a: 999};
    expect(practiceAllocation(0, plenty).values.fold(0, (s, v) => s + v), 0);
    final neg = practiceAllocation(-5, plenty);
    expect(neg.values.every((v) => v >= 0), isTrue, reason: '$neg');
    expect(neg.values.fold(0, (s, v) => s + v), 0);
  });
  test('C08 practiceAllocation never exceeds availability / negative avail',
      () {
    final scarce = {
      Area.clinical: 2,
      Area.technical: -3,
      Area.environment: 1,
      Area.role: 0,
    };
    final alloc = practiceAllocation(20, scarce);
    expect(alloc.values.every((v) => v >= 0), isTrue, reason: '$alloc');
    expect(alloc.values.fold(0, (s, v) => s + v), 3);
    expect(alloc[Area.technical], 0);
  });
  test('C09 formatClock clamps negative durations', () {
    expect(formatClock(const Duration(seconds: -90)), '0:00:00');
    expect(formatClock(const Duration(hours: 3)), '3:00:00');
  });
  test('C10 scoreAnswers dedupes duplicate question ids', () {
    final qs = [q('x', Area.clinical), q('x', Area.clinical), q('y', Area.role)];
    final r = scoreAnswers(qs, {'x': 0, 'y': 1});
    expect(r.total, 2);
    expect(r.correct, 1);
  });
  test('C11 MockReadiness dedupes approved ids (no unlock by copies)', () {
    final copies = [
      for (final a in Area.values)
        for (var i = 0; i < a.mockTarget; i++)
          q('same-${a.id}', a, review: 'approved')
    ];
    expect(MockReadiness.fromBank(copies).canRunFullMock, isFalse);
  });
  test('C12 isValid rejects duplicate/empty choices, bad cognitive/activity',
      () {
    expect(q('a', Area.clinical, choices: const ['x', 'x', 'y', 'z']).isValid,
        isFalse);
    expect(q('b', Area.clinical, choices: const ['x', '', 'y', 'z']).isValid,
        isFalse);
    expect(q('c', Area.clinical, cognitive: 'recall').isValid, isFalse);
    expect(q('d', Area.clinical, activity: '  ').isValid, isFalse);
    expect(q('e', Area.clinical).isValid, isTrue);
  });
  test('C13 fromJson tolerates type drift -> invalid, never throws', () {
    final good = bankItems().first;
    for (final drift in <Map<String, dynamic>>[
      {...good, 'area': 'cardiac'},
      {...good, 'correctIndex': '0'},
      {...good, 'correctIndex': 0.0},
      {...good, 'choices': 'not-a-list'},
      {...good, 'choices': ['a', 2, 'c', 'd']},
      {...good, 'stem': null},
      {...good, 'original': 'yes'},
      {...good}..remove('rationale'),
    ]) {
      late Question parsed;
      expect(() => parsed = Question.fromJson(drift), returnsNormally,
          reason: '$drift');
      // Integral double correctIndex may be accepted; everything else invalid.
      if (drift['correctIndex'] is! double) {
        expect(parsed.isValid, isFalse, reason: '$drift');
      }
    }
  });
  test('C14 fromJson normalizes smeReview case/whitespace', () {
    final good = bankItems().first;
    final parsed =
        Question.fromJson({...good, 'smeReview': ' Approved '});
    expect(parsed.smeReview, 'approved');
    expect(MockReadiness.fromBank([parsed]).approvedByArea[Area.clinical], 1);
  });
  test('C15 config bank status is not stale SEED', () {
    expect(AppConfig.bankStatus, isNot(contains('SEED')));
  });

  // ---------- home ----------
  testWidgets('C16 home: mock locked + deficit + disclaimer, no count claim',
      (t) async {
    await setSize(t, const Size(390, 844));
    await pumpHome(t);
    await t.scrollUntilVisible(
        find.textContaining('reviewed questions still needed'), 300);
    await t.pump();
    expect(find.textContaining('reviewed questions still needed'), findsWidgets);
    final btn = t.widget<OutlinedButton>(find.widgetWithText(
        OutlinedButton, 'Start full mock'));
    expect(btn.onPressed, isNull);
    expect(find.textContaining('400 questions'), findsNothing);
    await t.scrollUntilVisible(find.textContaining('Not affiliated'), 300);
    expect(find.textContaining('Not affiliated'), findsWidgets);
    expect(t.takeException(), isNull);
  });
  testWidgets('C17 home rebuild does not reload bank / flash spinner',
      (t) async {
    await setSize(t, const Size(390, 844));
    await pumpHome(t);
    await t.drag(find.byType(ListView), const Offset(0, -600));
    await t.pump();
    await t.pumpWidget(const CchtApp()); // rebuild, same tree
    await t.pump();
    expect(find.byType(CircularProgressIndicator), findsNothing);
    expect(find.text('Clinical'), findsWidgets);
  });
  testWidgets('C18 double-tap area tile pushes one practice screen',
      (t) async {
    await setSize(t, const Size(390, 844));
    await pumpHome(t);
    await t.tap(find.text('Clinical'));
    await t.tap(find.text('Clinical'));
    await t.pumpAndSettle();
    expect(find.byType(PracticeScreen, skipOffstage: false), findsOneWidget);
  });
  testWidgets('C19 mixed practice is interleaved, not 10 clinical first',
      (t) async {
    await setSize(t, const Size(390, 844));
    await pumpHome(t);
    await t.scrollUntilVisible(find.textContaining('Mixed practice'), 300);
    await t.pump();
    await t.tap(find.textContaining('Mixed practice'));
    await t.pumpAndSettle();
    final labels = <String>[];
    for (var i = 0; i < 4; i++) {
      final header = find.textContaining('Question ${i + 1} of 20');
      expect(header, findsOneWidget);
      labels.add(t.widget<Text>(header).data!);
      // answer + check + next
      await t.ensureVisible(find.byType(ListTile).first);
      await t.pump();
      await t.tap(find.byType(ListTile).first);
      await t.pump();
      final check = find.text('Check answer');
      if (check.evaluate().isNotEmpty) {
        await t.ensureVisible(check);
        await t.tap(check);
        await t.pump();
      }
      await t.scrollUntilVisible(find.text('Next'), 300);
      await t.pump();
      await t.tap(find.text('Next'));
      await t.pumpAndSettle();
    }
    expect(labels.where((l) => l.contains('Clinical')).length,
        lessThan(4),
        reason: '$labels');
  });
  testWidgets('C20 area practice does not always start at C01', (t) async {
    await setSize(t, const Size(390, 844));
    await pumpHome(t);
    final c01 = bankItems().first['stem'] as String;
    await t.tap(find.text('Clinical'));
    await t.pumpAndSettle();
    expect(find.text(c01), findsNothing);
  });

  // ---------- practice flow ----------
  testWidgets('C21 practice Next is gated until answer checked', (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Clinical',
        questions: [q('a', Area.clinical), q('b', Area.clinical)])));
    await t.pump();
    await t.ensureVisible(find.text('Next'));
    await t.pump();
    await t.tap(find.text('Next'));
    await t.pump();
    // header may be scrolled off; scroll back to top
    await t.drag(find.byType(ListView), const Offset(0, 2000));
    await t.pump();
    expect(find.textContaining('Question 1 of 2'), findsOneWidget);
    await t.ensureVisible(find.text('alpha'));
    await t.pump();
    await t.tap(find.text('alpha'));
    await t.pump();
    await t.ensureVisible(find.text('Next'));
    await t.pump();
    await t.tap(find.text('Next')); // chosen but not checked
    await t.pump();
    await t.drag(find.byType(ListView), const Offset(0, 2000));
    await t.pump();
    expect(find.textContaining('Question 1 of 2'), findsOneWidget);
  });
  testWidgets('C22 double-tap Next advances exactly one question', (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Mock',
        timed: const Duration(hours: 3),
        questions: [
          q('a', Area.clinical),
          q('b', Area.clinical),
          q('c', Area.clinical)
        ])));
    await t.pump();
    await t.ensureVisible(find.text('Next'));
    await t.pump();
    await t.tap(find.text('Next'));
    await t.tap(find.text('Next'));
    await t.pumpAndSettle();
    await t.drag(find.byType(ListView), const Offset(0, 2000));
    await t.pump();
    expect(find.textContaining('Question 2 of 3'), findsOneWidget);
  });
  testWidgets('C23 mock Previous returns with answer preserved', (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Mock',
        timed: const Duration(hours: 3),
        questions: [q('a', Area.clinical), q('b', Area.clinical)])));
    await t.pump();
    await t.tap(find.text('beta'));
    await t.pump();
    await t.tap(find.text('Next'));
    await t.pumpAndSettle();
    expect(find.text('Previous'), findsOneWidget);
    await t.tap(find.text('Previous'));
    await t.pumpAndSettle();
    expect(find.textContaining('Question 1 of 2'), findsOneWidget);
    final tiles = t.widgetList<ListTile>(find.byType(ListTile)).toList();
    expect(tiles[1].selected, isTrue);
  });
  testWidgets('C24 choice tile exposes selected state', (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(
        PracticeScreen(title: 'Clinical', questions: [q('a', Area.clinical)])));
    await t.pump();
    await t.tap(find.text('gamma'));
    await t.pump();
    final tiles = t.widgetList<ListTile>(find.byType(ListTile)).toList();
    expect(tiles[2].selected, isTrue);
  });
  testWidgets('C25 next question starts scrolled to top', (t) async {
    await setSize(t, const Size(390, 600));
    final long = q('a', Area.clinical,
        stem: 'Long stem. ' * 60,
        choices: ['choice one ' * 12, 'b', 'c', 'd']);
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Mock',
        timed: const Duration(hours: 3),
        questions: [long, q('b', Area.clinical)])));
    await t.pump();
    for (var i = 0; i < 10 && find.text('Next').evaluate().isEmpty; i++) {
      await t.drag(find.byType(ListView), const Offset(0, -800));
      await t.pump();
    }
    await t.ensureVisible(find.text('Next'));
    await t.tap(find.text('Next'));
    await t.pumpAndSettle();
    final pos = t.state<ScrollableState>(find.byType(Scrollable).first).position;
    expect(pos.pixels, 0);
    expect(find.textContaining('Question 2 of 2'), findsOneWidget);
  });
  testWidgets('C26 mock timer expiry finishes to results once', (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Mock',
        timed: const Duration(seconds: 3),
        questions: [q('a', Area.clinical)])));
    await t.pump();
    await t.pump(const Duration(seconds: 4));
    await t.pumpAndSettle();
    expect(find.byType(ResultsScreen, skipOffstage: false), findsOneWidget);
  });
  testWidgets('C27 double-tap See results pushes one results screen',
      (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Mock',
        timed: const Duration(hours: 3),
        questions: [q('a', Area.clinical)])));
    await t.pump();
    await t.ensureVisible(find.text('See results'));
    await t.pump();
    await t.tap(find.text('See results'));
    await t.tap(find.text('See results'));
    await t.pumpAndSettle();
    expect(find.byType(ResultsScreen, skipOffstage: false), findsOneWidget);
  });
  testWidgets('C28 reveal shows rationale; answer locked after reveal',
      (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(
        PracticeScreen(title: 'Clinical', questions: [q('a', Area.clinical)])));
    await t.pump();
    await t.tap(find.text('beta'));
    await t.pump();
    await t.tap(find.text('Check answer'));
    await t.pump();
    expect(find.textContaining('Rationale for a'), findsOneWidget);
    expect(find.textContaining('Not quite'), findsOneWidget);
    await t.tap(find.text('alpha'));
    await t.pump();
    expect(find.textContaining('Not quite'), findsOneWidget);
  });
  testWidgets('C29 empty practice shows empty state, no crash', (t) async {
    await t.pumpWidget(
        wrap(const PracticeScreen(title: 'Clinical', questions: [])));
    await t.pump();
    expect(find.textContaining('No questions'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  // ---------- results / info ----------
  testWidgets('C30 results distinguishes not-answered from wrong answer',
      (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(PracticeScreen(
        title: 'Mock',
        timed: const Duration(hours: 3),
        questions: [q('a', Area.clinical), q('b', Area.technical)])));
    await t.pump();
    await t.tap(find.text('beta')); // wrong on Q1
    await t.pump();
    await t.ensureVisible(find.text('Next'));
    await t.pump();
    await t.tap(find.text('Next'));
    await t.pumpAndSettle();
    await t.ensureVisible(find.text('See results')); // Q2 skipped
    await t.pump();
    await t.tap(find.text('See results'));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.textContaining('Not answered'), 300);
    expect(find.textContaining('Not answered'), findsWidgets);
    expect(find.textContaining('Your answer'), findsWidgets);
  });
  testWidgets('C31 exam info NNCC address is selectable/copyable', (t) async {
    await setSize(t, const Size(390, 844));
    await t.pumpWidget(wrap(const ExamInfoScreen()));
    await t.pump();
    await t.scrollUntilVisible(find.byType(SelectableText), 300);
    await t.pump();
    final selectable = find.byType(SelectableText);
    expect(
        selectable.evaluate().any((e) =>
            (e.widget as SelectableText).data?.contains('nncc-exam.org') ??
            false),
        isTrue);
  });

  // ---------- visual gate: 320pt ts1/2/3, iPad, landscape ----------
  for (final ts in [1.0, 2.0, 3.0]) {
    testWidgets('C32 home no overflow/truncation 320 ts$ts', (t) async {
      await setSize(t, const Size(320, 568));
      t.platformDispatcher.textScaleFactorTestValue = ts;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      await pumpHome(t);
      expect(t.takeException(), isNull);
      expect(titleTruncated(t, 'CCHT Dialysis Prep'), isFalse);
      await t.drag(find.byType(ListView), const Offset(0, -2000));
      await t.pump();
      expect(t.takeException(), isNull);
    });
    testWidgets('C33 practice longest item no overflow 320 ts$ts', (t) async {
      await setSize(t, const Size(320, 568));
      final items = bankItems();
      final longest = items.reduce((a, b) =>
          (a['stem'] as String).length > (b['stem'] as String).length ? a : b);
      final question = Question.fromJson(longest);
      await t.pumpWidget(wrap(
          PracticeScreen(
              title: 'Mixed practice (blueprint-weighted)',
              timed: const Duration(hours: 3),
              questions: [question, q('b', Area.role)]),
          ts: ts,
          size: const Size(320, 568)));
      await t.pump();
      expect(t.takeException(), isNull);
      await t.drag(find.byType(ListView), const Offset(0, -3000));
      await t.pump();
      expect(t.takeException(), isNull);
    });
    testWidgets('C34 exam info no overflow 320 ts$ts', (t) async {
      await setSize(t, const Size(320, 568));
      await t.pumpWidget(
          wrap(const ExamInfoScreen(), ts: ts, size: const Size(320, 568)));
      await t.pump();
      expect(t.takeException(), isNull);
      await t.drag(find.byType(ListView), const Offset(0, -3000));
      await t.pump();
      expect(t.takeException(), isNull);
    });
    testWidgets('C35 results no overflow 320 ts$ts', (t) async {
      await setSize(t, const Size(320, 568));
      final qs = [for (var i = 0; i < 5; i++) q('q$i', Area.values[i % 4])];
      await t.pumpWidget(wrap(
          ResultsScreen(report: scoreAnswers(qs, const {}), missed: qs),
          ts: ts,
          size: const Size(320, 568)));
      await t.pump();
      expect(t.takeException(), isNull);
      await t.drag(find.byType(ListView), const Offset(0, -3000));
      await t.pump();
      expect(t.takeException(), isNull);
    });
  }
  testWidgets('C36 practice buttons not clipped 320 ts3', (t) async {
    await setSize(t, const Size(320, 568));
    await t.pumpWidget(wrap(
        PracticeScreen(title: 'Role Responsibilities', questions: [
          q('a', Area.role),
          q('b', Area.role)
        ]),
        ts: 3,
        size: const Size(320, 568)));
    await t.pump();
    expect(t.takeException(), isNull);
    expect(titleTruncated(t, 'Role Responsibilities'), isFalse);
  });
  testWidgets('C37 iPad home content width constrained (not full-bleed)',
      (t) async {
    await setSize(t, const Size(1024, 1366));
    await pumpHome(t);
    expect(t.takeException(), isNull);
    final listWidth = t.getSize(find.byType(ListView)).width;
    expect(listWidth, lessThanOrEqualTo(800), reason: 'ListView $listWidth');
  });
  testWidgets('C38 landscape practice no overflow', (t) async {
    await setSize(t, const Size(844, 390));
    await t.pumpWidget(wrap(
        PracticeScreen(
            title: 'Clinical',
            timed: const Duration(hours: 3),
            questions: [q('a', Area.clinical), q('b', Area.clinical)]),
        size: const Size(844, 390)));
    await t.pump();
    expect(t.takeException(), isNull);
  });
  testWidgets('C39 primary buttons meet 48dp tap target', (t) async {
    await setSize(t, const Size(390, 844));
    await pumpHome(t);
    final btn = find.widgetWithText(FilledButton, 'Mixed practice · 20 questions');
    await t.scrollUntilVisible(btn, 300);
    await t.pump();
    expect(btn, findsOneWidget);
    expect(t.getSize(btn).height, greaterThanOrEqualTo(48));
  });
  testWidgets('C40 dark mode home + practice no exception', (t) async {
    await setSize(t, const Size(390, 844));
    t.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
    addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
    await pumpHome(t);
    expect(t.takeException(), isNull);
    await t.tap(find.text('Clinical'));
    await t.pumpAndSettle();
    expect(t.takeException(), isNull);
  });
}
