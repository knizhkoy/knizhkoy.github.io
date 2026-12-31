// Все данные QR остаются на устройстве.
import {encodeQR,dataText,contrast,qrSvg,printLayout} from './engine/qr.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {savePdf,savePng} from './save-pdf.js';
const $=id=>document.getElementById('qr-'+id), root=document.getElementById('qr');
const fields=['text','ssid','password','security','hidden','phone','email','subject','name','vphone','vemail','type','level','size','color','caption'];
let current=null;
function canvasFor(q,color,w,caption){
 const n=q.size+8,k=Math.max(1,Math.round(w/n)),side=k*n,c=document.createElement('canvas');
 c.width=side;c.height=side+(caption?6*k:0);
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=color;
 q.matrix.forEach((row,y)=>row.forEach((b,x)=>{if(b)ctx.fillRect((x+4)*k,(y+4)*k,k,k);}));
 if(caption){ctx.fillStyle='#222';ctx.textAlign='center';ctx.textBaseline='middle';let size=Math.round(k*3.2);ctx.font=size+'px sans-serif';const t=ctx.measureText(caption).width;if(t>side-4*k){size=Math.max(1,Math.floor(size*(side-4*k)/t));ctx.font=size+'px sans-serif';}ctx.fillText(caption,side/2,side+3*k);}
 return c;
}
function refresh(){
 const type=$('type').value;
 root.querySelectorAll('[data-qr-kind]').forEach(el=>{el.hidden=el.dataset.qrKind!==type;});
 $('wifi-password').hidden=$('security').value==='nopass';
 const o={};fields.forEach(k=>{const e=$(k);o[k]=e.type==='checkbox'?e.checked:e.value;});if(type==='vcard'){o.phone=o.vphone;o.email=o.vemail;}
 current=null;
 try{
  if(contrast(o.color)<4.5)throw Error('Цвет слишком светлый. Выберите более тёмный цвет.');
  const q=encodeQR(dataText(type,o),o.level), caption=o.caption.trim(),side=(q.size+8)*Math.max(1,Math.round(+o.size/(q.size+8)));
  current={q,color:o.color,caption,side};
  $('preview').innerHTML=qrSvg(q,o.color,caption,side);
  $('result').textContent='Готово. Версия '+q.version+' · '+q.size+' × '+q.size+' клеток · '+side+' пикс.';
 }catch(e){$('preview').replaceChildren();$('result').textContent=e.message;}
 root.querySelectorAll('[data-qr-save]').forEach(b=>b.disabled=!current);
 updatePrint();
}
function updatePrint(){
 if(!current){$('printstatus').textContent='';$('pdf').disabled=true;return;}
 try{const p=printLayout(+$('copies').value,current.q.size,Boolean(current.caption));$('printstatus').textContent='Код с белым полем: '+Math.floor(p.side)+' мм.';$('pdf').disabled=false;}
 catch(e){$('printstatus').textContent=e.message;$('pdf').disabled=true;}
}
function download(data,name,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.className='ym-hide-content';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
$('png').addEventListener('click',()=>{if(current){const {q,color,side,caption}=current;savePng(canvasFor(q,color,side,caption),'qr-kod.png');}});
$('svg').addEventListener('click',()=>{if(current){const {q,color,side,caption}=current;download(qrSvg(q,color,caption,side),'qr-kod.svg','image/svg+xml');}});
$('pdf').addEventListener('click',async()=>{
 if(!current)return;const {q,color,caption}=current, count=+$('copies').value, p=printLayout(count,q.size,Boolean(caption));
 $('pdf').disabled=true;$('printstatus').textContent='Собираем лист…';
 try{
  const {PDFDocument,rgb}=await import('../vendor/pdf-lib.esm.min.js');
  const doc=await PDFDocument.create();doc.setTitle('QR-код');const mm=72/25.4,page=doc.addPage([210*mm,297*mm]);
  // Один и тот же PNG используется многократно. Не менее 10 пикселей на клетку.
  const imageCanvas=canvasFor(q,color,(q.size+8)*10,caption);
  const png=await doc.embedPng(imageCanvas.toDataURL('image/png'));
  const imgHeight=p.side*imageCanvas.height/imageCanvas.width;
  for(let y=0;y<p.rows;y++)for(let x=0;x<p.cols;x++){
   const left=12+x*p.w+(p.w-p.side)/2,top=12+y*p.h+(p.h-imgHeight)/2;
   page.drawImage(png,{x:left*mm,y:(297-top-imgHeight)*mm,width:p.side*mm,height:imgHeight*mm});
  }
  for(let i=1;i<p.cols;i++)page.drawLine({start:{x:(12+i*p.w)*mm,y:12*mm},end:{x:(12+i*p.w)*mm,y:285*mm},thickness:.4,color:rgb(.65,.65,.65),dashArray:[3,3]});
  for(let i=1;i<p.rows;i++)page.drawLine({start:{x:12*mm,y:(285-i*p.h)*mm},end:{x:198*mm,y:(285-i*p.h)*mm},thickness:.4,color:rgb(.65,.65,.65),dashArray:[3,3]});
  savePdf(await doc.save(),'qr-kod-a4.pdf',$('pdf'));
  updatePrint();
 }catch(e){$('printstatus').textContent='Не удалось собрать PDF. Попробуйте скачать PNG или SVG.';$('pdf').disabled=!current;}
});
fields.forEach(k=>$(k).addEventListener('input',()=>{schitaem('qr');refresh();}));$('copies').addEventListener('change',updatePrint);
refresh();gotovo('qr');
