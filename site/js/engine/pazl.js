export const W=1200,H=800;
export const SIZES={6:[3,2],12:[4,3],24:[6,4],48:[8,6],96:[12,8],150:[15,10],216:[18,12],294:[21,14]};
export const seedOK=s=>Number.isInteger(s)&&s>=1&&s<=4294967295;
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
const P=(x,y)=>[x,y],line=(a,b)=>({a,b}),curve=(a,c,d,b)=>({a,c,d,b});
export const reversed=e=>e.slice().reverse().map(s=>s.c?curve(s.b,s.d,s.c,s.a):line(s.b,s.a));
// A shared edge with a narrow neck and wider round knob. Endpoints are exactly shared.
function edge(a,b,depth,R){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),sign=R()<.5?-1:1,center=.5+(R()-.5)*.12,scale=.88+R()*.2;
 const q=(u,v)=>P(a[0]+dx*(center+(u-.5)*scale)-dy/len*v*depth*sign,a[1]+dy*(center+(u-.5)*scale)+dx/len*v*depth*sign);
 const p0=q(.34,0),p1=q(.44,.055),p2=q(.35,.155),p3=q(.65,.155),p4=q(.56,.055),p5=q(.66,0);
 return [line(a,p0),curve(p0,q(.40,0),q(.44,-.015),p1),curve(p1,q(.44,.095),q(.35,.075),p2),curve(p2,q(.35,.30),q(.65,.30),p3),curve(p3,q(.65,.075),q(.56,.095),p4),curve(p4,q(.56,-.015),q(.60,0),p5),line(p5,b)];
}
const fmt=p=>p.map(n=>String(Math.round(n*1e5)/1e5)).join(' ');
export function path(es,close=false){return 'M'+fmt(es[0].a)+es.map(s=>s.c?'C'+fmt(s.c)+' '+fmt(s.d)+' '+fmt(s.b):'L'+fmt(s.b)).join('')+(close?'Z':'');}
export function geometry(count,seed){
 if(!SIZES[count]||!seedOK(seed))throw Error('Неверное число деталей или номер.');
 const [cols,rows]=SIZES[count],w=W/cols,h=H/rows,depth=Math.min(w,h),R=rng(seed),horizontal=[],vertical=[];
 const x=i=>i===cols?W:i*w,y=i=>i===rows?H:i*h;
 for(let r=0;r<=rows;r++){const a=[];for(let c=0;c<cols;c++){const p=P(x(c),y(r)),q=P(x(c+1),y(r));a.push(r===0||r===rows?[line(p,q)]:edge(p,q,depth,R));}horizontal.push(a);}
 for(let r=0;r<rows;r++){const a=[];for(let c=0;c<=cols;c++){const p=P(x(c),y(r)),q=P(x(c),y(r+1));a.push(c===0||c===cols?[line(p,q)]:edge(p,q,depth,R));}vertical.push(a);}
 const pieces=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const id=r*cols+c,edges=[horizontal[r][c],vertical[r][c+1],reversed(horizontal[r+1][c]),reversed(vertical[r][c])],es=edges.flat();
  const pts=es.flatMap(s=>s.c?[s.a,s.c,s.d,s.b]:[s.a,s.b]);
  const bounds=[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
  pieces.push({id,r,c,edges,es,path:path(es,true),bounds,center:[(x(c)+x(c+1))/2,(y(r)+y(r+1))/2],edge:r===0||c===0||r===rows-1||c===cols-1,neighbors:[r? id-cols:-1,c+1<cols?id+1:-1,r+1<rows?id+cols:-1,c?id-1:-1].filter(i=>i>=0)});
 }
 return {count,seed,cols,rows,w,h,pieces,horizontal,vertical,tolerance:Math.min(w,h)*.23};
}
export function cutLines(g){return [...g.horizontal.slice(1,-1).flat(),...g.vertical.flatMap(row=>row.slice(1,-1))].map(es=>path(es));}
export function rotate([x,y],r){return [[x,y],[-y,x],[-x,-y],[y,-x]][((r%4)+4)%4];}
export const transform=(p,g)=>{const [x,y]=rotate(p,g.rot);return [x+g.x,y+g.y];};
export const inverse=(p,g)=>rotate([p[0]-g.x,p[1]-g.y],-g.rot);
export function initial(count,seed,turn=false){
 const g=geometry(count,seed),R=rng(seed^0xa3579d1b),groups=g.pieces.map(p=>({ids:[p.id],rot:turn?Math.floor(R()*4):0,x:0,y:0,tray:true,anchored:false}));
 for(let i=groups.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[groups[i],groups[j]]=[groups[j],groups[i]];}
 return {count,seed,turn,groups,moves:0};
}
export const placed=s=>s.groups.filter(g=>g.anchored).reduce((n,g)=>n+g.ids.length,0);
export const complete=s=>placed(s)===s.count;
export const find=(s,id)=>s.groups.find(g=>g.ids.includes(id));
export function valid(s){
 if(!s||!SIZES[s.count]||!seedOK(s.seed)||typeof s.turn!=='boolean'||!Array.isArray(s.groups)||!Number.isInteger(s.moves)||s.moves<0)return false;
 const ids=s.groups.flatMap(g=>g.ids);if(ids.length!==s.count||new Set(ids).size!==s.count||!ids.every(i=>Number.isInteger(i)&&i>=0&&i<s.count))return false;
 const [cols,rows]=SIZES[s.count];
 for(const g of s.groups){
  if(!g.ids.length||!Number.isInteger(g.rot)||g.rot<0||g.rot>3||!s.turn&&g.rot!==0||!Number.isFinite(g.x)||!Number.isFinite(g.y)||Math.abs(g.x)>10000||Math.abs(g.y)>10000||typeof g.tray!=='boolean'||typeof g.anchored!=='boolean'||g.anchored&&(g.tray||g.rot!==0||g.x!==0||g.y!==0))return false;
  // Every assembled group must be connected through shared grid sides.
  const set=new Set(g.ids),seen=new Set([g.ids[0]]),q=[g.ids[0]];
  for(let k=0;k<q.length;k++){const i=q[k],r=Math.floor(i/cols),c=i%cols;for(const j of [r?i-cols:-1,c?i-1:-1,r+1<rows?i+cols:-1,c+1<cols?i+1:-1])if(set.has(j)&&!seen.has(j)){seen.add(j);q.push(j);}}
  if(seen.size!==set.size)return false;
 }
 return true;
}
function adjacent(a,b,g){const set=new Set(b.ids);return a.ids.some(i=>g.pieces[i].neighbors.some(j=>set.has(j)));}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function snap(group,others,g){
 let z={...group,ids:group.ids.slice(),tray:false,anchored:false};
 if(z.rot===0&&Math.hypot(z.x,z.y)<=g.tolerance)z={...z,x:0,y:0,anchored:true};
 const rest=others.slice();let again=true;
 while(again){again=false;for(let i=0;i<rest.length;i++){const q=rest[i];if(q.tray||q.rot!==z.rot||dist(q,z)>g.tolerance||!adjacent(z,q,g))continue;
  z={...z,ids:[...z.ids,...q.ids].sort((a,b)=>a-b),x:q.anchored?0:z.anchored?0:q.x,y:q.anchored?0:z.anchored?0:q.y,anchored:z.anchored||q.anchored};rest.splice(i,1);again=true;break;}}
 return [...rest,z];
}
export function drop(s,id,t,g=geometry(s.count,s.seed)){
 const old=find(s,id);if(!old||old.anchored||!Number.isFinite(t.x)||!Number.isFinite(t.y))throw Error('Эту деталь нельзя переместить.');
 if(Math.abs(t.x)>10000||Math.abs(t.y)>10000)throw Error('Деталь слишком далеко от поля.');
 const rot=s.turn?((t.rot??old.rot)%4+4)%4:0;if(!Number.isInteger(rot))throw Error('Неверный поворот.');
 return {...s,groups:snap({...old,rot,x:t.x,y:t.y},s.groups.filter(q=>q!==old),g),moves:s.moves+1};
}
export function quarter(s,id,g=geometry(s.count,s.seed)){
 const old=find(s,id);if(!old||old.anchored||!s.turn)return s;const rot=(old.rot+1)%4;
 const c=g.pieces[id].center,p=transform(c,old),q=rotate(c,rot),z={...old,rot,x:old.tray?0:p[0]-q[0],y:old.tray?0:p[1]-q[1]};
 return {...s,groups:s.groups.map(a=>a===old?z:a),moves:s.moves+1};
}
export function arrange(s){return {...s,groups:s.groups.map(g=>g.anchored?g:{...g,tray:true,x:0,y:0})};}
export function edgeCount(c,r){if(!Number.isInteger(c)||!Number.isInteger(r)||c<1||r<1)throw Error('Неверные размеры.');return c===1||r===1?c*r:2*c+2*r-4;}
export function crop(sw,sh,fx=.5,fy=.5){const ratio=W/H;let w=sw,h=sh;if(sw/sh>ratio)w=sh*ratio;else h=sw/ratio;return [(sw-w)*fx,(sh-h)*fy,w,h];}
