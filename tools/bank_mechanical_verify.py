#!/usr/bin/env python3
"""Mechanical verification of the CCHT draft question bank.

Machine-checkable properties ONLY: schema, answer-key structural
consistency, duplicates (exact + near), formatting, citation presence/
specificity, known gaming tells (padding tails, absolutes, length rank,
position balance), activity-label inventory. Semantic/medical correctness
is NOT checked here and is never claimed by this script.

Usage: bank_mechanical_verify.py [path-to-questions.json]
Writes qa-loop/BANK-MECHANICAL-VERIFY-2026-12-18.json + prints summary.
"""
import json, re, sys, collections, itertools, os

PATH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    os.path.dirname(__file__), "..", "app", "assets", "questions.json")
OUT = os.path.join(os.path.dirname(__file__), "..", "qa-loop",
                   "BANK-MECHANICAL-VERIFY-2026-12-18.json")

d = json.load(open(PATH))
items = d["questions"] if isinstance(d, dict) else d
R = {"bankVersion": d.get("bankVersion"), "status": d.get("status"),
     "total": len(items)}

REQ = ["id", "area", "activity", "cognitive", "stem", "choices",
       "correctIndex", "rationale", "sourceRef", "original", "smeReview"]
AREAS = {"clinical", "technical", "environment", "role"}
COG = {"application", "comprehension", "knowledge"}

def norm(s):
    return re.sub(r"\s+", " ", s.strip().lower())

schema_bad, key_bad, choice_bad, empty_bad = [], [], [], []
ids = collections.Counter()
areas = collections.Counter(); cogs = collections.Counter()
pos = collections.Counter()
src = collections.Counter(); src_specific = 0
sme = collections.Counter(); orig = collections.Counter()
activities = collections.Counter()
fmt = collections.Counter()
tails = ["and note it in the treatment record",
         "and reassess at the end of the treatment",
         "before the next scheduled assessment round"]
tail_on_correct, tail_on_distr = 0, 0
ABS = ["only", "always", "never"]
abs_correct = collections.Counter(); abs_distr = collections.Counter()
len_rank = collections.Counter()
allabove = []

for q in items:
    qid = q.get("id", "?")
    ids[qid] += 1
    if any(k not in q for k in REQ):
        schema_bad.append(qid)
    areas[q.get("area")] += 1; cogs[q.get("cognitive")] += 1
    sme[q.get("smeReview")] += 1; orig[q.get("original")] += 1
    activities[q.get("activity", "")] += 1
    ch = q.get("choices", [])
    ci = q.get("correctIndex")
    if not isinstance(ci, int) or not (0 <= ci < len(ch)):
        key_bad.append(qid); continue
    pos[ci] += 1
    if len(ch) != 4 or len({norm(c) for c in ch}) != 4:
        choice_bad.append(qid)
    if not q.get("stem", "").strip() or not q.get("rationale", "").strip() \
       or not q.get("activity", "").strip():
        empty_bad.append(qid)
    # formatting
    for field in ("stem", "rationale"):
        t = q.get(field, "")
        if t != t.strip(): fmt[field + "_outer_ws"] += 1
        if "  " in t: fmt[field + "_double_space"] += 1
    if not q.get("stem", "").rstrip().endswith(("?", ".", ":")):
        fmt["stem_no_terminal_punct"] += 1
    # source citation specificity: edition/page/section/chapter marker
    sref = q.get("sourceRef", "")
    src[sref.split("—")[0].split("-")[0].strip()] += 1
    if re.search(r"(ed\.|edition|p\.\s*\d|page|chapter|section\s*\d|§)",
                 sref, re.I):
        src_specific += 1
    # tails + absolutes + length rank
    for i, c in enumerate(ch):
        cl = c.lower()
        if any(t in cl for t in tails):
            if i == ci: tail_on_correct += 1
            else: tail_on_distr += 1
        for w in ABS:
            if re.search(r"\b" + w + r"\b", cl):
                (abs_correct if i == ci else abs_distr)[w] += 1
        if re.search(r"\ball of the above\b|\bnone of the above\b", cl):
            allabove.append(qid)
    lens = [len(c) for c in ch]
    rank = sorted(lens, reverse=True).index(lens[ci])
    len_rank[rank] += 1

R["schema_missing_fields"] = schema_bad
R["answer_key_out_of_range"] = key_bad
R["choices_not_4_distinct"] = choice_bad
R["empty_stem_rationale_activity"] = empty_bad
R["duplicate_ids"] = {k: v for k, v in ids.items() if v > 1}
R["areas"] = dict(areas); R["cognitive"] = dict(cogs)
R["correct_positions"] = {str(k): pos[k] for k in sorted(pos)}
R["smeReview_values"] = dict(sme); R["original_values"] = dict(orig)
R["formatting"] = dict(fmt)
R["source_families"] = dict(src)
R["items_with_sourceRef"] = sum(1 for q in items if q.get("sourceRef", "").strip())
R["items_with_edition_or_page_specific_citation"] = src_specific
R["padding_tail_on_correct"] = tail_on_correct
R["padding_tail_on_distractors"] = tail_on_distr
R["absolutes_in_correct"] = dict(abs_correct)
R["absolutes_in_distractors"] = dict(abs_distr)
R["all_or_none_of_the_above_items"] = allabove
R["correct_choice_length_rank"] = {str(k): len_rank[k] for k in sorted(len_rank)}

# duplicates: exact + near-dup stems (Jaccard on token sets)
def toks(s):
    return set(re.findall(r"[a-z0-9]+", norm(s)))
stems = [(q["id"], toks(q["stem"])) for q in items]
exact = collections.Counter(norm(q["stem"]) for q in items)
R["exact_duplicate_stems"] = {k[:60]: v for k, v in exact.items() if v > 1}
near = []
for (i1, t1), (i2, t2) in itertools.combinations(stems, 2):
    if not t1 or not t2: continue
    j = len(t1 & t2) / len(t1 | t2)
    if j > 0.55: near.append((round(j, 2), i1, i2))
near.sort(reverse=True)
R["near_duplicate_stem_pairs_jaccard_gt_0.55"] = near
R["near_duplicate_stem_pair_count"] = len(near)

# near-dup choices across different items (same correct answer text)
correct_texts = collections.Counter(norm(q["choices"][q["correctIndex"]]) for q in items)
R["shared_correct_answer_texts"] = {k[:60]: v for k, v in correct_texts.items() if v > 1}

# activity labels
R["distinct_activity_labels"] = len(activities)
R["activity_labels_used_once"] = sum(1 for v in activities.values() if v == 1)
R["activity_label_counts"] = dict(activities.most_common())

json.dump(R, open(OUT, "w"), indent=1)
print(json.dumps({k: v for k, v in R.items()
                  if k != "activity_label_counts"}, indent=1))
print("full report:", OUT)
