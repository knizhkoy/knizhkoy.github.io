// Собственные точные чертежи. Только примитивы, которые поддерживает svgNaList.
export const num=x=>Number(x.toFixed(4));
export const fmt=x=>String(num(x)).replace(/-/g,'−').replace('.',',');
export const svg=(w,h,body,alt='Чертёж')=>'<svg class="ogemt-svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
export const ln=(x1,y1,x2,y2,c='#222',sw=1.6,dash=false)=>'<line x1="'+num(x1)+'" y1="'+num(y1)+'" x2="'+num(x2)+'" y2="'+num(y2)+'" stroke="'+c+'" stroke-width="'+sw+'"'+(dash?' stroke-dasharray="4 3"':'')+'/>';
export const txt=(x,y,t,size=14,anchor='middle')=>'<text x="'+num(x)+'" y="'+num(y)+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="#222">'+t+'</text>';
export const circ=(x,y,r,fill='#fff',stroke='#222',width=1.6)=>'<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+num(r)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
export const poly=(ps,fill='none',closed=true,stroke='#222',sw=1.8)=>'<'+(closed?'polygon':'polyline')+' points="'+ps.map(([x,y])=>num(x)+','+num(y)).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
export const rect=(x,y,w,h,fill='none',stroke='#222')=>'<rect x="'+num(x)+'" y="'+num(y)+'" width="'+num(w)+'" height="'+num(h)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
export function drawGeometry(points,edges=[],opt={}){
 const w=330,h=opt.height||165,ps=Object.values(points),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const scale=Math.min((w-72)/Math.max(1,x1-x0),(h-56)/Math.max(1,y1-y0));
 const X=x=>w/2+(x-(x0+x1)/2)*scale,Y=y=>h/2-(y-(y0+y1)/2)*scale;
 let b='';for(const [p,q,style] of edges){const a=points[p],z=points[q];b+=ln(X(a[0]),Y(a[1]),X(z[0]),Y(z[1]),style==='dash'?'#555':'#222',1.7,style==='dash');}
 const used=[];
 const seg=edges.map(([p,q])=>[X(points[p][0]),Y(points[p][1]),X(points[q][0]),Y(points[q][1])]);
 function intersects(a,x1,y1,x2,y2){const [l,t,r,bt]=a;let lo=0,hi=1;for(const [u,v] of [[-(x2-x1),x1-l],[x2-x1,r-x1],[-(y2-y1),y1-t],[y2-y1,bt-y1]]){if(u===0){if(v<0)return false;}else{const q=v/u;if(u<0)lo=Math.max(lo,q);else hi=Math.min(hi,q);}}return lo<=hi;}
 for(const [k,p] of Object.entries(points)){
 const px=X(p[0]),py=Y(p[1]),cx=w/2,cy=h/2,angle=Math.atan2(py-cy,px-cx);
 const candidates=[...(opt.offset?.[k]?[opt.offset[k]]:[]),...Array.from({length:4},(_,m)=>Array.from({length:16},(_,j)=>{const a=angle+j*Math.PI/8,r=17+m*7;return [r*Math.cos(a),r*Math.sin(a)+4];})).flat()];
 let placement=candidates.find(([dx,dy])=>{const xx=px+dx,yy=py+dy,a=[xx-6,yy-12,xx+6,yy+3];return a[0]>=4&&a[2]<=w-4&&a[1]>=3&&a[3]<=h-3&&!seg.some(e=>intersects(a,...e))&&!used.some(o=>a[0]<o[2]&&o[0]<a[2]&&a[1]<o[3]&&o[1]<a[3]);});
 if(!placement)placement=[13,-13];
 const [dx,dy]=placement;used.push([px+dx-6,py+dy-12,px+dx+6,py+dy+3]);b+=circ(px,py,1.7,'#222','#222')+txt(px+dx,py+dy,k,14);
 }

 return svg(w,h,b,opt.alt||'Чертёж к задаче');
}
export function numberLine(values,labels=['A','B','C','D']){
 const w=330,h=86,min=-5,max=5,x=v=>25+(v-min)*28,y=45;let b=ln(14,y,316,y)+poly([[316,y],[307,y-4],[307,y+4]],'#222');
 for(let i=min;i<=max;i++){b+=ln(x(i),y-4,x(i),y+4);if(i%2===0||i===0)b+=txt(x(i),y+21,fmt(i),13);}
 values.forEach((v,i)=>{b+=circ(x(v),y,3.2,'#222','#222')+txt(x(v),y-11,labels[i],15);});return svg(w,h,b,'Числовая прямая с отмеченными точками');
}
export function coordinateGrid(points,closed=true){
 const w=330,h=176;const x0=Math.min(...points.map(p=>p[0]),0)-1,x1=Math.max(...points.map(p=>p[0]),0)+1,y0=Math.min(...points.map(p=>p[1]),0)-1,y1=Math.max(...points.map(p=>p[1]),0)+1;
 const k=Math.min(19,(w-26)/(x1-x0),(h-26)/(y1-y0)),X=x=>w/2+(x-(x0+x1)/2)*k,Y=y=>h/2-(y-(y0+y1)/2)*k;let b='';
 for(let i=x0;i<=x1;i++)b+=ln(X(i),Y(y0),X(i),Y(y1),'#b8c6d4',.75);
 for(let j=y0;j<=y1;j++)b+=ln(X(x0),Y(j),X(x1),Y(j),'#b8c6d4',.75);
 b+=poly(points.map(([x,y])=>[X(x),Y(y)]),'none',closed,'#222',2.2);
 points.forEach(([x,y])=>b+=circ(X(x),Y(y),2,'#222','#222'));
 return svg(w,h,b,'Фигура на клетчатой бумаге, сторона клетки 1');
}
export function graphTriple(functions){
 const w=540,h=176;let b='';
 functions.forEach((f,i)=>{
 const cx=90+180*i,cy=91,k=17,X=x=>cx+x*k,Y=y=>cy-y*k;
 for(let j=-4;j<=4;j++){b+=ln(X(j),Y(-4),X(j),Y(4),'#c3ccd5',.7);b+=ln(X(-4),Y(j),X(4),Y(j),'#c3ccd5',.7);}
 b+=ln(X(-4.3),cy,X(4.3),cy)+ln(cx,Y(-4.3),cx,Y(4.3))+txt(cx-10,cy+15,'0',13)+txt(X(1),cy+16,'1',13)+txt(cx-10,Y(1)+4,'1',13)+txt(X(4.2),cy-6,'x',13)+txt(cx+10,Y(4.1),'y',13)+txt(cx,15,['А','Б','В'][i],18);
 let ps=[];function flush(){if(ps.length>1)b+=poly(ps,'none',false,'#222',2.3);ps=[];}
 for(let j=-80;j<=80;j++){
 let x=j/20,y=f.type==='line'?f.k*x+f.b:f.type==='quad'?f.k*(x-f.b)**2+f.c:f.k/x;
 if(!Number.isFinite(y)||Math.abs(y)>4){flush();continue;}
 if(j===0&&f.type==='inv'){flush();continue;}
 ps.push([X(x),Y(y)]);
 }flush();
 });
 return svg(w,h,b,'Три графика А, Б и В в одинаковых координатных сетках');
}
export function oneGraph(points,open,alt='График функции'){
 const w=330,h=230,cx=165,cy=115,k=22,X=x=>cx+x*k,Y=y=>cy-y*k;let b='';
 for(let j=-6;j<=6;j++){b+=ln(X(j),Y(-4),X(j),Y(4),'#c3ccd5',.7);}
 for(let j=-4;j<=4;j++)b+=ln(X(-6),Y(j),X(6),Y(j),'#c3ccd5',.7);
 b+=ln(X(-6.2),cy,X(6.2),cy)+ln(cx,Y(-4.3),cx,Y(4.3))+txt(cx-10,cy+15,'0',13)+txt(X(1),cy+15,'1',13)+txt(cx-10,Y(1)+4,'1',13)+txt(X(6.1),cy-7,'x',13)+txt(cx+10,Y(4.2),'y',13);
 let ps=[];for(const p of points){if(p===null||Math.abs(p[1])>4||Math.abs(p[0])>6){if(ps.length>1)b+=poly(ps,'none',false,'#222',2);ps=[];}else ps.push([X(p[0]),Y(p[1])]);}if(ps.length>1)b+=poly(ps,'none',false,'#222',2);
 if(open)b+=circ(X(open[0]),Y(open[1]),4,'#fff','#222',2);return svg(w,h,b,alt);
}
export function inequalityGraph(opts,a,b=null){
 const w=330,h=144;let body='';for(let i=0;i<4;i++){
 const y=22+31*i,x=b===null?174:125,z=b===null?174:239,o=opts[i];body+=txt(14,y+5,(i+1)+')',14,'start')+ln(55,y,304,y,'#888',1);
 if(b===null){body+=ln(o[0]==='L'?56:x,y,o[0]==='L'?x:303,y,'#222',3);body+=circ(x,y,4,o[1]==='C'?'#222':'#fff','#222');body+=txt(x,y+16,fmt(a),13);}
 else {if(o[0]==='I')body+=ln(x,y,z,y,'#222',3);else body+=ln(56,y,x,y,'#222',3)+ln(z,y,303,y,'#222',3);body+=circ(x,y,4,o[1]==='C'?'#222':'#fff','#222')+circ(z,y,4,o[1]==='C'?'#222':'#fff','#222')+txt(x,y+16,fmt(a),13)+txt(z,y+16,fmt(b),13);}
 }return svg(w,h,body,'Четыре возможных изображения решений на числовой прямой');
}
export function circleFigure(angle,kind='inscribed'){
 // Дуга AB с центром O в верхней полуплоскости; C лежит на противоположной дуге.
 const w=330,h=180,cx=165,cy=89,r=62;
 const pt=a=>[cx+r*Math.cos(a*Math.PI/180),cy-r*Math.sin(a*Math.PI/180)];
 const a=pt(90-angle/2),b=pt(90+angle/2),c=pt(270);
 let body=circ(cx,cy,r,'none','#222',2)+ln(cx,cy,...a)+ln(cx,cy,...b);
 if(kind!=='central')body+=ln(...a,...c)+ln(...b,...c);body+=circ(cx,cy,2,'#222','#222')+txt(cx+8,cy+16,'O',14)+txt(a[0]+10,a[1]-8,'A',14)+txt(b[0]-10,b[1]-8,'B',14)+(kind!=='central'?txt(c[0],c[1]+17,'C',14):'');
 return svg(w,h,body,'Окружность и углы, опирающиеся на дугу AB');
}
