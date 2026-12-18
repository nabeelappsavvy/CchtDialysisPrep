#!/usr/bin/env python3
"""Off-Mac visual renders (PIL) mirroring main.dart screens for zoom review.
Not store screenshots. Run: python3 tools/render.py"""
import json, pathlib, textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "renders"; OUT.mkdir(exist_ok=True)
BANK = json.loads((ROOT / "app/assets/questions.json").read_text())["questions"]
TEAL, INK, MUTED, BG, CARD, WARN, RED = (14,110,110),(20,28,28),(90,105,105),(247,250,250),(255,255,255),(255,243,214),(190,40,40)

def font(sz, bold=False):
    names = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
             else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    return ImageFont.truetype(names[0], sz)

class Screen:
    def __init__(self, w, h, title):
        self.img = Image.new("RGB", (w, h), BG); self.d = ImageDraw.Draw(self.img)
        self.w, self.h, self.y = w, h, 0
        self.d.rectangle([0, 0, w, 64], fill=TEAL)
        self.d.text((20, 18), title, font=font(22, True), fill=(255,255,255))
        self.y = 84
    def text(self, s, sz=17, bold=False, color=INK, gap=8, x=20):
        f = font(sz, bold)
        chars = max(10, int((self.w - x - 20) / (sz * 0.60)))
        for line in textwrap.wrap(s, chars):
            self.d.text((x, self.y), line, font=f, fill=color); self.y += sz + 6
        self.y += gap
    def card(self, lines, fill=CARD):
        top = self.y; self.y += 12
        for s, sz, bold, color in lines:
            self.text(s, sz, bold, color, gap=2, x=36)
        self.y += 8
        self.d.rounded_rectangle([16, top, self.w-16, self.y], 14, outline=(210,222,222), fill=None, width=2)
        # redraw text over border fill order issue: border only, fine
        self.y += 14
    def button(self, label, filled=True):
        self.d.rounded_rectangle([20, self.y, self.w-20, self.y+52], 26,
                                 fill=TEAL if filled else BG, outline=TEAL, width=2)
        f = font(17, True); tw = self.d.textlength(label, font=f)
        self.d.text(((self.w-tw)/2, self.y+14), label, font=f,
                    fill=(255,255,255) if filled else TEAL)
        self.y += 68
    def save(self, name):
        assert self.y <= self.h, f"{name} overflows: {self.y}>{self.h}"
        self.img.save(OUT / name); print(name, self.img.size, "content ends", self.y)

def home(w, h, name):
    s = Screen(w, h, "CCHT Dialysis Prep")
    s.text("Certified Clinical Hemodialysis Technician", 22, True)
    s.text("Exam: 150 questions · 3 hours · pass is a standard score of 95, approximately 74% correct (NNCC).", 16, color=MUTED)
    s.card([("Draft question bank (original draft questions, expert review pending). Study preview — not a reviewed bank, no pass guaranteed.", 15, False, INK)], fill=WARN)
    s.text("Practice by blueprint area", 19, True)
    from collections import Counter
    avail = Counter(q["area"] for q in BANK)
    for label, rng, items, key in [("Clinical","48–52%","71–78","clinical"),("Technical","21–25%","32–38","technical"),
                                    ("Environment","13–17%","19–25","environment"),("Role Responsibilities","10–14%","15–20","role")]:
        s.card([(label, 18, True, INK), (f"{rng} of exam · {items} exam questions · draft practice", 15, False, MUTED)])
    s.button("Mixed practice · 20 questions")
    s.text("Full mock: 150 questions · 3:00:00 · scored vs approx. 74% line (about 111/150). Unlocks when the reviewed bank is complete.", 15, color=MUTED)
    s.save(name)

def practice(w, h, name, q=None):
    q = q or BANK[0]; s = Screen(w, h, "Clinical practice")
    s.text(f"Question 1 of 20 · {q['area'].title()}", 15, color=MUTED)
    s.d.rounded_rectangle([20, s.y, w-20, s.y+8], 4, fill=(215,230,230))
    s.d.rounded_rectangle([20, s.y, 20+(w-40)//20, s.y+8], 4, fill=TEAL); s.y += 24
    s.text(f"[{q['activity']}]  [{q['cognitive']}]  [Expert review pending]", 14, color=TEAL)
    s.text(q["stem"], 19, True)
    for i, c in enumerate(q["choices"]):
        mark = "◉" if i == q["correctIndex"] else "○"
        s.card([(f"{mark}  {c}", 16, i == q["correctIndex"], INK)])
    s.card([("Correct", 16, True, TEAL), (q["rationale"], 15, False, INK),
            (f"Reference: {q['sourceRef']}", 13, False, MUTED)])
    s.button("Next")
    s.save(name)

def results(w, h, name):
    s = Screen(w, h, "Results")
    s.text("15 of 20 · 75.0%", 30, True)
    s.d.rounded_rectangle([20, s.y, w-20, s.y+16], 8, fill=(215,230,230))
    s.d.rounded_rectangle([20, s.y, 20+int((w-40)*0.75), s.y+16], 8, fill=TEAL)
    x = 20 + int((w-40)*0.74); s.d.rectangle([x, s.y-4, x+3, s.y+20], fill=RED); s.y += 30
    s.text("Red line = approximate 74% pass line. At/above it here (+1.0 point) — a study signal, not a guarantee. NNCC passes at standard score 95, approximately 74% correct.", 15, color=MUTED)
    s.text("By blueprint area", 19, True)
    for label, sc, rng in [("Clinical","8 of 10 · 80%","48–52%"),("Technical","3 of 5 · 60%","21–25%"),
                           ("Environment","2 of 3 · 67%","13–17%"),("Role Responsibilities","2 of 2 · 100%","10–14%")]:
        s.card([(label, 17, True, INK), (f"{sc} (exam weight {rng})", 15, False, MUTED)])
    s.text("Weakest attempted area: Technical. Review missed questions, then practise that area.", 16)
    s.button("Back to home")
    s.save(name)

home(390, 1120, "home-phone.png")
longest = max(BANK, key=lambda q: len(q["stem"]) + sum(len(c) for c in q["choices"]) + len(q["rationale"]))
practice(390, 1400, "practice-longest-phone.png", longest)
practice(390, 1120, "practice-phone.png")
results(390, 1120, "results-phone.png")
home(834, 1112, "home-tablet.png")
