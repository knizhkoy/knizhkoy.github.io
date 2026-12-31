import {DATA,current,fmt,pct,increase,insurance,byPoints,social,military,historical,standardFixed,addOns,schedule,money} from './engine/indpen.js';
import {gotovo,schitaem,zadachka} from './engine/zadachka.js';
const root=document.getElementById('indpen'),el=i=>document.getElementById('ix-'+i),val=i=>el(i).value;
const insured=()=>['age','invalid','survivor'].includes(val('type'));
const show=(id,fn)=>{try{el(id).innerHTML=fn();}catch(e){el(id).textContent=e.message;}};
function tab(head,rows){return '<table class="indpen-table"><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table>';}
const textMoney=(n)=>fmt(n)+' руб.';
function toggle(){
 const yes=insured();
 el('group-wrap').hidden=val('type')!=='invalid';el('stage-wrap').hidden=!yes;el('fixed-wrap').hidden=!yes;el('detail').hidden=!yes;el('full-wrap').hidden=!yes||!el('working').checked;
}
function steps(r,mode){
 if(!r.steps.length)return '<p>Нет подтверждённого процента повышения для расчёта.</p>';
 const rates=mode==='insurance'?[DATA.insurance.feb,DATA.insurance.apr]:[mode==='social'?DATA.social:DATA.military.future];
 const plan=r.steps.map(x=>'<div class="indpen-step"><b>'+x.date+' (+'+pct(rates.find(k=>k.date===x.date).bps)+' %, '+(rates.find(k=>k.date===x.date)?.act||'план')+')</b><strong>≈ '+textMoney(x.amount)+'</strong><span>Прибавка за этап ≈ '+textMoney(x.delta)+'</span></div>').join('');
 const explanation=mode==='insurance'?'Февральское повышение считают от общей назначенной пенсии. Апрельское – только от части за баллы после первого повышения.':mode==='social'?'Умножаем сумму социальной пенсии на коэффициент '+String(1+DATA.social.bps/10000).replace('.',',')+'.':'По плану сумма, рассчитанная из денежного довольствия, вырастет на '+pct(DATA.military.future.bps)+' %.';
 return '<p>Исходная сумма = '+textMoney(r.paid)+'</p>'+plan+'<p class="sk-itogo">Общая прибавка ≈ '+textMoney(r.gain)+'</p><p>'+explanation+'</p><p>'+ (rates.some(x=>!x.act)?'Есть плановые ставки, окончательный размер утвердит Правительство.':'Ставки утверждены, итог зависит от вашего пенсионного дела.') +'</p>';
}
function renderMain(){
 toggle();
 show('result',()=>{
  const type=val('type'),working=el('working').checked;
  if(type==='social')return steps(social(val('paid')),'social')+(working?'<p>Социальная пенсия по старости в период работы, за который начисляются страховые взносы, не выплачивается. Уточните свой вид пенсии.</p>':'');
  if(type==='military')return steps(military(val('paid')),'military')+'<p>Введите сумму после пересчёта за октябрь 2026 года. Для отдельно индексируемых надбавок расчёт иной.</p>';
  const f=insurance({paid:val('paid'),full:val('full'),fixed:val('fixed'),working,stage:val('stage')});
  const febFixed=val('stage')==='after'?f.fixed:increase(f.fixed,DATA.insurance.feb.bps);
  const febPart=val('stage')==='after'?f.full-f.fixed:increase(f.full-f.fixed,DATA.insurance.feb.bps);
  const details=(val('stage')==='before'?'<p>После февраля: фиксированная выплата ≈ '+textMoney(febFixed)+', часть за баллы ≈ '+textMoney(febPart)+'</p>':'')+'<p>В апреле: '+fmt(febPart)+' · '+String(DATA.insurance.apr.bps/10000).replace('.',',')+' ≈ '+textMoney(f.steps[f.steps.length-1].delta)+'</p>';
  return steps(f,'insurance')+details+'<p>Полный исходный размер = '+textMoney(f.full)+', фиксированная выплата = '+textMoney(f.fixed)+', часть за баллы = '+textMoney(f.full-f.fixed)+'</p>'+(working?'<p>Прибавка считается от полного размера и добавляется к выплачиваемой сумме. После увольнения полный размер после последнего этапа ≈ '+textMoney(f.steps[f.steps.length-1].full)+'</p>':'');
 });
 if(insured())show('point-result',()=>{
  if(!val('points').trim())return '<p>Введите число баллов из справки.</p>';
  const r=byPoints({count:val('points'),fixed:val('fixed'),paid:val('paid'),working:el('working').checked,stage:val('stage')});
  return '<p>Полный размер по баллам до ближайшей индексации ≈ '+textMoney(r.full)+'</p>'+steps(r,'insurance')+'<p>Расчёт использует округлённую до копеек стоимость балла и указанную фиксированную выплату. Фактическая сумма может немного отличаться.</p>';
 });
}
function renderYears(){show('history-result',()=>tab(['Дата','Повышение','Пенсия, руб.'],historical(val('early')).map(r=>[r.date,pct(r.bps)+' %','≈ '+fmt(r.amount)]))); }
function renderDates(){
 try{
  const a=schedule(val('day')),today=new Date(),key=(s)=>{const [d,m,y]=s.split('.');return Number(y+m+d);},now=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();
  const upcoming=a.filter(x=>x.nominal&&key(x.nominal)>=now).slice(0,3);
  el('date-result').innerHTML=upcoming.length?'<p><b>Ближайшие ориентиры зачисления</b></p>'+upcoming.map(x=>'<p>'+x.month+': <strong>'+x.early+'</strong>'+(x.changed?' (раньше обычной даты, уточните график)':'')+'</p>').join(''):'<p>Все даты за 2027 год смотрите в таблице ниже.</p>';
  el('calendar-result').innerHTML=tab(['Месяц','По графику','Ориентир'],a.map(x=>[x.month,x.nominal||'Нет числа',x.early||'Уточните']));
 }catch(e){el('date-result').textContent=e.message;el('calendar-result').textContent='';}
}
function renderAdd(){show('add-result',()=>{
 const period=val('add-period'),a=addOns(period),sign=period==='after'?'≈ ':'= ';
 return '<p><b>Обычная фиксированная выплата '+sign+textMoney(a.fixed)+'</b></p>'+tab(['Основание','Прибавка, руб.'],[
 ['80 лет или первая группа инвалидности',sign+fmt(a.age)],
 ['Надбавка на уход при 80 годах или первой группе инвалидности',sign+fmt(a.care)],
 ['Один иждивенец (до трёх)',sign+fmt(a.dep)],
 ['30 лет сельского стажа',sign+fmt(a.rural)],
 ['15 лет на Крайнем Севере',sign+fmt(a.north)],
 ['20 лет в приравненных местностях',sign+fmt(a.nearNorth)]
 ])+'<p>Северные надбавки за стаж требуют также общего страхового стажа: 25 лет для мужчин или 20 лет для женщин. Для сельской надбавки нужен стаж именно в сельском хозяйстве и отсутствие работы. При назначении нужно жить в сельской местности; если надбавку уже назначили, при переезде она сохраняется. Возраст 80 лет и первая группа инвалидности не удваивают выплату дважды; для надбавки на уход есть исключения. Надбавка на иждивенцев – не более чем за трёх.</p>';
 });}
