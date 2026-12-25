# Exact-text edits on the source files. Nothing is written unless every edit in the script applies.
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/src/'
OPEN={}
class F:
    def __new__(c,p):
        if p in OPEN:return OPEN[p]
        o=super().__new__(c);o.p=ROOT+('engine/' if p[0].isdigit() else '')+p;o.t=open(o.p,encoding='utf8').read();OPEN[p]=o;return o
    def r(s,a,b,n=1):
        c=s.t.count(a)
        if c!=n:raise SystemExit(f'{s.p[len(ROOT):]}: {c} times: {a[:140]}')
        s.t=s.t.replace(a,b);return s
    def cut(s,a,b,new=''):
        if s.t.count(a)<1:raise SystemExit(f'{s.p}: no {a[:90]}')
        i=s.t.index(a);j=s.t.index(b,i);s.t=s.t[:i]+new+s.t[j:];return s
    def save(s):pass
def done():
    for o in OPEN.values():open(o.p,'w',encoding='utf8',newline='\n').write(o.t)
    print('edited',', '.join(OPEN))
