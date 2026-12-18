#!/usr/bin/env python3
"""RevenueCat APP ENTRIES ONLY for CCHT Dialysis Exam Prep in the
shared AppSavvy project projc51ffe9f (mirrors the app-entry half of
the JFT lane's rc_setup_jft.py).

Products, the explicit offering, audience and targeting rule are
DELIBERATELY NOT created: CCHT pricing is not locked (Gary/owner —
weekly-first shelf vs $9.99/mo hunt framing undecided), and product
IDs/durations must not be invented ahead of that lock. They are
specced in CONSOLE.md and land with the pricing lock.

Creates (idempotent): app_store + play_store app entries for
com.appsavvy.cchtdialysis, fetches their public SDK keys and writes
them into app/lib/config.dart. Prints prefix + sha256[:12] only.
"""
import hashlib, json, sys, urllib.request, urllib.parse, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

PROJ = "projc51ffe9f"
APP_NAME = "CCHT Dialysis Prep"
PKG_NAME = "com.appsavvy.cchtdialysis"
CONFIG = "/home/hatch/workspace/apps/ccht-dialysis/app/lib/config.dart"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def call(method, path, body=None, params=None):
    url = "https://api.revenuecat.com" + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    if data:
        req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, "custom.revenuecat",
                             allowed_hosts=["api.revenuecat.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=30) as r:
            return r.status, read_json_response(r)
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw or "{}")
        except Exception:
            return e.code, {"raw": raw[:500]}


def must(status, want, label, data):
    ok = status in want
    print(("OK  " if ok else "FAIL"), label, "->", status)
    if not ok:
        print(json.dumps(data)[:800])
        sys.exit(1)
    return data


def list_all(path):
    items, start = [], None
    for _ in range(10):
        p = {"limit": 100}
        if start:
            p["starting_after"] = start
        s, d = call("GET", path, params=p)
        must(s, (200,), f"list {path}", d)
        items += d.get("items", [])
        nxt = d.get("next_page")
        if not nxt:
            break
        import re
        m = re.search(r"starting_after=([^&]+)", str(nxt))
        start = urllib.parse.unquote(m.group(1)) if m else items[-1]["id"]
    return items


apps = list_all(f"/v2/projects/{PROJ}/apps")


def get_or_create_app(app_type, extra):
    for a in apps:
        if a.get("type") == app_type:
            cfg = a.get(app_type) or {}
            if cfg.get("package_name") == PKG_NAME or cfg.get("bundle_id") == PKG_NAME:
                print("app exists", app_type, a["id"], a.get("name"))
                return a
    s, d = call("POST", f"/v2/projects/{PROJ}/apps",
                {"name": APP_NAME, "type": app_type, app_type: extra})
    must(s, (200, 201), f"create app {app_type}", d)
    return d


android_app = get_or_create_app("play_store", {"package_name": PKG_NAME})
ios_app = get_or_create_app("app_store", {"bundle_id": PKG_NAME})
print("android app:", android_app["id"], " ios app:", ios_app["id"])


def public_key(app_id):
    s, d = call("GET", f"/v2/projects/{PROJ}/apps/{app_id}/public_api_keys")
    if s == 200 and d.get("items"):
        return d["items"][0].get("key")
    return None


android_key = public_key(android_app["id"])
ios_key = public_key(ios_app["id"])
for tag, k in (("ios", ios_key), ("android", android_key)):
    assert k and (k.startswith("appl_") if tag == "ios" else k.startswith("goog_")), (tag, k)
    print(f"{tag} public key prefix:", k[:8], "len:", len(k),
          "hash:", hashlib.sha256(k.encode()).hexdigest()[:12])

with open(CONFIG) as f:
    src = f.read()
src = src.replace("'appl_PLACEHOLDER_CCHT_IOS'", f"'{ios_key}'")
src = src.replace("'goog_PLACEHOLDER_CCHT_ANDROID'", f"'{android_key}'")
assert "PLACEHOLDER_CCHT" not in src
with open(CONFIG, "w") as f:
    f.write(src)
print("config.dart RC keys written")

print("RESULT", json.dumps({
    "android_app_id": android_app["id"], "ios_app_id": ios_app["id"],
    "appl_prefix": ios_key[:8],
    "appl_hash": hashlib.sha256(ios_key.encode()).hexdigest()[:12],
    "goog_prefix": android_key[:8],
    "goog_hash": hashlib.sha256(android_key.encode()).hexdigest()[:12],
    "products": None, "offering": None,
    "note": "products/offering wait for the pricing lock (Gary/owner)"}))
