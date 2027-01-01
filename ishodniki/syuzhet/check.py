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
  if 'razrezy' in s:
   pieces=[1]*x
   if 'получилось?' in q or 'стало?' in q:
    for _ in range(y):pieces.append(1)
    v=len(pieces)
   else:
    v=0
    while len(pieces)<y:pieces.append(1);v+=1
  elif 'golovy' in s:
   v,=[i for i in range(x+1) for j in range(x+1) if i+j==x and 4*i+2*j==y]
  elif 'sovmest' in s:
   left=z[0];v=0
   while left>0:left-=x;left-=y;v+=1
   assert left==0
  else:
   v,=[i for i in range(z[0]+1) if i*y==(z[0]-i)*x]
  a.append(str(v))
 print(s,a)
 path=p/'proverka'/('otvety-'+s+'.json');lst=json.loads(path.read_text())
 for row,val in zip(lst,a,strict=True):
  assert row['otvet']==val and ('Ответ – '+val+' ') in clean(pdf[1].get_text()) and ('Ответ – '+val+' ') in clean(t)
  row['vtoroy']=val
 path.write_text(json.dumps(lst,ensure_ascii=False,indent=2)+'\n')
(p/'opis.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+str(f.relative_to(p))+'\n' for f in p.rglob('*') if f.is_file() and f.name!='opis.txt'))
