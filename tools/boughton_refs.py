# Boughton House: map outlines from OpenStreetMap, and reference photos from Wikimedia Commons (to model from only, never published)
import json, urllib.request, urllib.error, urllib.parse, os, time, re, sys
UA = {'User-Agent': 'village-model/1.0'}; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def get(u, data=None):
    for k in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u, data=data, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or k == 5: raise
            time.sleep(60 * (k + 1))
out = os.path.join(ROOT, 'data/raw/boughton/osm.json')
if not os.path.exists(out):
    q = '[out:json][timeout:50][bbox:52.415,-0.695,52.431,-0.668];(way;node["natural"="tree"];relation["type"="multipolygon"]["natural"];relation["type"="multipolygon"]["building"];);out body geom(52.415,-0.695,52.431,-0.668);'
    d = get('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode()); assert len(d) < 6e6; open(out, 'wb').write(d); print('osm', len(d))
def api(**k): k.update(format='json', action='query'); return json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(k)))
seen = {}; P = dict(prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=1280, iiextmetadatafilter='LicenseShortName|Artist|DateTimeOriginal')
cats = ['Category:Boughton House']; done = set()
while cats and len(done) < 14:
    c = cats.pop(0)
    if c in done: continue
    done.add(c); r = api(generator='categorymembers', gcmtitle=c, gcmlimit=200, **P)
    for p in r.get('query', {}).get('pages', {}).values():
        if p['ns'] == 14: cats.append(p['title'])
        elif 'imageinfo' in p: seen[p['title']] = p['imageinfo'][0]
    time.sleep(3)
for s in ('Boughton House Northamptonshire', 'Boughton House north front', 'Boughton Park Geddington lake avenue'):
    for p in api(generator='search', gsrsearch=s, gsrnamespace=6, gsrlimit=60, **P).get('query', {}).get('pages', {}).values():
        if 'imageinfo' in p and re.search('Boughton', p['title']): seen.setdefault(p['title'], p['imageinfo'][0])
    time.sleep(.6)
print(len(done), 'categories', len(seen), 'pictures'); tot = 0; log = []
for t, i in sorted(seen.items(), key=lambda q: (not re.search(r'house|front|court|stable|canal|lake|orpheus|mount', q[0], re.I), q[0])):
    if not re.search(r'\.(jpe?g|png)$', t, re.I) or re.search(r'portrait|painting|tapestry|manuscript|letter', t, re.I) or tot > 14e6: continue
    n = re.sub(r'[^A-Za-z0-9]+', '_', t[5:])[:80] + '.jpg'; f = os.path.join(ROOT, 'ref/boughton', n)
    if not os.path.exists(f):
        try: d = get(i.get('thumburl') or i['url']); open(f, 'wb').write(d); time.sleep(2.5)
        except Exception as e: print('ERR', n, e); continue
    tot += os.path.getsize(f); log.append(dict(f=n, lic=i.get('extmetadata', {}).get('LicenseShortName', {}).get('value')))
json.dump(log, open(os.path.join(ROOT, 'ref/boughton/index.json'), 'w'), indent=0); print(len(log), 'saved', round(tot / 1e6, 1), 'MB')
