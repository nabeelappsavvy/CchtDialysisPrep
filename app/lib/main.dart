import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:url_launcher/url_launcher.dart';

import 'blueprint.dart';
import 'config.dart';
import 'progress.dart';

void main() => runApp(const CchtApp());

class CchtApp extends StatelessWidget {
  const CchtApp({super.key});
  @override
  Widget build(BuildContext context) {
    final scheme = ColorScheme.fromSeed(seedColor: const Color(0xFF0E6E6E));
    return MaterialApp(
      title: 'CCHT Dialysis Prep',
      theme: ThemeData(colorScheme: scheme, useMaterial3: true),
      darkTheme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF0E6E6E), brightness: Brightness.dark),
        useMaterial3: true,
      ),
      themeMode: ThemeMode.system,
      home: const HomeScreen(),
    );
  }
}

Future<List<Question>> loadBank() async {
  final raw = await rootBundle.loadString('assets/questions.json');
  return parseBankJson(raw);
}

/// Constrain content width on tablet/landscape (QA 2026-12-17: home was
/// full-bleed stretched on iPad).
Widget _constrained(Widget child) => Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 760),
        child: child,
      ),
    );

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  // Cached in state: rebuilding (theme/rotation) must not reload the bank
  // or reset scroll (QA 2026-12-17).
  late Future<List<Question>> _bankFuture;
  bool _pushing = false;
  ProgressStore? _progress;

  @override
  void initState() {
    super.initState();
    _bankFuture = loadBank();
    _reloadProgress();
  }

  Future<void> _reloadProgress() async {
    final store = await ProgressStore.load();
    if (mounted) setState(() => _progress = store);
  }

  void _retry() => setState(() => _bankFuture = loadBank());

  Future<void> _push(Widget screen) async {
    if (_pushing) return; // double-tap guard
    _pushing = true;
    await Navigator.push(
        context, MaterialPageRoute(builder: (_) => screen));
    _pushing = false;
    // A finished session may have changed the missed deck / counts.
    _reloadProgress();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      // Short AppBar title; full name is the body heading (hard visual
      // gate: long titles truncated at 320pt / large text).
      appBar: AppBar(title: const FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text('CCHT Prep'))),
      body: FutureBuilder<List<Question>>(
        future: _bankFuture,
        builder: (context, snap) {
          if (snap.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snap.hasError || !snap.hasData) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Text('Question bank could not be loaded.'),
                    const SizedBox(height: 16),
                    FilledButton(
                        onPressed: _retry, child: const Text('Retry')),
                  ],
                ),
              ),
            );
          }
          final bank = snap.data!;
          final readiness = MockReadiness.fromBank(bank);
          return _constrained(ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text('CCHT Dialysis Prep',
                  style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 4),
              Text('Certified Clinical Hemodialysis Technician',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 4),
              const Text(
                  'Exam: 150 questions · 3 hours · pass is a standard score '
                  'of 95, approximately 74% correct (NNCC).'),
              const SizedBox(height: 12),
              // Honesty banner: draft bank, SME review pending, no count claim.
              Card(
                color: Theme.of(context).colorScheme.secondaryContainer,
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Text(
                      'Draft question bank (original draft questions, '
                      'expert review pending). This is a study '
                      'preview, not a reviewed bank, and no pass is '
                      'guaranteed.'),
                ),
              ),
              const SizedBox(height: 16),
              Text('Practice by blueprint area',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              for (final area in Area.values)
                Card(
                  child: ListTile(
                    minTileHeight: 64,
                    title: Text(area.label),
                    subtitle: Text(
                        '${area.percentRange.$1}–${area.percentRange.$2}% of '
                        'exam · ${area.itemRange.$1}–${area.itemRange.$2} '
                        'exam questions · draft practice'),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => _push(PracticeScreen(
                      title: area.label,
                      questions: areaSession(bank, area),
                    )),
                  ),
                ),
              const SizedBox(height: 8),
              FilledButton.icon(
                onPressed: () => _push(PracticeScreen(
                  title: 'Mixed practice (blueprint-weighted)',
                  questions: weightedSession(bank, 20),
                )),
                icon: const Icon(Icons.shuffle),
                label: const Text('Mixed practice · 20 questions'),
              ),
              const SizedBox(height: 16),
              Text('Missed-question deck',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // QA 2026-12-23: count and enablement use the
                      // deck RESOLVED against this bank, never the raw
                      // stored id set — foreign/stale ids (bank update,
                      // restored backup) previously claimed "N
                      // question(s) waiting" and enabled re-practice
                      // into the empty-session screen.
                      Text(_progress == null
                          ? 'Questions you miss are saved here for '
                              're-practice.'
                          : _progress!.missedQuestions(bank).isEmpty
                              ? 'Nothing waiting. Questions you miss in '
                                  'practice are saved here for '
                                  're-practice — answer one correctly '
                                  'and it leaves the deck.'
                              : '${_progress!.missedQuestions(bank).length} '
                                  'question(s) waiting. Re-practice '
                                  'clears each one you answer '
                                  'correctly.'),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: _progress == null ||
                                _progress!.missedQuestions(bank).isEmpty
                            ? null
                            : () => _push(PracticeScreen(
                                  title: 'Missed deck · re-practice',
                                  questions:
                                      _progress!.missedQuestions(bank),
                                )),
                        icon: const Icon(Icons.replay),
                        label: const Text('Re-practice missed deck'),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text('Full mock exam',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('150 questions · 3:00:00 · scored against '
                          'the approximate 74% pass line '
                          '(about 111 of 150).'),
                      const SizedBox(height: 8),
                      for (final area in Area.values)
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 2),
                          child: Row(
                            children: [
                              Expanded(child: Text(area.label)),
                              const SizedBox(width: 12),
                              Text('${area.mockTarget} questions'),
                            ],
                          ),
                        ),
                      const SizedBox(height: 8),
                      if (!readiness.canRunFullMock)
                        Text(
                          'Full mock unlocks when the reviewed bank holds '
                          'the full blueprint allocation '
                          '(${readiness.totalDeficit} reviewed questions '
                          'still needed). Unreviewed questions never unlock it.',
                          style: TextStyle(
                              color: Theme.of(context).colorScheme.error),
                        ),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: readiness.canRunFullMock
                            ? () => _push(PracticeScreen(
                                  title: 'Full mock · 150 questions',
                                  questions: mockQuestions(bank),
                                  timed: const Duration(hours: 3),
                                ))
                            : null,
                        icon: const Icon(Icons.timer_outlined),
                        label: const Text('Start full mock'),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              OutlinedButton.icon(
                onPressed: () => _push(const ExamInfoScreen()),
                icon: const Icon(Icons.info_outline),
                label: const Text('Exam facts & eligibility'),
              ),
              const SizedBox(height: 8),
              OutlinedButton.icon(
                onPressed: () => _push(const SourcesScreen()),
                icon: const Icon(Icons.menu_book_outlined),
                label: const Text('Official sources & disclaimer'),
              ),
              const SizedBox(height: 16),
              Text(AppConfig.disclaimer,
                  style: Theme.of(context).textTheme.bodySmall),
            ],
          ));
        },
      ),
    );
  }
}

