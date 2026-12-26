// Таблица квадратов, калькулятор степеней и корней, тренажёр, листы для печати.
import { kvadrat, kub, stepen, koren } from './engine/kvadraty.js';
import { listyKvadraty, ZADACHI_KVADRATY } from './engine/kvadraty-list.js';
import { trenazher } from './engine/trenazher.js';
import { vSvg, cvetBukv } from './engine/list.js';

const es=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sel=(v,t,s=false)=>'<option value="'+es(v)+'"'+(s?' selected':'')+'>'+es(t)+'</option>';
const digits=Array.from({length:10},(_,i)=>i);
const kinds={kvadrat:'Квадрат x²',kub:'Куб x³',stepen:'Степень aⁿ',koren:'Корень √a'};
const themes={kvadraty:'Квадраты',kubiki:'Кубы',stepeni:'Степени',korni:'Квадратные корни',smeshannye:'Всё вперемешку'};
const sheetTypes={uprazhneniya:'Квадраты и корни: задания'};
const nfmt=x=>String(x).replace(/-/g,'−');
const superscript={0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
export function formatPower(a,n){
 const t=nfmt(a),s=String(n);
 return (t.startsWith('−')?'('+t+')':t)+(/^\d+$/.test(s)?[...s].map(x=>superscript[x]).join(''):'^'+s);
}
// Таблица 10–99: девять строк десятков и десять столбцов единиц.
export function squareRows(){
 return Array.from({length:9},(_,i)=>digits.map(j=>({n:10*(i+1)+j,square:kvadrat(String(10*(i+1)+j)).otvet})));
}
export function nextCell(n,key,ctrl=false){
 if(!Number.isInteger(n)||n<10||n>99)return 10;
 const ten=Math.floor(n/10),one=n%10;
 if(key==='ArrowLeft')return ten*10+Math.max(0,one-1);
 if(key==='ArrowRight')return ten*10+Math.min(9,one+1);
 if(key==='ArrowUp')return Math.max(1,ten-1)*10+one;
 if(key==='ArrowDown')return Math.min(9,ten+1)*10+one;
 if(key==='Home')return ctrl?10:ten*10;
 if(key==='End')return ctrl?99:ten*10+9;
 return n;
}
function table(){
 const r=squareRows();
 return '<table class="kv-square-table" role="grid" aria-label="Квадраты чисел 10–99: строки десятков, столбцы единиц"><caption>Десятки по строкам, единицы по столбцам</caption><thead><tr><th scope="col">Д / Е</th>'+digits.map(i=>'<th scope="col" data-one="'+i+'">'+i+'</th>').join('')+'</tr></thead><tbody>'+r.map((a,i)=>'<tr><th scope="row" data-ten="'+(i+1)+'">'+(10*(i+1))+'</th>'+a.map(x=>'<td data-ten="'+(i+1)+'" data-one="'+x.n%10+'"><button type="button" class="kv-cell" data-n="'+x.n+'" tabindex="'+(x.n===10?0:-1)+'" aria-pressed="'+(x.n===10?'true':'false')+'" aria-label="'+es(x.n+' в квадрате равно '+x.square)+'">'+es(x.square)+'</button></td>').join('')+'</tr>').join('')+'</tbody></table>';
}
export function solveUI(kind,a,n='2',round='3'){
 if(kind==='kvadrat')return kvadrat(a);
 if(kind==='kub')return kub(a);
 if(kind==='stepen')return stepen(a,n);
 if(kind==='koren'){if(String(round).trim()==='')throw Error('Укажите число знаков после запятой.');return koren(a,Number(round));}
 throw Error('Выберите действие.');
}
function expression(kind,a,n){const t=nfmt(a);return kind==='koren'?'√'+(t.startsWith('−')?'('+t+')':t):formatPower(t,kind==='kvadrat'?2:kind==='kub'?3:n);}
function stepLines(s){return (Array.isArray(s.stroki)?s.stroki:[s.stroki]).filter(x=>x!==undefined&&x!==null).map(t=>'<p class="mt-st">'+es(t)+'</p>').join('');}
export function renderSolution(r){
 const rows=Array.isArray(r.shagi)?r.shagi:[];
 let approximation=r.priblizhenno!==null&&r.priblizhenno!==undefined&&String(r.priblizhenno)!==String(r.otvet);
 return '<p class="mt-itog"><b>'+(approximation?'Точное значение: ':'Ответ: ')+es(r.otvet)+'</b></p>'+
 (approximation?'<p class="kv-approx">'+(r.tochnyy?'С заданным числом знаков: ':'Приближённое значение: ≈ ')+es(r.priblizhenno)+'</p>':'')+
 '<ol class="mt-shagi">'+rows.map(s=>'<li><b>'+es(s.chto)+'</b>'+stepLines(s)+(s.poyasnenie?'<p class="hint">'+es(s.poyasnenie)+'</p>':'')+'</li>').join('')+'</ol>'+
 (r.preduprezhdenie?'<p class="hint">'+es(r.preduprezhdenie)+'</p>':'');
}
function textSolution(kind,a,n,r){
 return expression(kind,a,n)+'\n'+r.shagi.map(s=>s.chto+'\n'+s.stroki.join('\n')+(s.poyasnenie?'\n'+s.poyasnenie:'')).join('\n')+'\nТочный ответ: '+r.otvet+
  (r.priblizhenno!==null&&r.priblizhenno!==undefined&&String(r.priblizhenno)!==String(r.otvet)?'\n'+(r.tochnyy?'С заданным числом знаков: ':'Приближённое значение: ≈ ')+r.priblizhenno:'');
}
function baseExp(s){
 const txt=String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,c=>'^'+[...c].map(t=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(t)).join('')).trim();
 const m=txt.match(/^\(?([−-]?\d+)\)?\s*\^\s*(\d+)$/);return m?[BigInt(m[1].replace('−','-')),BigInt(m[2])]:null;
}
export function variants(q){
 const ans=String(q.otvet);if(!/^[−-]?\d+$/.test(ans))return [];
 const right=BigInt(ans.replace('−','-')),options=[{t:es(ans),verno:true,h:''}],seen=new Set([right.toString()]);
 const hint=q.tip==='korni'?'Квадратный корень – неотрицательное число, квадрат которого равен данному.':
  q.tip==='kubiki'||q.tip==='kuby'?'Куб – произведение трёх одинаковых множителей, а не умножение на 3.':
  q.tip==='stepeni'?'Показатель степени говорит, сколько раз основание является множителем.':'Квадрат – число, умноженное на само себя, а не на 2.';
 let wrong=[];
 if(q.tip==='korni'||String(q.uslovie).startsWith('√')) {
  const m=String(q.uslovie).match(/^√\s*(\d+)$/);
  if(m){const a=BigInt(m[1]);wrong.push(a/2n,a);}
  wrong.push(right+1n,right>0n?right-1n:2n);
 } else {
  const z=baseExp(q.uslovie);
  if(z){const [b,e]=z;wrong.push(b*e);if(e>0n&&e<30n)wrong.push(b**(e-1n));if(e<30n)wrong.push(b**(e+1n));}
  wrong.push(right+1n,right-1n);
 }
 for(const w of [...wrong,right+2n,right-2n]){if(options.length===3)break;const key=w.toString();if(seen.has(key)||w<0n)continue;seen.add(key);options.push({t:es(nfmt(key)),verno:false,h:hint});}
 return options;
}
function shuffle(a,random=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function taskBank(tip){
 if(tip==='smeshannye')return ZADACHI_KVADRATY.smeshannye||[];
 return ZADACHI_KVADRATY[tip]||[];
}
export function sampleQuestions(tip,n,random=Math.random){
 const used=new Set(),result=[];
 for(const q of shuffle(taskBank(tip),random)){if(used.has(q.uslovie)||variants(q).length!==3)continue;used.add(q.uslovie);result.push(q);if(result.length>=n)break;}
 return result;
}
export async function pdfKvadraty(pages,title,deps={}){
 try{const [{listyPdf},{shrift}]=await Promise.all([deps.pdf||import('./engine/list-pdf.js'),deps.holst||import('./engine/holst.js')]);return await listyPdf(pages,await Promise.all([shrift('Regular'),shrift('Bold')]),title);}
 catch(first){const [{PDFDocument},{holst}]=await Promise.all([deps.vendor||import('../vendor/pdf-lib.esm.min.js'),deps.holst||import('./engine/holst.js')]);const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle(title);for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:cvetBukv,fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Не удалось сохранить рисунок.')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}
}
function markup(){
 const themeOpts=()=>Object.entries(themes).map(([k,v])=>sel(k,v,k==='kvadraty'));
 return '<section class="sostav" aria-labelledby="kalkulyator"><h2 id="kalkulyator">Вычисление с объяснением</h2><form id="kv-form" autocomplete="off"><div class="sostav-vybor kv-args"><label>Действие <select id="kv-kind">'+Object.entries(kinds).map(([k,v])=>sel(k,v)).join('')+'</select></label><div class="kv-base"><label for="kv-a" id="kv-a-label">Число</label><div class="kv-base-input"><input id="kv-a" type="text" inputmode="numeric" maxlength="1001" required spellcheck="false" autocorrect="off" autocapitalize="none" value="12"><button type="button" id="kv-sign" class="btn" aria-label="Поменять знак числа">±</button></div></div><label id="kv-exp-label" hidden>Показатель степени <input id="kv-exp" type="text" inputmode="numeric" maxlength="5" value="3"></label><label id="kv-round-label" hidden>Знаков после запятой <input id="kv-round" type="number" min="0" max="100" step="1" value="3" inputmode="numeric"></label></div></form><div id="kv-result" class="sostav-otvet" role="status"></div><p id="kv-calc-hint" class="hint"></p><p class="sostav-knopki"><button type="button" class="btn" id="kv-copy">Скопировать решение</button></p><textarea id="kv-copytext" readonly hidden aria-label="Текст решения для копирования"></textarea><p id="kv-copy-note" role="status"></p></section>'+
 '<section aria-labelledby="tablica"><h2 id="tablica">Таблица квадратов от 10 до 99</h2><p>Выберите десятки слева, единицы сверху. На пересечении найдёте квадрат числа. На телефоне таблицу можно прокрутить вбок.</p><div class="kv-table-wrap" id="kv-grid">'+table()+'</div><p class="kv-selected-value" id="kv-active" role="status"></p><details class="bukva"><summary>Как выбрать клетку с клавиатуры</summary><p>Tab – перейти к таблице; стрелки – выбрать клетку; Home и End – начало и конец строки.</p></details></section>'+
 '<section class="sostav" aria-labelledby="trenazher"><h2 id="trenazher">Тренажёр</h2><div class="sostav-vybor"><label>Что решаем <select id="kv-tr-tip">'+themeOpts().join('')+'</select></label><label>Количество заданий <select id="kv-tr-n">'+[5,10,20].map(n=>sel(n,n,n===10)).join('')+'</select></label></div><p class="hint">Выберите ответ. После ошибки появится подсказка.</p><p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" class="sostav-otvet" hidden></div><p class="sostav-knopki" id="tr-knopki"></p></section>'+
 '<section class="sostav" aria-labelledby="kv-svoy-list"><h2 id="kv-svoy-list">Соберите лист с заданиями</h2><form id="kv-list"><input type="hidden" name="vid" value="uprazhneniya"><div class="sostav-vybor"><label id="kv-list-tip-label">Вид заданий <select name="tip">'+themeOpts().join('')+'</select></label><label id="kv-list-n-label">Количество <select name="kolichestvo">'+[6,12,18,24,30].map(n=>sel(n,n,n===18)).join('')+'</select></label><label id="kv-list-answer-label" class="kv-check"><input name="otvety" type="checkbox" checked> С ответами</label></div><p class="sostav-knopki"><button type="button" class="btn" id="kv-next-list">Другие задания</button><button type="submit" class="btn primary">Скачать PDF</button></p></form><ul class="sostav-listy" id="kv-preview"></ul><p id="kv-note" role="status"></p></section>';
}
export function initKvadraty(root){
 if(!root||root.dataset.kvInit)return;root.dataset.kvInit='1';root.classList.add('ym-hide-content','ym-disable-keys');root.innerHTML=markup();
 let started=false;const nachali=()=>{if(started)return;started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'kvadraty'})).catch(()=>{});};root.addEventListener('input',nachali);root.addEventListener('change',nachali);root.addEventListener('click',e=>{if(e.target.closest('button'))nachali();});const $=id=>root.querySelector('#'+id);
 let active=10,copy='',pages=[],nomer=1,busy=false;
 const grid=$('kv-grid');
 function selectCell(n,focus=false){
  active=n;
  for(const ce of grid.querySelectorAll('[data-ten],[data-one]')){
   ce.classList.toggle('kv-row',Number(ce.dataset.ten)===Math.floor(n/10));
   ce.classList.toggle('kv-col',Number(ce.dataset.one)===n%10);
  }
  for(const b of grid.querySelectorAll('[data-n]')){
   const yes=Number(b.dataset.n)===n;b.classList.toggle('kv-chosen',yes);b.tabIndex=yes?0:-1;b.setAttribute('aria-pressed',String(yes));
  }
  const r=kvadrat(String(n));$('kv-active').textContent=n+'² = '+r.otvet+'. Десятки: '+Math.floor(n/10)+', единицы: '+n%10+'.';
  if(focus){const b=grid.querySelector('[data-n="'+n+'"]');b.focus({preventScroll:true});if(b.offsetLeft<grid.scrollLeft||b.offsetLeft+b.offsetWidth>grid.scrollLeft+grid.clientWidth)b.scrollIntoView({block:'nearest',inline:'nearest'});}
 }
 grid.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)selectCell(Number(b.dataset.n));});
 grid.addEventListener('keydown',e=>{if(!e.target.closest('[data-n]'))return;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();selectCell(nextCell(active,e.key,e.ctrlKey||e.metaKey),true);});
 selectCell(10);
 const kind=()=>$('kv-kind').value;
 function config(){const k=kind();$('kv-exp-label').hidden=k!=='stepen';$('kv-exp').disabled=k!=='stepen';$('kv-exp').required=k==='stepen';$('kv-round-label').hidden=k!=='koren';$('kv-round').disabled=k!=='koren';$('kv-round').required=k==='koren';$('kv-sign').hidden=k==='koren';$('kv-a-label').textContent=k==='koren'?'Подкоренное число':k==='stepen'?'Основание степени':'Число';$('kv-calc-hint').textContent=k==='koren'?'Введите целое неотрицательное число. Если корень нецелый, вы увидите точную запись с корнем и округлённое значение.':k==='stepen'?'Введите целое основание и целый показатель от 0 до 1000. При отрицательном основании учитываются скобки. Результат не длиннее 5000 цифр.':'Введите целое число. Можно поставить знак минус перед числом.';}
 function calculate(){$('kv-copy-note').textContent='';const k=kind(),a=$('kv-a').value,n=$('kv-exp').value,round=$('kv-round').value;try{if(k==='koren'&&String(round).trim()==='')throw Error('Укажите число знаков после запятой.');const r=solveUI(k,a,n,round);$('kv-result').innerHTML=renderSolution(r);copy=textSolution(k,a,n,r);$('kv-copy').hidden=false;$('kv-copytext').hidden=true;}catch(e){$('kv-result').textContent=/^[А-ЯЁ]/.test(e?.message||'')?e.message:'Проверьте введённые числа.';$('kv-copy').hidden=true;copy='';}}
 $('kv-kind').addEventListener('change',()=>{config();calculate();});$('kv-sign').addEventListener('click',()=>{const a=$('kv-a'),v=a.value.trim();a.value=/^[−-]/.test(v)?v.slice(1):'−'+v.replace(/^\+/,'');calculate();a.focus();});for(const id of ['kv-a','kv-exp','kv-round'])$(id).addEventListener('input',calculate);$('kv-form').addEventListener('submit',e=>e.preventDefault());
 $('kv-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy);$('kv-copy-note').textContent='Скопировано.';}catch{const t=$('kv-copytext');t.value=copy;t.hidden=false;t.focus();t.select();$('kv-copy-note').textContent='Выделенный текст можно скопировать.';}});
 config();calculate();
 const tr=trenazher({vzyat:()=>sampleQuestions($('kv-tr-tip').value,Number($('kv-tr-n').value)),shag:({q,k})=>k?null:{pole:'<p class="mt-usl">'+es(q.uslovie)+' = ?</p>',vopros:'Какой ответ верный?',v:shuffle(variants(q))},karta:q=>'<p class="mt-st">'+es(q.poyasnenie)+'</p><p class="mt-itog">Ответ: '+es(q.otvet)+'</p>',imya:q=>es(q.uslovie)+' = '+es(q.otvet)});
 for(const id of ['kv-tr-tip','kv-tr-n'])$(id).addEventListener('change',()=>tr());
 const listForm=$('kv-list'),el=listForm.elements;
 function preview(){const v=el.vid.value,ex=v==='uprazhneniya';
  for(const [id,name] of [['kv-list-tip-label','tip'],['kv-list-n-label','kolichestvo'],['kv-list-answer-label','otvety']]){$(id).hidden=!ex;el[name].disabled=!ex;}
  $('kv-next-list').hidden=!ex;$('kv-next-list').disabled=!ex;
  try{pages=listyKvadraty({vid:v,tip:el.tip.value,kolichestvo:Number(el.kolichestvo.value),nomer,otvety:el.otvety.checked}).map(p=>[...p,{t:'книжкой.рф',x:190,y:289.6,size:3.4,c:'#777777'}]);$('kv-preview').innerHTML=pages.slice(0,2).map((p,i)=>'<li><svg viewBox="0 0 210 297" role="img" aria-label="Предпросмотр листа '+(i+1)+'">'+vSvg(p)+'</svg></li>').join('');$('kv-note').textContent='Листов: '+pages.length+'.'+(pages.length>2?' На экране первые два.':'');}
  catch(e){pages=[];$('kv-preview').innerHTML='';$('kv-note').textContent=/^[А-ЯЁ]/.test(e?.message||'')?e.message:'Не получилось собрать листы.';}
  listForm.querySelector('[type="submit"]').disabled=busy||!pages.length;
 }
 listForm.addEventListener('change',()=>{nomer=1;preview();});$('kv-next-list').addEventListener('click',()=>{nomer+=Number(el.kolichestvo.value);preview();});listForm.addEventListener('submit',async e=>{e.preventDefault();if(busy||!pages.length)return;busy=true;const snapshot=pages,btn=listForm.querySelector('[type="submit"]'),title=sheetTypes[el.vid.value];btn.disabled=true;try{const {savePdf}=await import('./save-pdf.js');await savePdf(await pdfKvadraty(snapshot,title),title.replace(':',',')+'.pdf',listForm);$('kv-note').textContent='PDF подготовлен. Листов: '+snapshot.length+'.';}catch{$('kv-note').textContent='Не получилось собрать PDF. Попробуйте ещё раз.';}finally{busy=false;btn.disabled=!pages.length;}});preview();root.dataset.gotovo='1'; if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){const root=document.getElementById('kvadraty');if(root)initKvadraty(root);}

