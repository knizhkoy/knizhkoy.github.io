// Pure SVG schemes. Front view; simplified proportions, not diagnostic illustrations.
// organSvg({src:'...',answer:true,click:false,bw:false,selected:0})
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const ORG=[
 {i:0,n:['Головной','мозг'],x:310,y:104,side:'l',labelY:80},
 {i:2,n:['Лёгкие'],x:274,y:271,side:'l',labelY:210},
 {i:4,n:['Печень'],x:280,y:341,side:'l',labelY:306},
 {i:15,n:['Жёлчный','пузырь'],x:276,y:366,side:'l',labelY:374},
 {i:12,n:['Тонкая','кишка'],x:308,y:424,side:'l',labelY:459},
 {i:14,n:['Трахея'],x:310,y:226,side:'r',labelY:183},
 {i:1,n:['Сердце'],x:325,y:289,side:'r',labelY:265},
 {i:5,n:['Почка'],x:362,y:349,side:'r',labelY:318},
 {i:3,n:['Желудок'],x:330,y:356,side:'r',labelY:387},
 {i:13,n:['Толстая','кишка'],x:361,y:421,side:'r',labelY:456}
];
export const organLabels=ORG.map(q=>({index:q.i,name:q.n.join(' ')}));
function labels(rows,{answer=true,click=false,bw=false,selected,allowClick=true}={}){
 return rows.map((q,j)=>{
  const left=q.side==='l',x=left?5:465,w=150,h=46,cy=q.labelY+23,anchor=left?x+w:x,active=selected===q.i;
  const label=q.n.join(' '),fc=bw?'#fff':active?'#ffe38c':'#ffffff',stroke=active?'#9c5700':'#333333';
  const line='<path d="M'+anchor+' '+cy+' L'+q.x+' '+q.y+'" fill="none" stroke="'+stroke+'" stroke-width="'+(active?3:1.9)+'"/><circle cx="'+q.x+'" cy="'+q.y+'" r="3.3" fill="'+stroke+'"/>';
  const card='<rect x="'+x+'" y="'+q.labelY+'" width="'+w+'" height="'+h+'" rx="5" fill="'+fc+'" stroke="'+stroke+'" stroke-width="'+(active?2.8:1.4)+'"/>';
  const t=answer?q.n:[String(j+1)+')'];
  const text='<text x="'+(x+w/2)+'" y="'+(cy+(t.length===1?6:-3))+'" text-anchor="middle" font-family="PT Sans, Arial, sans-serif" font-weight="700" font-size="'+(Math.max(...t.map(v=>v.length))>=14?15:17.5)+'" fill="#222">'+t.map((s,k)=>'<tspan x="'+(x+w/2)+'" dy="'+(k?19:0)+'">'+esc(s)+'</tspan>').join('')+'</text>';
  const attrs=click&&allowClick?' role="button" tabindex="0" data-index="'+q.i+'" aria-label="'+esc(label)+'" aria-pressed="'+active+'" style="cursor:pointer"':'';
  return {line,card:'<g'+attrs+'>'+card+text+'</g>'};
 }).reduce((o,q)=>({lines:o.lines+q.line,cards:o.cards+q.card}),{lines:'',cards:''});
}
export function organSvg({src='__TELO__',answer=true,click=false,bw=false,selected}={}){
 const a=labels(ORG,{answer,click,bw,selected});
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 620 550" width="620" height="550" role="'+(click?'group':'img')+'" aria-label="Условная схема внутренних органов человека"><rect width="620" height="550" fill="#fff"/><image x="125" y="38" width="370" height="493.333" preserveAspectRatio="xMidYMid meet" href="'+esc(src)+'" xlink:href="'+esc(src)+'"'+(bw?' style="filter:grayscale(1)"':'')+'/>'+a.lines+a.cards+'</svg>';
}
// Frontal simplified skeleton: skull, clavicles/scapulae, ribs/sternum/spine, pelvis,
// paired long bones, wrists and fingers, knee caps and feet. Not a radiograph.
const path=(d,fill='#f7ebc8',stroke='#503d2c',w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const bone=(x,y,X,Y,w=10)=>{const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy),nx=-dy/L*w/2,ny=dx/L*w/2;return path('M'+(x+nx)+' '+(y+ny)+' Q'+x+' '+(y-4)+' '+(x-nx)+' '+(y-ny)+' L'+(X-nx)+' '+(Y-ny)+' Q'+X+' '+(Y+4)+' '+(X+nx)+' '+(Y+ny)+' Z')};
const C=(x,y,r,fill='#f7ebc8')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="#503d2c" stroke-width="2"/>';
const RIB=Array.from({length:7},(_,i)=>{let y=140+i*10,xx=48-i*1.2;return path('M307 '+y+' Q'+(310-xx)+' '+(y-16)+' '+(310-xx)+' '+(y+6)+' Q'+(310-xx+5)+' '+(y+18)+' 307 '+(y+13), 'none','#806346',4)+path('M313 '+y+' Q'+(310+xx)+' '+(y-16)+' '+(310+xx)+' '+(y+6)+' Q'+(310+xx-5)+' '+(y+18)+' 313 '+(y+13),'none','#806346',4)});
const SKELETON_LABELS=[
 {i:0,n:['Череп'],x:309,y:65,side:'l',labelY:27},
 {i:1,n:['Ключица'],x:278,y:117,side:'l',labelY:80},
 {i:2,n:['Лопатка'],x:264,y:138,side:'l',labelY:132},
 {i:3,n:['Рёбра'],x:272,y:182,side:'l',labelY:184},
 {i:4,n:['Плечевая','кость'],x:241,y:213,side:'l',labelY:236},
 {i:5,n:['Лучевая','кость'],x:211,y:284,side:'l',labelY:288},
 {i:6,n:['Локтевая','кость'],x:224,y:285,side:'l',labelY:340},
 {i:7,n:['Кости кисти'],x:205,y:340,side:'l',labelY:392},
 {i:8,n:['Грудина'],x:311,y:164,side:'r',labelY:112},
 {i:9,n:['Позвоночник'],x:311,y:243,side:'r',labelY:164},
 {i:10,n:['Тазовые','кости'],x:335,y:280,side:'r',labelY:216},
 {i:11,n:['Бедренная','кость'],x:340,y:340,side:'r',labelY:268},
 {i:12,n:['Надколенник'],x:340,y:389,side:'r',labelY:320},
 {i:13,n:['Большеберцовая','кость'],x:338,y:447,side:'r',labelY:372},
 {i:14,n:['Малоберцовая','кость'],x:356,y:448,side:'r',labelY:424},
 {i:15,n:['Кости стопы'],x:351,y:505,side:'r',labelY:476}
];
export const skeletonLabels=SKELETON_LABELS.map(q=>q.n.join(' '));
function hand(x,y,sgn){let s=C(x,y,8);for(let i=0;i<5;i++){const xx=x+sgn*(i-2)*5,yy=y+13+Math.abs(i-2)*-1;s+=bone(x+sgn*(i-2)*3,y+3,xx,yy,4)+bone(xx,yy,xx+sgn*(i-2)*1.5,yy+9,3)}return s;}
function foot(x,y,sgn){let s=C(x,y,8);for(let i=0;i<5;i++){const xx=x+sgn*(i-1)*5,yy=y+13+Math.abs(i-2)*-1;s+=bone(x,y+2,xx,yy,4)+C(xx,yy+3,2)}return s;}
export function skeletonSvg({answer=true,bw=false,selected}={}){
 let s='';
 s+=path('M280 60 Q280 17 310 17 Q342 18 342 60 L337 80 L326 83 L325 96 Q309 105 296 96 L294 83 L283 80 Z');
 s+=C(296,58,9,'#ffffff')+C(324,58,9,'#ffffff')+path('M310 65L304 76L316 76Z','#ffffff')+path('M295 88Q310 96 325 88','none');
 s+=Array.from({length:18},(_,i)=>'<rect x="'+(305-(i>10?1:0))+'" y="'+(103+i*8.6)+'" width="12" height="7" rx="2" fill="#f7ebc8" stroke="#503d2c" stroke-width="1.3"/>').join('');
 // scapulae behind ribs, clavicles in front
 s+=path('M277 119 L254 129 L264 167 L284 141Z')+path('M343 119 L366 129 L356 167 L336 141Z');
 s+=bone(306,113,258,124,8)+bone(314,113,362,124,8);
 s+=RIB.join('')+path('M306 133Q310 127 314 133L314 202L310 211L306 202Z');
 // arm long bones and joints: thumb-side radius lateral, ulna medial
 for(const g of [-1,1]){
 const X=310+g*52,el=310+g*76,wr=310+g*103;
 s+=C(X,143,9)+bone(X,150,el,230,12)+C(el,232,8)+bone(el-g*2,235,wr-g*8,320,7)+bone(el+g*7,235,wr+g*4,320,8)+hand(wr,326,g);
 }
 s+=path('M305 247L315 247L320 274L310 282L300 274Z');
 s+=path('M280 257Q268 270 278 287L292 303L302 291L318 291L328 303L342 287Q352 268 340 257L330 265L310 274L290 265Z');
 s+=C(292,282,7,'#fff')+C(328,282,7,'#fff')+path('M304 274L316 274L312 290L308 290Z');
 for(const g of [-1,1]){const hip=310+g*24,knee=310+g*30,ankle=310+g*38;
 s+=C(hip,301,9)+bone(hip,308,knee,386,14)+C(knee,390,8)+bone(knee-g*2,396,ankle-g*2,488,12)+bone(knee+g*12,396,ankle+g*11,488,6)+C(ankle,491,7)+foot(ankle,499,g);}
 const a=labels(SKELETON_LABELS,{answer,bw,selected,allowClick:false});
 if(bw)s=s.replaceAll('#f7ebc8','#ffffff').replaceAll('#503d2c','#222222').replaceAll('#806346','#555555');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 550" width="620" height="550" role="img" aria-label="Условная схема скелета человека"><rect width="620" height="550" fill="#fff"/>'+s+a.lines+a.cards+'</svg>';
}
