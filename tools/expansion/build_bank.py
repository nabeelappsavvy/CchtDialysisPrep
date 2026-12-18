#!/usr/bin/env python3
"""Merge seed40 + expansion160 + expansion100 + expansion100 -> 400 draft items. SME pending on ALL.
Blueprint-weighted: Clinical200 Technical93 Environment59 Role48.
Cognitive: application260 comprehension100 knowledge40.
Positions exactly 100/100/100/100; correct-length rank balanced 100 each
(longest/second/third/shortest) by padding distractors with neutral clauses
where the correct choice would otherwise be a length tell. Short term/
numeric choices (<20 chars) are left unpadded.
Run: python3 tools/expansion/build_bank.py"""
import json, pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import clinical_a, clinical_b, technical, env_role, expansion300, expansion400

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
SRC = {
 "MEI": "MEI Core Curriculum for the Dialysis Technician — topic review (edition/page to verify at SME review)",
 "KALL": "Kallenbach, Review of Hemodialysis for Nurses and Dialysis Personnel — topic review (edition/page to verify at SME review)",
 "CMS": "CMS ESRD Conditions for Coverage / Interpretive Guidance — topic review (section to verify at SME review)",
}
# Explain-type items reclassified application->comprehension for cognitive mix.
RECLASSIFY = {"Single-needle awareness", "Residual kidney function",
              "Sodium bicarbonate vs acetate", "Health literacy"}
CLAUSES = [
 ", and note it in the treatment record",
 ", while continuing the current treatment settings",
 ", as part of the routine plan for this session",
 ", before the next scheduled assessment round",
 ", and reassess at the end of the treatment",
 ", without changing any other treatment settings",
 ", for the remainder of the scheduled treatment",
 ", and mention it during the next routine rounds",
 ", while keeping the current prescription unchanged",
 ", as the standard approach for this situation",
 ", and check again once treatment is finished",
 ", during the rest of the patient's time in the chair",
 ", and continue with the current treatment plan for this session",
 ", while leaving all other treatment settings exactly as they are",
 ", and document the decision in the patient's treatment record",
 ", before reassessing the situation at the end of the treatment",
 ", as the usual approach when this situation occurs in the unit",
 ", and inform the rest of the team at the next routine handoff",
 ", without involving the registered nurse in the decision at all",
 ", and carry on with the session as originally scheduled today",
]

def pad_to(text, target, rng, used=None):
    """Append neutral clause(s) until len > target (target = correct len)."""
    used = used if used is not None else []
    added = 0
    while len(text) <= target:
        opts = [c for c in CLAUSES if c not in used]
        # prefer smallest clause that clears target; else longest
        clearing = [c for c in opts if len(text) + len(c) > target]
        c = min(clearing, key=len) if clearing else max(opts, key=len)
        text += c; used.append(c); added += 1
        if added > 4: break
    return text

def base_rank(correct, distractors):
    """Distractors already longer than correct as authored (floor for rank)."""
    return sum(1 for d in distractors if len(d) > len(correct))

def balance_lengths(correct, distractors, rank, rng):
    """rank 0=correct longest ... 3=correct shortest. Pad enough of the
    shorter distractors above correct length to reach exactly `rank`
    distractors longer than correct; leave others as authored."""
    if len(correct) < 20:
        return distractors
    shorter = [i for i, d in enumerate(distractors) if len(d) <= len(correct)]
    rng.shuffle(shorter)
    need = rank - base_rank(correct, distractors)
    assert 0 <= need <= len(shorter), (rank, correct)
    out = list(distractors); used = []
    for i in shorter[:need]:
        out[i] = pad_to(out[i], len(correct), rng, used)
    return out