class PracticeScreen extends StatefulWidget {
  final String title;
  final List<Question> questions;
  final Duration? timed;
  const PracticeScreen(
      {super.key, required this.title, required this.questions, this.timed});
  @override
  State<PracticeScreen> createState() => _PracticeScreenState();
}

class _PracticeScreenState extends State<PracticeScreen> {
  int _index = 0;
  final Map<String, int> _answers = {};
  final Set<String> _revealedIds = {};
  final ScrollController _scroll = ScrollController();
  Duration? _remaining;
  DateTime? _deadline;
  Timer? _timer;
  bool _finished = false;
  bool _stepping = false;

  bool get _isMock => widget.timed != null;

  @override
  void initState() {
    super.initState();
    if (widget.timed != null) {
      // Wall-clock deadline: background throttling / timer drift must not
      // grant extra mock time (QA 2026-12-17).
      _deadline = DateTime.now().add(widget.timed!);
      _remaining = widget.timed;
      _timer = Timer.periodic(const Duration(seconds: 1), (_) {
        if (!mounted || _finished) return;
        // Tick decrement, capped by the wall-clock deadline so time in
        // the background still counts against the mock.
        final byWall = _deadline!.difference(DateTime.now());
        final byTick = _remaining! - const Duration(seconds: 1);
        final left = byWall < byTick ? byWall : byTick;
        setState(() => _remaining = left.isNegative ? Duration.zero : left);
        if (_remaining == Duration.zero) _finish();
      });
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    _scroll.dispose();
    super.dispose();
  }

  void _finish() {
    if (_finished) return; // timer expiry + tap race / double-tap
    _finished = true;
    _timer?.cancel();
    // Persist the session (missed deck + counts) WITHOUT blocking the
    // results navigation: fire-and-forget, and ProgressStore is
    // best-effort/never-throws by design. (Awaiting the platform
    // channel here delayed results navigation — QA probes C26/C27/C30
    // caught it 2026-12-18.)
    ProgressStore.load().then((store) => store.recordSession(
        questions: widget.questions, answers: Map.of(_answers)));
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => ResultsScreen(
          report: scoreAnswers(widget.questions, _answers),
          missed: widget.questions
              .where((q) => _answers[q.id] != q.correctIndex)
              .toList(),
          answers: Map.of(_answers),
        ),
      ),
    );
  }

  void _step(int delta) {
    if (_stepping || _finished) return; // double-tap must not skip
    _stepping = true;
    WidgetsBinding.instance
        .addPostFrameCallback((_) => _stepping = false);
    final next = _index + delta;
    if (next < 0) return;
    if (next >= widget.questions.length) {
      _finish();
      return;
    }
    setState(() => _index = next);
    // New question starts at the top, stem visible (QA 2026-12-17).
    if (_scroll.hasClients) _scroll.jumpTo(0);
  }

  @override
  Widget build(BuildContext context) {
    if (widget.questions.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text('Practice'))),
        body: const Center(child: Text('No questions available yet.')),
      );
    }
    final q = widget.questions[_index];
    final chosen = _answers[q.id];
    final revealed = _revealedIds.contains(q.id);
    final textScale = MediaQuery.textScalerOf(context).scale(1);
    final stackButtons =
        textScale > 1.4 || MediaQuery.sizeOf(context).width < 340;
    return Scaffold(
      appBar: AppBar(
        title: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(_isMock ? 'Mock exam' : 'Practice')),
        actions: [
          if (_remaining != null)
            Center(
              child: Padding(
                padding: const EdgeInsets.only(right: 16),
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(formatClock(_remaining!),
                      style: Theme.of(context).textTheme.titleMedium),
                ),
              ),
            ),
        ],
      ),
      body: _constrained(ListView(
        controller: _scroll,
        padding: const EdgeInsets.all(16),
        children: [
          Text(widget.title,
              style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text('Question ${_index + 1} of ${widget.questions.length} · '
              '${q.area.label}'),
          const SizedBox(height: 4),
          LinearProgressIndicator(
              value: (_index + 1) / widget.questions.length),
          const SizedBox(height: 12),
          Wrap(spacing: 8, runSpacing: 4, children: [
            _Tag(q.activity),
            _Tag(q.cognitive),
            if (q.smeReview != 'approved')
              const _Tag('Expert review pending'),
          ]),
          const SizedBox(height: 12),
          Text(q.stem, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 12),
          for (var i = 0; i < q.choices.length; i++)
            Card(
              color: revealed && i == q.correctIndex
                  ? Theme.of(context).colorScheme.primaryContainer
                  : revealed && i == chosen
                      ? Theme.of(context).colorScheme.errorContainer
                      : null,
              child: ListTile(
                minTileHeight: 56,
                selected: chosen == i,
                leading: Icon(chosen == i
                    ? Icons.radio_button_checked
                    : Icons.radio_button_unchecked),
                title: Text(q.choices[i]),
                onTap: revealed
                    ? null
                    : () => setState(() => _answers[q.id] = i),
              ),
            ),
          if (revealed && !_isMock) ...[
            const SizedBox(height: 12),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                        chosen == q.correctIndex
                            ? 'Correct'
                            : 'Not quite — review the rationale',
                        style: Theme.of(context).textTheme.titleSmall),
                    const SizedBox(height: 6),
                    Text(q.rationale),
                    const SizedBox(height: 6),
                    Text('Reference: ${q.sourceRef}',
                        style: Theme.of(context).textTheme.bodySmall),
                  ],
                ),
              ),
            ),
          ],
          const SizedBox(height: 16),
          _navButtons(
            stack: stackButtons,
            revealed: revealed,
            chosen: chosen,
            q: q,
          ),
        ],
      )),
    );
  }

  Widget _navButtons({
    required bool stack,
    required bool revealed,
    required int? chosen,
    required Question q,
  }) {
    final isLast = _index + 1 >= widget.questions.length;
    // Practice: Next is gated until the answer is checked, so a question
    // cannot be skipped past its rationale (QA 2026-12-17). Mock: skipping
    // is exam behaviour; Previous allows review before finishing.
    final canNext = _isMock || revealed;
    final buttons = <Widget>[
      if (_index > 0)
        OutlinedButton(
          onPressed: () => _step(-1),
          child: const Text('Previous'),
        ),
      if (!_isMock && !revealed)
        OutlinedButton(
          onPressed: chosen == null
              ? null
              : () => setState(() => _revealedIds.add(q.id)),
          child: const Text('Check answer'),
        ),
      FilledButton(
        onPressed: canNext ? () => _step(1) : null,
        child: Text(isLast ? 'See results' : 'Next'),
      ),
    ];
    if (stack) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < buttons.length; i++) ...[
            if (i > 0) const SizedBox(height: 12),
            buttons[i],
          ],
        ],
      );
    }
    return Row(
      children: [
        for (var i = 0; i < buttons.length; i++) ...[
          if (i > 0) const SizedBox(width: 12),
          Expanded(child: buttons[i]),
        ],
      ],
    );
  }
}

