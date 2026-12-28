import { bank, vse, imya, poisk, seria, zadanie } from './engine/paronimy.js';
import { trenazher } from './engine/trenazher.js';

if (typeof document !== "undefined" && document.getElementById("paronimy")) {
  const { schitaem, gotovo } = await import("./engine/zadachka.js");
  const $ = id => document.getElementById('pa-'+id);
  const root=document.getElementById('paronimy');
  const events=['input','change','click'];
  function start(){
    for(const evt of events) root.removeEventListener(evt,start);
    schitaem('paronimy');
  }
  for(const evt of events) root.addEventListener(evt,start);

  const cards = new Map(vse.map((r,i)=>[r,$('r'+i)]));
  function search(all=false) {
    const {rows,msg}=all?{rows:vse,msg:'Все ряды – '+vse.length}:poisk($('poisk').value);
    $('status').textContent=msg;
    $('result').hidden=false;
    $('result').replaceChildren(...rows.map((r,i)=>{
      const el=cards.get(r);
      el.open=!all&&i===0;
      return el;
    }));
  }
  $('poisk').addEventListener('input',()=>search());
  $('all').onclick=()=>{ $('poisk').value=''; search(true); };
  for(const btn of root.querySelectorAll('[data-word]')) btn.onclick=()=>{
    $('poisk').value=btn.dataset.word; search();
  };
  search();

  const sel=$('task');
  function solve(solved=false) {
    const q=bank[Number(sel.value)];
    $('gap').textContent=q.gap;
    const variants=zadanie(q,q.r.indexOf(q.x));
    const answer=choice=>{
      $('answer').textContent=(choice.verno?'Верно! '+q.full+' '+q.why:choice.h+' Попробуйте ещё раз.');
      for(const btn of $('words').children) btn.setAttribute('aria-pressed',String(btn.textContent===choice.t));
    };
    variants.forEach((v,i)=>{
      const b=$('option'+i);
      b.textContent=v.t;
      b.setAttribute('aria-pressed','false');
      b.onclick=()=>answer(v);
    });
    if(solved) answer(variants.find(v=>v.verno));
    else $('answer').textContent='Выберите слово для пропуска.';
  }
  sel.onchange=()=>solve();
  $('next').onclick=()=>{sel.value=String((Number(sel.value)+1)%bank.length);solve()};
  solve(true);

  const run=trenazher({
    vzyat:()=>seria(Number($('count').value)),
    shag:({q,k})=>k?null:{pole:'<p class="mt-usl">'+q.gap+'</p>',vopros:'Какое слово подходит по смыслу?',v:q.v},
    karta:q=>'<strong>'+q.full+'</strong><p>'+q.why+'</p>',
    imya:q=>imya(q.r)+' • '+q.full
  });
  $('count').onchange=()=>run();
  gotovo('paronimy');
}
