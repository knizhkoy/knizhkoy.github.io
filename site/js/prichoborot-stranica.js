import { primery, razbor, seriya, shag } from './engine/prichoborot.js';
import { esc } from './engine/schet.js';
import { trenazher } from './engine/trenazher.js';

if (typeof document !== "undefined" && document.getElementById("prichoborot")) {
  const { schitaem, gotovo } = await import("./engine/zadachka.js");
  const byId=id=>document.getElementById('po-'+id);
  const input=byId('text'), select=byId('vybor'), answer=byId('otvet');
  const start=()=>schitaem('prichoborot');
  function card(q){
    const sentence=esc(q.tag).replace(/\{(.+?)\}/,'<strong>$1</strong>')
      .replace(/\[(.+?)\]/,'<span class="prichoborot-volna">$1</span>')
      .replace(/,/g,'<b class="prichoborot-znak">,</b>');
    return '<p class="prichoborot-fraza">'+sentence+'</p>'+
      '<p>Определяемое слово – <b>'+q.head+'</b>. Причастие – «'+q.part+'». Оборот – «'+q.group+'».</p>'+
      '<p>От причастия «'+q.part+'» задаём вопрос «'+q.question.split('? ')[0]+'?». Ответ – «'+q.question.split('? ')[1]+'».</p><p>'+q.reason+'</p>';
  }
  function possible({part,group,head,before,pronoun}){
    const single=group===part;
    const name=head?'Возможное определяемое слово – «'+esc(head)+'». Можно ли от него задать вопрос «какой?» в нужной форме к слову «'+esc(part)+'»?':'От какого существительного или местоимения можно задать вопрос к слову «'+esc(part)+'»?';
    const check=single?'Есть ли у него зависимые слова слева или справа? Без них это одиночное слово.':'Какие слова зависят от «'+esc(part)+'»? Проверьте, не попало ли в оборот сказуемое и нет ли зависимых слов слева.';
    const rule=single||!head?'':pronoun?'При личном местоимении определение обычно обособляется и до, и после него.':before?'Если оборот перед существительным только описывает предмет, запятая обычно не нужна. Проверьте, нет ли значения причины или уступки.':'Если это определение после существительного, обычно нужна запятая перед оборотом. Если предложение продолжается, закройте оборот второй запятой.';
    return '<div class="prichoborot-blok"><p>Похоже на причастие – <b>'+esc(part)+'</b>.</p>'+
      (single?'<p>Границы оборота пока неясны.</p>':'<p>Возможный оборот – <span class="prichoborot-volna">'+esc(group)+'</span>.</p>')+
      '<p>'+name+' '+check+'</p>'+(rule?'<p>'+rule+'</p>':'')+'</div>';
  }
  function show(){
    const r=razbor(input.value);
    select.value=r.exact?String(primery.indexOf(r.exact)+1):'0';
    answer.innerHTML=r.exact?'<b>Готовый разбор № '+select.value+'</b>'+card(r.exact)
      :r.hint?esc(r.hint):'<b>Приблизительный разбор</b>'+r.found.map(possible).join('')+
        '<p class="hint">Проверьте смысл. Можно ли заменить слово формой с «который» и глаголом? Уточните, кто выполняет действие.</p>';
  }
  function choose(n){
    start();
    input.value=n?primery[n-1].sentence:'';
    show();
    if(!n) input.focus();
  }
  input.addEventListener('input',()=>{start(); show();});
  select.addEventListener('change',()=>choose(Number(select.value)));
  byId('next').addEventListener('click',()=>choose(Number(select.value)%primery.length+1));
  byId('clear').addEventListener('click',()=>choose(0));
  trenazher({vzyat:()=>seriya(),shag,nachali:start,
    karta:z=>card(z.q)+(z.why===z.q.reason?'':'<p>'+esc(z.why)+'</p>'),
    imya:z=>esc(z.q.sentence+' '+z.ask+' '+z.choices[z.index])
  });
  show();
  gotovo('prichoborot');
}