/// Wrapping tag (Chip overflowed at 320pt / textScale 3, QA 2026-12-17).
class _Tag extends StatelessWidget {
  final String label;
  const _Tag(this.label);
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        border: Border.all(color: Theme.of(context).colorScheme.outline),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Text(label, style: Theme.of(context).textTheme.labelLarge),
    );
  }
}

class ResultsScreen extends StatelessWidget {
  final ScoreReport report;
  final List<Question> missed;
  final Map<String, int> answers;
  const ResultsScreen(
      {super.key,
      required this.report,
      required this.missed,
      this.answers = const {}});
  @override
  Widget build(BuildContext context) {
    final pct = report.percent;
    return Scaffold(
      appBar: AppBar(title: const FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text('Results'))),
      body: _constrained(ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('${report.correct} of ${report.total} · '
              '${pct.toStringAsFixed(1)}%',
              style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          // Score bar with the approximate 74% pass line marked.
          LayoutBuilder(builder: (context, c) {
            return Stack(
              children: [
                LinearProgressIndicator(
                    value: (pct / 100).clamp(0, 1), minHeight: 14),
                Positioned(
                  left: c.maxWidth * ExamFacts.approxPassPercent / 100 - 1,
                  top: 0,
                  bottom: 0,
                  child: Container(
                      width: 2,
                      color: Theme.of(context).colorScheme.error),
                ),
              ],
            );
          }),
          const SizedBox(height: 6),
          Text(report.atOrAboveApproxPassLine
              ? 'At or above the approximate 74% pass line '
                  '(+${report.pointsVsPassLine.toStringAsFixed(1)} points). '
                  'NNCC passes at a standard score of 95, approximately '
                  '74% correct — a study signal, not a guarantee.'
              : 'Below the approximate 74% pass line '
                  '(${report.pointsVsPassLine.toStringAsFixed(1)} points). '
                  'NNCC passes at a standard score of 95, approximately '
                  '74% correct — keep practising your weakest area.'),
          const SizedBox(height: 16),
          Text('By blueprint area',
              style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          for (final s in report.byArea)
            Card(
              child: ListTile(
                minTileHeight: 56,
                title: Text(s.area.label),
                subtitle: Text(s.total == 0
                    ? 'Not attempted in this session'
                    : '${s.correct} of ${s.total} · '
                        '${s.percent.toStringAsFixed(0)}% '
                        '(exam weight ${s.area.percentRange.$1}–'
                        '${s.area.percentRange.$2}%)'),
              ),
            ),
          if (report.weakestArea != null) ...[
            const SizedBox(height: 12),
            Text('Weakest attempted area: ${report.weakestArea!.area.label}. '
                'Review the missed questions below, then practise that '
                'area.'),
          ],
          const SizedBox(height: 16),
          Text('Missed questions (${missed.length})',
              style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          for (final q in missed)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(q.stem,
                        style: Theme.of(context).textTheme.titleSmall),
                    const SizedBox(height: 6),
                    Text(answers.containsKey(q.id)
                        ? 'Your answer: ${q.choices[answers[q.id]!]}'
                        : 'Not answered'),
                    const SizedBox(height: 6),
                    Text('Correct answer: ${q.choices[q.correctIndex]}'),
                    const SizedBox(height: 6),
                    Text(q.rationale),
                    const SizedBox(height: 6),
                    Text('${q.area.label} · ${q.activity} · '
                        'Reference: ${q.sourceRef}',
                        style: Theme.of(context).textTheme.bodySmall),
                  ],
                ),
              ),
            ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: () =>
                Navigator.popUntil(context, (r) => r.isFirst),
            child: const Text('Back to home'),
          ),
        ],
      )),
    );
  }
}

