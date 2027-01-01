import re,json,hashlib,io
from pathlib import Path as P
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit,ImageReader
import pymupdf as fit
from PIL import Image
for f,n in zip('rb',['Regular','Bold']):fm.registerFont(TTFont(f,'site/fonts/PTSans-'+n+'.ttf'))
base=P('pkg')
def write(p,t):
 p=base/p;p.parent.mkdir(exist_ok=True,parents=True);p.write_text(t if isinstance(t,str) else json.dumps(t,ensure_ascii=False,indent=2)+'\n')
write('site/js/syuzhet-stranica.js',"""import { gotovo } from './engine/zadachka.js';
const button = document.getElementById('resheniya');
const items = document.querySelectorAll('#syuzhet details');
button.hidden = false;
function label() {
  button.textContent = Array.from(items).every(d => d.open) ? 'Скрыть решения' : 'Показать все решения';
}
items.forEach(d => d.addEventListener('toggle', label));
button.addEventListener('click', () => {
  const open = Array.from(items).some(d => !d.open);
  items.forEach(d => { d.open = open; });
  label();
});
gotovo('syuzhet');
""")
ink='#162841';pink='#b30062'
def txt(x,y,s,size,font='r',col=ink):
 assert x+fm.stringWidth(s,font,size)<W-32,(s,size)
 c.setFillColor(col);c.setFont(font,size);c.drawString(x,H-y,s)
def box(x,y,w,h,color):
 c.setFillColor(color);c.roundRect(x,H-y-h,w,h,9,fill=1,stroke=0)
def render(doc,i,width):
 pm=doc[i].get_pixmap(matrix=fit.Matrix(width/doc[i].rect.width,width/doc[i].rect.width))
 return Image.frombytes('RGB',(pm.width,pm.height),pm.samples)
