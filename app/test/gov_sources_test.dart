// GOV-SOURCE-LINK GATE (in-app half) — pins the Sources block so the
// in-app text cannot drift from the store listing's GOV block.
import 'package:flutter_test/flutter_test.dart';

import 'package:ccht_dialysis/config.dart';

void main() {
  test('sources block carries disclaimer + official NNCC URL', () {
    final block = AppConfig.sourcesBlock;
    expect(block, contains('not affiliated with, endorsed by, or '
        'authorized by'));
    expect(block, contains('Nephrology Nursing Certification '
        'Commission (NNCC)'));
    expect(block, contains('No licence or exam pass is guaranteed'));
    expect(block, contains('not medical or professional advice'));
    expect(block, contains(AppConfig.officialSourceUrl));
    expect(AppConfig.officialSourceUrl,
        'https://www.nncc-exam.org/certification');
  });

  test('short disclaimer names NNCC and the no-pass rule', () {
    expect(AppConfig.disclaimer, contains('Not affiliated with or '
        'endorsed by'));
    expect(AppConfig.disclaimer, contains('No pass is guaranteed'));
  });
}
