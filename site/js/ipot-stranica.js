import {mortgage,early,affordable,compareRent,deduction,EXAMPLE,rub,round} from './engine/ipot.js';
import {esc} from './engine/schet.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id),v=id=>$(id).value;
const main=['price','downMode','down','mat','rate','years','type','share'];
const getMain=()=>Object.fromEntries(main.map(k=>[k,v('ip-'+k)]));
const M=x=>rub(x)+' руб.';
const approx=x=>'≈ '+M(x);
let current,currentEarly,currentRent,currentDed,currentAffordable;
const pairRows=rows=>'<dl class="ipot-pairs">'+rows.map(([a,b])=>'<dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl>';
const error=r=>'<p>'+esc(r.error)+'</p>';
function summary(r){
 return [['Цена жилья',M(r.price)],['Собственный первый взнос',M(r.down)],['Материнский капитал',M(r.mat)],['Сумма долга',M(r.debt)],['Первый платёж',approx(r.first)],['Последний платёж',approx(r.last)],['Переплата по процентам',approx(r.interest)],['Всего платежей по ипотеке',approx(r.total)],['Необходимый доход при выбранной доле',approx(r.income)],['Месяцев выплат',String(r.months)]];
}
function table(rows){
 return '<table class="sheets ipot-table"><thead><tr><th>Период</th><th>Расчёт</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th><td>'+r[1].map(x=>esc(x)).join('<br>')+'</td></tr>').join('')+'</tbody></table>';
}
const yRows=r=>r.years.map(y=>['Год '+y.year,['Платежи: '+approx(y.payment+y.extra),'Проценты: '+approx(y.interest),'Погашено основного долга: '+approx(y.core+y.extra),'Остаток: '+approx(y.balance)]]);
const monthRows=r=>r.rows.map(x=>['Месяц '+x.month,['Платёж: '+approx(x.payment),'Проценты: '+approx(x.interest),'Основной долг: '+approx(x.core),...(x.extra?['Досрочно: '+approx(x.extra)]:[]),'Остаток: '+approx(x.balance)]]);
function renderSchedule(){
 if(!current||current.error){$('ip-year-list').textContent='';$('ip-month-list').textContent='';return;}
 if($('ip-year-details').open)$('ip-year-list').innerHTML=current.years.length?table(yRows(current)):'Кредит не нужен: взнос покрывает стоимость жилья.';
 if($('ip-month-details').open)$('ip-month-list').innerHTML=current.rows.length?table(monthRows(current)):'Кредит не нужен.';
}
function renderMain(){
 $('ip-down-label').textContent=v('ip-downMode')==='percent'?'Собственный первый взнос, %':'Собственный первый взнос, руб.';
 current=mortgage(getMain());
 $('ip-pdf').disabled=!!current.error;$('ip-pdf-status').textContent='';
 if(current.error){$('ip-main-result').innerHTML=error(current);renderSchedule();}
 else{
 $('ip-main-result').innerHTML='<p class="sk-itogo">Первый платёж '+approx(current.first)+'</p>'+pairRows(summary(current))+(current.type==='annuity'&&current.last>current.first+current.first/100n+100n?'<p class="hint">При такой ставке и сроке последний платёж заметно отличается из-за округления. Сверьте график договора.</p>':'')+'<p class="hint">Расчёт примерный. Точные условия и график даёт кредитор.</p>';
 renderSchedule();
 }
 renderEarly();renderRent();
}
const extraContainer=$('ip-extra-list');let extraId=0;
function addExtra(month='',amount=''){
 const id=++extraId,div=document.createElement('div');div.className='ipot-extra';
 div.innerHTML='<div class="sk-dva"><label>Месяц досрочного платежа <input id="ip-extra-month-'+id+'" type="text" inputmode="numeric" value="'+esc(month)+'"></label><label>Сумма, руб. <input id="ip-extra-amount-'+id+'" type="text" inputmode="decimal" value="'+esc(amount)+'"></label></div><button class="btn ipot-remove" type="button">Удалить платёж</button>';
 extraContainer.append(div);
}
const extras=()=>[...extraContainer.querySelectorAll('.ipot-extra')].map(el=>{const a=el.querySelectorAll('input');return {month:a[0].value,amount:a[1].value};}).filter(x=>x.month||x.amount);
function renderEarly(){
 currentEarly=early(getMain(),{monthly:v('ip-extra-monthly'),extras:extras(),strategy:v('ip-strategy')});
 $('ip-early-result').innerHTML=currentEarly.error?error(currentEarly):pairRows([['Экономия на процентах',approx(currentEarly.save)],['Срок после погашений',currentEarly.months+' мес.'],['Срок сокращён на',currentEarly.monthsSaved+' мес.'],['Итого досрочно',approx(currentEarly.paidExtra)],['Переплата после погашений',approx(currentEarly.interest)],['Платёж в первый месяц без досрочного',approx(currentEarly.first)],...(currentEarly.paidExtra>0n?[['Платёж в месяце после первого досрочного внесения',approx((currentEarly.rows[currentEarly.rows.findIndex(x=>x.extra>0n)+1]??{payment:0n}).payment)]]:[]),['Последний обычный платёж',approx(currentEarly.last)]]);
 $('ip-pdf-early').disabled=!!currentEarly.error;
 if($('ip-early-details').open)$('ip-early-list').innerHTML=currentEarly.error?'':table(monthRows(currentEarly));
}
function renderAfford(){
 currentAffordable=affordable({payment:v('ip-a-payment'),down:v('ip-a-down'),years:v('ip-a-years'),rate:v('ip-a-rate'),type:v('ip-a-type')});
 $('ip-a-result').innerHTML=currentAffordable.error?error(currentAffordable):pairRows([['Стоимость квартиры',approx(currentAffordable.price)],['Сумма кредита',approx(currentAffordable.debt)],['Взнос',M(currentAffordable.down)],['Посильный платёж',approx(currentAffordable.payment)]]);
}
function renderRent(){
 currentRent=compareRent(getMain(),{horizon:v('ip-r-horizon'),rent:v('ip-r-rent'),ownership:v('ip-r-own'),upfront:v('ip-r-upfront'),rentGrowth:v('ip-r-growth'),priceGrowth:v('ip-r-price')});
 if(currentRent.error){$('ip-r-result').innerHTML=error(currentRent);$('ip-r-list').textContent='';return;}
 const r=currentRent.last;
 $('ip-r-result').innerHTML=pairRows([['За '+r.year+' лет: аренда',approx(r.rentTotal)],['Покупка: денежные расходы',approx(r.buyTotal)],['Введённая оценка жилья в конце',approx(r.price)],['Остаток долга',approx(r.balance)],['Стоимость жилья за вычетом долга',approx(r.equity)],['Чистые расходы покупки при продаже',approx(r.netCost)],['Аренда минус чистые расходы покупки',approx(r.difference)]]);
 if($('ip-r-details').open)$('ip-r-list').innerHTML=table(currentRent.rows.map(x=>['Год '+x.year,['Аренда (накоплено): '+approx(x.rentTotal),'Покупка (накоплено): '+approx(x.buyTotal),'Стоимость жилья: '+approx(x.price),'Долг: '+approx(x.balance),'Чистые расходы: '+approx(x.netCost)]]));
}
function renderDed(){
 const values={price:v('ip-d-price'),subsidy:v('ip-d-subsidy'),paidInterest:v('ip-d-interest'),usedPurchase:v('ip-d-usedPurchase'),usedPurchaseThis:v('ip-d-usedPurchaseThis'),usedInterest:v('ip-d-usedInterest'),income:v('ip-d-income'),paidTax:v('ip-d-tax')};
 currentDed=deduction(values);
 $('ip-d-result').innerHTML=currentDed.error?error(currentDed):pairRows([['Доступная база покупки',M(currentDed.purchaseBase)],['Доступная база уплаченных процентов',M(currentDed.interestBase)],['Возврат за покупку в этом году',approx(currentDed.refundPurchase)],['Возврат за проценты в этом году',approx(currentDed.refundInterest)],['Всего к возврату',approx(currentDed.refund)],['Остаток базы покупки',M(currentDed.restPurchase)],['Остаток базы процентов',M(currentDed.restInterest)]]);
}
for(const k of main.filter(k=>k!=='downMode'))$('ip-'+k).addEventListener('input',()=>{schitaem('ipot');renderMain();});
$('ip-downMode').addEventListener('change',()=>{
 if(current&&!current.error){const el=$('ip-down');if(v('ip-downMode')==='rub')el.value=rub(current.down).replace(/\u00a0/g,'');else el.value=String(Number(round(current.down*1000000n,current.price))/10000).replace('.',',');}
 schitaem('ipot');renderMain();
});
for(const k of ['extra-monthly','strategy'])$('ip-'+k).addEventListener('input',()=>{schitaem('ipot');renderEarly();});
extraContainer.addEventListener('input',()=>{schitaem('ipot');renderEarly();});
extraContainer.addEventListener('click',e=>{const b=e.target.closest('.ipot-remove');if(b){b.closest('.ipot-extra').remove();$('ip-extra-add').disabled=false;renderEarly();}});
$('ip-extra-add').addEventListener('click',()=>{if(extraContainer.children.length<12)addExtra();$('ip-extra-add').disabled=extraContainer.children.length>=12;});
$('ip-year-details').addEventListener('toggle',renderSchedule);$('ip-month-details').addEventListener('toggle',renderSchedule);
$('ip-early-details').addEventListener('toggle',renderEarly);$('ip-r-details').addEventListener('toggle',renderRent);
for(const k of ['payment','down','years','rate','type'])$('ip-a-'+k).addEventListener('input',()=>{schitaem('ipot');renderAfford();});
for(const k of ['horizon','rent','own','upfront','growth','price'])$('ip-r-'+k).addEventListener('input',()=>{schitaem('ipot');renderRent();});
for(const k of ['price','subsidy','interest','usedPurchase','usedPurchaseThis','usedInterest','income','tax'])$('ip-d-'+k).addEventListener('input',()=>{schitaem('ipot');renderDed();});
async function pdf(which){
 const r=which==='early'?currentEarly:current;if(!r||r.error)return;
 const btn=$(which==='early'?'ip-pdf-early':'ip-pdf'),status=$(which==='early'?'ip-pdf-early-status':'ip-pdf-status');
 const opts=getMain();btn.disabled=true;status.textContent='Собираем PDF…';
 try{
 const [{listyPdf},{savePdf},{shirina}]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),import('./engine/shirina.js')]);
 const fonts=await Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async name=>{const a=await fetch(new URL('../fonts/'+name,import.meta.url));if(!a.ok)throw Error('Шрифт недоступен.');return new Uint8Array(await a.arrayBuffer());}));
 const title={t:which==='early'?'Досрочное погашение ипотеки':'Расчёт ипотеки',x:105,y:18,size:7.2,zhirno:true};
 const rows=[['Ставка в год',opts.rate+'%'],['Срок договора',opts.years+' лет'],['Вид платежа',opts.type==='diff'?'Убывающий':'Одинаковый'],...(which==='early'?[...summary(r.base),['Экономия на процентах',approx(r.save)],['Срок после погашений',r.months+' мес.'],['Итого досрочно',approx(r.paidExtra)],['Переплата после погашений',approx(r.interest)]]:summary(r))];
 const pages=[];let list=[title],y=33;
 const append=(t,bold=false)=>{
  let line='';const flush=()=>{if(!line)return;if(y>274){pages.push(list);list=[title];y=33;}list.push({t:line,x:14,y,size:4.4,sleva:true,zhirno:bold});y+=7;line='';};
  for(const word of t.split(/\s+/)){const text=line?line+' '+word:word;if(line&&shirina(text,4.4,bold)>168)flush();line=line?line+' '+word:word;}flush();
 };
 rows.forEach(([a,b])=>append(a+': '+b));append('График по годам (примерный)',true);
 for(const [a,b] of yRows(r)){append(a+': '+b.join('; '));}
 append('Данные справочные. Точный график даёт кредитор.',true);if(list.length)pages.push(list);
 const bytes=await listyPdf(pages,fonts,'Ипотека');savePdf(bytes,which==='early'?'dosrochnoe-pogashenie.pdf':'raschet-ipoteki.pdf',btn);status.textContent='Лист готов.';
 }catch(e){status.textContent='Не удалось собрать PDF. Попробуйте позже или распечатайте страницу.';}
 finally{btn.disabled=!!(which==='early'?currentEarly:current).error;}
}
$('ip-pdf').addEventListener('click',()=>pdf('main'));$('ip-pdf-early').addEventListener('click',()=>pdf('early'));
renderMain();renderAfford();renderDed();gotovo('ipot');
