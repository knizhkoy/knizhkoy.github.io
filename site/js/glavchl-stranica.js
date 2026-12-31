import {temy, tipy, poUrovnyu, proverit, svyaz, seriya} from './engine/glavchl.js';
import {trenazher} from './engine/trenazher.js';

const options=items=>items.map((x,i)=>`<option value="${i}">${x}</option>`).join('');
export const panel=`<section class="sostav" aria-label="Разбор предложения">
<div class="sostav-vybor">
<label>Трудность<select id="gc-level"><option value="1">1 · 2 класс</option><option value="2">2 · 3–4 класс</option><option value="3">3 · 5 класс</option><option value="0" selected>Все уровни</option></select></label>
<label>Случай<select id="gc-topic"></select></label></div>
<p class="hint">Коснись слова, затем выбери его роль.</p>
<div id="gc-words"><p class="hint" data-loading>Загружаем…</p></div>
<div class="sostav-knopki"><button class="btn" id="gc-p">Подлежащее</button><button class="btn" id="gc-s">Сказуемое</button></div>
<div class="sostav-otvet" aria-live="polite"><p id="gc-msg"></p><div id="gc-links"></div></div>
<div class="sostav-knopki gc-next"><button class="btn primary" id="gc-next">Другое предложение</button><span class="hint" id="gc-number"></span></div>
</section>
<h2 id="trenazher">Тренажёр по главным членам</h2>
<section class="sostav">
<div class="sostav-vybor"><label>Трудность<select id="gc-tr-level"><option value="1">Уровень 1</option><option value="2">Уровень 2</option><option value="3">Уровень 3</option><option value="0">Все уровни</option></select></label>
<label>Задания<select id="gc-mode"><option value="-1">Вперемешку</option>${options(tipy)}</select></label></div>
<p class="hint" id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><div id="tr-otvet" role="status"></div><div id="tr-itog"></div><div id="tr-knopki"></div></section>`;

export function marked(a){
  return a.tokens.map(x=>`<span class="gc-${x.r}">${x.w}</span>`).join(' ')+'.';
}
function result(a){
  return `<p><strong>Основа – ${a.base}.</strong> ${a.why}</p>`+
    a.parts.filter(x=>x.r!=='-').map(x=>`<div>${svyaz(x)}</div>`).join('');
}
export function start(root,goal){
  const el=id=>root.querySelector('#gc-'+id);
  if(!el('level'))root.innerHTML=panel;
  root.querySelector('[data-loading]')?.remove();
  let played=false, pool,n,a,chosen,known;
  const nachali=()=>{if(!played){played=true;goal('play',{igra:'glavchl'});}};
  function topics(){
    el('topic').innerHTML='<option value="-1">Все случаи</option>'+temy.map(([name],i)=>
      poUrovnyu(+el('level').value,i).length?`<option value="${i}">${name}</option>`:'').join('');
  }
  function paint(){
    for(const b of el('words').querySelectorAll('button')){
      const j=+b.dataset.index;
      b.setAttribute('aria-pressed',String(j===chosen));
      const x=a.tokens[j];
      b.firstElementChild.className=known.has(x.r)?'gc-'+x.r:'';
    }
  }
  function draw(solved=false){
    a=pool[n];chosen=-1;known=new Set(solved?['p','s']:[]);
    el('words').innerHTML=a.tokens.map(({w,r},i)=>r==='-'?w:
      `<button type="button" id="gc-word-${i}" data-index="${i}"><span>${w}</span></button>`).join(' ')+'.';
    el('number').textContent=`${n+1} из ${pool.length} · ${temy[a.tema][0]}`;
    el('msg').textContent=solved?'Разбор первого предложения':'С какого слова начнёшь?';
    el('links').innerHTML=solved?result(a):'';
    paint();
  }
  function reset(solved=false){
    pool=poUrovnyu(+el('level').value,+el('topic').value);n=0;draw(solved);
  }
  el('level').onchange=()=>{nachali();topics();reset();};
  el('topic').onchange=()=>{nachali();reset();};
  el('next').onclick=()=>{nachali();n=(n+1)%pool.length;draw();};
  el('words').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    nachali();chosen=+b.dataset.index;paint();
    el('msg').textContent='«'+a.tokens[chosen].w+'» – какую роль играет слово?';
  };
  for(const role of ['p','s'])el(role).onclick=()=>{
    nachali();
    if(chosen<0){el('msg').textContent='Сначала выбери слово в предложении.';return;}
    const x=a.tokens[chosen];
    el('msg').textContent=proverit(a,chosen,role).answer;
    known.add(x.r);paint();
    el('links').innerHTML=known.has('s')&&(!a.p||known.has('p'))?result(a):
      (x.r==='s'||x.r==='p'?a.why:'Это слово не входит в основу.');
  };
  topics();reset(true);
  const again=trenazher({nachali,vzyat:()=>seriya(+el('tr-level').value,+el('mode').value),
    shag:({q,k})=>k?null:{pole:q.a.text,vopros:q.ask,v:q.v},
    imya:q=>q.a.text+' '+q.ask,
    karta:q=>`<p class="gc-mark">${marked(q.a)}</p><p>Ответ – ${q.right}.</p>`+result(q.a)});
  for(const id of ['mode','tr-level'])el(id).onchange=()=>{nachali();again();};
  root.dataset.gotovo='1';
}
if(typeof document!=='undefined'){
  const root=document.getElementById('glavchl');
  if(root)start(root,(event,data)=>import('./stats.js').then(m=>m.goal(event,data)).catch(()=>{}));
}
