import { themes, path } from './engine/kartoch.js';
import { sheets, svg, selected, pdf } from './engine/kartoch-list.js';

export function init(root) {
  if (!root) return;
  const options = ready => themes.filter(t=>t.ready===ready).map(t=>`<option value="${t.id}">${t.name}</option>`).join('');
  const arrow=(id,name,sign)=>`<button type="button" class="btn" id="k-${id}" aria-label="${name}">${sign}</button>`;
  root.innerHTML=`<div class="sostav">
    <div class="sostav-vybor">
      <label>Тема<select id="k-theme"><optgroup label="Основные темы">${options(true)}</optgroup><optgroup label="Ещё картинки">${options(false)}</optgroup></select></label>
      <label>На листе<select id="k-count">${[1,2,4,6,9].map(n=>`<option${n===6?' selected':''}>${n}</option>`).join('')}</select></label>
      <label>Подпись<select id="k-mode"><option value="upper">БОЛЬШИМИ</option><option value="normal">Обычная</option><option value="sl">По слогам</option><option value="none">Без подписи</option></select></label>
      <label>Рамка<select id="k-frame"><option value="color">Цветная</option><option value="black">Чёрная</option><option value="none">Без рамки</option></select></label>
    </div>
    <details class="bukva"><summary>Смешать темы</summary><div id="k-mix" class="k-grid"></div></details>
    <details class="bukva"><summary>Выбрать картинки</summary>
      <div class="sostav-knopki"><button class="btn" id="k-all">Выбрать все</button><button class="btn" id="k-clear">Снять все</button></div>
      <div id="k-items" class="k-grid"></div>
    </details>
    <div class="k-result"><div>
      <div class="sostav-otvet" id="k-total" aria-live="polite"></div>
      <div class="sostav-knopki"><button class="btn primary" id="k-pdf">Скачать PDF</button><a class="btn" href="#pokaz">На экран</a></div>
      <div role="status" class="hint" id="k-status"></div>
      <div class="k-nav" id="k-pages">${arrow('back','Предыдущий лист','←')}<span id="k-page"></span>${arrow('forward','Следующий лист','→')}</div>
    </div><div id="k-sheet"></div></div>
  </div>
  <h2 id="pokaz">Карточки на экране</h2>
  <div class="sostav" id="k-screen" tabindex="0">
    <div class="k-nav">${arrow('prev','Предыдущая карточка','←')}<span id="k-position"></span>${arrow('next','Следующая карточка','→')}</div>
    <button id="k-photo" aria-label="Следующая картинка"></button>
    <div id="k-word" aria-live="polite"></div>
    <button class="btn" id="k-toggle">Спрятать слово</button>
    <p class="hint">Коснитесь картинки или листайте стрелками на клавиатуре.</p>
  </div>`;
  const el=id=>root.querySelector('#k-'+id);
  const excluded=new Set();
  let ids, cards, pages, index=0, page=0, show=true, busy=false, played=false;
  function play(){
    if(played) return;
    played=true;
    import('./stats.js').then(({goal})=>goal('play',{igra:'kartoch'}));
  }
  root.addEventListener('change',play);
  root.addEventListener('click',e=>{if(e.target.closest('button')) play();});
  function preview(){
    el('pages').hidden=pages.length<2;
    el('page').textContent=pages.length?`Лист ${page+1} из ${pages.length}`:'';
    el('sheet').innerHTML=pages.length?svg(pages[page]):'';
    el('sheet').querySelectorAll('image').forEach(im=>im.addEventListener('error',()=>{
      if(im.isConnected&&!busy) el('status').textContent='Не все картинки загрузились. Проверьте выбор перед печатью.';
    }));
  }
  function slide(){
    el('position').textContent=cards.length?`${index+1} из ${cards.length}`:'Выберите картинки';
    for(const id of ['prev','next','photo','toggle']) el(id).disabled=!cards.length;
    el('photo').replaceChildren();
    if(cards.length){
      const im=new Image();
      im.alt='Картинка не загрузилась';
      im.src=path+cards[index].img;
      el('photo').append(im);
    }
    word();
  }
  function word(){
    el('word').textContent=show&&cards.length?cards[index].word:'';
    el('toggle').textContent=show?'Спрятать слово':'Показать слово';
  }
  function refresh(reset=true){
    cards=selected(ids,excluded);
    if(reset) index=0;
    page=0;
    const title=ids.length===1?themes.find(t=>t.id===ids[0]).name:'Карточки для детей';
    pages=sheets(cards,{title,count:Number(el('count').value),mode:el('mode').value,frame:el('frame').value});
    el('total').textContent=cards.length?`Карточек: ${cards.length} · Листов А4: ${pages.length}`:'Отметьте хотя бы одну картинку.';
    el('pdf').disabled=busy||!cards.length;
    if(!busy) el('status').textContent='';
    preview();
    if(reset) slide();
  }
  function items(){
    el('items').innerHTML=selected(ids).map(c=>`<label><input type="checkbox" value="${c.img}"${excluded.has(c.img)?'':' checked'}><img loading="lazy" width="42" height="42" src="${path+c.img}" alt="">${c.word}</label>`).join('');
    refresh();
  }
  function theme(){
    ids=[el('theme').value];
    excluded.clear();
    el('mix').innerHTML=themes.map(t=>`<label><input type="checkbox" value="${t.id}"${ids.includes(t.id)?' checked disabled':''}>${t.name}</label>`).join('');
    items();
  }
  el('theme').onchange=theme;
  el('mix').onchange=()=>{
    ids=Array.from(el('mix').querySelectorAll('input:checked'),x=>x.value);
    items();
  };
  el('items').onchange=({target:t})=>{
    if(t.checked) excluded.delete(t.value);
    else excluded.add(t.value);
    refresh();
  };
  el('all').onclick=()=>{excluded.clear();items();};
  el('clear').onclick=()=>{selected(ids).forEach(c=>excluded.add(c.img));items();};
  for(const id of ['count','mode','frame']) el(id).onchange=()=>refresh(false);
  function move(d){
    if(!cards.length) return;
    index=(index+d+cards.length)%cards.length;
    slide();
  }
  el('back').onclick=()=>{page=(page+pages.length-1)%pages.length;preview();};
  el('forward').onclick=()=>{page=(page+1)%pages.length;preview();};
  el('prev').onclick=()=>move(-1);
  el('next').onclick=el('photo').onclick=()=>move(1);
  el('toggle').onclick=()=>{show=!show;word();};
  document.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('select,input')||e.altKey||e.ctrlKey||e.metaKey) return;
    const rect=el('screen').getBoundingClientRect();
    if(!el('screen').contains(e.target)&&(rect.top>innerHeight/2||rect.bottom<innerHeight/2)) return;
    e.preventDefault();play();move(e.key==='ArrowLeft'?-1:1);
  });
  el('pdf').onclick=async()=>{
    busy=true;
    el('pdf').disabled=true;
    el('status').textContent='Готовим PDF…';
    try{
      const [{savePdf},bytes]=await Promise.all([import('./save-pdf.js'),pdf(pages)]);
      await savePdf(bytes,'Карточки для детей.pdf',el('pdf').parentElement);
      el('status').textContent='PDF готов.';
    }catch{
      el('status').textContent='Не удалось собрать PDF. Проверьте, загрузились ли картинки, и попробуйте ещё раз.';
    }finally{busy=false;el('pdf').disabled=!cards.length;}
  };
  theme();
  root.dataset.gotovo='1';
}
if(typeof document!=='undefined') init(document.getElementById('kartochki'));
