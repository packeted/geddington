# a few more reference photos, one every 12 s, stopping at the first refusal that persists
import json,urllib.request,urllib.parse,re,time,os
UA={'User-Agent':'village-model/1.0'}
W='''Bridge and Church, Geddington, c.1967 - geograph.org.uk - 2261302.jpg|Chapel Lane, Geddington - geograph.org.uk - 6674621.jpg|Conduit House, Geddington - geograph.org.uk - 6674629.jpg|Cottages by the churchyard, Geddington - geograph.org.uk - 6255279.jpg|Star Inn and Eleanor Cross, Geddington.jpg|The centre of Geddington, from Grafton Road - geograph.org.uk - 2437933.jpg|Geddington Eleanor Cross Detail (1) - geograph.org.uk - 5547169.jpg|Geddington Eleanor Cross Detail (2) - geograph.org.uk - 5547170.jpg|Geddington Churchyard and the Eleanor Cross - geograph.org.uk - 2437944.jpg|Geddington Church - geograph.org.uk - 4089276.jpg|Bridge over the River Ise at Geddington - geograph.org.uk - 5547224.jpg|West Street Geddington - geograph.org.uk - 1979395.jpg|View into Geddington from the bridge - geograph.org.uk - 3567041.jpg|Queen Street, Geddington, c.1967 - geograph.org.uk - 2260171.jpg|Geddington, churchyard and Eleanor Cross - geograph.org.uk - 6674633.jpg|Eleanor Cross and Malting Lane, Geddington, c.1967 - geograph.org.uk - 2262776.jpg'''.split('|')
time.sleep(45)
q=json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(format='json',action='query',titles='|'.join('File:'+w for w in W),prop='imageinfo',iiprop='url',iiurlwidth=1280)),headers=UA)))
bad=0
for p in q['query']['pages'].values():
  n=re.sub(r'[^A-Za-z0-9]+','_',p['title'][5:])[:60]+'.jpg'
  try: open('ref/x_'+n,'wb').write(urllib.request.urlopen(urllib.request.Request(p['imageinfo'][0]['thumburl'],headers=UA)).read());print('ok',n)
  except Exception as e:
    bad+=1;print('ERR',n);time.sleep(40)
    if bad>4: break
  time.sleep(12)