class ExamInfoScreen extends StatelessWidget {
  const ExamInfoScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text('Exam facts'))),
      body: _constrained(ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Exam facts & eligibility',
              style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 8),
          const Text('The CCHT credential (Certified Clinical Hemodialysis '
              'Technician) is issued by the Nephrology Nursing '
              'Certification Commission (NNCC) for entry-level hemodialysis '
              'patient care technicians.'),
          const SizedBox(height: 12),
          const _Fact('Format', '150 questions · 3 hours'),
          const _Fact('Passing',
              'Standard score 95, approximately 74% correct'),
          const _Fact('Clinical', '48–52% · 71–78 questions'),
          const _Fact('Technical', '21–25% · 32–38 questions'),
          const _Fact('Environment', '13–17% · 19–25 questions'),
          const _Fact('Role Responsibilities', '10–14% · 15–20 questions'),
          const _Fact('Eligibility (summary)',
              'High-school diploma/GED plus completed hemodialysis '
              'technician training (classroom and supervised clinical). '
              'Six months / 1,000 hours of experience is recommended, not '
              'required. CMS and state requirements also apply.'),
          const _Fact('Official source',
              'Always confirm current details, fees and application steps '
              'with NNCC before applying:'),
          // Selectable so the address can be copied until url_launcher
          // wiring lands with account assignment (QA 2026-12-17).
          const SelectableText('nncc-exam.org'),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(
                    builder: (_) => const SourcesScreen())),
            icon: const Icon(Icons.menu_book_outlined),
            label: const Text('Official sources & disclaimer'),
          ),
          const SizedBox(height: 16),
          Text(AppConfig.disclaimer,
              style: Theme.of(context).textTheme.bodySmall),
        ],
      )),
    );
  }
}

