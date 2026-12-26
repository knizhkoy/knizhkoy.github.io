// Периметр, площадь, объём: калькулятор, обратные задачи, тренажёр и листы.
import { reshitPerimetr, obratnayaPerimetr, zadachaPerimetr, NABORY_PERIMETR } from './engine/perimetr.js';
import { listyPerimetr } from './engine/perimetr-list.js';
import { html, tekst } from './engine/drob-pokaz.js';
import { trenazher } from './engine/trenazher.js';
import { vSvg, cvetBukv } from './engine/list.js';
const goal = typeof document === 'undefined' ? () => {} : (await import('./stats.js')).goal;


const es=t=>html([String(t)]);
const shapes={
  pryamougolnik:{name:'Прямоугольник',vals:{a:'7',b:'4'},out:['P','S'],inv:['P','S'],sides:['a','b']},
  kvadrat:{name:'Квадрат',vals:{a:'6'},out:['P','S'],inv:['P','S'],sides:['a']},
  treugolnik:{name:'Треугольник',vals:{a:'5',b:'4',c:'3'},out:['P','S'],inv:['P','S'],sides:['a','b','c']},
  ugolok:{name:'Уголок из прямоугольников',vals:{a:'8',b:'6',w:'3',h:'2'},out:['P','S'],inv:['P','S'],sides:['a','b']},
  krug:{name:'Круг',vals:{r:'5'},out:['d','P','S'],inv:['P','S'],sides:['r']},
  parallelepiped:{name:'Прямоугольный параллелепипед',vals:{a:'5',b:'4',c:'3'},out:['V','SP'],inv:['V','SP'],sides:['a','b','c']}
};
const units=['мм','см','дм','м','км'];
const mname=(f,c)=>({P:f==='krug'?'Длина окружности (C)':'Периметр (P)',S:'Площадь (S)',V:'Объём (V)',SP:'Площадь поверхности (Sпов)',d:'Диаметр (d)'})[c]||c;
const degree = c => c==='S'||c==='SP'?'²':c==='V'?'³':'';
const fieldName=(f,k)=>f==='ugolok'?({a:'Внешняя ширина a',b:'Внешняя высота b',w:'Ширина выреза w',h:'Высота выреза h'})[k]:
 f==='parallelepiped'?({a:'Длина a',b:'Ширина b',c:'Высота c'})[k]:
 f==='pryamougolnik'?({a:'Длина a',b:'Ширина b'})[k]:
 f==='treugolnik'?({a:'Сторона a',b:'Сторона b',c:'Сторона c',h:'Высота h к стороне a'})[k]:
 k==='r'?'Радиус r':'Сторона a';
