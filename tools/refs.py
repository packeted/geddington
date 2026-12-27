# reference photos from Wikimedia Commons (for modelling only, never published)
import json,urllib.request,urllib.parse,os,time,re
UA={'User-Agent':'village-model/1.0'}
def api(**k):
  k.update(format='json',action='query');return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(k),headers=UA)))
want=[]
for c,pat,n in (('Eleanor cross, Geddington','.',40),('Geddington Bridge','.',7),('St Mary Magdalene Church, Geddington','.',14),('The Star, Geddington','.',2),('Geddington','West Street|Queen Street|Conduit|Church Gate|Cottages by|Old School|View into|features \\(3|houses \\((7|8|9|22)|Bridge and Church|Working Men|Post Office|Wood Street|Chapel Lane|Door and',22)):
  r=[x['title'] for x in api(list='categorymembers',cmtitle='Category:'+c,cmlimit=200,cmtype='file')['query']['categorymembers']]
  r=[t for t in r if re.search(pat,t)][:n]; print(c,len(r)); want+=r
if len(want)>75: want=want[:75]
os.makedirs('ref',exist_ok=True);log=[]
for i in range(0,len(want),20):
  q=api(titles='|'.join(want[i:i+20]),prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=1280)
  for p in q['query']['pages'].values():
    ii=p['imageinfo'][0];n=re.sub(r'[^A-Za-z0-9]+','_',p['title'][5:])[:70]+'.jpg'
    try:
      d=urllib.request.urlopen(urllib.request.Request(ii['thumburl'],headers=UA)).read();open('ref/'+n,'wb').write(d);log.append(n)
    except Exception as e: print('ERR',n,e)
    time.sleep(.6)
print(len(log));print('\n'.join(log))
