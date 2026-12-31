import { FORM,KLASSY,MASSA,chislo,obem,itogo,sostav,armatura,opalubka,smeta,F,ZNAK,ZADACHI } from './engine/beton.js';
import { materialyPdfParts } from './engine/beton-pdf.js';
import { schitaem,gotovo } from './engine/zadachka.js';
const root=document.getElementById('beton'),$=id=>document.getElementById('bn-'+id), v=id=>$(id).value;
const val=(name,value,unit='',p=3,approx=false)=>`<p>${name} ${approx?'≈':ZNAK(value,p)} <b>${F(value,p)}${unit?' '+unit:''}</b></p>`;
const table=(rows)=>`<table class="beton-table"><tbody>${rows.map(([a,b])=>`<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
const err=(e)=>`<p class="beton-error">${e.message}</p>`;
let parts=[],committed=false,Q=null,C=null,A=null,O=null,S=null,latest=null;
const fields=()=>{const type=v('shape'),f=FORM[type];$('dims').innerHTML=f[1].map(([k,name],i)=>`<label for="bn-d-${k}">${name}<input id="bn-d-${k}" value="${f[2][i]}" type="text" inputmode="decimal" maxlength="18" autocomplete="off"></label>`).join('');};
function draw(r){
 const {t,x}=r;let p='';
 const box=(xx,yy,w,h,fill='#fee7a6')=>`<rect x="${xx}" y="${yy}" width="${w}" height="${h}" fill="${fill}" stroke="#222"/>`;
 if(t==='lenta'){
   const scale=Math.min(224/x.a,108/x.b),a=x.a*scale,b=x.b*scale,w=x.w*scale,left=(300-a)/2,top=12;
   p=box(left,top,a,b)+box(left+w,top+w,a-2*w,b-2*w,'white');
   const freeX=(a-2*w-x.ny*w)/(x.ny+1),freeY=(b-2*w-x.nx*w)/(x.nx+1);
   for(let i=0;i<x.nx;i++)p+=box(left+w,top+w+freeY*(i+1)+w*i,a-2*w,w);
   for(let i=0;i<x.ny;i++)p+=box(left+w+freeX*(i+1)+w*i,top+w,w,b-2*w);
 }else if(t==='krug'||t==='kolco'){
   p='<circle cx="150" cy="67" r="53" fill="#fee7a6" stroke="#222"/>';
   if(t==='kolco')p+=`<circle cx="150" cy="67" r="${53*x.v/x.d}" fill="white" stroke="#222"/>`;
 }else if(t==='lestnica'){
   const n=x.n,step=224/n,rise=105/n;
   let d='M38 120 L38 '+(120-rise);
   for(let i=0;i<n;i++){d+=' H'+(38+(i+1)*step);if(i<n-1)d+=' V'+(120-(i+2)*rise);}d+=' V120 Z';
   p=`<path d="${d}" fill="#fee7a6" stroke="#222"/>`;
 }else{
   const aa=t==='kvadrat'?x.a:(x.a||1),bb=t==='kvadrat'?x.a:(x.b||1),k=Math.min(224/aa,105/bb);
   p=box((300-aa*k)/2,12,aa*k,bb*k);
 }
 const labels=FORM[t][1].map(([k,n])=>`<span>${n}: ${F(x[k],5)}${['n','nx','ny'].includes(k)?'':' м'}</span>`).join('');
 const dim=(k,word)=>x[k]===undefined?'':word+' '+F(x[k],4)+' м';const labelsSvg=t==='kolco'?[dim('d','Внешний диаметр'),dim('v','Внутренний диаметр')]:t==='krug'?[dim('d','Диаметр'),dim('h','Высота')]:t==='kvadrat'?[dim('a','Сторона'),dim('h','Высота')]:[dim('a',t==='lestnica'?'Ширина':'Длина'),dim('b',t==='lestnica'?'Глубина ступени':'Ширина')];
 return `<div class="beton-diagram"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160" role="img" aria-label="Схема: ${FORM[t][0]}">${p}<g font-size="10.5" text-anchor="middle" fill="#222"><text x="150" y="137">${labelsSvg[0]}</text><text x="150" y="151">${labelsSvg[1]}</text></g></svg><div class="beton-dimlabels">${labels}</div><p class="hint">Схема размеров, вид ${t==='lestnica'?'сбоку':'сверху'}.</p></div>`;
}
function activePart(){let type=v('shape');const data=Object.fromEntries(FORM[type][1].map(([k])=>[k,v('d-'+k)]));return obem(type,data,v('unit'));}
function boxes(){
 let q=null;try{
  q=activePart();Q=itogo(committed?parts:[...parts,q],v('reserve'),v('mixer'),v('wheel'));
  $('volume').innerHTML=val('Объём выбранной части',q.V,'м³')+draw(q)+val('Объём всех частей без запаса',Q.V,'м³')+`<p class="sk-itogo">К заказу ${ZNAK(Q.zakaz)} ${F(Q.zakaz)} м³</p>`+val('Масса при 2 400 кг/м³',Q.ves,'кг',1,true)+val('Миксеров (рейсов)',Q.miksery,'',0)+val('Тачек (рейсов)',Q.tachki,'',0);
  $('add').disabled=committed;$('parts').innerHTML=parts.map((p,i)=>`<li>${FORM[p.t][0]}: ${ZNAK(p.V)} ${F(p.V)} м³ <button type="button" class="btn" data-remove="${i}">Убрать</button></li>`).join('');
 }catch(e){Q=null;$('volume').innerHTML=err(e);}
 $('composition').innerHTML='';
 try{
   const vol=$('comp-own').checked?v('comp-v'):Q?.zakaz;
   C=sostav(vol,v('class'),v('cement'),v('bag'),v('bucket'),v('batch'));
   const row=(k,n)=>[n,`≈ ${F(C.mass[k],1)} кг; ≈ ${F(C.obj[k])} м³; ≈ ${F(C.vedra[k],1)} вед.`];
   $('composition').innerHTML=`<p class="sk-itogo">Цемент ≈ ${F(C.mass.cement,1)} кг (от ${C.bags} меш.)</p><p>Объём для состава ${ZNAK(C.volume)} ${F(C.volume)} м³.</p>`+table([row('pesok','Песок'),row('sheben','Щебень'),['Вода, всего','≈ '+F(C.mass.voda,1)+' л'],['Цемент, вёдра','≈ '+F(C.vedra.cement,1)],['Ц : П : Щ по массе','≈ 1 : '+F(C.ratio[1],2)+' : '+F(C.ratio[2],2)]])+table(Object.entries({cement:'Цемент',pesok:'Песок',sheben:'Щебень',voda:'Вода'}).map(([k,n])=>[n+' на замес','≈ '+F(C.zames[k],2)+' вед.']))+`<p class="hint">Ориентир: подбор делает лаборатория. Вода указана вместе с влагой заполнителей, не как доза для добавления.</p>`;
 }catch(e){C=null;$('composition').innerHTML=err(e);}
 $('field-h').hidden=v('arm-type')!=='lenta';$('field-hook').hidden=v('arm-type')!=='lenta';
 $('arm-a-label').textContent=v('arm-type')==='lenta'?'Длина участка, м':'Длина сетки, м';
 $('arm-b-label').textContent=v('arm-type')==='lenta'?'Ширина хомута по оси, м':'Ширина сетки, м';
 $('arm-rows-label').textContent=v('arm-type')==='lenta'?'Продольных стержней':'Слоёв сетки';
 try{
  A=armatura(v('arm-type'),Object.fromEntries(['a','b','h','step','rows','n','stock','lap','d','d2','hook','wire','wireD'].map(k=>[k,v('arm-'+k)])));
  $('armature').innerHTML=val('Метраж с нахлёстом',A.metres,'м',2)+val('Прутков к закупке',A.pieces,'шт.',0)+val('Масса стержней',A.kg,'кг',1,true)+val('Масса закупки',A.buyKg,'кг',1,true)+val('Точек вязки',A.ties,'',0)+val('Проволока',A.wireM,'м',1)+val('Масса проволоки',A.wireKg,'кг',2,true)+`<p class="hint">Отдельная строка или сетка. Прутки посчитаны без использования обрезков между стержнями; прямые размеры и нахлёст берите из чертежа.</p>`;
 }catch(e){A=null;$('armature').innerHTML=err(e);}
 try{
  const area=$('form-own').checked?v('area'):Q?.S;
  O=opalubka({area,len:v('board-l'),width:v('board-w'),thick:v('board-t'),reserve:v('board-r')});
  $('formwork').innerHTML=val('Площадь боковых граней',O.area,'м²')+val('Досок к закупке по площади',O.boards,'шт.',0)+val('Объём досок',O.cube,'м³')+`<p class="hint">Это минимум по суммарной площади. Раскрой, крепления и подпорки считайте отдельно.</p>`;
 }catch(e){O=null;$('formwork').innerHTML=err(e);}
 $('comp-own-input').hidden=!$('comp-own').checked;$('form-own-input').hidden=!$('form-own').checked;
 try{
  if(!Q||!A||!O||(!$('ready').checked&&!C))throw new Error('Исправьте ввод выше, чтобы составить смету.');
  const rows=$('ready').checked?[['Готовый бетон',Q.zakaz,v('p-ready')]]:[['Цемент, меш.',C.bags,v('p-c')],['Песок, т',C.mass.pesok/1000,v('p-p')],['Щебень, т',C.mass.sheben/1000,v('p-s')],['Вода, м³',C.mass.voda/1000,v('p-w')]];
  rows.push(['Арматура, кг',A.buyKg,v('p-a')],['Проволока, кг',A.wireKg,v('p-wire')],['Доски, шт.',O.boards,v('p-b')],['Доставка и прочее',1,v('p-delivery')]);S=smeta(rows);
  $('price').innerHTML=table(S.rows.map(r=>[r.name,'≈ '+F(r.sum,2)+' руб.']))+`<p class="sk-itogo">Итого ≈ ${F(S.total,2)} руб.</p>`;
  latest={Q,C,A,O,S,ready:$('ready').checked};$('pdf').disabled=false;
 }catch(e){S=null;latest=null;$('price').innerHTML=err(e);$('pdf').disabled=true;}
 $('own-mix-prices').hidden=$('ready').checked;$('ready-price').hidden=!$('ready').checked;
}
function setUnits(oldUnit,newUnit){const factor={м:1,см:.01,мм:.001};if(!oldUnit||oldUnit===newUnit)return;for(const [k] of FORM[v('shape')][1])if(!['n','nx','ny'].includes(k)){const l=$('d-'+k);try{l.value=F(chislo(l.value,.000001,1000000)*factor[oldUnit]/factor[newUnit],8);}catch{}}}
const trainer=()=>{let idx=0,right=0,total=0,answered=false;const render=()=>{$('q').textContent=ZADACHI[idx].q+' Ответ в м³.';$('q-answer').value='';$('feedback').textContent='';$('q-score').textContent='Решено верно: '+right+' из '+total;answered=false;};
 $('q-form').addEventListener('submit',e=>{e.preventDefault();schitaem('beton');try{const a=chislo(v('q-answer'),0,1e7),z=ZADACHI[idx],ok=Math.abs(a-z.V)<1e-8;if(!answered){total++;if(ok)right++;answered=true;}$('feedback').textContent=(ok?'Верно! ':'Не совсем. ')+z.formula+' '+ZNAK(z.V,5)+' '+F(z.V,5)+' м³.';$('q-score').textContent='Решено верно: '+right+' из '+total;}catch(e){$('feedback').textContent=e.message;}});
 $('q-next').addEventListener('click',()=>{idx=(idx+1)%ZADACHI.length;render();});render();
};
function report(){
 const q=latest;if(!q)return [];const rows=[
  'Объём без запаса '+ZNAK(q.Q.V,3)+' '+F(q.Q.V,3)+' куб. м', 'К заказу ≈ '+F(q.Q.zakaz,3)+' куб. м', 'Масса смеси ≈ '+F(q.Q.ves,1)+' кг',
  'Рейсов миксера = '+q.Q.miksery,'Рейсов тачки = '+q.Q.tachki
 ];
 if(!q.ready&&q.C){rows.push('Объём для состава '+ZNAK(q.C.volume)+' '+F(q.C.volume)+' куб. м','Цемент ≈ '+F(q.C.mass.cement,1)+' кг, мешков к закупке = '+q.C.bags,'Песок ≈ '+F(q.C.mass.pesok,1)+' кг','Щебень ≈ '+F(q.C.mass.sheben,1)+' кг','Вода, всего ≈ '+F(q.C.mass.voda,1)+' л');}
 rows.push('Арматура, длина с нахлёстом ≈ '+F(q.A.metres,2)+' м','Прутки к закупке = '+q.A.pieces,'Арматура, масса закупки ≈ '+F(q.A.buyKg,1)+' кг','Проволока ≈ '+F(q.A.wireKg,2)+' кг','Опалубка: досок = '+q.O.boards+', объём ≈ '+F(q.O.cube,3)+' куб. м');
 rows.push(...q.S.rows.map(r=>r.name+': ≈ '+F(r.sum,2)+' руб.'),'Итого ≈ '+F(q.S.total,2)+' руб.');
 return materialyPdfParts('Список материалов',rows,['Справочная смета по введённым размерам и ценам.','Состав бетона определяет лаборатория.']);
}
async function download(){
 if(!latest)return;const b=$('pdf'),st=$('pdf-status');b.disabled=true;st.textContent='Готовим файл…';
 try{
  const pages=report(),[{shrift},{savePdf},{listyPdf}]=await Promise.all([import('./engine/holst.js'),import('./save-pdf.js'),import('./engine/list-pdf.js')]);
  const fonts=(await Promise.all([shrift('Regular'),shrift('Bold')])).map(x=>new Uint8Array(x));
  let bytes;try{bytes=await listyPdf(pages,fonts,'Список материалов');}catch{
 const [{holst},{PDFDocument}]=await Promise.all([import('./engine/holst.js'),import('../vendor/pdf-lib.esm.min.js')]);const doc=await PDFDocument.create(),k=72/25.4;
 for(const page of pages){const canvas=await holst(page,{okno:[0,0,210,297],k:200/25.4,vid:q=>({vnutri:q.c||'#222222'}),fon:'#fff'});try{const blob=await new Promise((res,rej)=>canvas.toBlob(x=>x?res(x):rej(Error('PDF')),'image/png')); const image=await doc.embedPng(new Uint8Array(await blob.arrayBuffer()));doc.addPage([210*k,297*k]).drawImage(image,{x:0,y:0,width:210*k,height:297*k});}finally{canvas.width=canvas.height=1;}}bytes=await doc.save();
 }savePdf(bytes,'beton-materialy.pdf',b);st.textContent='Файл готов.';
 }catch(e){st.textContent='Не удалось собрать PDF. Попробуйте ещё раз.';}finally{b.disabled=!latest;}
}
let oldUnit=v('unit');
fields();trainer();boxes();
root.addEventListener('input',e=>{if(e.target.closest('#bn-q-form'))return;schitaem('beton');if(e.target.id.startsWith('bn-d-')||e.target===$('shape'))committed=false;if(e.target===$('shape')){const old=v('unit');fields();setUnits('м',old);}if(e.target===$('unit')){setUnits(oldUnit,v('unit'));oldUnit=v('unit');}boxes();});
$('add').addEventListener('click',()=>{try{if(committed)return;parts.push(activePart());committed=true;$('parts-status').textContent='Часть добавлена. Теперь задайте размеры следующей части.';boxes();}catch(e){$('parts-status').textContent=e.message;}});
$('clear').addEventListener('click',()=>{parts=[];committed=false;$('parts-status').textContent='Список очищен.';boxes();});
$('parts').addEventListener('click',e=>{const k=e.target.closest('[data-remove]');if(k){parts.splice(+k.dataset.remove,1);if(!parts.length)committed=false;boxes();}});
$('pdf').addEventListener('click',download);
gotovo('beton');
