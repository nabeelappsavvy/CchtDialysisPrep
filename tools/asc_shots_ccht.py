#!/usr/bin/env python3
"""CCHT Exam Prep: Dialysis — ASC screenshot upload (en-US version loc).
Sets: APP_IPHONE_69 (1320x2868, store-assets/screenshots/iphone-6.9),
APP_IPAD_PRO_3GEN_129 (2064x2752, ipad-13). 3 frames each. Idempotent.
"""
import hashlib, json, sys, time, urllib.request
sys.path.insert(0, "/home/hatch/workspace/apps/hsk-30/submit-2026-12-13")
from asc_client import req as _req

def req(method, path, body=None, tries=8):
    for i in range(tries):
        try:
            s, j = _req(method, path, body)
            if s < 500:
                return s, j
        except Exception as e:
            print(f"  retry {i+1} {method} {path[:60]} {type(e).__name__}", flush=True)
        time.sleep(min(20, 3 * (i + 1)))
    return _req(method, path, body)

VER = "7f02b63d-4ca2-4ebc-9de7-03ff726b4c02"
BASE = "/home/hatch/workspace/apps/ccht-dialysis/store-assets/screenshots"
SETS = [("APP_IPHONE_67", "iphone-6.9"), ("APP_IPAD_PRO_3GEN_129", "ipad-13")]
FILES = ["frame-1.png", "frame-2.png", "frame-3.png"]

s, j = req("GET", f"/v1/appStoreVersions/{VER}/appStoreVersionLocalizations?limit=10")
lid = [d for d in j["data"] if d["attributes"]["locale"] == "en-US"][0]["id"]
print("versionLoc en-US:", lid)

def upload(set_id, path):
    blob = open(path, "rb").read()
    s, j = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": path.split("/")[-1], "fileSize": len(blob)}, "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": set_id}}}}})
    assert s in (200, 201), (s, json.dumps(j)[:300])
    shot = j["data"]
    for op in shot["attributes"]["uploadOperations"]:
        chunk = blob[op["offset"]:op["offset"] + op["length"]]
        r = urllib.request.Request(op["url"], data=chunk, method=op["method"])
        for h in op.get("requestHeaders", []):
            r.add_header(h["name"], h["value"])
        with urllib.request.urlopen(r, timeout=120) as resp:
            assert resp.status in (200, 201), resp.status
    s, j = req("PATCH", f"/v1/appScreenshots/{shot['id']}", {"data": {"type": "appScreenshots", "id": shot["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(blob).hexdigest()}}})
    return s

for dtype, folder in SETS:
    s, j = req("GET", f"/v1/appStoreVersionLocalizations/{lid}/appScreenshotSets")
    existing = {x["attributes"]["screenshotDisplayType"]: x["id"] for x in j.get("data", [])}
    if dtype in existing:
        set_id = existing[dtype]
        s3, j3 = req("GET", f"/v1/appScreenshotSets/{set_id}/appScreenshots?limit=20")
        n = len(j3.get("data", []))
        print(dtype, "set exists with", n, "shots")
        if n >= 3:
            continue
    else:
        s, j = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": dtype}, "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": lid}}}}})
        print(dtype, "create set ->", s, "" if s in (200, 201) else json.dumps(j)[:300])
        if s not in (200, 201):
            continue
        set_id = j["data"]["id"]
    for f in FILES:
        st = upload(set_id, f"{BASE}/{folder}/{f}")
        print("  ", f, "->", st)
    s3, j3 = req("GET", f"/v1/appScreenshotSets/{set_id}/appScreenshots?limit=20")
    states = [(d["attributes"].get("fileName"), d["attributes"].get("assetState")) for d in j3.get("data", [])]
    print(dtype, "readback:", states)

print("CCHT_SHOTS_DONE")
