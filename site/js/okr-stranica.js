import {PAGES,zagruzit} from './engine/okr-dannye.js';
import {esc,display,poisk,seasonOfMonth,monthOfDate,plantSvg,waterSvg,PLANT_PARTS,zadaniya} from './engine/okr.js';
import {trenazher} from './engine/trenazher.js';
const opt=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>';
const sel=(id,label,opts)=>'<label>'+esc(label)+'<select id="'+id+'">'+opts.map(o=>opt(...o)).join('')+'</select></label>';
const pic=(w)=>w.img?'<img src="kart/'+esc(w.img)+'" width="400" height="400" loading="lazy" alt="'+esc(w.name)+'">':'';
const itemOpts=items=>items.map((w,i)=>[String(i),w.name]);
const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const season='vremena-goda',minerals='poleznye-iskopaemye',plant='stroenie-rasteniya',water='krugovorot-vody',birds='pereletnye-pticy',crafts='narodnye-promysly',jobs='professii-dlya-detey',animals='zhivotnye-i-ih-detenyshi';
function card(d,w){if(!w)return '<p>Ничего не найдено. Попробуйте название другого предмета.</p>';return '<article class="okr-card'+(w.img?'':' no-pic')+'">'+pic(w)+'<div><h3>'+esc(w.name)+'</h3>'+(w.group?'<p class="hint">'+esc(w.group)+'</p>':'')+'<p>'+esc(w.summary)+'</p><dl>'+d.columns.filter(c=>display(w.fields?.[c.key])!==w.summary).map(c=>'<dt>'+esc(c.label)+'</dt><dd>'+esc(display(w.fields?.[c.key]))+'</dd>').join('')+'</dl></div></article>';}
function controls(d){
 if(d.id===season)return '<div class="sostav-vybor okr-pair">'+sel('okr-month','Месяц',monthNames.map((s,i)=>[i+1,s]))+'<label>Или выберите дату<input type="date" id="okr-date"></label>'+sel('okr-half','Полушарие',[['north','Северное'],['south','Южное']])+'</div>';
 if(d.id===plant)return sel('okr-part','Часть растения',PLANT_PARTS.map((s,i)=>[i+1,s[0].toUpperCase()+s.slice(1)]))+'<div id="okr-plant-picture" class="okr-scheme">'+plantSvg({click:true})+'</div>';
 if(d.id===water)return '<div class="sostav-vybor okr-pair">'+sel('okr-step','Этап', [['0','Вся схема'],...(d.steps||d.items).map((w,i)=>[i+1,w.name])])+'</div><div class="sostav-knopki"><button class="btn" type="button" id="okr-prev">Назад</button><button class="btn" type="button" id="okr-next">Следующий этап</button></div><div id="okr-water-picture" class="okr-scheme"></div>';
 const groups=[...new Set(d.items.map(w=>w.group).filter(Boolean))],search='<label>Найти по названию<input id="okr-query" type="search" placeholder="'+esc(d.items[0]?.name||'Название')+'" autocomplete="off"></label>';
 return '<div class="sostav-vybor okr-pair">'+search+(groups.length>1?sel('okr-group','Группа',[['','Все группы'],...groups.map(g=>[g,g])]):'')+sel('okr-item','Выбрать',itemOpts(d.items))+(d.id===minerals?sel('okr-compare','Сравнить с',[['','Без сравнения'],...itemOpts(d.items)]):'')+'</div>';
}
export async function initOkr(root=document.getElementById('okr')){
 if(!root||root.dataset.loading)return;root.dataset.loading='1';const id=root.dataset.tema;let d;
 try{d=await zagruzit(id);}catch{root.textContent='Не удалось загрузить материалы. Обновите страницу.';root.dataset.gotovo='1';return;}
 const $=s=>root.querySelector('#'+s),{goal}=await import('./stats.js');let started=false;const play=()=>{if(!started){started=true;goal('play',{igra:'okr-'+id});}};
 const possible=d.items.filter(w=>w.img).length>=3, modes=[['all','Все вопросы'],...(possible&&[crafts,birds,jobs,animals].includes(id)?[['img','Узнай по рисунку']]:[]),...(id===jobs?[['tools','Кому что нужно']]:[])];
 root.innerHTML='<section class="sostav">'+controls(d)+'<div class="sostav-otvet" id="okr-answer" role="status" aria-live="polite"></div></section><h2 id="trenazher">Тренажёр: '+esc(PAGES[id])+'</h2><section class="sostav">'+(modes.length>1?sel('okr-mode','Задания',modes):'')+'<div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p><div class="okr-variants" id="tr-varianty"></div><div id="tr-otvet" role="status"></div><div id="tr-itog"></div><div id="tr-knopki"></div></section>';
 const val=s=>$(s)?.value;
 function render(){
  try{let a;
  if(id===season){
    const m=val('okr-date')?monthOfDate(val('okr-date')):Number(val('okr-month')),south=val('okr-half')==='south',sn=seasonOfMonth(m,south),v=d.months?.[m-1];
    if($('okr-month'))$('okr-month').value=String(m);const name=v?.name||monthNames[m-1];
    if(south)a='<h3>'+esc(name)+' – '+esc(sn.toLowerCase())+'</h3><p>В Южном полушарии календарные сезоны противоположны северным. Приметы, одежда и праздники ниже описывают Россию, поэтому не переносите их на другой климат.</p>';
    else{const si=d.items.find(w=>w.name.toLowerCase()===sn.toLowerCase());a='<h3>'+esc(name)+' – '+esc(sn.toLowerCase())+'</h3><div class="okr-season-answer">'+(v?.img?pic({...v,name}):si?pic(si):'')+'<div><p>'+esc(display(v?.summary||v?.nature||si?.summary||''))+'</p>'+(v?.clothes?'<p><b>Одежда:</b> '+esc(display(v.clothes))+'</p>':'')+(v?.holidays?'<p><b>Праздники:</b> '+esc(display(v.holidays))+'</p>':'')+'</div></div>';}
    a+='<p class="hint">Календарное время года. Погода и изменения природы зависят от местности и года.</p>';
  }else if(id===plant){const n=Number(val('okr-part')),w=d.items.find(x=>x.name.toLowerCase()===PLANT_PARTS[n-1])||d.items[n-1];a=card(d,w);root.querySelectorAll('[data-part]').forEach(g=>g.classList.toggle('okr-selected',Number(g.dataset.part)===n));}
  else if(id===water){const n=Number(val('okr-step')),steps=d.steps||d.items; $('okr-water-picture').innerHTML=waterSvg({src:'kart/voda-shema.webp',step:n});$('okr-prev').disabled=n===0;$('okr-next').disabled=n>=steps.length;a=n?'<h3>'+esc(n+'. '+steps[n-1].name)+'</h3><p>'+esc(steps[n-1].summary)+'</p>':'<ol>'+steps.map(w=>'<li><b>'+esc(w.name)+'</b>: '+esc(w.summary)+'</li>').join('')+'</ol>';}
  else {const query=val('okr-query'),group=val('okr-group')||'',matched=poisk(d.items,query,group),item=$('okr-item'),old=Number(item.value);item.innerHTML=matched.length?matched.map(w=>opt(String(d.items.indexOf(w)),w.name)).join(''):opt('','Нет результатов');if(matched.some(w=>d.items.indexOf(w)===old))item.value=String(old);const w=matched.length?d.items[Number(item.value)]:null;
    if(id===minerals&&val('okr-compare')!==''&&w){const other=d.items[Number(val('okr-compare'))];a='<div class="okr-scroll"><table class="sheets kto-chto"><thead><tr><th>Сравнение</th><th>'+esc(w.name)+'</th><th>'+esc(other.name)+'</th></tr></thead><tbody><tr><td>Образец</td><td>'+pic(w)+'</td><td>'+pic(other)+'</td></tr>'+d.columns.map(c=>'<tr><th scope="row">'+esc(c.label)+'</th><td>'+esc(display(w.fields[c.key]))+'</td><td>'+esc(display(other.fields[c.key]))+'</td></tr>').join('')+'</tbody></table></div>';}
    else a=card(d,w);
  }
  $('okr-answer').innerHTML=a;
  }catch(e){$('okr-answer').textContent=e.message;}
 }
 if(id===season){$('okr-month').value=String(new Date().getMonth()+1);$('okr-month').addEventListener('change',()=>{$('okr-date').value='';});}
 if(id===water){$('okr-prev').addEventListener('click',()=>{play();$('okr-step').value=String(Math.max(0,Number(val('okr-step'))-1));render();});$('okr-next').addEventListener('click',()=>{play();$('okr-step').value=String(Math.min((d.steps||d.items).length,Number(val('okr-step'))+1));render();});}
 if(id===plant){function choose(e){const g=e.target.closest('[data-part]');if(g){play();$('okr-part').value=g.dataset.part;render();}}$('okr-plant-picture').addEventListener('click',choose);$('okr-plant-picture').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(e);}});}
 const train=trenazher({nachali:play,vzyat:()=>zadaniya(d,val('okr-mode')||'all',10),shag:q=>q.k?null:{pole:q.q.img?'<img class="okr-tr-img" src="kart/'+esc(q.q.img)+'" width="400" height="400" alt="Рисунок для задания">':'<p class="okr-prompt">'+esc(q.q.prompt)+'</p>',vopros:q.q.img?'Выберите название.':'Выберите верный ответ.',v:q.q.options.map((t,i)=>({t:'АБВГ'[i]+') '+esc(t),verno:t===q.q.answer,h:q.q.explanation}))},karta:q=>'<p><b>'+esc(q.answer)+'</b></p><p>'+esc(q.explanation)+'</p>',imya:q=>esc(q.prompt)+' – '+esc(q.answer)});
 for(const el of root.querySelectorAll('input,select'))if(el.id!=='okr-mode')el.addEventListener(el.tagName==='INPUT'&&el.type!=='date'?'input':'change',()=>{play();render();});$('okr-mode')?.addEventListener('change',()=>{play();train();});
 render();root.dataset.gotovo='1';if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>initOkr());else initOkr();}
