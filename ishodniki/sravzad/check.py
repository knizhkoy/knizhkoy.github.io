from pathlib import Path as P
import re,json,pymupdf as fit,hashlib
p=P('pkg')
for f in sorted(p.glob('site/shablony/*/index.html')):
 s=f.parent.name;t=f.read_text();a=[]
 pdf=fit.open(p/'pdf'/s/(s+'-kartochki.pdf'))
 clean=lambda x:' '.join(x.split())
 for q in re.findall('<p data-vopros>(.*?)</p>',t):
  assert all(clean(q) in clean(pg.get_text()) for pg in pdf)
  x,y,*z=map(int,re.findall(r'\d+',q))
  if s.startswith('raz'):v=len(set(range(x))^set(range(y)))
  if s.startswith('krat'):v=next(m for m in range(1,100) if sum([min(x,y)]*m)==max(x,y))
  if s.startswith('priv'):v=next(m for m in range(100) if m*x==y*z[0])
  if s.startswith('chis'):
   small,large=next((m,n) for m in range(x) for n in range(x) if m+n==x and n-m==y)
   v=large if q.endswith(('девочек в хоре?','справа?','во второй день?')) else small
  a.append(str(v))
 print(s,a)
 path=p/'proverka'/('otvety-'+s+'.json');lst=json.loads(path.read_text())
 for row,val in zip(lst,a,strict=True):
  assert row['otvet']==val
  row['vtoroy']=val
 path.write_text(json.dumps(lst,ensure_ascii=False,indent=2)+'\n')
(p/'opis.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+str(f.relative_to(p))+'\n' for f in p.rglob('*') if f.is_file() and f.name!='opis.txt'))
