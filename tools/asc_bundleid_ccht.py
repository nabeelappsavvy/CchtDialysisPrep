#!/usr/bin/env python3
"""Create (or find) the ASC bundle ID for CCHT Dialysis Exam Prep via
the AppSavvy (acct1) API key, and check whether an ASC app record
already exists for it. App RECORD creation itself is website-only
(Apple 403s POST /v1/apps for API keys) — that step is specced in
CONSOLE.md. Mirrors the JFT lane's asc_bundleid_jft.py. Idempotent.
Prints IDs only, never credentials.
"""
import sys, json
sys.path.insert(0, '/home/hatch/workspace/apps/hsk-30/submit-2026-12-13')
from asc_client import req

BUNDLE = 'com.appsavvy.cchtdialysis'
NAME = 'CCHT Dialysis Prep'

st, b = req('GET', f'/v1/bundleIds?filter[identifier]={BUNDLE}&limit=5')
print('list bundleIds ->', st)
found = None
for d in b.get('data', []):
    if d['attributes'].get('identifier') == BUNDLE:
        found = d
        break
if found:
    print('bundleId exists:', found['id'], found['attributes'])
else:
    st, b = req('POST', '/v1/bundleIds', {'data': {
        'type': 'bundleIds',
        'attributes': {'identifier': BUNDLE, 'name': NAME,
                       'platform': 'UNIVERSAL'}}})
    print('create bundleId ->', st)
    if st >= 300:
        print(json.dumps(b)[:800])
        sys.exit(1)
    found = b['data']
    print('bundleId created:', found['id'], found['attributes'])

st, b = req('GET', f'/v1/apps?filter[bundleId]={BUNDLE}&limit=5')
print('apps lookup ->', st, 'count:', len(b.get('data', [])))
for a in b.get('data', []):
    print('APP RECORD EXISTS:', a['id'], a['attributes'].get('name'),
          a['attributes'].get('sku'))
print('RESULT', json.dumps({'bundle_id_resource': found['id'],
                            'seed_id': found['attributes'].get('seedId'),
                            'app_records': [a['id'] for a in b.get('data', [])]}))
