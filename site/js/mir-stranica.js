import {PAGES,zagruzit} from './engine/mir-dannye.js';
import {esc,display,values,filtr,scaleSvg,timelineSvg,zadaniya,safety} from './engine/mir.js';
import {trenazher} from './engine/trenazher.js';
const sel=(id,label,a)=>'<label>'+esc(label)+'<select id="'+esc(id)+'">'+a.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')+'</select></label>';
const pic=(w)=>w?.img?'<img src="kart/'+esc(w.img)+'" alt="'+esc(w.name)+'" width="400" height="400" loading="lazy">':'';
const human='stroenie-cheloveka',grib='griby-siedobnye-i-yadovitye',dino='dinozavry-dlya-detey',safe='pravila-bezopasnosti-dlya-detey';
function card(d,w,level='all'){
 if(!w)return '<p>Нет подходящего варианта. Измените условия поиска.</p>';
 const rules=w.rules?.length?'<ol class="mir-rules">'+w.rules.map((r,i)=>'<li'+(w.ruleImages?.[i]?' class="mir-pic"':'')+'>'+(w.ruleImages?.[i]?pic({img:w.ruleImages[i],name:'Рисунок к правилу '+(i+1)}):'')+esc(r)+'</li>').join('')+'</ol>':'';
 const steps=w.emergency?.length?'<h4>Если случилась беда</h4><ol>'+w.emergency.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'';
 const cols=d.columns.filter(c=>(!w.rules||!['rule','emergency'].includes(c.key))&&![w.summary,w.group].includes(display(w.fields?.[c.key])));
 const field=(c)=>{const v=display(w.fields[c.key]);if(c.key==='steps')return '<ol>'+v.split(/;\s*|\s+(?=\d+\. )/).map(q=>'<li>'+esc(q.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>';if(c.key==='observe')return v.split(/;\s*/).map(q=>'<p>'+esc(q)+'</p>').join('');if(c.key==='ask')return (v.match(/[^?]+(?:\?|$)/g)||[v]).map(q=>'<p>'+esc(q.trim())+'</p>').join('');return esc(v).replace(/\n/g,'<br>');};
 const fields=cols.filter(c=>w.fields?.[c.key]!=null).map(c=>'<dt>'+esc(c.label)+'</dt><dd'+(c.key==='safety'?' class="mir-warning"':'')+'>'+field(c)+'</dd>').join('');
 return '<article class="mir-card">'+pic(w)+'<div><h3>'+esc(w.name)+'</h3><p class="hint">'+esc(w.group||'')+'</p>'+(w.rules?.includes(w.summary)?'':'<p>'+esc(w.summary)+'</p>')+rules+steps+'<dl>'+fields+'</dl>'+(w.korotko?'<h4>Короткое сообщение</h4><p>'+esc(w.korotko)+'</p><h4>Подробный доклад</h4>'+w.podrobno.split(/\n+/).map(x=>'<p>'+esc(x)+'</p>').join('')+'<p><a class="btn" href="'+esc(d.id+'-'+w.id)+'.pdf" download="'+esc('Сообщение – '+w.name)+'.pdf">Скачать лист А4</a></p>':'')+'</div></article>';
}
export async function initMir(root=document.getElementById('mir')){
 if(!root||root.dataset.loading)return;root.dataset.loading='1';let d;
 try{d=await zagruzit(root.dataset.tema);}catch{root.textContent='Не удалось загрузить материалы. Обновите страницу.';root.dataset.gotovo='1';return;}
 const {goal}=await import('./stats.js');let started=false;const play=()=>{if(!started){started=true;goal('play',{igra:'mir-'+d.id});}};
 const $=id=>root.querySelector('#'+id),filterList=(d.filters||[]).filter(f=>values(d,f.key).length>1);
 let schemes=null;if(d.id===human||d.id===grib){try{schemes=await import('./engine/mir-temy/'+d.id+'-schemes.js');}catch{}}
 const tiles=['opyty-dlya-detey','podvizhnye-igry','kartoteka-progulok',dino,grib].includes(d.id);const choose=tiles?'':sel('mir-item',d.id===human?'Орган':'Тема',d.items.map((w,i)=>[i,w.name]));let chosen=0;
 const search='<label>Поиск<input id="mir-q" type="search" placeholder="'+esc(d.items[0]?.name||'Название')+'"></label>';
 const filters=filterList.map(f=>sel('mir-f-'+f.key,f.label,[['','Все варианты'],...values(d,f.key).map(x=>[x,x])])).join('');
 const compare=d.id===grib&&d.pairs?.length?sel('mir-pair','Сравнить пару',[['','Не сравнивать'],...d.pairs.map((p,i)=>[i,p.a+' / '+p.b])]):'';
 const lvl=d.id===human?sel('mir-level','Уровень',[['1–2','1–2 класс'],['3–4','3–4 класс'],['8–9','8–9 класс']]):'';
 root.innerHTML='<section class="sostav"><div class="sostav-vybor mir-pair">'+search+filters+choose+compare+lvl+'</div>'+(tiles?'<p class="hint" id="mir-skolko"></p><div id="mir-tiles" class="mir-tiles'+(d.items.length<=20?' mir-malo':'')+'" aria-label="Подходящие карточки"></div>':'')+(safety(d)?'<p class="mir-warning">'+esc(safety(d))+'</p>':'')+'<div id="mir-diagram" class="mir-scheme"></div><div class="sostav-otvet" id="mir-answer" tabindex="-1" role="status" aria-live="polite"></div></section><h2 id="trenazher">Тренажёр: '+esc(PAGES[d.id])+'</h2><section class="sostav"><div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p><div class="okr-variants" id="tr-varianty"></div><div id="tr-otvet" role="status"></div><div id="tr-itog"></div><div id="tr-knopki"></div></section>';
 function render(){const f=Object.fromEntries(filterList.map(x=>[x.key,$('mir-f-'+x.key).value])),matched=filtr(d,$('mir-q').value,f),item=$('mir-item');
 let idx=chosen;
 if(tiles){if(!matched.includes(d.items[chosen]))chosen=matched.length?d.items.indexOf(matched[0]):-1;idx=chosen;
 $('mir-skolko').textContent=matched.length?'Карточек: '+matched.length+'. Нажмите на любую; список можно листать.':'';
 $('mir-tiles').innerHTML=matched.length?matched.map(w=>'<button type="button" class="btn mir-tile" data-choice="'+d.items.indexOf(w)+'" aria-pressed="'+(d.items.indexOf(w)===chosen)+'">'+pic(w)+'<span>'+esc(w.name)+'</span></button>').join(''):'<p>Нет подходящих карточек.</p>';
 }else{const old=Number(item.value);item.innerHTML=matched.length?matched.map(w=>'<option value="'+d.items.indexOf(w)+'">'+esc(w.name)+'</option>').join(''):'<option value="">Нет результатов</option>';if(matched.some(w=>d.items.indexOf(w)===old))item.value=String(old);idx=Number(item.value);}
 const w=matched.length?d.items[idx]:null;let a=card(d,w,$('mir-level')?.value);
 if(d.id===grib&&$('mir-pair')?.value!==''){const pair=d.pairs[Number($('mir-pair').value)],left=d.items.find(w=>w.name===pair.a),right=d.items.find(w=>w.name===pair.b);if(left&&right)a='<p class="mir-warning">'+esc(pair.note||'Нельзя определять гриб по одной примете.')+'</p><div class="mir-two">'+card(d,left)+card(d,right)+'</div>';}
 if(d.id===dino&&w)$('mir-diagram').innerHTML=scaleSvg(w)+timelineSvg(w);
 else if(d.id===dino)$('mir-diagram').innerHTML='';
 else if(d.id===human&&schemes?.organSvg)$('mir-diagram').innerHTML=schemes.organSvg({src:'kart/telo-shema.webp',click:true,selected:idx,answer:true});
 if(d.id===human&&$('mir-level')?.value){const k=$('mir-level').value,section=d.sections.find(s=>s.title.startsWith(k));if(section)a+='<h3>'+esc(section.title)+'</h3>'+[].concat(section.body).map(x=>'<p>'+esc(x)+'</p>').join('');}
 $('mir-answer').innerHTML=a;}
 root.addEventListener('click',e=>{const tile=e.target.closest('[data-choice]');if(tile&&tile.closest('#mir-tiles')){play();chosen=Number(tile.dataset.choice);render();$('mir-answer').focus({preventScroll:true});$('mir-answer').scrollIntoView({block:'nearest'});return;}const el=e.target.closest('[data-index]');if(el&&el.closest('#mir-diagram')){play();$('mir-q').value='';for(const f of filterList)$('mir-f-'+f.key).value='';render();$('mir-item').value=el.dataset.index;render();}});
 root.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('[data-index]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
 for(const el of root.querySelectorAll('input,select'))el.addEventListener(el.tagName==='INPUT'?'input':'change',()=>{play();render();});
 trenazher({nachali:play,vzyat:()=>zadaniya(d,'all',10),shag:q=>q.k?null:{pole:'<p class="okr-prompt">'+esc(q.q.prompt)+'</p>',vopros:'Выберите верный ответ.',v:q.q.options.map((t,i)=>({t:'АБВГ'[i]+') '+esc(t),verno:t===q.q.answer,h:q.q.explanation}))},karta:q=>'<p>'+esc(q.answer)+'</p><p>'+esc(q.explanation)+'</p>',imya:q=>esc(q.prompt)});
 render();root.dataset.gotovo='1';if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>initMir());else initMir();}