function resetFixed(){if(insured())el('fixed').value=fmt(standardFixed(val('type'),val('group'),val('stage')));}
root.addEventListener('input',e=>{
 const id=e.target.id;if(!id.startsWith('ix-'))return;
 schitaem('indpen');
 if(['ix-type','ix-stage','ix-group'].includes(id))resetFixed();
 if(id==='ix-early')renderYears();else if(id==='ix-day')renderDates();else if(id==='ix-add-period')renderAdd();else renderMain();
});
root.addEventListener('change',e=>{
 const id=e.target.id;if(!id.startsWith('ix-'))return;
 if(['ix-type','ix-stage','ix-group'].includes(id)){resetFixed();renderMain();}
 if(id==='ix-working')renderMain();if(id==='ix-add-period')renderAdd();
});
const q=[
 ['Сумма 10 000 руб. выросла на 10 %. Сколько получилось?',11000,'10 000 · 1,1 = 11 000 руб.'],
 ['Сумма 15 000 руб. выросла на 4 %. Найдите прибавку.',600,'15 000 · 0,04 = 600 руб.'],
 ['Сумма 10 000 руб. выросла сначала на 10 %, затем ещё на 10 %. Сколько получилось?',12100,'10 000 · 1,1 · 1,1 = 12 100 руб.']
];let i=0;
zadachka(el('task'),'indpen',()=>{const [v,a,s]=q[i++%q.length];return {vopros:v,otvet:fmt(a*100)+' руб.',verno:x=>{try{return money(x)===a*100;}catch{return false;}},razbor:'<p>'+s+'</p>'};},'в рублях');
renderMain();renderYears();renderDates();renderAdd();gotovo('indpen');
