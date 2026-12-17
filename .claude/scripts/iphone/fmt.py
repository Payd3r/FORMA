import sys,json
t=sys.stdin.read().strip()
t=t.strip('"').replace('\\"','"')
try: pass
except Exception: pass
for l in t.split('\n'):
  try:
    r=json.loads(l)
    if 'sc' not in r: print(r['c'],'NO-SCROLLER',r.get('hdr'));continue
    d=r['down'];s=r['sw']
    flags=[]
    if r['h0'] is None: flags.append('NOHDR')
    else:
      if d['top'][0]<-12 or d['top'][1]>1: flags.append('NOSTICKY')
      if d['h'][0]!=d['h'][1]: flags.append('HJUMP')
      if d['tog']!=1 and r['sc'][1]-r['sc'][2]>72: flags.append('TOG%d'%d['tog'])
    if r.get('gap') is not None and r['gap']<0: flags.append('NAVCOVER%d'%r['gap'])
    if s['v'] or s['o'] or s['o2']: flags.append('PREV%s/%s/%s'%(s['v'],s['o'],s['o2']))
    if s['moved']: flags.append('SWMOVED')
    print(r['c'],'sc',r['sc'][1],r['sc'][2],'h',r['h0'] and r['h0'][1],'cmpAt',d['compactAt'],'gap',r.get('gap'),' '.join(flags) or 'ok')
  except Exception: print(l[:200])
