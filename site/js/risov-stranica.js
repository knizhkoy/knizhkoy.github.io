// Все изображения остаются на устройстве. Три растровых слоя и предпросмотр жеста.
import {W,H,PALETTE,History,fill,rgba,hex,delta,applyDelta,copies,width,star,maySave,picturePdf} from './engine/risov.js';
import {STARTERS,STEPS} from './engine/risov-slova.js';
import {PDFDocument} from '../vendor/pdf-lib.esm.min.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id), root=$('risov'), canvas=$('ri-canvas'), view=$('ri-view');
const surface=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
const contexts=c=>c.getContext('2d',{willReadFrequently:true});
const screen=contexts(canvas),layers=Array.from({length:3},surface),ctx=layers.map(contexts),preview=surface(),pc=contexts(preview);
const history=new History(),visible=[true,true,true];
let selected=1,tool='pencil',color='#151515',size=8,background='white',paper='#fff7d6',rays=0,starter=0,lesson=0,step=0,mode='free';
let gesture=null,tap=null,penId=null,pinch=null,touches=new Map(),zoom=1,pan={x:0,y:0},frame=0,saveTimer=0,saveGeneration=0,saving=false,dirty=false,ready=false,kid=false;
const status=s=>{$('ri-status').textContent=s;};
function reset(g){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.setLineDash([]);g.lineCap='round';g.lineJoin='round';g.clearRect(0,0,W,H);}
function base(g){
 g.fillStyle=visible[0]&&background==='color'?paper:'#ffffff';g.fillRect(0,0,W,H);
 if(visible[0]&&(background==='grid'||background==='lines')){
  g.strokeStyle='#c4d6e8';g.lineWidth=1;g.beginPath();
  for(let y=24;y<H;y+=24){g.moveTo(0,y+.5);g.lineTo(W,y+.5);}
  if(background==='grid')for(let x=24;x<W;x+=24){g.moveTo(x+.5,0);g.lineTo(x+.5,H);}
  g.stroke();
 }
}
function drawGuide(g,paths){g.save();g.translate((W-H*.84)/2,H*.08);g.scale(H*.0084,H*.0084);g.strokeStyle='#8190a3';g.globalAlpha=.67;g.lineWidth=1.2;g.lineCap='round';g.lineJoin='round';for(const p of paths)g.stroke(new Path2D(p));g.restore();}
function guides(g){if(mode==='starter')drawGuide(g,[STARTERS[starter]]);if(mode==='steps')drawGuide(g,STEPS[lesson][1].slice(0,step+1));}
function paint(g,pts,style){
 const a=pts[0],b=pts[pts.length-1],t=style.tool,s=style.size,c=style.color;
 g.save();g.strokeStyle=g.fillStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=s;
 if(t==='text'){g.font=String(Math.max(12,s*2))+'px '+getComputedStyle(document.body).fontFamily;g.fillText(style.text,a.x,a.y);g.restore();return;}
 if(['line','rect','oval','star'].includes(t)){
   g.beginPath();if(t==='line'){g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);}
   if(t==='rect')g.rect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(a.x-b.x),Math.abs(a.y-b.y));
   if(t==='oval')g.ellipse((a.x+b.x)/2,(a.y+b.y)/2,Math.max(.01,Math.abs(a.x-b.x)/2),Math.max(.01,Math.abs(a.y-b.y)/2),0,0,2*Math.PI);
   if(t==='star'){star(a,b).forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();}
   g.stroke();g.restore();return;
 }
 if(t==='erase'){g.globalCompositeOperation='destination-out';g.strokeStyle=g.fillStyle='#000';}
 if(t==='marker')g.globalAlpha=.58;
 if(t==='water'){g.globalAlpha=.23;}
 if(t==='chalk'){g.globalAlpha=.70;g.setLineDash([Math.max(1,s*.27),Math.max(1,s*.13)]);}
 const dot=p=>{g.beginPath();g.arc(p.x,p.y,Math.max(.5,width(s,p.pressure,p.pen)/2),0,2*Math.PI);g.fill();};
 if(t==='spray'){
   let seed=631;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   g.globalAlpha=.65;const spray=p=>{const r=width(s,p.pressure,p.pen)*.65;for(let i=0;i<Math.max(8,s*.65);i++){const a=random()*Math.PI*2,d=Math.sqrt(random())*r;g.beginPath();g.arc(p.x+d*Math.cos(a),p.y+d*Math.sin(a),Math.max(.55,s*.026)*(.4+random()),0,Math.PI*2);g.fill();}};
   spray(a);for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/Math.max(1,s*.15)));for(let j=1;j<=n;j++){const f=j/n;spray({...q,x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f});}}
 }else if(pts.length===1||Math.hypot(b.x-a.x,b.y-a.y)<.01&&pts.every(p=>p.x===a.x&&p.y===a.y))dot(a);
 else if(pts.some(p=>p.pen)||t==='pen'){
   let prev=a;for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],mid={x:(p.x+q.x)/2,y:(p.y+q.y)/2};g.lineWidth=width(s,((p.pressure+q.pressure)/2)*(t==='pen'?.86:1),p.pen||t==='pen');g.beginPath();g.moveTo(prev.x,prev.y);g.quadraticCurveTo(p.x,p.y,mid.x,mid.y);g.stroke();prev=mid;if(i===pts.length-1){g.beginPath();g.moveTo(prev.x,prev.y);g.lineTo(q.x,q.y);g.stroke();}}
 }else{
   g.beginPath();g.moveTo(a.x,a.y);for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i];g.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);}g.lineTo(b.x,b.y);g.stroke();
 }
 g.restore();
}
function strokePreview(z){
 reset(pc);pc.drawImage(layers[z.layer],0,0);const n=z.rays||1;
 pc.save();if(z.rays){pc.beginPath();pc.arc(W/2,H/2,Math.min(W,H)/2,0,2*Math.PI);pc.clip();}
 for(let i=0;i<n;i++){pc.save();pc.translate(W/2,H/2);pc.rotate(2*Math.PI*i/n);pc.translate(-W/2,-H/2);paint(pc,z.pts,z.style);pc.restore();}pc.restore();
}
function composite(g,active){reset(g);base(g);for(const i of [0,2,1])if(visible[i]){
  if(i===2)guides(g);
  g.drawImage(active&&active.layer===i?preview:layers[i],0,0);
 }}