cards=[];data=P(__file__).with_name('data').read_text().splitlines()
for k in range(4):
 meta,intro,example,*rows=data[15*k:15*k+15];slug,title,grade,sub=meta.split('|');qs=rows[6:]
 color=['#00665e','#3248a3','#894011','#693894'][k]
 theme=['#dff4ef','#e5ebff','#fff0da','#f3eaff'][k]
 name=slug+'-kartochki';d=base/'site/shablony'/slug;d.mkdir(parents=True,exist_ok=True)
 pdf=base/'pdf'/slug/(name+'.pdf');pdf.parent.mkdir(exist_ok=True,parents=True)
 html=f'<p>{intro}</p><p>Сразу к нужному · <a href="#list">Скачать PDF</a> · <a href="#razbor">Разбор</a> · <a href="#rabota">Задачи</a> · <a href="#faq">Частые вопросы</a></p>\n<h2 id="razbor">{sub}</h2><p>{example}</p>\n<h2 id="list">Карточки А4 для печати</h2><p>Распечатайте первую страницу для работы. На второй странице даны решения. Если разрезать лист по линиям, получится шесть карточек.</p><ul class="pics tituly"><li id="{name}"><a href="../../pdf/{slug}/{name}.pdf" download><img src="{name}.webp" width="480" height="679" alt="{title}, лист с шестью задачами" loading="lazy"><span>{grade} класс · 2 страницы</span></a></li></ul>\n<div id="syuzhet"><h2 id="rabota">Шесть задач с решениями</h2><button id="resheniya" class="btn" type="button" hidden>Показать все решения</button>\n'
 answers=[];sol=[]
 for i,q in enumerate(qs):
  a,b,*rest=map(int,re.findall(r'\d+',q))
  units=[['частей','разрезов','кусков','распилов','частей','разрезов'],['овцы','кроликов','козы','коней','поросят','котят'],['часа','минут','часа','часов','минут','минут'],['мелка','кресел','яблонь','метра','рисунков','книг']][k][i]
  if k==0:
   if i%2:
    v=b-a;expr=f'{b}-{a}';line=f'{b} − {a} = {v}';check=f'{a} + {v} = {b}'
   else:
    v=a+b;expr=f'{a}+{b}';line=f'{a} + {b} = {v}';check=f'{v} − {b} = {a}'
  if k==1:
   v=(b-2*a)//2;expr=f'({b}-2*{a})/2';line=f'({b} − 2 · {a}) : 2 = {v}';check=f'{a-v} + {v} = {a},   {a-v} · 2 + {v} · 4 = {b}'
  if k==2:
   m=rest[0];v=m//(a+b);expr=f'{m}/({a}+{b})';line=f'{m} : ({a} + {b}) = {v}';check=f'{a} · {v} + {b} · {v} = {m}'
  if k==3:
   m=rest[0];u=m//(a+b);v=u*a;expr=f'{m}/({a}+{b})*{a}';line=f'{m} : ({a} + {b}) = {u},   {u} · {a} = {v}';check=f'{v} + {m-v} = {m},   {v} : {a} = {m-v} : {b} = {u}'
  line+=f'    Ответ – {v} {units}.'
  sol.append((line,check))
  html+=f'<h3>Задача {i+1}</h3><p data-vopros>{q}</p><details><summary>Решение</summary><p>{line}</p><p>Проверка. {check}.</p></details>\n'
  answers.append(dict(vopros=q,otvet=str(v),schet=expr))
 html+='</div><h2 id="faq">Частые вопросы</h2>\n'+''.join(f'<details><summary>{a}</summary><p>{b}</p></details>\n' for a,b in (x.split('|') for x in rows[:6]))
 links=', '.join(f'<a href="../zadachi-{g}-klass/">задачи для {g}-го класса</a>' for g in [2,3,4])
 desc=f'{title}, {grade} класс. {sub}. Шесть задач на карточках А4, разбор по шагам и ответы с проверкой на втором листе PDF.'
 print(slug,len(desc))
 t=P('vedenie/zagotovka.html').read_text()
 for field,value in dict(TITLE=f'{title}, {grade} класс – карточки с ответами',H1=f'{title}, {grade} класс'.replace("Пропорциональное","Пропорцио­нальное"),ОПИСАНИЕ=desc,ПАПКА=slug,КЛЮЧ='syuzhet',СОДЕРЖАНИЕ=html,ССЫЛКИ=links,ПРИЗЫВ=['Нарисуйте вместе полоски до и после разрезов.','Проверьте решение с помощью кружков и счётных палочек.','Попросите ребёнка назвать единицу времени в каждой задаче.','Предложите ребёнку вычислить обе доли и сравнить их сумму с условием.'][k]).items():t=t.replace('{{'+field+'}}',value)
 (d/'index.html').write_text(t)
 cards.append(dict(papka=slug,konteyner='#syuzhet',nazvanie=title,podpis=f'{grade} класс, задачи и ответы',poisk=title.lower()+f' {grade} класс задачи карточки ответы',slova_listov=title.lower()+' карточки',zaprosy=[title.lower(),title.lower()+f' {grade} класс'],razdely=[['rabota',title+f', {grade} класс','6 задач с проверкой',title.lower()+' решения']],podborka=[name,title,f'Карточки, {grade} класс','s'],sosedi=[f'zadachi-{g}-klass' for g in ([2,3] if k==0 else [3,4])],proverka=[['click','#resheniya'],['zhdat','#resheniya','Скрыть решения']]))
 W,H=A4;c=Canvas(str(pdf),pagesize=A4,initialFontName='r');c.setTitle(title);c.setAuthor('Книжкой.рф')
 for key in [False,True]:
  txt(36,58,title,25,'b',color);txt(36,81,f'{grade} класс   /   '+('Решения и проверка' if key else 'Запиши решение каждой задачи на карточке.'),15)
  for i,q in enumerate(qs):
   y=95+i*116
   box(36,y+5,29,29,theme);txt(46,y+25,str(i+1),16,'b',color)
   lines=simpleSplit(q,'r',15,480)
   assert len(lines)<=3
   for j,s in enumerate(lines):txt(74,y+16+18*j,s,15)
   if key:
    txt(74,y+73,sol[i][0],16,'b',pink);txt(74,y+96,'Проверка. '+sol[i][1],14)
   else:
    c.setStrokeColor('#8d9da9');c.setLineWidth(.55)
    for z in [75,99]:c.line(74,H-y-z,558,H-y-z)
   c.setStrokeColor(color);c.setDash(3,3);c.line(36,H-y-112,558,H-y-112);c.setDash()
  txt(36,805,'книжкой.рф',12,'b',color);txt(503,805,'2 / 2' if key else '1 / 2',12)
  c.showPage()
 c.save();doc=fit.open(pdf)
 imgs=[render(doc,i,600) for i in range(2)]
 imgs[0].resize((480,679)).save(d/(name+'.webp'),quality=87)
 for w,h,f in [(480,480,d/('karta-'+slug+'.webp')),(1200,800,d/(slug+'.webp')),(1200,630,base/'site/og'/('shablony-'+slug+'.jpg'))]:
  f.parent.mkdir(parents=True,exist_ok=True);buf=io.BytesIO();W,H=w,h;c=Canvas(buf,pagesize=(w,h));box(-10,-10,w+20,h+20,theme)
  if w==480:
   for j,s in enumerate(simpleSplit(title,'b',34,408)):txt(36,56+39*j,s,34,'b',color)
   txt(36,165,grade+' класс   /   6 карточек',27,'b');box(32,200,416,244,'white')
   for j,s in enumerate(simpleSplit(qs[0],'r',21,365)):txt(56,234+25*j,s,21)
   txt(56,412,'Задачи + решения',22,'b',pink)
  else:
   for j,s in enumerate(simpleSplit(title,'b',38,395)):txt(40,h*.33+45*j,s,38,'b',color)
   txt(40,h*.69,grade+' класс · 6 задач',31,'b');txt(40,h*.77,'Карточки и ответы',27)
   for j,img in enumerate(imgs):c.drawImage(ImageReader(img),453+j*365,(h-488)/2,345,488)
  c.showPage();c.save();render(fit.open(stream=buf.getvalue(),filetype='pdf'),0,w).save(f,quality=88)
 write('proverka/otvety-'+slug+'.json',answers)
write('podklyuchenie/syuzhet.json',cards)
