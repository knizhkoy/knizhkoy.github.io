import {encode,geometry,labelSVG,labelTexts,gridPlan,GRIDS,labelList,paginate,mmNumber,pngDpi,NAMES} from './engine/shtrih.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {savePdf} from './save-pdf.js';
const $=id=>document.getElementById('sh-'+id),root=document.getElementById('shtrih'),value=k=>$(k).value;
const f=n=>String(Math.round(n*100)/100).replace('.',',');
const options=(caption=value('caption'))=>({module:value('module'),scale:value('scale'),height:value('height'),show:$('digits').checked,caption:caption.trim()});
let now=null;
function fit(g,w,h){if(g.w>w+1e-7||g.h>h+1e-7)throw Error('Код '+f(g.w)+' × '+f(g.h)+' мм не помещается на этикетку '+f(w)+' × '+f(h)+' мм. Уменьшите масштаб или высоту, либо выберите этикетку крупнее.');}
function grid(){
 if(value('grid')!=='custom')return gridPlan(GRIDS[value('grid')]);
 const s={};for(const k of ['cols','rows','left','right','top','bottom','gapX','gapY','width','height'])s[k]=value('grid-'+k);
 return gridPlan(s);
}
function getItems(g){
 if(value('fill')==='list')return labelList(value('list'),value('type')).map(item=>({...item,g:geometry(item.code,options(item.caption))}));
 const start=mmNumber(value('start'),'Первая этикетка',1,g.count);
 if(!Number.isInteger(start))throw Error('Номер этикетки должен быть целым.');
 if(!now)throw Error('Сначала исправьте штрихкод.');
 return Array.from({length:g.count-start+1},()=>({code:now.code,caption:now.caption,g:now}));
}
function refreshLabels(){
 $('custom').hidden=value('grid')!=='custom';$('listbox').hidden=value('fill')!=='list';
 try{
  const g=grid(),items=getItems(g);items.forEach((item,i)=>{try{fit(item.g,g.w,g.h);}catch(e){throw Error((value('fill')==='list'?'Строка '+(i+1)+': ':'')+e.message);}});
  const pages=paginate(g,items,value('start'));$('label-result').textContent='Этикеток: '+items.length+', листов А4: '+pages.length+', размер '+f(g.w)+' × '+f(g.h)+' мм';$('label-pdf').disabled=false;
 }catch(e){$('label-result').textContent=e.message;$('label-pdf').disabled=true;}
 if(now){try{const [w,h]=value('thermal').split('x').map(Number);fit(now,w,h);$('thermal-result').textContent='Этикетка '+w+' × '+h+' мм.';$('thermal-pdf').disabled=false;}catch(e){$('thermal-result').textContent=e.message;$('thermal-pdf').disabled=true;}}else{$('thermal-result').textContent='Сначала исправьте штрихкод.';$('thermal-pdf').disabled=true;}
}
function refresh(){
 try{
  const code=encode(value('type'),value('data'));now=geometry(code,options());$('preview').innerHTML=labelSVG(now);
  $('result').textContent=NAMES[code.type]+': '+code.value+' · '+f(now.w)+' × '+f(now.h)+' мм.';
  const warnings=[];if(['ean13','ean8','upca'].includes(code.type)&&(now.x<.264-1e-7||now.x>.66+1e-7))warnings.push('Для обычной розницы ширина узкого штриха EAN/UPC – 0,264–0,66 мм.');
  if(['ean13','upca'].includes(code.type)&&now.barHeight<22.85*now.x/.33)warnings.push('Для обычной розницы увеличьте высоту полос.');
  if(code.type==='itf14'&&now.x<.495)warnings.push('Для печати ITF-14 на коробке обычно нужны более широкие полосы. Сверьте требования к упаковке.');
  $('warning').textContent=warnings.join(' ');const dpi=Number(value('dpi')),r=geometry(code,options(),dpi);$('png-result').textContent='PNG: '+dpi+' dpi, узкая полоса '+Math.round(r.x/r.unit)+' пикс. (≈ '+f(r.x)+' мм).';
 }catch(e){now=null;$('result').textContent=e.message;$('preview').replaceChildren();$('warning').textContent='';$('png-result').textContent='';}
 for(const k of ['png','svg','pdf'])$(k).disabled=!now;refreshLabels();
}
function save(data,type,name){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.className='ym-hide-content';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function drawCanvas(g,dpi){
 const scale=dpi/25.4,canvas=document.createElement('canvas');canvas.width=Math.round(g.w*scale);canvas.height=Math.ceil(g.h*scale);
 if(canvas.width>15000||canvas.height>15000||canvas.width*canvas.height>40000000)throw Error('PNG слишком велик. Уменьшите размер или выберите SVG.');
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';
 for(const b of g.bars)ctx.fillRect(Math.round(b.x*g.x*scale),Math.round((g.top+g.bearer)*scale),Math.round(b.n*g.x*scale),Math.round((g.barHeight+(b.guard?g.ext:0))*scale));
 if(g.bearer){ctx.fillRect(0,Math.round(g.top*scale),canvas.width,Math.ceil(g.bearer*scale));ctx.fillRect(0,Math.round((g.top+g.bearer+g.barHeight)*scale),canvas.width,Math.ceil(g.bearer*scale));}
 ctx.textAlign='center';ctx.textBaseline='alphabetic';for(const t of labelTexts(g)){let px=Math.min(t.size*scale,(g.w-2)*scale/(Math.max(1,[...t.text].length)*.65));ctx.font=px+'px monospace';const w=ctx.measureText(t.text).width;if(w>canvas.width-2*scale){px*=((canvas.width-2*scale)/w);ctx.font=px+'px monospace';}ctx.fillText(t.text,t.x*scale,t.y*scale);}
 return canvas;
}
$('png').addEventListener('click',async()=>{
 if(!now)return;try{const dpi=+value('dpi'),g=geometry(now.code,options(),dpi),canvas=drawCanvas(g,dpi),blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Не удалось создать PNG.');save(pngDpi(await blob.arrayBuffer(),dpi),'image/png','shtrihkod-'+dpi+'.png');}catch(e){$('warning').textContent=e.message;}
});
$('svg').addEventListener('click',()=>{if(now)save(labelSVG(now),'image/svg+xml','shtrihkod.svg');});
async function pdfDraw(pages,w,h,isGrid=false){
 const {PDFDocument,rgb}=await import('../vendor/pdf-lib.esm.min.js');const doc=await PDFDocument.create();doc.setTitle('Штрихкод');const mm=72/25.4,black=rgb(0,0,0);
 for(const items of pages){const page=doc.addPage([w*mm,h*mm]);for(const item of items){const {g}=item,xx=item.x,yy=item.y;const rect=(x,y,ww,hh)=>page.drawRectangle({x:(xx+x)*mm,y:(h-yy-y-hh)*mm,width:ww*mm,height:hh*mm,color:black});
   for(const b of g.bars)rect(b.x*g.x,g.top+g.bearer,b.n*g.x,g.barHeight+(b.guard?g.ext:0));
   if(g.bearer){rect(0,g.top,g.w,g.bearer);rect(0,g.top+g.bearer+g.barHeight,g.w,g.bearer);}
   // Подписи печатаются отдельными PNG-полосками: кириллица не зависит от шрифта PDF.
   for(const t of labelTexts(g)){
    const scale=600/25.4,cv=document.createElement('canvas');const sw=Math.min(g.w-1,Math.max(t.size,t.text.length*t.size*.68)),sh=t.size*1.4;
    cv.width=Math.max(1,Math.ceil(sw*scale));cv.height=Math.ceil(sh*scale);const ctx=cv.getContext('2d');ctx.fillStyle='black';ctx.textAlign='center';ctx.textBaseline='alphabetic';let size=t.size*scale;ctx.font=size+'px monospace';const measured=ctx.measureText(t.text).width;if(measured>cv.width){size*=cv.width/measured;ctx.font=size+'px monospace';}
    ctx.fillText(t.text,cv.width/2,sh*scale*.8);const img=await doc.embedPng(cv.toDataURL('image/png'));
    page.drawImage(img,{x:(xx+t.x-sw/2)*mm,y:(h-yy-t.y-sh*.2)*mm,width:sw*mm,height:sh*mm});
   }
   if(isGrid){page.drawRectangle({x:item.cellX*mm,y:(h-item.cellY-item.cellH)*mm,width:item.cellW*mm,height:item.cellH*mm,borderColor:rgb(.77,.77,.77),borderWidth:.25});}
 }}
 return doc.save();
}
async function exportPDF(k,fn){const btn=$(k),status=k==='pdf'?$('warning'):k==='label-pdf'?$('label-result'):$('thermal-result');btn.disabled=true;try{savePdf(await fn(),'shtrihkod-'+(k==='label-pdf'?'a4':k==='thermal-pdf'?'etiketka':'odin')+'.pdf',btn);}catch(e){status.textContent=e.message;return;}finally{btn.disabled=false;}}
$('pdf').addEventListener('click',()=>{if(now){const g=now;exportPDF('pdf',()=>pdfDraw([[{g,x:0,y:0}]],g.w,g.h));}});
$('label-pdf').addEventListener('click',()=>exportPDF('label-pdf',()=>{const g=grid(),items=getItems(g);items.forEach(item=>fit(item.g,g.w,g.h));const p=paginate(g,items,value('start')).map(page=>page.map(item=>({...item,cellX:item.x,cellY:item.y,cellW:g.w,cellH:g.h,x:item.x+(g.w-item.g.w)/2,y:item.y+(g.h-item.g.h)/2})));return pdfDraw(p,210,297,true);}));
$('thermal-pdf').addEventListener('click',()=>{if(now){const g=now,[w,h]=value('thermal').split('x').map(Number);exportPDF('thermal-pdf',()=>{fit(g,w,h);return pdfDraw([[{g,x:(w-g.w)/2,y:(h-g.h)/2}]],w,h);});}});
const samples={ean13:'460123456789',ean8:'1234567',upca:'01234567890',code128:'AB12345678',code39:'AB-123',itf14:'1460123456789'};
$('type').addEventListener('change',()=>{if(value('data')===samples[$('type').dataset.previous]||!value('data'))$('data').value=samples[value('type')];$('type').dataset.previous=value('type');$('module').value=value('type')==='itf14'?'0,495':'0,33';schitaem('shtrih');refresh();});
root.addEventListener('input',e=>{if(e.target===$('type'))return;schitaem('shtrih');refresh();});
$('type').dataset.previous=value('type');refresh();gotovo('shtrih');
