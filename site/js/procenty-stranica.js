// Проценты: калькулятор, тренажёр, печатные листы. Вся арифметика – из engine/procenty.js.
import { procentOt, chisloPo, skolkoProcentov, izmenenie, uvelichit, umenshit } from './engine/procenty.js';
import { html, tekst, kusochki } from './engine/drob-pokaz.js';
import { trenazher } from './engine/trenazher.js';
import { listyProcenty, ZADACHI } from './engine/procenty-list.js';
import { vSvg } from './engine/list.js';
import { shrift, holst } from './engine/holst.js';
let goal=()=>{};

const esc = t => html([String(t)]);
const str = r => html(kusochki(String(r)));
const methods = {
  ot: { name:'Процент от числа', parts:['', ' % от ', ' = ?'], fields:['Процент','Число'], vals:['15','80'], calc:procentOt, p:[0] },
  po: { name:'Число по проценту', parts:['', ' % числа равны ', '. Чему равно число?'], fields:['Процент','Известная часть'], vals:['20','16'], calc:chisloPo, p:[0] },
  skolko: { name:'Сколько процентов', parts:['Число ', ' от ', ' составляет сколько процентов?'], fields:['Сравниваемое число','Исходное число'], vals:['18','40'], calc:skolkoProcentov, p:[] },
  izmen: { name:'На сколько процентов изменилось', parts:['Было ', ', стало ', '. Изменение в процентах?'], fields:['Было','Стало'], vals:['80','100'], calc:izmenenie, p:[] },
  skidka: { name:'Цена со скидкой', parts:['Цена ', ' руб., скидка ', ' %. Новая цена?'], fields:['Исходная цена, рублей','Скидка, процентов'], vals:['1200','15'], calc:umenshit, p:[1] },
  nacenka: { name:'Цена с наценкой', parts:['Цена ', ' руб., наценка ', ' %. Новая цена?'], fields:['Исходная цена, рублей','Наценка, процентов'], vals:['800','25'], calc:uvelichit, p:[1] },
  plus: { name:'Увеличить число', parts:['Увеличить ', ' на ', ' %.'], fields:['Исходное число','Процент'], vals:['400','15'], calc:uvelichit, p:[1] },
  minus: { name:'Уменьшить число', parts:['Уменьшить ', ' на ', ' %.'], fields:['Исходное число','Процент'], vals:['400','15'], calc:umenshit, p:[1] }
};
const fmt = q => tekst(q);
const norm = (v,p=false) => procentOt(100,p?String(v).trim().replace(/\s*%$/,''):v).otvet;
const one = v => procentOt(1,v).otvet;
const eq = (a,op,b,c) => [...a, op, ...b, ' = ', ...c];
const step = (chto,stroki,poyasnenie) => ({chto,stroki,poyasnenie});
const perc = q => q.filter(t => t !== '%' && t !== ' ');
const isZero = q => fmt(q)==='0';
function podst(q) { return fmt(q).startsWith('−') ? ['(',...q,')'] : q; }

