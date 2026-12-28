import {poisk,pokaz,seriya} from './engine/deeproborot.js';
import {trenazher} from './engine/trenazher.js';

if (typeof document !== "undefined" && document.getElementById("deeproborot")) {
  const {gotovo,schitaem} = await import("./engine/zadachka.js");
  const $=id=>document.getElementById(id);
  const start=()=>schitaem('deeproborot');
  const choice=$('de-choice');
  let matches=[];
  function draw(){
    const i=choice.selectedIndex;
    $('de-count').textContent=matches.length?`${i+1} из ${matches.length}`:'Ничего не найдено';
    $('de-result').innerHTML=pokaz(matches[i]);
  }
  function filter(){
    matches=poisk($('de-query').value,$('de-pos').value);
    choice.innerHTML=matches.map(r=>`<option value="${r.id}">${r.id}. ${r.sentence}</option>`).join('');
    choice.disabled=!matches.length;
    for(const id of ['de-prev','de-next']) $(id).disabled=matches.length<2;
    draw();
  }
  for(const id of ['de-query','de-pos','de-choice']) $(id).addEventListener('input',()=>{
    start();
    if(id==='de-choice') draw(); else filter();
  });
  for(const [id,step] of [['de-prev',-1],['de-next',1]]) $(id).addEventListener('click',()=>{
    start();
    choice.selectedIndex=(choice.selectedIndex+step+matches.length)%matches.length;
    draw();
  });
  $('de-clear').addEventListener('click',()=>{
    start();
    $('de-query').value='';
    $('de-pos').value='all';
    filter();
    $('de-query').focus();
  });
  const restart=trenazher({
    vzyat:()=>seriya($('de-theme').value),
    shag:({q,k})=>k?null:q,
    karta:q=>q.karta,
    imya:q=>q.vopros+' '+q.pole+' Правильный ответ – '+q.v.find(x=>x.verno).t,
    nachali:start
  });
  $('de-theme').addEventListener('change',()=>{start();restart();});
  filter();
  gotovo('deeproborot');
}
