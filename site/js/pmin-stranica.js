import {NAMES,ZONES,fmt,yearDefault,values,growth,family,pension,compare,tasks,money} from './engine/pmin.js';
import {gotovo,schitaem,zadachka} from './engine/zadachka.js';
const root=document.getElementById('pmin');
const el=id=>document.getElementById('pm-'+id);
const val=id=>el(id).value;
const year=()=>Number(val('year'));
const pairs=[['region-select','region-zone'],['family-region','family-zone'],['pen-region','pen-zone'],['a','a-zone'],['b','b-zone']];
el('year').value=String(yearDefault());
if(new Date().getFullYear()>2027){const p=document.createElement('p');p.textContent='За более поздние годы данных пока нет. Показан 2027 год.';el('year').closest('label').after(p);}
function syncZones(){
 for(const [r,z] of pairs){
  const list=year()===2027?ZONES[val(r)]||[]:[];
  const select=el(z), old=select.value;
  select.replaceChildren(new Option('В целом по региону',''),...list.map(([n])=>new Option(n,n)));
  if(list.some(x=>x[0]===old))select.value=old;
  el(z+'-wrap').hidden=!list.length;
 }
}
const signed=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n),2);
const cards=(v,g=null)=>'<div class="pmin-cards">'+v.map((n,i)=>'<div><span>'+NAMES[i]+'</span><strong>'+fmt(n)+' руб.</strong>'+(g?'<small>К 2026 году: '+signed(g[i].diff)+' руб.<br>≈ '+fmt(g[i].pct,2)+' %</small>':'')+'</div>').join('')+'</div>';
function show(id,f){
 try{el(id).innerHTML=f();}catch(e){el(id).textContent=e.message;}
}
function render(){
 syncZones();
 show('region-result',()=>{
  const r=val('region-select'),z=val('region-zone');
  return '<p><b>'+r+', '+year()+' год</b></p>'+cards(values(r,year(),z),year()===2027&&!z?growth(r):null)+(z?'<p>Для этой зоны нет данных за 2026 год для сравнения.</p>':'');
 });
 show('family-result',()=>{
  const f=family({region:val('family-region'),year:year(),zone:val('family-zone'),adults:val('adults'),pensioners:val('retired'),children:val('children'),annual:val('income')});
  return '<p class="sk-itogo">На человека '+(f.exact?'= ':'≈ ')+fmt(f.average,2)+' руб. в месяц</p><p>Членов семьи: '+f.people+'. Один минимум = '+fmt(f.pm)+' руб., доход '+(f.underOne?'не превышает':'выше')+' этой суммы.</p><p>Два минимума = '+fmt(f.pm*2)+' руб., доход '+(f.underTwo?'не превышает':'выше')+' этой суммы.</p><p>Это сравнение сумм, а не решение о пособии.</p>';
 });
 show('pen-result',()=>{
  const f=pension({region:val('pen-region'),year:year(),zone:val('pen-zone'),pension:val('pen'),other:val('other'),working:el('working').checked});
  return '<p>Минимум пенсионера = '+fmt(f.pm)+' руб.</p><p>Материальное обеспечение = '+fmt(f.total,2)+' руб.</p>'+(f.working?'<p>Расчёт доплаты предназначен для неработающих пенсионеров.</p>':'<p class="sk-itogo">Не хватает = '+fmt(f.dop,2)+' руб.</p>'+(f.dop>0?'<p>Вид доплаты: '+f.type+'. Для назначения учитываются все условия.</p>':'<p>По указанным суммам разницы нет.</p>'));
 });
 show('compare-result',()=>{
  const a=val('a'),b=val('b'),data=compare(a,b,year(),val('a-zone'),val('b-zone'));
  return '<p>Первый: <b>'+a+'</b>; второй: <b>'+b+'</b>. '+year()+' год. Разница: первый минус второй.</p><table class="pmin-history"><thead><tr><th>Группа</th><th>Первый</th><th>Второй</th><th>Разница</th></tr></thead><tbody>'+data.map((r,i)=>'<tr><th scope="row">'+NAMES[i]+'</th><td>'+fmt(r.a)+'</td><td>'+fmt(r.b)+'</td><td>'+signed(r.difference)+'</td></tr>').join('')+'</tbody></table>';
 });
}
function filter(){
 const s=val('search').toLowerCase().replace(/ё/g,'е').trim().replace(/^республика\s+/,'').replace(/[\u2014−]/g,'–');
 let n=0;
 for(const r of root.querySelectorAll('[data-region]')){
  const seen=r.dataset.region.toLowerCase().replace(/ё/g,'е').includes(s);
  r.hidden=!seen;if(seen&&r.closest('table').id==='pm-table-2027')n++;
 }
 el('found').textContent=n?'Найдено регионов: '+n:'Нет совпадений. Проверьте название.';
}
root.addEventListener('input',e=>{if(e.target.id==='pm-search')filter();else if(e.target.id.startsWith('pm-')){schitaem('pmin');render();}});
root.addEventListener('change',e=>{if(e.target.tagName==='SELECT'||e.target.type==='checkbox'){schitaem('pmin');render();}});
let next=0;
zadachka(el('task'),'pmin',()=>{
 const [q,a,solution]=tasks[next++%tasks.length];
 return {vopros:q.replace('Найди','Найдите'),otvet:fmt(a)+' руб.',verno:s=>{try{return money(s)===a*100;}catch{return false;}},razbor:'<p>'+solution+'</p>'};
},'в рублях');
render();gotovo('pmin');