function fit(){if(root.classList.contains('risov-full')){const k=Math.min(view.clientWidth/W,view.clientHeight/H);canvas.style.width=Math.max(1,W*k)+'px';canvas.style.height=Math.max(1,H*k)+'px';}else{canvas.style.width='';canvas.style.height='';}}
function render(){frame=0;fit();if(gesture)strokePreview(gesture);composite(screen,gesture);canvas.style.transform='translate('+pan.x+'px,'+pan.y+'px) scale('+zoom+')';}
function request(){if(!frame)frame=requestAnimationFrame(render);}
function setColor(v){color=v;$('ri-color').value=v;root.querySelectorAll('[data-ricolor]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.ricolor===v)));}
function setTool(v){tool=v;$('ri-tool').value=v;$('ri-text-wrap').hidden=v!=='text';}
function sync(){ $('ri-undo').disabled=!history.past.length;$('ri-redo').disabled=!history.future.length;$('ri-small-undo').disabled=!history.past.length;$('ri-layer').value=String(selected);$('ri-prev').hidden=mode!=='steps';$('ri-next').hidden=mode!=='steps';$('ri-prev').disabled=step===0;$('ri-next').disabled=step===3;$('ri-sym').value=String(rays||2);$('ri-starter').value=String(starter);$('ri-lesson').value=String(lesson);$('ri-layer0').checked=visible[0];$('ri-layer1').checked=visible[1];$('ri-layer2').checked=visible[2];$('ri-background').value=background;$('ri-paper-wrap').hidden=background!=='color';$('ri-paper').value=paper;$('ri-mode').textContent=mode==='sym'?'Симметрия: '+rays+(rays===2||rays===4?' луча':' лучей'):mode==='starter'?'Дорисуй: линия '+(starter+1):mode==='steps'?STEPS[lesson][0]+': шаг '+(step+1)+' из 4':'Свободный рисунок'; }
function record(i,before){const d=delta(before.data,ctx[i].getImageData(0,0,W,H).data);if(history.push(d?{i,d}:null)){sync();changed();}request();}
function pixelAction(i,fn){const before=ctx[i].getImageData(0,0,W,H);fn(ctx[i]);record(i,before);}
function commit(){if(!gesture)return;const z=gesture;strokePreview(z);gesture=null;pixelAction(z.layer,g=>{reset(g);g.drawImage(preview,0,0);});}
function restore(redo){if(gesture||pinch)return;const h=redo?history.redo():history.undo();if(!h)return;if(h.d){const data=ctx[h.i].getImageData(0,0,W,H);applyDelta(data.data,h.d);ctx[h.i].putImageData(data,0,0);}else{const v=redo?h.after:h.before;Object.assign(visible,v.visible);({background,paper,mode,starter,lesson,step,rays}=v);}sync();changed();request();}
function prefs(){return {visible:[...visible],background,paper,mode,starter,lesson,step,rays};}
function setting(fn){if(gesture)commit();const before=prefs();fn();const after=prefs();if(JSON.stringify(before)!==JSON.stringify(after)){history.push({before,after});sync();changed();request();}}
function point(e){const r=canvas.getBoundingClientRect();return {x:Math.max(0,Math.min(W-1,(e.clientX-r.left)*W/r.width)),y:Math.max(0,Math.min(H-1,(e.clientY-r.top)*H/r.height)),pressure:e.pointerType==='pen'?(e.pressure||.35):.5,pen:e.pointerType==='pen'};}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function touchPoint(e){return {x:e.clientX,y:e.clientY};}
function midpoint(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
function pinchStart(){
 const [a,b]=touches.values();const m=midpoint(a,b),v=view.getBoundingClientRect();
 gesture=null;tap=null;pinch={d:Math.max(1,distance(a,b)),m,zoom,pan:{...pan},origin:{x:v.left+v.width/2,y:v.top+v.height/2}};request();
}
function keepPan(){const w=view.clientWidth,h=view.clientHeight,bw=canvas.offsetWidth,bh=canvas.offsetHeight;const cap=(v,m)=>Math.max(-m,Math.min(m,v));pan.x=cap(pan.x,Math.max(w*.1,(bw*zoom-w)/2+w*.1));pan.y=cap(pan.y,Math.max(h*.1,(bh*zoom-h)/2+h*.1));if(zoom===1)pan={x:0,y:0};canvas.dataset.zoom=String(zoom);}
canvas.addEventListener('pointerdown',e=>{
 if(!ready||e.button!==0&&e.pointerType==='mouse')return;
 if(penId!==null&&e.pointerType!=='pen')return;
 if(e.pointerType==='pen'){penId=e.pointerId;touches.clear();pinch=null;gesture=null;tap=null;}
 if(e.pointerType==='touch'){touches.set(e.pointerId,touchPoint(e));canvas.setPointerCapture(e.pointerId);if(touches.size===2){pinchStart();return;}if(touches.size>2||pinch)return;}
 if(gesture||tap||!visible[selected]){if(!visible[selected])status('Покажите выбранный слой.');return;}
 canvas.setPointerCapture(e.pointerId);schitaem('risov');const p=point(e);
 if(tool==='pipette'||tool==='fill'){tap={id:e.pointerId,p,tool};return;}
 const txt=$('ri-text').value.trim();if(tool==='text'&&!txt){status('Напишите слово в поле «Надпись».');return;}
 gesture={id:e.pointerId,layer:selected,pts:[p],rays,style:{tool,color,size,text:txt}};request();
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'&&touches.has(e.pointerId)){touches.set(e.pointerId,touchPoint(e));if(pinch&&touches.size>=2){const [a,b]=touches.values();const m=midpoint(a,b),z=Math.max(1,Math.min(5,pinch.zoom*distance(a,b)/pinch.d)),k=z/pinch.zoom;zoom=z;pan={x:m.x-pinch.origin.x-(pinch.m.x-pinch.origin.x-pinch.pan.x)*k,y:m.y-pinch.origin.y-(pinch.m.y-pinch.origin.y-pinch.pan.y)*k};keepPan();request();return;}}
 if(!gesture||gesture.id!==e.pointerId)return;
 const events=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const a of events.length?events:[e]){const p=point(a),q=gesture.pts[gesture.pts.length-1];if(distance(p,q)>.3||p.pressure!==q.pressure)gesture.pts.push(p);}request();
});
function end(e,cancel=false){if(tap&&tap.id===e.pointerId){const z=tap;tap=null;if(!cancel&&distance(z.p,point(e))<18){if(z.tool==='pipette'){const v=screen.getImageData(Math.floor(z.p.x),Math.floor(z.p.y),1,1).data;setColor(hex(v));setTool('pencil');status('Цвет выбран.');}else{pixelAction(selected,g=>{const d=g.getImageData(0,0,W,H);for(const q of copies([z.p],rays))fill(d.data,W,H,q[0].x,q[0].y,rgba(color));g.putImageData(d,0,0);});}}}if(gesture&&gesture.id===e.pointerId){if(cancel){gesture=null;request();}else{const p=point(e),q=gesture.pts[gesture.pts.length-1];if(distance(p,q)>.3)gesture.pts.push(p);commit();}}if(penId===e.pointerId)penId=null;touches.delete(e.pointerId);if(pinch){if(touches.size===0)pinch=null;else if(touches.size>=2)pinchStart();}}
canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('lostpointercapture',e=>end(e,true));
const dbOpen=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('risov-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('pictures');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
const blobOf=c=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('Картинка не готова')),'image/png'));
async function save(){
 if(!ready||saving||!dirty)return;saving=true;dirty=false;const revision=saveGeneration;
 try{const state=prefs();const blobs=await Promise.all(layers.map(blobOf));if(!maySave(blobs))throw Error('Размер');if(revision!==saveGeneration){dirty=true;return;}
 const db=await dbOpen();await new Promise((res,rej)=>{const tx=db.transaction('pictures','readwrite');tx.objectStore('pictures').put({state,blobs},'draft');tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});db.close();if(revision===saveGeneration)status('Рисунок сохранён в этом браузере.');
 }catch{status('Не удалось сохранить черновик. Скачайте PNG, чтобы не потерять рисунок.');}finally{saving=false;if(dirty){clearTimeout(saveTimer);saveTimer=setTimeout(save,150);}}
}
function changed(){status('Сохраняем черновик…');dirty=true;saveGeneration++;clearTimeout(saveTimer);saveTimer=setTimeout(save,200);}
function imageFrom(blob){return new Promise((res,rej)=>{const url=URL.createObjectURL(blob),im=new Image();im.onload=()=>{URL.revokeObjectURL(url);res(im);};im.onerror=()=>{URL.revokeObjectURL(url);rej(Error('Не удалось открыть изображение'));};im.src=url;});}
async function load(){
 try{const db=await dbOpen();const q=await new Promise((res,rej)=>{const r=db.transaction('pictures').objectStore('pictures').get('draft');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});db.close();if(q&&Array.isArray(q.blobs)&&q.blobs.length===3&&maySave(q.blobs)){
 const im=await Promise.all(q.blobs.map(imageFrom));im.forEach((x,i)=>ctx[i].drawImage(x,0,0,W,H));
 const v=q.state||{};if(Array.isArray(v.visible)&&v.visible.length===3)visible.splice(0,3,...v.visible.map(Boolean));background=['white','grid','lines','color'].includes(v.background)?v.background:'white';paper=/^#[0-9a-f]{6}$/i.test(v.paper||'')?v.paper:paper;mode=['free','sym','starter','steps'].includes(v.mode)?v.mode:'free';rays=mode==='sym'&&[2,4,6,8,12].includes(v.rays)?v.rays:0;starter=Number.isInteger(v.starter)&&v.starter>=0&&v.starter<24?v.starter:0;lesson=Number.isInteger(v.lesson)&&v.lesson>=0&&v.lesson<8?v.lesson:0;step=Number.isInteger(v.step)&&v.step>=0&&v.step<4?v.step:0;status('Черновик открыт.');
 }}catch{status('Хранилище недоступно. Скачивайте рисунки вручную.');}
 finally{ready=true;sync();request();}
}
function exportCanvas(){const c=surface();composite(contexts(c),null);return c;}
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('ri-png').onclick=async()=>{try{download(await blobOf(exportCanvas()),'risunok.png');}catch{status('Не удалось создать PNG.');}};
$('ri-pdf').onclick=async()=>{try{const bytes=await picturePdf(new Uint8Array(await (await blobOf(exportCanvas())).arrayBuffer()),PDFDocument);download(new Blob([bytes],{type:'application/pdf'}),'risunok.pdf');}catch{status('Не удалось создать PDF. Можно скачать PNG.');}};
$('ri-print').onclick=()=>{const im=$('ri-print-image');im.onload=()=>{document.body.classList.add('risov-printing');window.print();};im.src=exportCanvas().toDataURL('image/png');};
window.addEventListener('afterprint',()=>document.body.classList.remove('risov-printing'));
$('ri-photo').onchange=async()=>{const f=$('ri-photo').files[0];if(!f)return;try{if(!/^image\/(png|jpeg|webp|gif|bmp)$/i.test(f.type)||f.size>15*1024*1024)throw Error();const im=await imageFrom(f);const k=Math.min(W/im.width,H/im.height);pixelAction(0,g=>{reset(g);g.globalAlpha=.55;g.drawImage(im,(W-im.width*k)/2,(H-im.height*k)/2,im.width*k,im.height*k);g.globalAlpha=1;});setting(()=>{visible[0]=true;});selected=1;sync();status('Фото открыто полупрозрачной подложкой.');}catch{status('Выберите PNG, JPEG, WebP, GIF или BMP до 15 МБ.');}finally{$('ri-photo').value='';}};
$('ri-tool').onchange=e=>setTool(e.target.value);$('ri-color').oninput=e=>setColor(e.target.value);$('ri-size').oninput=e=>{size=Number(e.target.value);$('ri-size-num').textContent=size;};
root.querySelectorAll('[data-ricolor]').forEach(e=>e.onclick=()=>{setColor(e.dataset.ricolor);if(kid)setTool('marker');});
$('ri-undo').onclick=()=>restore(false);$('ri-redo').onclick=()=>restore(true);$('ri-small-undo').onclick=()=>restore(false);
$('ri-clear').onclick=()=>{if(gesture)return;pixelAction(selected,g=>reset(g));status('Выбранный слой очищен.');};
$('ri-background').onchange=e=>setting(()=>{background=e.target.value;});$('ri-paper').onchange=e=>setting(()=>{paper=e.target.value;});
$('ri-layer').onchange=e=>{selected=Number(e.target.value);};for(let i=0;i<3;i++)$('ri-layer'+i).onchange=e=>setting(()=>{visible[i]=e.target.checked;});
$('ri-zoom-reset').onclick=()=>{zoom=1;pan={x:0,y:0};canvas.dataset.zoom='1';request();};
$('ri-full').onclick=()=>{const on=root.classList.toggle('risov-full');$('ri-full').textContent=on?'Выйти из полного экрана':'На весь экран';$('ri-full').setAttribute('aria-pressed',String(on));document.body.classList.toggle('risov-frozen',on);$('ri-zoom-reset').click();};
$('ri-kid').onclick=()=>{kid=!kid;root.classList.toggle('risov-kid',kid);$('ri-kid').textContent=kid?'Обычный режим':'Малыш';$('ri-kid').setAttribute('aria-pressed',String(kid));if(kid){setColor(PALETTE[4]);setTool('marker');size=42;$('ri-size').value=size;$('ri-size-num').textContent=size;selected=1;visible[1]=true;sync();request();}};
$('ri-small-erase').onclick=()=>setTool('erase');
$('ri-free').onclick=()=>setting(()=>{mode='free';rays=0;});
$('ri-sym').onchange=e=>{setting(()=>{mode='sym';rays=Number(e.target.value);});$('ri-editor').scrollIntoView({block:'start'});};
$('ri-sym-go').onclick=()=>{setting(()=>{mode='sym';rays=Number($('ri-sym').value);});$('ri-editor').scrollIntoView({block:'start'});};
$('ri-starter').onchange=e=>{const n=Number(e.target.value);setting(()=>{starter=n;});};
$('ri-starter-go').onclick=()=>{setting(()=>{mode='starter';starter=Number($('ri-starter').value);rays=0;});$('ri-editor').scrollIntoView({block:'start'});};
$('ri-lesson').onchange=e=>{setting(()=>{lesson=Number(e.target.value);step=0;});};
$('ri-step-go').onclick=()=>{setting(()=>{mode='steps';lesson=Number($('ri-lesson').value);step=0;rays=0;});$('ri-editor').scrollIntoView({block:'start'});};
$('ri-prev').onclick=()=>setting(()=>{if(mode==='steps')step=Math.max(0,step-1);});
$('ri-next').onclick=()=>setting(()=>{if(mode==='steps')step=Math.min(STEPS[lesson][1].length-1,step+1);});
root.addEventListener('keydown',e=>{if(e.code==='Escape'&&root.classList.contains('risov-full'))$('ri-full').click();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();restore(e.shiftKey);}});
window.addEventListener('resize',request);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save();});
sync();setColor(color);setTool(tool);request();load();gotovo('risov');
