import {calculate,EXAMPLE,experience,childRules,rub,yearRules,STAZH,date} from './engine/boln.js';
import {godSeychas,gotovo,schitaem} from './engine/zadachka.js';
import {esc} from './engine/schet.js';
const $=id=>document.getElementById(id), v=id=>$(id).value;
const fields=['year','start','end','earn1','earn2','region','part','stazh','type','age','kind','special','usedDays','listLimit','taxEmployerPrior','taxSfrPrior'];
const opts=()=>Object.fromEntries(fields.map(k=>[k,v('bl-'+k)]));
let last;
const money=x=>(rub(x)+' руб.').replace(/(\d) (?=\d)/g,'$1\u00a0');
const limit=n=>Number.isFinite(n)?String(n):'без ограничения';
function explain(r){
 return [
 ['Год начала болезни',String(r.year)],['Календарных дней',String(r.days)],['Оплачиваемых дней',String(r.paid)],
 ['Учтённый заработок за первый год',money(r.used1)],['За второй год',money(r.used2)],
 ['Средний дневной заработок',money(r.avg)+(r.fromMrot?' (из МРОТ)':'')],
 ['Процент по правилам',r.firstPct+'%'+(r.afterPct!==null&&r.afterPct!==r.firstPct?' / '+r.afterPct+'% с 11-го дня':'')],
 ['МРОТ на дату начала',money(r.mrot)],['Минимальная база среднего дня за год',money(r.minAvg)],['Максимальная база среднего дня за год',money(r.maxAvg)],
 ['Дневной минимум при ваших ставке и коэффициенте (31–28 дней)',money(r.monthMinLow)+' – '+money(r.monthMinHigh)],
 ['Работодатель, начислено',money(r.employer)],['СФР, начислено',money(r.sfr)],['Всего начислено',money(r.total)],
 ['НДФЛ работодателя',money(r.taxEmployer)],['НДФЛ СФР',money(r.taxSfr)],['НДФЛ всего',money(r.tax)],['На руки, ориентировочно',money(r.net)]
 ];
}
const pairRows=rows=>'<dl class="boln-pairs">'+rows.map(([a,b])=>'<dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl>';
function render(){
 const o=opts(), y=Number(o.year);
 $('bl-child-fields').hidden=o.type!=='child';
 let requireList=o.type==='child'&&o.special==='list'&&(y===2027||o.end.endsWith('.2027'));$('bl-list-field').hidden=!requireList;
 $('bl-label1').textContent='Заработок за '+(y-2)+' год, руб.';$('bl-label2').textContent='Заработок за '+(y-1)+' год, руб.';
 last=calculate(o);$('bl-pdf').disabled=!!last.error;$('bl-pdf-status').textContent='';
 if(last.error){$('bl-result').innerHTML='<p>'+esc(last.error)+'</p>';return;}
 let s='<p class="sk-itogo">На руки ≈ '+money(last.net)+'</p>'+pairRows(explain(last));
 if(last.paid<last.days)s+='<p class="hint">Часть дней не оплачивается по выбранным правилам ухода.</p>';
 if(last.blocks.length)s+='<h3>Расчёт по дням</h3>'+last.blocks.map(b=>'<p>'+esc(b.month)+': '+esc(b.payer)+', '+b.days+' дн. · '+money(b.daily)+' = '+money(b.sum)+' (до НДФЛ, ставка пособия '+b.pct+'%).</p>').join('');
 s+='<p class="hint">Примерная сумма. Точный расчёт делает бухгалтерия и Социальный фонд. Налог зависит от доходов в год выплаты, вычетов и других налоговых баз.</p>';
 $('bl-result').innerHTML=s;
}
for(const child of fields.filter(k=>k!=='year'))$('bl-'+child).addEventListener('input',()=>{schitaem('boln');render();});
const smenitGod=()=>{
 const y=v('bl-year');for(const k of ['start','end']){const el=$('bl-'+k);if(/^\d\d\.\d\d\.\d{4}$/.test(el.value))el.value=el.value.replace(/\d{4}$/,y);}
};
$('bl-year').addEventListener('change',()=>{
 smenitGod();schitaem('boln');render();
});
const periods=$('bl-periods');let periodIndex=0;
function addPeriod(a='',b=''){
 const i=++periodIndex, row=document.createElement('div');row.className='boln-period';
 row.innerHTML=`<div class="sk-dva"><label for="bl-period-start-${i}">Начало периода <input type="text" id="bl-period-start-${i}" value="${esc(a)}" maxlength="10" placeholder="ДД.ММ.ГГГГ"></label><label for="bl-period-end-${i}">Окончание периода <input type="text" id="bl-period-end-${i}" value="${esc(b)}" maxlength="10" placeholder="ДД.ММ.ГГГГ"></label></div><button type="button" class="btn boln-remove">Убрать период</button>`;
 periods.append(row);
}
function stageResult(){
 const pairs=[...periods.querySelectorAll('.boln-period')].map(r=>[...r.querySelectorAll('input')].map(e=>e.value));
 const r=v('bl-asof').trim()?experience(pairs,v('bl-asof')):{error:'Укажите дату начала болезни.'};
 $('bl-stage-result').textContent=r.error?r.error:`Страховой стаж: ${r.years} лет, ${r.months} мес., ${r.days} дн. (${r.calendarDays} календарных дней). ${STAZH.find(a=>a[0]===r.code)[1]}.`;
 $('bl-stage-use').disabled=!!r.error;return r;
}
periods.addEventListener('input',()=>{schitaem('boln');stageResult();});
periods.addEventListener('click',e=>{const b=e.target.closest('.boln-remove');if(b){b.closest('.boln-period').remove();stageResult();}});
$('bl-asof').addEventListener('input',stageResult);
$('bl-period-add').addEventListener('click',()=>{schitaem('boln');if(periods.children.length<30)addPeriod();else $('bl-stage-result').textContent='До 30 периодов.';});
$('bl-stage-use').addEventListener('click',()=>{const r=stageResult();if(!r.error){$('bl-stazh').value=r.code;render();}});
addPeriod('01.01.2020','31.12.2024');addPeriod();stageResult();
function childHelper(){
 const o={year:Number(v('bl-c-year')),age:v('bl-c-age'),kind:v('bl-c-kind'),special:v('bl-c-special'),stazh:v('bl-c-stazh'),listLimit:v('bl-c-limit')};
 $('bl-c-limit-field').hidden=!(o.year===2027&&o.special==='list');
 try{
 const r=childRules(o),used=Number(v('bl-c-used'));
 if(!Number.isInteger(used)||used<0||used>366||v('bl-c-used').trim()==='')throw Error('Введите число ранее оплаченных дней.');
 $('bl-c-result').innerHTML=pairRows([['Лимит за год',limit(r.annual)],['Осталось в году',limit(Math.max(0,r.annual-used))],['Лимит за случай',limit(r.perCase)],['Оплата',r.eligible?r.first+'%'+(r.after!==r.first?' / '+r.after+'% с 11-го дня':''):'В обычном стационаре в этой возрастной категории пособие не положено']]);
 }catch(e){$('bl-c-result').textContent=e.message;}
}
for(const k of ['year','age','kind','special','stazh','limit','used'])$('bl-c-'+k).addEventListener('input',()=>{schitaem('boln');childHelper();});
$('bl-pdf').addEventListener('click',async()=>{
 if(!last||last.error)return;
 const r=last,o=opts(),btn=$('bl-pdf');btn.disabled=true;$('bl-pdf-status').textContent='Собираем лист…';
 try{
  const [{listyPdf},{savePdf},{shirina}]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),import('./engine/shirina.js')]);
  const fonts=await Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async name=>{const a=await fetch(new URL('../fonts/'+name,import.meta.url));if(!a.ok)throw Error('Шрифт недоступен.');return new Uint8Array(await a.arrayBuffer());}));
  const title={t:'Расчёт пособия по больничному',x:105,y:18,size:7.2,zhirno:true};
  const rows=[['Период',o.start+' – '+o.end],['Страховой стаж',STAZH.find(x=>x[0]===o.stazh)[1]],['Причина',o.type==='self'?'Своя болезнь':'Уход за ребёнком'],['Районный коэффициент',o.region],['Доля ставки',o.part],...explain(r)];
  const pages=[];let list=[title],y=32;
  const append=(text,bold=false)=>{
   const words=text.split(' ');let line='';
   const flush=()=>{if(!line)return;if(y>272){pages.push(list);list=[title];y=32;}list.push({t:line,x:14,y,size:4.4,sleva:true,zhirno:bold});y+=7;line='';};
   for(const word of words){const trial=line?line+' '+word:word;if(shirina(trial,4.4,bold)>172&&line)flush();line=line?line+' '+word:word;}flush();
  };
  rows.forEach(([a,b])=>append(a+': '+b,a==='На руки, ориентировочно'));
  append('Расчёт примерный. Точный делают бухгалтерия и СФР.',true);
  if(list.length)pages.push(list);
  const bytes=await listyPdf(pages,fonts,'Расчёт больничного');savePdf(bytes,'raschet-bolnichnogo.pdf',btn);
  $('bl-pdf-status').textContent='Лист готов.';
 }catch(e){$('bl-pdf-status').textContent='Не удалось собрать PDF. Попробуйте позже или распечатайте страницу.';}
 finally{btn.disabled=!!last.error;}
});
godSeychas('bl-year','bl-c-year');smenitGod();render();childHelper();gotovo('boln');