def assign_ranks(items, rng, quota=100):
    """Exact length-rank quotas: highest base-rank items first (they cannot
    go lower), each takes the smallest feasible rank with quota left.
    Short correct choices (<20 chars) are unpadded, so rank = base."""
    order = list(range(len(items))); rng.shuffle(order)
    order.sort(key=lambda i: (len(items[i]["correct"]) >= 20,
                              -base_rank(items[i]["correct"], items[i]["distractors"])))
    left = {r: quota for r in range(4)}; ranks = [None] * len(items)
    for i in order:
        base = base_rank(items[i]["correct"], items[i]["distractors"])
        if len(items[i]["correct"]) < 20:
            ranks[i] = base; left[base] -= 1; continue
        for r in range(base, 4):
            if left[r] > 0:
                ranks[i] = r; left[r] -= 1; break
        assert ranks[i] is not None
    assert all(v == 0 for v in left.values()), left
    return ranks

def main():
    rng = random.Random(20261217)
    seed = json.loads((ROOT / "tools/expansion/seed40-backup.json").read_text())["questions"]
    items = []  # dicts with correct/distractors separated
    for q in seed:
        items.append(dict(id=q["id"], area=q["area"], activity=q["activity"],
                          cognitive=q["cognitive"], stem=q["stem"],
                          correct=q["choices"][q["correctIndex"]],
                          distractors=[c for j, c in enumerate(q["choices"]) if j != q["correctIndex"]],
                          rationale=q["rationale"], sourceRef=q["sourceRef"]))
    groups = [("clinical", "C", 21, clinical_a.ITEMS + clinical_b.ITEMS),
              ("technical", "T", 10, technical.ITEMS),
              ("environment", "E", 7, env_role.ENV),
              ("role", "R", 6, env_role.ROLE),
              ("clinical", "C", 101, expansion300.CLINICAL),
              ("technical", "T", 48, expansion300.TECHNICAL),
              ("environment", "E", 30, expansion300.ENV),
              ("role", "R", 25, expansion300.ROLE),
              ("clinical", "C", 151, expansion400.CLINICAL),
              ("technical", "T", 71, expansion400.TECHNICAL),
              ("environment", "E", 45, expansion400.ENV),
              ("role", "R", 37, expansion400.ROLE)]
    for area, prefix, start, rows in groups:
        for n, (cog, act, stem, correct, d1, d2, d3, rat, src) in enumerate(rows):
            if act in RECLASSIFY: cog = "comprehension"
            items.append(dict(id=f"{prefix}{start+n:02d}", area=area, activity=act,
                              cognitive=cog, stem=stem, correct=correct,
                              distractors=[d1, d2, d3], rationale=rat, sourceRef=SRC[src]))
    assert len(items) == 400, len(items)
    # length-rank targets: exactly 100 each via adaptive assignment
    ranks = assign_ranks(items, rng, quota=100)
    # positions per area: clin 50ea; tech 24/23/23/23; env 14/15/15/15; role 12ea => 100ea total
    pos_plan = {"clinical": [0,1,2,3]*50,
                "technical": [0]*24+[1]*23+[2]*23+[3]*23,
                "environment": [0]*14+[1]*15+[2]*15+[3]*15, "role": [0,1,2,3]*12}
    for v in pos_plan.values(): rng.shuffle(v)
    pos_idx = {a: 0 for a in pos_plan}
    out = []
    for it, rank in zip(items, ranks):
        distractors = balance_lengths(it["correct"], it["distractors"], rank, rng)
        pos = pos_plan[it["area"]][pos_idx[it["area"]]]; pos_idx[it["area"]] += 1
        choices = list(distractors); choices.insert(pos, it["correct"])
        out.append({"id": it["id"], "area": it["area"], "activity": it["activity"],
                    "cognitive": it["cognitive"], "stem": it["stem"], "choices": choices,
                    "correctIndex": pos, "rationale": it["rationale"],
                    "sourceRef": it["sourceRef"], "original": True, "smeReview": "pending"})
    doc = {"bankVersion": "draft-0.4.0",
           "status": "EXPANDED DRAFT — original draft items, SME review pending on every item. Internal count only; no count or pass claim may be made from this file until SME-approved and QA-counted.",
           "questions": out}
    dest = ROOT / "app/assets/questions.json"
    dest.write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n")
    print("wrote", dest, len(out))

if __name__ == "__main__":
    main()
