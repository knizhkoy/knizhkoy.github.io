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
write('site/js/sravzad-stranica.js',"""import { gotovo } from './engine/zadachka.js';
const button = document.getElementById('resheniya');
const items = document.querySelectorAll('#sravzad details');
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
gotovo('sravzad');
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
cards=[];data=P('data').read_text().splitlines()
for k in range(4):
 meta,intro,example,*rows=data[15*k:15*k+15];slug,title,grade,sub=meta.split('|');qs=rows[6:]
 color=['#00665e','#3248a3','#894011','#693894'][k]
 theme=['#dff4ef','#e5ebff','#fff0da','#f3eaff'][k]
 name=slug+'-kartochki';d=base/'site/shablony'/slug;d.mkdir(parents=True,exist_ok=True)
 pdf=base/'pdf'/slug/(name+'.pdf');pdf.parent.mkdir(exist_ok=True,parents=True)
 html=f'<p>{intro}</p><p>Сразу к нужному · <a href="#list">Скачать PDF</a> · <a href="#razbor">Разбор</a> · <a href="#rabota">Задачи</a> · <a href="#faq">Частые вопросы</a></p>\n<h2 id="razbor">{sub}</h2><p>{example}</p>\n<h2 id="list">Карточки А4 для печати</h2><p>Распечатайте первую страницу для работы. На второй странице даны решения. Если разрезать лист по линиям, получится шесть карточек.</p><ul class="pics tituly"><li id="{name}"><a href="../../pdf/{slug}/{name}.pdf" download><img src="{name}.webp" width="480" height="679" alt="{title}, лист с шестью задачами" loading="lazy"><span>Скачать PDF · {grade} класс · 2 страницы</span></a></li></ul>\n<div id="sravzad"><h2 id="rabota">Шесть задач с решениями</h2><button id="resheniya" class="btn" type="button" hidden>Показать все решения</button>\n'
 answers=[];sol=[]
 for i,q in enumerate(qs):
  a,b,*rest=map(int,re.findall(r'\d+',q))
  if k<2:
   a,b=max(a,b),min(a,b)
   if k==0:v=a-b;expr=f'{a}-{b}';check=f'{b} + {v} = {a}'
   else:v=a//b;expr=f'{a}/{b}';check=f'{b} · {v} = {a}'
  if k==2:
   m=rest[0];v=b//a*m;expr=f'{b}/{a}*{m}';check=f'{v} : {m} = {b//a}'
  if k==3:
   sign='+' if i%2 else '-';v=(a+b if i%2 else a-b)//2;expr=f'({a}{sign}{b})/2';u=a-v;check=f'{v} + {u} = {a},  {max(v,u)} − {min(v,u)} = {b}'
  line=expr.replace('-',' − ').replace('+',' + ').replace('/',' : ').replace('*',' · ')+f' = {v}'
  if k==2:line=f'{b} : {a} = {b//a},  {b//a} · {m} = {v}'
  line+='    Ответ – '+[['8 открыток','12 книг','17 точек','16 шагов','23 детали','25 мест'],['в 3 раза','в 4 раза','в 6 раз','в 9 раз','в 8 раз','в 7 раз'],['42 марки','24 бусины','63 куста','45 кубиков','24 груши','20 астр'],['26 листов','21 девочка','37 значков','76 снимков','42 мяча','97 страниц']][k][i]
  sol.append((line,check))
  html+=f'<h3>Задача {i+1}</h3><p data-vopros>{q}</p><details><summary>Решение</summary><p>{line}</p><p>Проверка. {check}.</p></details>\n'
  answers.append(dict(vopros=q,otvet=str(v),schet=expr))
 html+='</div><h2 id="faq">Частые вопросы</h2>\n'+''.join(f'<details><summary>{a}</summary><p>{b}</p></details>\n' for a,b in (x.split('|') for x in rows[:6]))
 links=', '.join(f'<a href="../zadachi-{g}-klass/">задачи для {g}-го класса</a>' for g in [2,3,4])
 desc=f'{title}, {grade} класс. {sub}. Шесть задач на отдельных карточках А4, разбор по шагам и ответы с проверкой на втором листе PDF.'
 print(slug,len(desc))
 t=P('vedenie/zagotovka.html').read_text()
 for field,value in dict(TITLE=f'{title}, {grade} класс – задачи с ответами',H1=f'{title}, {grade} класс',ОПИСАНИЕ=desc,ПАПКА=slug,КЛЮЧ='sravzad',СОДЕРЖАНИЕ=html,ССЫЛКИ=links,ПРИЗЫВ=['Предложите ребёнку показать разницу на двух рядах пуговиц.','Попросите ребёнка показать равные группы на полоске бумаги.','Пусть ребёнок назовёт, что означает каждое число в первом действии.','Закройте решение и попробуйте сначала найти другую часть.'][k]).items():t=t.replace('{{'+field+'}}',value)
 (d/'index.html').write_text(t)
 cards.append(dict(papka=slug,konteyner='#sravzad',nazvanie=title,podpis=f'{grade} класс, задачи и ответы',poisk=title.lower()+f' {grade} класс задачи карточки ответы',slova_listov=title.lower()+' задачи' if k!=3 else title.lower(),zaprosy=[title.lower(),title.lower()+f' {grade} класс'],razdely=[['rabota',title+f', {grade} класс','6 задач с проверкой',title.lower()+' решения']],podborka=[name,title,f'Карточки, {grade} класс','s'],sosedi=[f'zadachi-{g}-klass' for g in ([2,3] if k<2 else [3,4])],proverka=[['click','#resheniya'],['zhdat','#resheniya','Скрыть решения']]))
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
    txt(74,y+73,sol[i][0],17,'b',pink);txt(74,y+96,'Проверка. '+sol[i][1],14)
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
   for j,s in enumerate(simpleSplit(title,'b',41,408)):txt(36,66+46*j,s,41,'b',color)
   txt(36,165,grade+' класс   /   6 карточек',27,'b');box(32,200,416,244,'white')
   for j,s in enumerate(simpleSplit(qs[0],'r',25,360)):txt(56,246+31*j,s,25)
   txt(56,412,'Задачи + решения',22,'b',pink)
  else:
   for j,s in enumerate(simpleSplit(title,'b',48,395)):txt(40,h*.36+56*j,s,48,'b',color)
   txt(40,h*.69,grade+' класс · 6 задач',31,'b');txt(40,h*.77,'Карточки и ответы',27)
   for j,img in enumerate(imgs):c.drawImage(ImageReader(img),453+j*365,(h-488)/2,345,488)
  c.showPage();c.save();render(fit.open(stream=buf.getvalue(),filetype='pdf'),0,w).save(f,quality=88)
 write('proverka/otvety-'+slug+'.json',answers)
write('podklyuchenie/sravzad.json',cards)
