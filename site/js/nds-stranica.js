import {STAVKI,calc,kopeiki,summa,formula,propis,partiya} from './engine/nds.js';
import {raschetListy} from './engine/nds-list.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels=[['net','Сумма без НДС'],['tax','НДС'],['gross','Сумма с НДС']];
const lines=r=>labels.map(([k,v])=>v+': '+summa(r[k])+' руб.');
const totals=r=>labels.map(([k,v])=>'<p class="nds-total"><span>'+v+'</span><strong>'+summa(r[k])+' руб.</strong></p>').join('');
const options=()=>STAVKI.map(s=>'<option value="'+s+'">'+s+' %</option>').join('')+'<option value="own">Своя</option>';
async function makePdf(pages){
 const {shrift,holst}=await import('./engine/holst.js');
 try {const {listyPdf}=await import('./engine/list-pdf.js');return await listyPdf(pages,await Promise.all([shrift('Regular'),shrift('Bold')]),'Расчёт НДС');}
 catch {const {PDFDocument}=await import('../vendor/pdf-lib.esm.min.js');const doc=await PDFDocument.create(),k=72/25.4;doc.setTitle('Расчёт НДС');for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF')),'image/png'));const image=await doc.embedPng(await blob.arrayBuffer());doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}return doc.save();}
}
export async function zapusk(){
 const root=document.getElementById('nds');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');root.classList.add('ym-hide-content');const f=k=>root.querySelector('#nd-'+k);
 let mode='plus',rate='22',copy='',snapshot=null,rowId=0;
 function update(){
  try{const r=calc(f('sum').value,rate==='own'?f('rate-own').value:rate,mode),form=formula(r,kopeiki(f('sum').value),mode);f('result').innerHTML=totals(r)+'<p>'+esc(form)+'</p><p><b>Сумма с НДС прописью:</b> '+esc(propis(r.gross))+'</p>';copy=lines(r).concat(form,propis(r.gross)).join('\n');f('copy').disabled=false;}
  catch(e){f('result').textContent=e.message;copy='';f('copy').disabled=true;}
 }
 root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;root.querySelectorAll('[data-mode]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));schitaem('nds');update();}));
 root.querySelectorAll('[data-rate]').forEach(b=>b.addEventListener('click',()=>{rate=b.dataset.rate;root.querySelectorAll('[data-rate]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));f('own-label').hidden=rate!=='own';schitaem('nds');update();}));
 for(const id of ['sum','rate-own'])f(id).addEventListener('input',()=>{schitaem('nds');update();});
 f('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copy);f('note').textContent='Скопировано.';}catch{f('note').textContent='Выделите результат и скопируйте вручную.';}});
 function party(){
  const rows=Array.from(f('rows').querySelectorAll('tr')).map(tr=>({name:tr.querySelector('[data-name]').value,price:tr.querySelector('[data-price]').value,qty:tr.querySelector('[data-qty]').value,rate:tr.querySelector('[data-rate-row]').value==='own'?tr.querySelector('[data-own]').value:tr.querySelector('[data-rate-row]').value})).filter(r=>r.price.trim()||r.name.trim());
  try{snapshot=partiya(rows,f('price-mode').value);if(!rows.length)throw Error('Добавьте товар.');f('party-result').innerHTML=totals(snapshot);f('pdf').disabled=false;}catch(e){snapshot=null;f('party-result').textContent=e.message;f('pdf').disabled=true;}
  f('add').disabled=f('rows').children.length>=15;
 }
 function add(name='',price='',qty='1'){
  if(f('rows').children.length>=15)return;const id=++rowId,tr=document.createElement('tr');tr.innerHTML='<td><label>Название<input aria-label="Название товара" maxlength="60" data-name value="'+esc(name)+'"></label></td><td><label>Цена, руб.<input aria-label="Цена товара" maxlength="18" inputmode="decimal" data-price value="'+esc(price)+'"></label></td><td><label>Количество<input aria-label="Количество товара" maxlength="12" inputmode="decimal" data-qty value="'+esc(qty)+'"></label></td><td><label>Ставка<select aria-label="Ставка НДС" data-rate-row>'+options()+'</select></label><label hidden>Своя ставка<input data-own aria-label="Своя ставка НДС" inputmode="decimal" maxlength="8" value="22"></label></td><td><button type="button" data-remove class="btn" aria-label="Удалить товар '+id+'">Удалить</button></td>';f('rows').append(tr);party();
 }
 f('add').addEventListener('click',()=>{add();schitaem('nds');});f('rows').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b){b.closest('tr').remove();party();schitaem('nds');}});
 f('rows').addEventListener('input',e=>{if(e.target.matches('[data-rate-row]'))e.target.closest('td').querySelector('[data-own]').parentElement.hidden=e.target.value!=='own';party();schitaem('nds');});
 f('price-mode').addEventListener('change',()=>{party();schitaem('nds');});
 f('pdf').addEventListener('click',async()=>{if(!snapshot)return;f('pdf').disabled=true;try{const pages=raschetListy(snapshot,f('price-mode').value),{savePdf}=await import('./save-pdf.js');await savePdf(await makePdf(pages),'raschet-nds.pdf',f('pdf'));f('pdf-note').textContent='';}catch{f('pdf-note').textContent='Не получилось собрать лист. Попробуйте ещё раз.';}finally{party();}});
 update();add('Тетради','100','5');gotovo('nds');
}
if(typeof document!=='undefined')zapusk();
