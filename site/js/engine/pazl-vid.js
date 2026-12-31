import {W,H,inverse,transform} from './pazl.js';
export function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
export function bounds(ids,g){
 const a=ids.map(i=>g.pieces[i].bounds);return [Math.floor(Math.min(...a.map(b=>b[0]))-2),Math.floor(Math.min(...a.map(b=>b[1]))-2),Math.ceil(Math.max(...a.map(b=>b[2]))+2),Math.ceil(Math.max(...a.map(b=>b[3]))+2)];
}
export function screenTransform(width,height,view){const scale=Math.min(width/W,height/H)*.96*view.zoom;return {scale,x:width/2-W*scale/2+view.panX,y:height/2-H*scale/2+view.panY};}
export const world=(x,y,t)=>[(x-t.x)/t.scale,(y-t.y)/t.scale];
export function zoomAt(width,height,view,x,y,newZoom){
 const t=screenTransform(width,height,view),a=world(x,y,t),zoom=Math.max(.5,Math.min(12,newZoom)),next=screenTransform(width,height,{zoom,panX:0,panY:0});
 return {zoom,panX:Math.max(-8000,Math.min(8000,x-next.x-a[0]*next.scale)),panY:Math.max(-8000,Math.min(8000,y-next.y-a[1]*next.scale))};
}
const key=g=>g.ids.slice().sort((a,b)=>a-b).join(',');
export function renderer(canvas,geometry,img){
 const ctx=canvas.getContext('2d'),paths=geometry.pieces.map(p=>new Path2D(p.path)),pieces=new Map(),groups=new Map(),hitCtx=makeCanvas(1,1).getContext('2d');
 function single(i){if(pieces.has(i))return pieces.get(i);const b=bounds([i],geometry),c=makeCanvas(b[2]-b[0],b[3]-b[1]),q=c.getContext('2d');q.translate(-b[0],-b[1]);q.save();q.clip(paths[i]);q.drawImage(img,0,0,W,H);q.restore();q.lineWidth=1.8;q.strokeStyle='#314052';q.stroke(paths[i]);const z={canvas:c,b};pieces.set(i,z);return z;}
 function group(g){
  if(g.ids.length===1)return single(g.ids[0]);const k=key(g);if(groups.has(k))return groups.get(k);
  const b=bounds(g.ids,geometry),c=makeCanvas(b[2]-b[0],b[3]-b[1]),q=c.getContext('2d');for(const i of g.ids){const a=single(i);q.drawImage(a.canvas,a.b[0]-b[0],a.b[1]-b[1]);}
  const z={canvas:c,b};groups.set(k,z);return z;
 }
 function trim(state){const keep=new Set(state.groups.filter(g=>g.ids.length>1).map(key));for(const k of groups.keys())if(!keep.has(k))groups.delete(k);}
 function drawGroup(q,g,selected){const a=group(g);q.save();q.translate(g.x,g.y);q.rotate(g.rot*Math.PI/2);q.drawImage(a.canvas,a.b[0],a.b[1]);if(selected){q.strokeStyle='#f4b321';q.lineWidth=4;for(const i of g.ids)q.stroke(paths[i]);}q.restore();}
 function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);const w=Math.max(1,r.width),h=Math.max(1,r.height);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}return {w,h,d};}
 function draw(state,view,show,selected=-1,preview=null){
  const {w,h,d}=resize(),t=screenTransform(w,h,view);ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#e7ebef';ctx.fillRect(0,0,w,h);ctx.translate(t.x,t.y);ctx.scale(t.scale,t.scale);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);if(show){ctx.save();ctx.globalAlpha=.19;ctx.drawImage(img,0,0,W,H);ctx.restore();}ctx.strokeStyle='#8394a5';ctx.lineWidth=2/t.scale;ctx.strokeRect(0,0,W,H);
  for(const g of state.groups.filter(q=>q.anchored))drawGroup(ctx,g,false);
  for(const g of state.groups.filter(q=>!q.anchored&&!q.tray&&!(preview&&q.ids.includes(preview.id))))drawGroup(ctx,g,g.ids.includes(selected));
  if(preview)drawGroup(ctx,preview.group,true);
  return t;
 }
 function hit(state,p){
  for(const g of state.groups.slice().reverse()){if(g.tray||g.anchored)continue;const q=inverse(p,g);for(const i of g.ids){const b=geometry.pieces[i].bounds;if(q[0]>=b[0]&&q[0]<=b[2]&&q[1]>=b[1]&&q[1]<=b[3]&&hitCtx.isPointInPath(paths[i],q[0],q[1]))return {group:g,id:i};}}
  return null;
 }
 function thumb(c,g){const a=group(g),q=c.getContext('2d'),w=c.width,h=c.height,b=a.b,ww=a.canvas.width,hh=a.canvas.height,rot=g.rot%2,scale=Math.min((w-6)/(rot?hh:ww),(h-6)/(rot?ww:hh));q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.translate(w/2,h/2);q.rotate(g.rot*Math.PI/2);q.scale(scale,scale);q.drawImage(a.canvas,-ww/2,-hh/2);}
 return {draw,hit,thumb,trim,group};
}