const sel=(v,t,selected=false)=>'<option value="'+es(v)+'"'+(selected?' selected':'')+'>'+es(t)+'</option>';
const select=(id,title,options)=>'<label>'+es(title)+' <select id="'+id+'">'+options.join('')+'</select></label>';
const shapeopts = ()=>Object.entries(shapes).map(([k,f])=>sel(k,f.name));
const numinput=(key,label,value)=>'<label>'+es(label)+' <input name="'+es(key)+'" type="text" inputmode="decimal" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+es(value)+'" required></label>';
const unitopts = ()=>units.map(u=>sel(u,u,u==='см'));
export function reverseFields(f,iz,s){
 const d=shapes[f]; if(!d||!d.inv.includes(iz)) throw new Error('Выберите фигуру и известную величину.');
 const sides=f==='treugolnik'&&iz==='S'?['a']:d.sides;
 if(!sides.includes(s)) throw new Error('Выберите неизвестную сторону.');
 const keys=f==='treugolnik'&&iz==='S'?['h']:Object.keys(d.vals).filter(k=>k!==s);
 return {sides,keys};
}
function defaults(f,iz,s){
 const val=shapes[f].vals;
 const r={pryamougolnik:{P:'22',S:'28'},kvadrat:{P:'24',S:'36'},treugolnik:{P:'12',S:'6'},ugolok:{P:'28',S:'42'},krug:{P:'30',S:'50'},parallelepiped:{V:'60',SP:'94'}}[f][iz];
 return {velichina:r,...val,h:val.h||'3'};
}
const steps=a=>'<ol class="mt-shagi">'+a.map(s=>'<li><b>'+es(s.chto)+'</b>'+s.stroki.map(t=>'<p class="mt-st">'+html(t)+'</p>').join('')+'<p class="hint">'+es(s.poyasnenie)+'</p></li>').join('')+'</ol>';
// Приближение предназначено только для отображения; точный результат остаётся в r.otvet.
function numText(t){
 const s=t.trim().replace(',','.');
 const mix=s.match(/^(\d+) (\d+)\/(\d+)$/),fr=s.match(/^(\d+)\/(\d+)$/);
 if(mix)return Number(mix[1])+Number(mix[2])/Number(mix[3]);
 if(fr)return Number(fr[1])/Number(fr[2]);
 return /^\d+(?:\.\d+)?$/.test(s)?Number(s):NaN;
}
function symNum(t){
 if(t==='π')return Math.PI;
 const rt=t.match(/^√\((.+)\)$/);
 if(rt)return Math.sqrt(symNum(rt[1]));
 const pi=t.match(/^(.+?)\s*(·|:)\s*π$/);
 if(pi){const x=numText(pi[1]);return pi[2]==='·'?x*Math.PI:x/Math.PI;}
 return numText(t);
}
export function approxResult(parts){
 const t=tekst(parts),m=t.match(/^(.+?)\s+(мм|см|дм|м|км)([²³])?$/);
 if(!m||!/[π√]/.test(m[1]))return '';
 const x=symNum(m[1]);
 if(!Number.isFinite(x)||x<=0)return '';
 return new Intl.NumberFormat('ru-RU',{maximumSignificantDigits:6,useGrouping:false}).format(x)+' '+m[2]+(m[3]||'');
}
const approxLine=t=>{const a=approxResult(t);return a?' <span class="hint">(≈ '+es(a)+', приближённо)</span>':'';};
const resultName=(r,t)=>r.figura==='krug'&&t.metka==='P'?'Длина окружности':t.imya||t.metka||'Ответ';
const drawn=r=>r?.chertezh?.svg?'<div class="pp-chertezh">'+r.chertezh.svg+'</div>':'';
export function resultHTML(r) {
 const res=Array.isArray(r.rezultaty)&&r.rezultaty.length?r.rezultaty.map(t=>'<p class="mt-itog">'+es(resultName(r,t))+': '+html(t.otvet)+approxLine(t.otvet)+'</p>').join(''):'<p class="mt-itog">Ответ: '+html(r.otvet)+'</p>';
 return res+drawn(r)+steps(r.shagi);
}
export function textResult(r) {
 const ans=Array.isArray(r.rezultaty)&&r.rezultaty.length?r.rezultaty.map(t=>resultName(r,t)+': '+tekst(t.otvet)+(approxResult(t.otvet)?' (≈ '+approxResult(t.otvet)+', приближённо)':'')).join('\n'):'Ответ: '+tekst(r.otvet);
 return r.shagi.map((t,i)=>(i+1)+'. '+t.chto+': '+t.stroki.map(tekst).join('; ')+'\n'+t.poyasnenie).join('\n')+'\n'+ans;
}
export function answers(q) {
 const right=tekst(q.otvet);
 // Тренировочные примеры имеют целые или конечные десятичные размеры; единица измерения остаётся той же во всех ответах.
 const m=right.match(/^([0-9]+(?:[,\.]\d+)?)(\s*·\s*π)?\s*(мм|см|дм|м|км)([²³])?$/);
 if(!m)return [];
 const val=Number(m[1].replace(',','.')), unit=(m[2]?' · π':'')+' '+m[3]+(m[4]||'');
 if(!Number.isFinite(val))return [];
 const v=q.velichiny||{},a=Number(v.a),b=Number(v.b),c=Number(v.c),w=Number(v.w),h=Number(v.h);
 const p=q.chto==='P', s=q.chto==='S', volume=q.chto==='V';
 const hint=p?'Периметр – длина всей границы. Сложите только внешние стороны.':volume?'Объём – число одинаковых кубиков. Перемножьте три измерения.':q.chto==='SP'?'У параллелепипеда шесть граней. Сложите площади всех граней.':'Площадь измеряется квадратами. Считайте клетки внутри фигуры, а не по краям.';
 let err=[];
 if(q.figura==='kvadrat') err=p?[[a*a,'Это площадь квадрата. Периметр – сумма четырёх сторон.'],[a*2,'Учтены только две стороны.']]:[[4*a,'Это периметр квадрата. Для площади умножьте сторону на себя.'],[2*a,'Площадь не равна удвоенной стороне.']];
 if(q.figura==='pryamougolnik') err=p?[[a+b,'Учтены только две стороны. Сложите все четыре.'],[a*b,'Это площадь прямоугольника.']]:[[2*(a+b),'Это периметр прямоугольника.'],[a+b,'Умножьте длину на ширину, а не складывайте.']];
 if(q.figura==='treugolnik') err=p?[[a+b,'Учтены только две стороны.'],[2*(a+b+c),'Каждая сторона нужна один раз.']]:[[2*val,'Площадь треугольника вдвое меньше произведения основания на высоту.'],[a+b+c,'Это сумма длин сторон, а не площадь.']];
 if(q.figura==='ugolok') err=p?[[val+2*(w+h),'Не считайте внутренние линии. Идите по наружной границе.'],[a+b,'Учтена не вся внешняя граница.']]:[[a*b,'Вычтите площадь выреза.'],[w*h,'Это площадь выреза, а нужно найти площадь оставшейся фигуры.']];
 if(q.figura==='parallelepiped') err=volume?[[a*b,'Это площадь основания, а не объём.'],[2*(a*b+b*c+a*c),'Это площадь поверхности.']]:[[a*b*c,'Это объём, а не площадь поверхности.'],[a*b+b*c+a*c,'Нужно учесть вторую грань каждого размера.']];
 if(q.figura==='krug'){const r=Number(v.r);err=q.chto==='P'?[[r*r,'Для длины окружности используйте 2 · π · r.'],[r,'В длине окружности есть множитель 2.']]:q.chto==='S'?[[2*r,'Это коэффициент длины окружности, а нужна площадь.'],[r,'Радиус нужно возвести в квадрат.']]:[[r,'Диаметр вдвое больше радиуса.'],[r*r,'Это квадрат радиуса, а нужно удвоить радиус.']];}
 const seen=new Set([val]);const ans=[{t:html(q.otvet),verno:true,h:''}];
 for(const [x,hintText] of [...err,[val+1,hint],[Math.max(1,val-1),hint],[val+2,hint]]){
  if(!Number.isFinite(x)||x<=0||seen.has(x)||ans.length===3)continue;seen.add(x);
  ans.push({t:es(String(x).replace('.',',')+unit),verno:false,h:hintText});
 }
 return ans;
}
const shuffle=(ary,random=Math.random)=>{const a=[...ary];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function questionBank(tip,n,random=Math.random){
 const bank=[];
 for(const t of tip==='vse'?['kletki','razmery']:[tip])for(const f of Object.keys(shapes)){
  if(t==='kletki'&&['krug','parallelepiped'].includes(f))continue;
  for(let i=1;i<=10;i++)for(const what of shapes[f].out){if(t==='kletki'&&f==='treugolnik'&&what!=='S')continue;const q=zadachaPerimetr({tip:t,figura:f,nomer:i,chto:what});if(answers(q).length===3)bank.push(q);}
 }
 const used=new Set(), unique=[];
 for(const q of shuffle(bank,random)){const key=q.tip+'|'+q.figura+'|'+q.chto+'|'+JSON.stringify(q.velichiny);if(!used.has(key)){used.add(key);unique.push(q);}}
 return unique.slice(0,n);
}
export async function pdfPerimetr(pages,title,deps={}){
 try {const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.holst||import('./engine/holst.js')]);return await listyPdf(pages,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){const [{PDFDocument},{holst}]=await Promise.all([deps.vendor||import('../vendor/pdf-lib.esm.min.js'),deps.holst||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:cvetBukv,fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не получилось сохранить рисунок.')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}
}
function markup(){
 const selectFig=select('pp-shape','Фигура',shapeopts());
 return '<section aria-label="Расчёт периметра, площади и объёма"><div class="sostav"><form id="pp-form" autocomplete="off"><div class="sostav-vybor">'+selectFig+select('pp-mode','Условие',[sel('direct','Даны стороны'),sel('reverse','Найти сторону')])+select('pp-unit','Единицы размеров',unitopts())+select('pp-outunit','Единицы ответа',unitopts())+'</div><div id="pp-config" class="sostav-vybor"></div><div id="pp-fields" class="sostav-vybor"></div></form><div id="pp-result" class="sostav-otvet" role="status"></div><p id="pp-hint" class="hint"></p><p class="hint"><span class="klav">Клавиша Tab переводит к следующему полю.</span> Дробную часть пишите через запятую.</p><p class="sostav-knopki"><button type="button" class="btn" id="pp-copy">Скопировать решение</button></p><textarea id="pp-copytext" readonly hidden aria-label="Текст решения для копирования"></textarea><p id="pp-copyhint" role="status"></p></div></section>'+
 '<section aria-labelledby="trenazher"><h2 id="trenazher">Тренажёр</h2><p>Выберите задания по клеткам или по размерам. После ошибки будет подсказка, затем полное решение.</p><div class="sostav"><div class="sostav-vybor"><label>Вид задания <select id="pp-tr-tip">'+sel('vse','Всё вперемешку')+sel('kletki','По клеткам')+sel('razmery','По размерам')+'</select></label><label>Количество <select id="pp-tr-n">'+sel('5','5')+sel('10','10')+'</select></label></div><p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" class="sostav-otvet" hidden></div><p class="sostav-knopki" id="tr-knopki"></p></div></section>'+
 '<details class="bukva" id="svoi-listy"><summary>Собрать свой лист</summary><div class="sostav"><form id="pp-list"><div class="sostav-vybor"><label>Что печатаем <select name="vid">'+sel('nabor','Готовый набор')+sel('pamyatka','Памятка с формулами')+sel('slova','Задачи словами')+sel('kletki','Задания по клеткам')+sel('razmery','Задания по размерам')+'</select></label><label id="pp-list-name">Набор <select name="nomer">'+NABORY_PERIMETR.map(n=>sel(n.nomer,n.nazvanie)).join('')+'</select></label><label id="pp-list-n">Количество заданий <select name="kolichestvo">'+[4,8,12,16,20].map(n=>sel(n,n,n===8)).join('')+'</select></label><label class="pp-check"><input type="checkbox" name="otvety" checked> С ответами</label></div><p class="sostav-knopki"><button type="button" class="btn" id="pp-next-list">Следующий набор</button><button type="submit" class="btn primary">Скачать PDF</button></p></form><ul id="pp-pages" class="sostav-listy"></ul><p id="pp-note" role="status"></p></div></details>';
}
export function initPerimetr(root) {
 if(!root||root.dataset.ppInit)return;
 root.dataset.ppInit='1'; root.classList.add('ym-hide-content');
 root.innerHTML=markup();
 const $=id=>root.querySelector('#'+id);
 let started=false,copy='',pages=[];
 const nachali=()=>{if(!started){started=true;goal('play',{igra:'perimetr'});}};
 const form=$('pp-form');
 const f=()=>$('pp-shape').value;
 const isReverse=()=>$('pp-mode').value==='reverse';
 
 function configure(reset=true) {
  const fig=f(),s=shapes[fig],reverse=isReverse(),cfg=$('pp-config');
  if(reset) cfg.innerHTML=reverse?select('pp-iz','Что известно',s.inv.map(x=>sel(x,mname(fig,x))))+'<div id="pp-sides"></div>':
    select('pp-chto','Что найти',[sel('vse','Все величины'),...s.out.map(x=>sel(x,fig==='treugolnik'&&x==='S'?'Площадь по трём сторонам':mname(fig,x))),...(fig==='treugolnik'?[sel('S_height','Площадь по основанию и высоте')]:[])]);
  if(reverse){
    const iz=$('pp-iz').value,old=$('pp-side')?.value;
    const sides=fig==='treugolnik'&&iz==='S'?['a']:s.sides;
    if(reset||!old||!sides.includes(old)||$('pp-side').options.length!==sides.length) $('pp-sides').innerHTML=select('pp-side','Какой размер найти',sides.map(k=>sel(k,fieldName(fig,k))));
  }
  fields();
 }
 function fields(){
  const fig=f(),s=shapes[fig],reverse=isReverse(),u=$('pp-unit').value;
  if(reverse){
    const iz=$('pp-iz').value,k=$('pp-side').value,{keys}=reverseFields(fig,iz,k),def=defaults(fig,iz,k);
    $('pp-fields').innerHTML=numinput('value',mname(fig,iz)+', '+u+degree(iz),def.velichina)+keys.map(t=>numinput(t,fieldName(fig,t)+', '+u,def[t])).join('');
    $('pp-hint').textContent=fig==='treugolnik'&&iz==='S'?'По площади можно найти основание, только если известна высота к этому основанию.':
      fig==='treugolnik'?'Чтобы найти третью сторону по периметру, нужны две другие стороны. Сумма любых двух сторон должна быть больше третьей.':
      fig==='ugolok'?'Уголок получен из прямоугольника вырезанием прямоугольного угла. Вырез должен быть строго меньше внешних размеров.':
      fig==='pryamougolnik'?'Для обратной задачи нужна ещё одна сторона; одного периметра или площади недостаточно.':
      fig==='parallelepiped'?'Две остальные стороны должны быть известны.':
      (fig==='krug'&&iz==='S'||fig==='kvadrat'&&iz==='S')?'Ищем положительный размер. Если ответ содержит корень, точная запись и приближение показаны отдельно.':'';
  } else {
    const heightMode=fig==='treugolnik'&&$('pp-chto').value==='S_height';
    const vals=heightMode?{a:'6',h:'4'}:s.vals;
    $('pp-fields').innerHTML=Object.entries(vals).map(([k,v])=>numinput(k,fieldName(fig,k)+', '+u,v)).join('');
    $('pp-hint').textContent=heightMode?'Высота должна быть проведена к стороне a (перпендикулярно основанию).':fig==='treugolnik'?'Сумма любых двух сторон должна быть больше третьей. Формула Герона для площади – дополнительный материал.':fig==='ugolok'?'Вырез расположен в углу внешнего прямоугольника. Его ширина и высота строго меньше внешних размеров.':fig==='krug'?'Для вычислений с π показан точный ответ, а десятичное значение является приближением.':fig==='parallelepiped'?'Объём измеряется кубическими единицами, площадь поверхности – квадратными.':'';
  }
 }
 function solve(silent=false){
  const figura=f(),edinica=$('pp-unit').value,edinicaOtveta=$('pp-outunit').value, reverse=isReverse();
  const velichiny={}; for(const input of $('pp-fields').querySelectorAll('input')) if(input.name!=='value')velichiny[input.name]=input.value;
  try {
    const r=reverse?obratnayaPerimetr({figura,iz:$('pp-iz').value,velichina:form.elements.value.value,storona:$('pp-side').value,velichiny,edinica,edinicaOtveta}):
     reshitPerimetr({figura,chto:$('pp-chto').value==='S_height'?'S':$('pp-chto').value,velichiny,edinica,edinicaOtveta});
    $('pp-result').innerHTML=resultHTML(r);copy=textResult(r);$('pp-copy').hidden=false;$('pp-copytext').hidden=true;$('pp-copyhint').textContent='';
  } catch(e){$('pp-result').textContent=/^[А-ЯЁ]/.test(e.message)?e.message.replace(/введи /g,'введите '):'Проверьте размеры и единицы.';copy='';$('pp-copy').hidden=true;$('pp-copytext').hidden=true;$('pp-copyhint').textContent='';}
  if(!silent)nachali();
 }
 $('pp-config').addEventListener('change',e=>{if(e.target.id==='pp-iz')configure(false);else if(e.target.id==='pp-side')fields();else if(e.target.id==='pp-chto'&&f()==='treugolnik'){const old=Object.fromEntries([...$('pp-fields').querySelectorAll('input')].map(t=>[t.name,t.value]));fields();for(const t of $('pp-fields').querySelectorAll('input'))if(old[t.name]!==undefined)t.value=old[t.name];}solve();});
 for(const id of ['pp-shape','pp-mode'])$(id).addEventListener('change',()=>{configure();solve();});
 $('pp-unit').addEventListener('change',()=>{const vals=Object.fromEntries([...$('pp-fields').querySelectorAll('input')].map(t=>[t.name,t.value]));fields();for(const t of $('pp-fields').querySelectorAll('input'))if(vals[t.name]!==undefined)t.value=vals[t.name];solve();});
 $('pp-outunit').addEventListener('change',()=>solve());
 $('pp-fields').addEventListener('input',()=>solve());
 form.addEventListener('submit',e=>{e.preventDefault();solve();});
 $('pp-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy);$('pp-copyhint').textContent='Скопировано.';}catch{const t=$('pp-copytext');t.value=copy;t.hidden=false;t.focus();t.select();$('pp-copyhint').textContent='Выделенный текст можно скопировать.';}});
 configure();solve(true);
 const tr=trenazher({vzyat:()=>questionBank($('pp-tr-tip').value,Number($('pp-tr-n').value)),shag:({q,k})=>k?null:{pole:drawn(q)+'<p class="mt-usl">'+es(q.uslovie.replace(/^Найди /,'Найдите '))+'</p>',vopros:'Какой ответ верный?',v:shuffle(answers(q))},karta:q=>resultHTML(q),imya:q=>es(q.uslovie.replace(/^Найди /,'Найдите '))+' Ответ: '+html(q.otvet),nachali});
 for(const id of ['pp-tr-tip','pp-tr-n'])$(id).addEventListener('change',()=>tr());
 const listForm=$('pp-list'),el=listForm.elements;
 function render(){
  const vid=el.vid.value;el.nomer.disabled=vid!=='nabor';el.kolichestvo.disabled=vid==='nabor'||vid==='pamyatka'||vid==='slova';el.otvety.disabled=vid==='pamyatka';$('pp-next-list').disabled=vid!=='nabor';
  try{pages=listyPerimetr({vid,nomer:Number(el.nomer.value),kolichestvo:Number(el.kolichestvo.value),otvety:el.otvety.checked});$('pp-pages').innerHTML=pages.slice(0,2).map((p,i)=>'<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист '+(i+1)+'">'+vSvg(p)+'</svg></li>').join('');$('pp-note').textContent='Листов: '+pages.length+'.'+(pages.length>2?' На экране первые два.':'');listForm.querySelector('[type="submit"]').disabled=false;}
  catch{$('pp-note').textContent='Не получилось собрать листы. Выберите другой набор.';pages=[];$('pp-pages').innerHTML='';listForm.querySelector('[type="submit"]').disabled=true;}
 }
 listForm.addEventListener('change',render);
 $('pp-next-list').addEventListener('click',()=>{el.nomer.value=String(Number(el.nomer.value)%NABORY_PERIMETR.length+1);render();nachali();});
 listForm.addEventListener('submit',async e=>{e.preventDefault();if(!pages.length)return;const btn=listForm.querySelector('[type="submit"]');btn.disabled=true;const current=pages;const name=el.vid.value==='nabor'?'Периметр и площадь, набор '+el.nomer.value:'Периметр, площадь и объём';try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfPerimetr(current,name),name+'.pdf',listForm);goal('download',{mode:'mat-perimetr',pages:current.length});$('pp-note').textContent='PDF подготовлен. Листов: '+current.length+'.';}catch{$('pp-note').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{btn.disabled=false;}});
 render();
 root.dataset.gotovo='1'; if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){const root=document.getElementById('perimetr');if(root)initPerimetr(root);}

