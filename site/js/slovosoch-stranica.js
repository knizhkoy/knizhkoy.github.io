import { gotovo, schitaem } from './engine/zadachka.js';
import { trenazher } from './engine/trenazher.js';
import { slovar, vidy } from './engine/slovosoch-slova.js';
import { razbor, put, peremeshat, zadanie } from './engine/slovosoch.js';

const el=id=>document.getElementById(id);
const pole=el('so-slova'), otvet=el('so-otvet'), spisok=el('so-spisok');
const nachali=()=>schitaem('slovosoch');
const knopka=(id,t)=>'<button type="button" class="btn" id="so-'+id+'">'+t+'</button>';
// Эти строки берутся только из словаря или из проверенных русских слов.
function para({gl,zav,vopros}) {
  return '<p class="fraza"><span class="sl"><small>главное</small><b>'+gl+'</b></span>'+
    (vopros?'<span class="sl"><small>вопрос</small><b>'+vopros+'</b></span>':'')+
    '<span class="sl"><small>зависимое</small><b>'+zav+'</b></span></p>';
}
function karta(q) {
  return '<p class="sk-itogo">'+q.vid+'</p>'+para(q)+'<p>'+q.pochemu+'</p>';
}
let istoriya=[], slova;
function pokazat(){
  istoriya=[];
  const r=razbor(pole.value);
  spisok.value=r.q?.t || '';
  slova=r.a;
  if(slova) shag();
  else otvet.innerHTML=r.q?karta(r.q):'<b>'+r.zag+'</b><p>'+r.h+'</p>';
}
function shag(focus=false){
  const r=put(slova,istoriya);
  const svoj=r.svoi||r.dop;
  otvet.innerHTML='<p class="hint">'+(istoriya.length?'Разбор по вашим ответам':'Такой пары нет в словаре. Разберите её по шагам.')+'</p>'+
    (r.zag?'<p class="sk-itogo">'+r.zag+'</p>':'')+
    (r.gl?para(r):'')+(r.v?'<p><b>'+r.v+'</b></p>':'')+'<p>'+r.h+'</p>'+
    (r.v?'<div class="sostav-knopki">'+knopka('da','Да')+' '+knopka('net','Нет')+'</div>':'')+
    (svoj?'<div class="sostav-vybor"><label>Свой вопрос <input id="so-svoi" type="text" maxlength="35" autocomplete="off" placeholder="Какой вопрос подходит?"></label></div>'+
    '<p id="so-zapis"></p>':'')+
    (istoriya.length?'<div class="sostav-knopki">'+knopka('nazad','Назад')+' '+knopka('snova','Сначала')+'</div>':'');
  if(svoj) el('so-svoi').addEventListener('input',e=>{
    const t=e.target.value.trim().replace(/\?+$/,'');
    el('so-zapis').textContent=!t?'':/^[а-яё -]+$/i.test(t)?
      r.gl+' ('+t+'?) '+r.zav+' – '+(r.zag||vidy[r.tip]).toLowerCase()+'.':'Запишите вопрос русскими буквами.';
  });
  if(focus) (el('so-da')||el('so-svoi')||el('so-nazad'))?.focus({preventScroll:true});
}
otvet.addEventListener('click',e=>{
  const id=e.target.id;
  if(id==='so-da'||id==='so-net') istoriya.push(id==='so-da');
  else if(id==='so-nazad') istoriya.pop();
  else if(id==='so-snova') istoriya=[];
  else return;
  nachali(); shag(true);
});
pole.addEventListener('input',()=>{nachali();pokazat();});
function vybrat(t){if(t){pole.value=t;nachali();pokazat();}}
spisok.addEventListener('change',()=>{if(spisok.value) vybrat(spisok.value);else {pole.value='';pokazat();pole.focus();}});
el('so-bystro').addEventListener('click',e=>vybrat(e.target.dataset.t));
pokazat();
const seriya=el('so-seriya');
const novaya=trenazher({
  vzyat:()=>peremeshat(slovar).slice(0,Number(seriya.value)),
  shag:zadanie, karta, imya:q=>q.t+' – '+q.vid.toLowerCase(), nachali
});
seriya.addEventListener('change',()=>{nachali();novaya();});
gotovo('slovosoch');