/// GOV-SOURCE-LINK GATE (in-app half): dedicated Sources screen with
/// the SAME disclaimer + official-source block as the store listing
/// (LISTING.md). Text lives in AppConfig.sourcesBlock so the two halves
/// cannot drift apart; a unit test pins the URL + disclaimer wording.
class SourcesScreen extends StatelessWidget {
  const SourcesScreen({super.key});

  Future<void> _openSource(BuildContext context) async {
    final uri = Uri.parse(AppConfig.officialSourceUrl);
    var ok = false;
    try {
      ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
    } catch (_) {
      ok = false;
    }
    if (!ok && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Could not open the link — the address is '
                'shown below so you can type it into a browser.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text('Sources'))),
      body: _constrained(ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Official sources & disclaimer',
              style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 12),
          const Text(AppConfig.sourcesBlock),
          const SizedBox(height: 16),
          FilledButton.icon(
            onPressed: () => _openSource(context),
            icon: const Icon(Icons.open_in_new),
            label: const Text('Open the NNCC certification page'),
          ),
          const SizedBox(height: 12),
          const Text('Official source address (copyable):'),
          const SizedBox(height: 4),
          const SelectableText(AppConfig.officialSourceUrl),
          const SizedBox(height: 16),
          Text(
              'Question rationales cite their study sources inside each '
              'practice session. Exam facts in this app (format, '
              'blueprint weights, eligibility summary) follow the '
              'official source above — always confirm current details, '
              'fees and application steps with NNCC before applying.',
              style: Theme.of(context).textTheme.bodySmall),
        ],
      )),
    );
  }
}

class _Fact extends StatelessWidget {
  final String label;
  final String value;
  const _Fact(this.label, this.value);
  @override
  Widget build(BuildContext context) {
    final stack = MediaQuery.textScalerOf(context).scale(1) > 1.3 ||
        MediaQuery.sizeOf(context).width < 360;
    final labelWidget = Text(label,
        style: const TextStyle(fontWeight: FontWeight.w600));
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: stack
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [labelWidget, const SizedBox(height: 2), Text(value)],
            )
          : Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(width: 150, child: labelWidget),
                Expanded(child: Text(value)),
              ],
            ),
    );
  }
}
