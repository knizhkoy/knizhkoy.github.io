import {najti,normal,plain,vowels,stress,poyasnenie,REZHIMY,vzyat,verno,bezOtmeta,context,VARIANTY,GROUPS} from './engine/udareniya.js';
import {esc} from './engine/schet.js';
import {trenazher} from './engine/trenazher.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const pos=q=>GROUPS.find(g=>g[0]===q.group)?.[1]??'';
const source=q=>normal(q.word)==='кулинария'?'<a href="https://ruslang.ru/sites/default/files/doc/normativnyje_slovari/orfoepicheskij_slovar.pdf#page='+q.page+'">Словарь ИРЯ РАН, 2025</a> · <a href="https://gramota.ru/spravka/vopros/328524">Грамота.ру</a>':q.source==='F'?'<a href="https://doc.fipi.ru/navigator-podgotovki/navigator-ege/2026/ru-1-fonetika.pdf">ФИПИ, 2026</a>':'<a href="https://ruslang.ru/sites/default/files/doc/normativnyje_slovari/orfoepicheskij_slovar.pdf'+(q.page?'#page='+q.page:'')+'">Орфоэпический словарь ИРЯ РАН, 2025</a>';
const card=q=>{
 const v=VARIANTY[normal(q.word)],marked=v?v.join(' / '):q.word;
 return '<div><p class="sk-itogo"><b class="ud-stress" style="font-size:1.55em;overflow-wrap:anywhere">'+esc(marked)+'</b></p>'+
 '<p class="hint">'+esc(pos(q))+' · '+source(q)+'</p><p>'+esc(poyasnenie(q))+'</p><p><b>Сочетание:</b> '+esc(q.phrase)+'</p><p><b>Подсказка:</b> '+esc(q.hint)+'</p></div>';
};
const letterRow=q=>{
 const s=bezOtmeta(q.word),vs=vowels(s);
 return '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;font-size:1.4rem;gap:2px;line-height:1.35">'+[...s].map((c,i)=>vs.includes(i)?
 '<button type="button" class="btn" data-i="'+i+'" aria-label="Гласная '+esc(c.toUpperCase())+', номер '+(vs.indexOf(i)+1)+'" style="min-width:44px;min-height:44px;padding:4px 7px;margin:0">'+esc(c)+'</button>':'<span aria-hidden="true">'+esc(c)+'</span>').join('')+'</div>';
};
export function zapusk(){
 const root=$('udareniya');if(!root)return;
 function render(){
  const r=najti($('ud-word').value);
  $('ud-otvet').innerHTML=r.ok?r.slova.map(card).join('<hr>'):'<p>'+esc(r.oshibka)+'</p>'+
   (r.variants?.length?'<p>Возможно, вы имели в виду:</p><div class="sostav-knopki">'+r.variants.map(w=>'<button type="button" class="btn" data-word="'+esc(w)+'">'+esc(w)+'</button>').join('')+'</div>':'');
 }
 $('ud-word').addEventListener('input',()=>{schitaem('udareniya');render();});
 $('ud-otvet').addEventListener('click',e=>{const w=e.target.closest('[data-word]')?.dataset.word;if(w){schitaem('udareniya');$('ud-word').value=w;render();$('ud-word').focus();}});
 const start=trenazher({vzyat:()=>vzyat($('ud-mode').value,Number($('ud-count').value)),
  shag:({q,k})=>k?null:{pole:'<p style="text-align:center;overflow-wrap:anywhere">'+esc(context(q))+'</p>'+letterRow(q),
   vopros:'Нажмите на ударную гласную.',nazh:i=>({verno:verno(q,i),h:poyasnenie(q)})},
  karta:q=>card(q),imya:q=>esc(q.word+' – '+q.phrase),nachali:()=>schitaem('udareniya')});
 for(const id of ['ud-mode','ud-count'])$(id).addEventListener('change',()=>{schitaem('udareniya');start();});
 render();gotovo('udareniya');
}
if(typeof document!=='undefined')zapusk();
