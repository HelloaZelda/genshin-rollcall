import json,sys
from pathlib import Path
s=sys.stdin.read()
zh,en=[json.JSONDecoder().raw_decode(s.split('"'+l+'":{"characters":')[1])[0] for l in ['ChineseSimplified','English']]
versions={
'1.0':[3,5,6,7,14,15,16,20,21,22,23,24,25,27,29,31,32,34,35,36,41,42,43],
'1.1':[30,33,39,44],'1.2':[37,38],'1.3':[26,46],'1.4':[45],'1.5':[48,51],'1.6':[47],
'2.0':[2,49,53],'2.1':[52,54,56,62],'2.2':[50],'2.3':[55,57],'2.4':[63,64],'2.5':[58],'2.6':[66],'2.7':[60,65],'2.8':[59],
'3.0':[67,68,69],'3.1':[70,71,72],'3.2':[73,74],'3.3':[75,76],'3.4':[77,78],'3.5':[79,80],'3.6':[81,82],'3.7':[61],
'4.0':[83,84,85],'4.1':[86,87],'4.2':[88,89],'4.3':[90,91],'4.4':[92,93],'4.5':[94],'4.6':[96],'4.7':[95,97,98],'4.8':[99],
'5.0':[100,101,102],'5.1':[103],'5.2':[104,105],'5.3':[106,107,108],'5.4':[109],'5.5':[110,111],'5.6':[112,113],'5.7':[114,115],'5.8':[116],
'6.0':[119,120,121],'6.1':[117,118,122],'6.2':[123,124],'6.3':[125,126,127],'6.4':[128],'6.5':[130],'6.6':[129,131,132],'6.7':[133],
'7.0':[148,150],'7.1':[140,143],'7.2':[136,137],'7.3':[147,149]}
release={10000000+i:v for v,ids in versions.items() for i in ids}
rows=[]
for k,x in zh.items():
 i=x['id']
 if i not in release:continue
 assert i==en[k]['id']
 rows.append(dict(id=i,zh=x['name'],en=en[k]['name'],element='多元素' if i in (10000005,10000007) else x['elementText'],version=release[i],rank=x['rarity'],wish=i-10000000 not in [5,7,62,117,118]))
assert len(rows)==len(release)==len(set(x['id'] for x in rows))
Path('characters.json').write_text(json.dumps(dict(version='7.3',source='genshin-db@5.2.18',characters=sorted(rows,key=lambda x:x['id'])),ensure_ascii=False,indent=2))
