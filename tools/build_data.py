#!/usr/bin/env python3
"""python tools/build_data.py a.json b.json c.json  (tier/chapter auto-detect)"""
import json,sys,re,html,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
codes=json.load(open('tools/codes.json')) if os.path.exists('tools/codes.json') else {}
try: idx=json.loads(open('data/index.js',encoding='utf8').read().split('=',1)[1])
except OSError: idx={}
def fix(v):
    if isinstance(v,dict): return {k:fix(x) for k,x in v.items()}
    if isinstance(v,str) and re.search(r'&lt;/?(span|p|br|sup|sub|b|i|u|img|div|table|strong|em)\b',v): return html.unescape(v)
    return v
bad=0; new={}; seen=set()
for f in sys.argv[1:]:
    for t in json.load(open(f,encoding='utf8'))['tests']:
        if t['id'] in seen: continue
        seen.add(t['id']); p=t['catalog']['path']
        kind='chap' if t.get('part') else 't1'
        pre={'t1':'m','t2':'n','chap':'c'}[kind]
        if t['id'] not in codes: codes[t['id']]=pre+'%04d'%(1+sum(c[0]==pre for c in codes.values()))
        code=codes[t['id']]; sec=[]
        order=t.get('meta',{}).get('section_order') or list(t['sections'])
        for k in order:
            s=t['sections'][k]; qs=[]
            for q in s['questions']:
                o={x:fix(q.get(x)) for x in ('quid','topic','question','options','answer','solution','images') if q.get(x)}
                if o.get('answer') not in o.get('options',{}) or not any(o.get('question',{}).values()): bad+=1
                qs.append(o)
            name=p[2] if kind=='chap' else k
            sec.append({'k':name,'sec':s.get('time_seconds') or t['timing']['sectional_seconds'][k],'q':qs})
        d={'title':t['title'],'kind':kind,'m':t['marking'],'qual':t.get('qualifying_sections',[]),'s':sec}
        folder='chap' if kind=='chap' else 'mocks'
        open(f'data/{folder}/{code}.js','w',encoding='utf8').write(f'(window.HUB_DATA=window.HUB_DATA||{{}})["{code}"]='+json.dumps(d,ensure_ascii=False,separators=(',',':')))
        e={'id':code,'t':t['title'],'n':sum(len(s['q']) for s in sec),'s':sum(s['sec'] for s in sec),'k':[s['k'] for s in sec]}
        if kind=='chap':
            e.update(sub=p[2],ch=p[3],st=p[4] if len(p)>4 else '',part=int(re.sub(r'\D','',t['part']['section']) or 1))
        else: e['lvl']=p[1]
        new.setdefault(kind,[]).append(e)
idx.update(new)
for k,v in new.items():
    if k=='chap': v.sort(key=lambda e:(e['sub'],e['ch'],e['st'],e['part']))
open('data/index.js','w',encoding='utf8').write('window.HUB_INDEX='+json.dumps(idx,ensure_ascii=False,separators=(',',':')))
json.dump(codes,open('tools/codes.json','w'),indent=0)
print({k:len(v) for k,v in new.items()},'problem questions:',bad)
