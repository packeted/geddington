# Keep the packed copy of the motion library in step with motion.bin (same format as pack.mjs).
import gzip,base64,json,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/data/'); z=gzip.compress(open(D+'motion.bin','rb').read(),9)
open(D+'motion-data.json','w').write('[\n'+',\n'.join(json.dumps(base64.b64encode(z[i:i+49152]).decode()) for i in range(0,len(z),49152))+'\n]')
