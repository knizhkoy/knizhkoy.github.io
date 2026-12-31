import {consumption,trip,compare,convert,journal,fmt,EXAMPLE,SAMPLE_ROWS,taskBank} from './engine/topl.js';
import {trenazher} from './engine/trenazher.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {esc,chislom} from './engine/schet.js';
const $=id=>document.getElementById('tp-'+id),v=id=>$(id).value;
const show=(id,fn)=>{try{const r=fn();$(id).innerHTML=r.map(([label,value])=>'<p><b>'+esc(label)+'</b> '+esc(value)+'</p>').join('');return r;}catch(e){$(id).textContent=e.message;return null;}};
const f=(x,u)=>fmt(x)+' '+u;
let tripRows=null,journalRows=null;
const tripInput=()=>({...Object.fromEntries(['distance','rate','price','toll','parking','people','tank','fuel','reserve'].map(k=>[k,v('t-'+k)])),round:$('t-round').checked});
const cmpInput=()=>Object.fromEntries(['rateA','priceA','rateB','priceB','km','extra'].map(k=>[k,v('c-'+k)]));
function calcMain(){
 show('a-result',()=>{const a=consumption(v('a-distance'),v('a-litres'),v('a-price'));return [['Расход',f(a.rate,'л/100 км')],['Пробег на литре',f(a.kmL,'км/л')],['Цена километра',f(a.costKm,'руб./км')]];});
 tripRows=show('t-result',()=>{const a=trip(tripInput());return [['Расстояние',f(a.distance,'км')],['Топливо',f(a.litres,'л')],['Топливные расходы',f(a.cost,'руб.')],['Всего',f(a.total,'руб.')],['На человека',f(a.per,'руб.')],['До заправки с резервом',f(a.range,'км')],['Хватит топлива без заправки?',a.tankEnough?'Да':'Нет'],['Минимум заправок','= '+String(a.stops)]];});
 $('t-pdf').disabled=!tripRows;
 show('c-result',()=>{const a=compare(cmpInput());return [['Цена км, А',f(a.a,'руб./км')],['Цена км, Б',f(a.b,'руб./км')],['Расходы А за год',f(a.yearA,'руб.')],['Расходы Б за год',f(a.yearB,'руб.')],['Экономия при переходе на Б',f(a.saving,'руб. в год')],['Окупаемость доплаты',a.payoff?f(a.payoff,'км'):'За счёт топлива доплата не окупается']];});
 show('u-result',()=>[[v('u-direction')==='litres'?'Литров на 100 км':'Миль на галлон',f(convert(v('u-value'),v('u-unit'),v('u-direction')),v('u-direction')==='litres'?'л/100 км':'миль/галлон')]]);
}
const key='topl-journal-v1';
let rows=SAMPLE_ROWS.map(r=>({...r}));
try{const stored=JSON.parse(localStorage.getItem(key)||'null');if(Array.isArray(stored)&&stored.length<=40){journal(stored);rows=stored;}}catch{}
const displayDate=s=>s.split('-').reverse().join('.');
const fields=[['date','Дата','date'],['km','Одометр, км','text'],['litres','Литры','text'],['price','Цена литра, руб.','text']];
function drawRows(){
 $('j-rows').replaceChildren();
 rows.forEach((r,i)=>{const el=document.createElement('fieldset');el.className='topl-entry';el.innerHTML='<legend>Заправка '+(i+1)+'</legend><div class="topl-two">'+fields.map(([k,t,type])=>'<label>'+t+'<input data-field="'+k+'" type="'+type+'" '+(type==='text'?'inputmode="decimal" maxlength="60"':'')+' autocomplete="off"></label>').join('')+'</div><label class="topl-check"><input type="checkbox" data-field="full"> До полного бака</label><button type="button" class="btn" data-remove="'+i+'">Удалить строку</button>';
  el.querySelectorAll('[data-field]').forEach(inp=>{const k=inp.dataset.field;if(k==='full')inp.checked=r.full;else inp.value=r[k];inp.addEventListener('input',()=>{rows[i][k]=k==='full'?inp.checked:inp.value;renderJournal();});});$('j-rows').append(el);
 });$('j-add').disabled=rows.length>=40;renderJournal();
}
function renderJournal(){try{const j=journal(rows);
 journalRows=j;
 const cards=[['Средний расход',j.average?f(j.average,'л/100 км'):'Нужно два полных бака'],['Пройдено между полными баками',f(j.sumD,'км')],['Учтено топлива',f(j.sumL,'л')],['Стоимость учтённого топлива',f(j.sumCost,'руб.')],['Незавершённых заправок после последнего полного бака',String(j.pending)]];
 show('j-result',()=>cards);
 $('j-table').innerHTML='<table class="sheets topl-table"><thead><tr><th>Дата, одометр</th><th>Литры, цена</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(displayDate(r.date))+'<br>'+esc(r.km)+' км</td><td>'+esc(r.litres)+' л; '+esc(r.price)+' руб./л<br>'+ (r.full?'Полный бак':'Неполный бак')+'</td></tr>').join('')+'</tbody></table>';
 $('j-parts').innerHTML=j.parts.map(p=>'<p>'+esc(displayDate(p.date))+': '+esc(f(p.rate,'л/100 км'))+'; '+esc(f(p.distance,'км'))+'</p>').join('');
 if(j.parts.length){const vals=j.parts.map(x=>chislom(x.rate)),max=Math.max(...vals),points=vals.map((n,i)=>[22+(vals.length===1?140:i*280/(vals.length-1)),132-n/max*110]);$('j-graph').innerHTML='<svg viewBox="0 0 320 155" role="img" aria-label="График расхода по завершённым интервалам"><path d="M22 12V132H306" fill="none" stroke="currentColor"/><polyline fill="none" stroke="#286e9d" stroke-width="2.5" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#286e9d"/>').join('')+'<text x="22" y="10" font-size="9">'+esc(fmt(j.parts.reduce((a,b)=>chislom(a.rate)>chislom(b.rate)?a:b).rate))+'</text><text x="10" y="143" font-size="9">0</text></svg>';}else $('j-graph').textContent='';
 $('j-save').disabled=$('j-csv').disabled=$('j-pdf').disabled=false;
 }catch(e){journalRows=null;$('j-result').textContent=e.message;$('j-parts').textContent=$('j-table').textContent=$('j-graph').textContent='';$('j-save').disabled=$('j-csv').disabled=$('j-pdf').disabled=true;}}
