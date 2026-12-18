// Widget smoke test for the CCHT app (replaces the flutter-create
// template counter test, which referenced an app that does not exist
// here — scaffold defect caught 2026-12-18).

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:ccht_dialysis/main.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));
  testWidgets('Home loads the bank and shows the draft banner',
      (WidgetTester tester) async {
    // The bank loads from a real asset bundle, which needs real async
    // time (pumpAndSettle deadlocks on it under fake async).
    await tester.runAsync(() async {
      await tester.pumpWidget(const CchtApp());
      await Future<void>.delayed(const Duration(seconds: 2));
    });
    await tester.pump();

    expect(find.text('CCHT Dialysis Prep'), findsOneWidget);
    expect(find.textContaining('Draft question bank'), findsOneWidget);
    expect(find.text('Practice by blueprint area'), findsOneWidget);
    // Mock stays locked while the bank is unreviewed (SME gate) — the
    // mock card sits below the fold in the home ListView.
    await tester.scrollUntilVisible(
        find.textContaining('Full mock unlocks'), 200);
    expect(find.textContaining('Full mock unlocks'), findsOneWidget);
  });
}