/** Самостоятельный школьный способ через 1 %: используем точные вычисления движка. */
export function razborProcentov(k,a,b) {
  const m=methods[k]; if (!m) throw new Error('Выберите вид задачи.');
  const r=m.calc(a,b);
  const A=norm(a,m.p.includes(0)), B=norm(b,m.p.includes(1)), ans=r.otvet, x=fmt(A), y=fmt(B);
  let s=[], base, part;
  if (k==='ot') {
    base=B; part=ans;
    const q=one(y);
    s=[step('Узнаём, сколько составляет 1 %',[eq(B,' : ',['100'],q)],'Делим всё число на 100 равных частей.'),
       step('Находим нужную часть',[eq(q,' · ',A,ans)],'Умножаем значение одного процента на число процентов.')];
  } else if (k==='po') {
    base=ans; part=B;
    const q=one(fmt(ans));
    s=[step('Находим 1 %',[eq(B,' : ',A,q)],'Делим известную часть на число процентов.'),
       step('Находим 100 %',[eq(q,' · ',['100'],ans)],'Всё число составляет сто процентов.')];
  } else if (k==='skolko') {
    base=B; part=A;
    const q=one(y);
    s=[step('Находим 1 % исходного числа',[eq(B,' : ',['100'],q)],'Исходное число принимаем за 100 %.'),
       step('Считаем, сколько таких частей',[eq(A,' : ',q,perc(ans))],'Делим сравниваемое число на значение 1 %. Получаем число процентов.')];
  } else if (k==='izmen') {
    base=A; part=B;
    const q=one(x);
    const delta=r.shagi[0].stroki[0];
    // Знаковое изменение уже вычислено движком; сохраняем его строку без округления.
    const d=delta.slice(delta.indexOf(' = ')+1);
    s=[step('Находим изменение',[delta],'Из нового числа вычитаем исходное.'),
       step('Находим 1 % исходного числа',[eq(A,' : ',['100'],q)],'Сравниваем с тем, что было.'),
       step('Находим изменение в процентах',[eq(podst(d),' : ',q,perc(ans))],'Минус в ответе означает уменьшение, положительное число – увеличение.')];
  } else {
    base=A; part=ans;
    const q=one(x), amount=procentOt(y,x).otvet;
    const up=k==='plus'||k==='nacenka';
    s=[step('Находим 1 %',[eq(A,' : ',['100'],q)],'Разделим исходное число на 100.'),
       step('Находим величину изменения',[eq(q,' · ',B,amount)],'Умножаем значение 1 % на нужное число процентов.'),
       step(up?'Прибавляем':'Вычитаем',[eq(A,up?' + ':' − ',amount,ans)],up?'Прибавляем изменение к исходному числу.':'Вычитаем изменение из исходного числа.')];
  }
  const end = r.shagi.findIndex(t=>t.chto.startsWith('Способ 2'));
  const first = r.shagi.slice(0,end<0?r.shagi.length-1:end).map(t=>({...t,chto:t.chto.replace(/^Способ 1\. /,'')}));
  return { first, second:s, otvet:ans, base, part };
}
// Отношения для диаграммы считаем через точный движок. Вычисления BigInt здесь
// относятся только к ширине рисунка, а не к округлению школьного ответа.
function fractionParts(q) {
  let n=0n,d=1n,sign=1n;
  for(const t of q) {
    if(t==='−') sign=-1n;
    else if(typeof t==='object') { d=BigInt(t.z); n=BigInt(t.w||0)*d+BigInt(t.c); }
    else if(/^\d+(,\d+)?$/.test(t)) { const [a,b='']=t.split(','); d=10n**BigInt(b.length); n=BigInt(a+b); }
  }
  return {n:n*sign,d};
}
export function diagramWidths(base,part) {
  const a=fractionParts(base),b=fractionParts(part);
  if(a.n<=0n||b.n<0n) return null;
  const x=a.n*b.d,y=b.n*a.d, max=x>y?x:y;
  const width=v=> Number(v*1000000n/max)/10000;
  return [width(x),width(y)];
}
function diagram(r) {
  const w=diagramWidths(r.base,r.part);
  if (!w) return '<p class="hint">Полоска для нулевого исходного числа не показывает долю: от нуля нельзя определить процентное отношение.</p>';
  const ratio=skolkoProcentov(fmt(r.part),fmt(r.base)).otvet;
  return '<div class="pr-diagram" role="img" aria-label="'+esc('Исходное число '+fmt(r.base)+' – 100 %, сравниваемое число '+fmt(r.part)+' – '+fmt(ratio))+'">'+
    '<div aria-hidden="true"><p>100 %: '+html(r.base)+'</p><div class="pr-track"><div class="pr-base" style="width:'+w[0]+'%"></div></div>'+
    '<p>'+html(ratio)+': '+html(r.part)+'</p><div class="pr-track"><div class="pr-part" style="width:'+w[1]+'%"></div></div></div></div>';
}
const rows=a=>a.map(s=>'<p class="mt-st">'+html(s)+'</p>').join('');
const shagi=a=>'<ol class="mt-shagi">'+a.map(s=>'<li><b>'+esc(s.chto)+'</b>'+rows(s.stroki)+'<p class="hint">'+esc(s.poyasnenie)+'</p></li>').join('')+'</ol>';
export function pokaz(r) {
  return '<p class="mt-itog">Ответ: '+html(r.otvet)+'</p><h3>Через 1 %</h3>'+shagi(r.second)+'<details class="bukva"><summary>Другой способ – через дробь</summary>'+shagi(r.first)+'</details>'+diagram(r);
}
const line = (m,a,b) => m.parts[0]+a+m.parts[1]+b+m.parts[2];
export function varianty(k,a,b) {
  const m=methods[k], r=razborProcentov(k,a,b), ans=fmt(r.otvet);
  const p=k==='skolko'||k==='izmen', x=Number(a), y=Number(b);
  const opts = [{t:html(r.otvet),verno:true,h:''}], used=new Set([ans]);
  const hints = {
    ot:[[x+y,'Не складывайте числа. Процент – часть целого.'],[x*y,'Процент сначала делят на 100.']],
    po:[[x*y/100,'Здесь ищем всё число, а не часть.'],[y/x,'Это только 1 %. Умножьте ещё на 100.']],
    skolko:[[x/y,'Это доля. Умножьте её на 100.'],[100*y/x,'Сравниваем первое число со вторым, а не наоборот.']],
    izmen:[[y-x,'Это изменение в единицах, а не в процентах.'],[y/x*100,'Это новый размер, а не изменение. Вычтите 100 %.']],
    skidka:[[x*y/100,'Это сумма скидки, а вопрос о новой цене.'],[x+y,'Скидку вычитают после вычисления процента.']],
    nacenka:[[x*y/100,'Это сумма наценки, а вопрос о новой цене.'],[x-y,'При наценке прибавляют вычисленную часть.']],
    plus:[[x*y/100,'Нашли только величину прибавки.'],[x+y,'Прибавляйте найденную часть, а не число процентов.']],
    minus:[[x*y/100,'Нашли только величину уменьшения.'],[x-y,'Вычитайте найденную часть, а не число процентов.']]
  };
  const fb=['Перечитайте условие и вычислите величину одного процента.','Проверьте, от какого исходного числа нужно считать.'];
  for(const [v,h] of [...hints[k],[x,fb[0]],[y,fb[1]],[x+y,fb[0]],[x+y+1,fb[1]]]) {
    if(opts.length>=3) break;
    if(!Number.isFinite(v)||!Number.isInteger(v*1000)) continue;
    const t=String(v).replace('.',',').replace('-','−')+(p?' %':'');
    if(used.has(t)) continue; used.add(t); opts.push({t:esc(t),verno:false,h});
  }
  return opts;
}
const shuffle=(items,rand=Math.random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function vzyat(nabor,n,rand=Math.random){
  const cases=[];
  for(const k of nabor==='vse'?Object.keys(methods):[nabor]){
    for(const p of [10,15,20,25,30,40,50,60,75]) for(const whole of [40,80,100,120,160,200,240,320,400,800]){
      const part=whole*p/100;
      let a,b;
      if(k==='ot'||k==='po'){a=p;b=k==='ot'?whole:part;}
      else if(k==='skolko'){a=part;b=whole;}
      else if(k==='izmen'){a=whole;b=whole+(p%20===0?1:-1)*part;}
      else {a=whole;b=p;}
      const q={k,a,b};
      if(varianty(k,a,b).length===3) cases.push(q);
    }
  }
  return shuffle(cases,rand).slice(0,n);
}
const $=id=>document.getElementById(id);
const sel=(v,t,selected=false)=>'<option value="'+esc(v)+'"'+(selected?' selected':'')+'>'+esc(t)+'</option>';
const choices=()=>Object.entries(methods).map(([k,m])=>sel(k,m.name)).join('');
const input=(i,name,value)=>'<input name="'+i+'" type="text" inputmode="decimal" spellcheck="false" autocapitalize="none" autocomplete="off" maxlength="40" aria-label="'+esc(name)+'" value="'+esc(value)+'">';
export async function pdfProcenty(pages,name) {
  try {const [{listyPdf},...fonts]=await Promise.all([import('./engine/list-pdf.js'),shrift('Regular'),shrift('Bold')]);return await listyPdf(pages,fonts,name);}
  catch(first){const {PDFDocument}=await import('../vendor/pdf-lib.esm.min.js'); const doc=await PDFDocument.create(), k=72/25.4; doc.setTitle(name); for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не получилось сохранить рисунок.')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}
}
function init(root){
  const types=['vse',...new Set(ZADACHI.map(q=>q.tip))];
  root.innerHTML='<div class="sostav"><form id="pr-form" autocomplete="off"><label for="pr-vid">Что нужно найти</label><select id="pr-vid">'+choices()+'</select><div class="sostav-vybor pr-sentence" id="pr-fields"></div></form><div id="pr-result" class="sostav-otvet" role="status"></div><p class="sostav-knopki"><button type="button" class="btn" id="pr-copy">Скопировать решение</button></p></div>'+
    '<h2 id="trenazher">Тренажёр по процентам</h2><p>Выберите тему. Попробуйте решить задачу, а после ответа разберите оба способа.</p><div class="sostav"><div class="sostav-vybor"><label>Что решаем <select id="tr-nabor">'+sel('vse','Всё вперемешку')+choices()+'</select></label><label>Сколько <select id="tr-skolko">'+sel('5','5')+sel('10','10')+'</select></label></div><p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" class="sostav-otvet" hidden></div><p class="sostav-knopki" id="tr-knopki"></p></div>'+
    '<h2 id="svoi-listy">Листы для печати</h2><div class="sostav"><form id="pr-list"><div class="sostav-vybor"><label>Что печатаем <select name="vid">'+sel('pamyatka','Памятка')+sel('tablica','Таблица 20 процентов')+sel('zadachi','Задачи',true)+'</select></label><label>Вид задач <select name="tip">'+types.map(t=>sel(t,t==='vse'?'Все виды':t)).join('')+'</select></label><label>Сколько задач <select name="kolichestvo">'+[5,10,20,60].map(n=>sel(n,n,n===5)).join('')+'</select></label><label class="pr-check"><input type="checkbox" name="otvety" checked> С ответами</label></div><p class="sostav-knopki"><button type="button" class="btn" data-drugie>Другие задачи</button><button type="submit" class="btn primary">Скачать PDF</button></p></form><ul id="pr-pages" class="sostav-listy"></ul><p id="pr-note" role="status"></p></div>';
  root.classList.add('ym-hide-content');
  let started=false; const nachali=()=>{if(!started){started=true;goal('play',{igra:'procenty'});}};
  let copy='';
  function solve(silent=false){
    const k=$('pr-vid').value, m=methods[k], f=$('pr-form'), a=f.elements.a.value, b=f.elements.b.value;
    try {const r=razborProcentov(k,a,b); $('pr-result').innerHTML=pokaz(r); copy=line(m,a,b)+'\n'+[r.second,r.first].map((aa,i)=>(i?'Через дробь':'Через 1 %')+'\n'+aa.map(s=>s.chto+': '+s.stroki.map(tekst).join('; ')).join('\n')).join('\n')+'\nОтвет: '+fmt(r.otvet);$('pr-copy').hidden=false;}
    catch(e){$('pr-result').textContent=/^[А-ЯЁ]/.test(e.message)?e.message.replace(/введи /g,'введите ').replace(/Введи,/g,'Введите,'):'Проверьте введённые числа.';$('pr-copy').hidden=true;copy='';}
    if(!silent)nachali();
  }
  function fields(){const m=methods[$('pr-vid').value];$('pr-fields').innerHTML=m.fields.map((name,i)=>'<label>'+esc(name)+input(i?'b':'a',name,m.vals[i])+'</label>').join('');solve(true);}
  $('pr-vid').addEventListener('change',()=>{fields();nachali();});
  $('pr-fields').addEventListener('input',()=>solve());
  $('pr-form').addEventListener('submit',e=>{e.preventDefault();solve();});
  $('pr-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy);$('pr-copy').textContent='Скопировано';}catch{$('pr-copy').textContent='Выделите решение вручную';}setTimeout(()=>$('pr-copy').textContent='Скопировать решение',2000);});
  fields();
  const tr=trenazher({vzyat:()=>vzyat($('tr-nabor').value,Number($('tr-skolko').value)),shag:({q,k})=>k?null:{pole:'<p class="mt-usl">'+esc(line(methods[q.k],q.a,q.b))+'</p>',vopros:'Какой ответ верный?',v:shuffle(varianty(q.k,q.a,q.b))},karta:q=>pokaz(razborProcentov(q.k,q.a,q.b)),imya:q=>esc(line(methods[q.k],q.a,q.b))+' Ответ: '+html(razborProcentov(q.k,q.a,q.b).otvet),nachali});
  for(const id of ['tr-nabor','tr-skolko']) $(id).addEventListener('change',()=>tr());
  const listForm=$('pr-list'); let start=0, pages=[];
  function render(){
    const el=listForm.elements, vid=el.vid.value, tip=el.tip.value, pool=ZADACHI.filter(q=>tip==='vse'||q.tip===tip);
    for(const opt of el.kolichestvo.options) opt.disabled=Number(opt.value)>pool.length;
    const n=Math.min(Number(el.kolichestvo.value),pool.length); el.kolichestvo.value=String(n); start=Math.min(start,Math.max(0,pool.length-n));
    el.tip.disabled=el.kolichestvo.disabled=vid!=='zadachi'; el.otvety.disabled=vid!=='zadachi';
    listForm.querySelector('[data-drugie]').disabled=vid!=='zadachi'||pool.length<=n;
    pages=listyProcenty({vid,tip,kolichestvo:n,otvety:el.otvety.checked,start,svoi:true});
    $('pr-pages').innerHTML=pages.slice(0,2).map((p,i)=>'<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(p)+'</svg></li>').join('');
    $('pr-note').textContent='Листов: '+pages.length+'.'+(pages.length>2?' На экране первые два.':'');
  }
  listForm.addEventListener('change',()=>{start=0;render();});
  listForm.querySelector('[data-drugie]').addEventListener('click',()=>{const el=listForm.elements,pool=ZADACHI.filter(q=>el.tip.value==='vse'||q.tip===el.tip.value);const max=Math.max(0,pool.length-Number(el.kolichestvo.value));start=start>=max?0:Math.min(max,start+Number(el.kolichestvo.value));nachali();render();});
  listForm.addEventListener('submit',async e=>{e.preventDefault();const btn=listForm.querySelector('[type="submit"]');btn.disabled=true;const snapshot=pages;try{const {savePdf}=await import('./save-pdf.js');const name='Проценты';await savePdf(await pdfProcenty(snapshot,name),name+'.pdf',listForm);goal('download',{mode:'mat-procenty',pages:snapshot.length});}catch{$('pr-note').textContent='Не получилось собрать файл. Попробуйте ещё раз.';}finally{btn.disabled=false;}});
  render();root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){const root=$('pr-interaktiv');if(root){import('./stats.js').then(m=>{goal=m.goal;}).catch(()=>{}).finally(()=>init(root));}}