$('j-new').onclick=()=>{rows=[];drawRows();$('j-status').textContent='Новый пустой журнал. Сохранённая копия не изменена.';};
$('j-add').onclick=()=>{if(rows.length<40){rows.push({date:'',km:'',litres:'',price:'',full:true});drawRows();}};
$('j-rows').onclick=e=>{const b=e.target.closest('[data-remove]');if(b){rows.splice(Number(b.dataset.remove),1);drawRows();}};
$('j-save').onclick=()=>{try{if(!journalRows)throw Error();localStorage.setItem(key,JSON.stringify(rows));$('j-status').textContent='Журнал сохранён в этом браузере.';}catch{$('j-status').textContent='Не удалось сохранить журнал. Скачайте CSV.';}};
$('j-clear').onclick=()=>{try{localStorage.removeItem(key);$('j-status').textContent='Сохранённая копия удалена.';}catch{$('j-status').textContent='Не удалось удалить сохранённую копию.';}};
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
$('j-csv').onclick=()=>{if(!journalRows)return;const line=a=>a.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';');const out=[line(['Дата','Одометр, км','Литры','Цена литра, руб.','До полного бака']),...rows.map(r=>line([displayDate(r.date),...['km','litres','price'].map(k=>r[k].replace(/^\s*\+/,'').replace(/\./g,',')),r.full?'Да':'Нет']))].join('\r\n');download(new Blob(['\ufeff'+out],{type:'text/csv;charset=utf-8'}),'zhurnal-zapravok.csv');};
async function pdf(which){
 const btn=$(which+'-pdf'),status=$(which==='j'?'j-status':'t-status');let content;
 if(which==='t'){if(!tripRows)return;content=[...tripRows.map(a=>a.join(': ')),'Расходы на дороги и стоянку указаны за всю поездку.','Заправки считаются с резервом и заполнением до полного бака.'];}
 else{if(!journalRows)return;content=[...rows.map((r,i)=>'Заправка '+(i+1)+': '+displayDate(r.date)+'; '+r.km+' км; '+r.litres+' л; '+r.price+' руб./л; '+(r.full?'полный бак':'неполный бак')),...journalRows.parts.map(p=>displayDate(p.date)+': расход '+f(p.rate,'л/100 км')+'; '+f(p.distance,'км')),journalRows.average?'Средний расход '+f(journalRows.average,'л/100 км'):'Нужны два полных бака.'];}
 btn.disabled=true;status.textContent='Собираем PDF…';
 try{const [{listyPdf},{savePdf},{shirina}]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),import('./engine/shirina.js')]);const fonts=await Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async n=>{const r=await fetch(new URL('../fonts/'+n,import.meta.url));if(!r.ok)throw Error();return new Uint8Array(await r.arrayBuffer());}));const title={t:which==='t'?'Расчёт поездки':'Журнал заправок',x:105,y:18,size:7,zhirno:true};let pages=[],list=[title],y=34;
 function append(s){let line='';const flush=()=>{if(!line)return;if(y>274){pages.push(list);list=[title];y=34;}list.push({t:line,x:14,y,size:4.6,sleva:true});y+=7;line='';};for(const word of s.split(/\s+/)){if(line&&shirina(line+' '+word,4.6,false)>168)flush();if(shirina(word,4.6,false)>168){for(const c of word){if(shirina(line+c,4.6,false)>168)flush();line+=c;}flush();}else line=line?line+' '+word:word;}flush();}
 content.forEach(append);if(list.length)pages.push(list);savePdf(await listyPdf(pages,fonts,title.t),which==='t'?'poezdka.pdf':'zhurnal-zapravok.pdf',btn);status.textContent='PDF готов.';
 }catch{status.textContent='Не удалось собрать PDF.';}finally{btn.disabled=which==='t'?!tripRows:!journalRows;}
}
$('j-pdf').onclick=()=>pdf('j');$('t-pdf').onclick=()=>pdf('t');
const choose=()=>{const a=[...taskBank];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,10);};
trenazher({vzyat:choose,shag:d=>d.k?null:{pole:'',vopros:esc(d.q.q),v:d.q.choices.map(x=>({t:esc(f(x,d.q.unit).slice(2)),verno:x[0]*d.q.answer[1]===d.q.answer[0]*x[1],h:d.q.formula+'.'}))},karta:q=>'<p>'+esc(q.formula)+'</p><p>Ответ '+esc(f(q.answer,q.unit))+'</p>',imya:q=>esc(q.q),nachali:()=>schitaem('topl')});
$('a-distance').closest('#topl').addEventListener('input',e=>{if(e.target.id&&/^tp-[atcu]-/.test(e.target.id)){calcMain();schitaem('topl');}});
calcMain();drawRows();gotovo('topl');
