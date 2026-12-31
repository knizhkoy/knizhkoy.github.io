import {RAMKI,POLYA,LISTY,FON,podpisy,nastroyki,kartinka} from './engine/portfolio.js';
import {listyPortfolio,svgPortfolio} from './engine/portfolio-list.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const option=(v,n)=>'<option value="'+v+'">'+n+'</option>';
const imgURL=id=>new URL('../shablony/portfolio-uchenika/'+kartinka(id),import.meta.url).href;
export function zapusk(root=document.querySelector('#portfolio')){
 if(!root||root.dataset.gotovo)return;
 root.innerHTML='<div class="sostav-vybor portf-grid"><label>Рамка<select id="portf-ramka">'+RAMKI.map(r=>option(r.id,r.n)).join('')+'</select></label><label>Для кого<select id="portf-vid">'+option('uchenik','Ученик')+option('doshkolnik','Дошкольник')+'</select></label></div><p id="portf-itog" class="sostav-otvet" aria-live="polite"></p><p class="hint">Все поля ниже можно оставить пустыми.</p><div class="sostav-vybor portf-grid">'+POLYA.map((k,i)=>'<label><span id="portf-label-'+k+'">'+podpisy('uchenik')[i]+'</span><input type="text" id="portf-'+k+'" maxlength="40" autocomplete="off"></label>').join('')+'</div><div class="sostav-otvet"><label for="portf-list">Посмотреть лист</label><select id="portf-list">'+LISTY.map((n,i)=>option(i,n)).join('')+'</select><div class="portf-preview" id="portf-preview"></div><div class="sostav-knopki"><button type="button" id="portf-pdf" class="btn primary">Скачать PDF (12 листов)</button></div><p class="hint" id="portf-status" role="status"></p></div>';
 const find=k=>root.querySelector('#portf-'+k);
 const inputs=POLYA.map(find);
 const settings=()=>({ramka:find('ramka').value,vid:find('vid').value,...Object.fromEntries(POLYA.map((k,i)=>[k,inputs[i].value]))});
 let sent=false;
 const update=()=>{
   const s=settings(),n=nastroyki(s);
   podpisy(n.vid).forEach((v,i)=>{find('label-'+POLYA[i]).textContent=v;});
   const title=n.vid==='doshkolnik'?'Портфолио дошкольника':'Портфолио ученика';
   find('itog').textContent=title+' · '+n.ramka.n+' · 12 листов'+(n.data.imya?' · '+n.data.imya:'');
   const idx=Number(find('list').value);
   find('preview').innerHTML=svgPortfolio(listyPortfolio(s)[idx],n.ramka.id,kartinka(n.ramka.id)?esc(imgURL(n.ramka.id)):'');
 };
 const change=()=>{if(!sent){sent=true;import('./stats.js').then(({goal})=>goal('play',{igra:'portfolio'})).catch(()=>{});}update();};
 root.addEventListener('input',change);root.addEventListener('change',change);
 // Нет отправки личных данных: PDF создаётся в браузере из локальных полей.
 find('pdf').addEventListener('click',async()=>{
  const b=find('pdf'),st=find('status'); b.disabled=true;st.textContent='Готовим файл…';
  try{
   const s=settings(),n=nastroyki(s),parts=listyPortfolio(s);
   const [{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);
   const fony={};
   if(kartinka(n.ramka.id)){
    const resp=await fetch(imgURL(n.ramka.id));if(!resp.ok)throw new Error('рамка');
    const jpg=await resp.arrayBuffer();parts.forEach((_,i)=>fony[i]={jpg,...FON});
   }
   const bytes=await listyPdf(parts,await Promise.all([shrift('Regular'),shrift('Bold')]),'Портфолио',fony);
   await savePdf(bytes,'portfolio.pdf',root);st.textContent='Файл готов.';
  }catch(e){st.textContent='Не удалось создать файл. Попробуйте ещё раз или скачайте готовый набор ниже.';}
  finally{b.disabled=false;}
 });
 update();root.dataset.gotovo='1';
}
if(typeof document!=='undefined')zapusk();
