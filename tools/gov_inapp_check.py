#!/usr/bin/env python3
"""Extract the in-app GOV block (AppConfig.sourcesBlock in
app/lib/config.dart) into a plain-text file so the fleet
GOV-SOURCE-LINK scanner can check the in-app half exactly like a
listing description.

Usage: gov_inapp_check.py <config.dart> <out.txt>
The Dart value is a const concatenation of single-quoted literals;
this joins the literal segments inside the sourcesBlock assignment.
"""
import re
import sys
from pathlib import Path

src = Path(sys.argv[1]).read_text()
m = re.search(r"sourcesBlock\s*=\s*(.*?);", src, re.S)
if not m:
    sys.exit("sourcesBlock not found")
parts = re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(1))
# Only \n and \' escapes are used in the block; decode just those so
# the raw UTF-8 characters (®, —) survive byte-exact.
text = "".join(p.replace("\\n", "\n").replace("\\'", "'") for p in parts)
Path(sys.argv[2]).write_text(text + "\n")
print(f"wrote {sys.argv[2]} ({len(text)} chars)")
