// Движок ВПР по географии 5 класс (2026/2027): проверка ответов, оценка, сборка вариантов,
// SVG-планы местности, градусная сеть, схемы строения Земли и таблицы наблюдений.
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS, PLANS } from './vprgeo5-dannye.js';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export const ocenkaPoBallam = (n, scale = META.scale) => {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) throw new Error('Некорректное число баллов');
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

const digits=s=>/^\s*[0-9](?:[0-9\s,;]*)$/.test(String(s))?String(s).replace(/[,;\s]/g,''):'';
function lev(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++)r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=r;}return p[b.length];}
const coords=s=>{
 const raw=String(s).toLowerCase().replace(/ё/g,'е').replace(/[°.,;:\s]/g,'');
 const m=/^(\d{1,2})(сш|юш|севернаяширота|южнаяширота)(\d{1,3})(вд|зд|восточнаядолгота|западнаядолгота)$/.exec(raw);
 if(!m)return '';return [Number(m[1]),m[2].startsWith('с')?'с':'ю',Number(m[3]),m[4].startsWith('в')?'в':'з'].join('/');
};
export function proveritOtvet(t,raw){
 if(!t||!t.auto)return {verno:false,bally:0,pusto:true};const r=String(raw??'').trim();if(!r)return {verno:false,bally:0,pusto:true};
 let bally=0,u=normOtvet(r),want=normOtvet(t.answer);
 if(t.mode==='ordered'){const d=digits(r);if(d)bally=Math.max(0,2-lev(d,String(t.answer)));}
 else if(t.mode==='digits'||t.mode==='set'){let d=digits(r),a=String(t.answer);if(t.mode==='set'){d=[...d].sort().join('');a=[...a].sort().join('');}bally=d===a?1:0;}
 else if(t.mode==='coords'){const a=coords(r);bally=a&&a===coords(t.answer)?1:0;}
 else if(t.mode==='words'){const split=s=>String(s).split(/[,;\n]+/).map(x=>normOtvet(x)).join(';');bally=split(r)===split(t.answer)?1:0;}
 else if(t.mode==='meters'){bally=/^\d+(?:[.,]\d+)?(?:м)?$/.test(u)&&Number(u.replace(/м$/,''))===Number(t.answer)?1:0;}
 else if(t.mode==='bank'){const v=t.answer==='правый'?['правый','правом','направом','1','правыйберег','направомберегу']:['левый','левом','налевом','2','левыйберег','налевомберегу'];bally=v.includes(u)?1:0;}
 else if(t.mode==='direction'){bally=u.replace(/[-–]/g,'')===want.replace(/[-–]/g,'')?1:0;}
 else bally=[t.answer,...(t.aliases||[])].some(a=>normOtvet(a)===u)?1:0;
 return {verno:bally===t.points,bally,pusto:false};
}

export const itogVariantBally = (tasks, scores) =>
  tasks.reduce((sum, _, i) => sum + (Number(scores[i]) || 0), 0);

export const summaBallov = (list) =>
  list.reduce((sum, t) => sum + (t ? Number(t.points) || 0 : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

function lcg(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sobratVariant(seed) {
 const rnd=seed===undefined?Math.random:lcg(seed);
 const plan=Math.floor(rnd()*8);
 return TYPE_ORDER.map(tp=>zadaniyaPoTipu(tp)[['7','8','9'].includes(tp)?plan:Math.floor(rnd()*8)]);
}
// ---------- Вспомогательные расчёты (для страницы и тестов) ----------
export function riverBankCalc(river, pt) {
  const [x1, y1] = river[0];
  const [x2, y2] = river[1];
  const cross = (x2 - x1) * (pt.y - y1) - (y2 - y1) * (pt.x - x1);
  return cross > 0 ? 'правый' : cross<0?'левый':'на реке';
}

export function directionCalc(a, b) {
  const dx = b.x - a.x;
  const dy = a.y - b.y;
  const ang = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
  const names = ['север', 'северо-восток', 'восток', 'юго-восток', 'юг', 'юго-запад', 'запад', 'северо-запад'];
  return names[Math.round(ang / 45) % 8];
}

export function schitatRasstoyanie(deg1, hemi1, deg2, hemi2, kmPerDeg = 111) {
  const a = Number(deg1);
  const b = Number(deg2);
  const k = Number(kmPerDeg);
  if (String(deg1).trim()===''||String(deg2).trim()===''||String(kmPerDeg).trim()===''||a>180||b>180||!['N','S'].includes(hemi1)||!['N','S'].includes(hemi2)||!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(k) || a < 0 || b < 0 || k <= 0) {
    return { error: 'Проверьте числа: широта/долгота не меньше 0, длина 1° больше 0.' };
  }
  const same = hemi1 === hemi2;
  const diff = same ? Math.abs(a - b) : a + b;
  const km = Math.round(diff * k * 1000000) / 1000000;
  return { same, diff, km, formula: same ? `|${a} − ${b}| = ${diff}°` : `${a} + ${b} = ${diff}°` };
}

export function podgotovkaPoTemam(weakTypes, dateStr) {
  const now = new Date();
  let daysLeft = 30;
  if (dateStr) {
    const target = new Date(`${dateStr}T00:00:00`);
    if (!Number.isNaN(target.getTime())) {
      daysLeft = Math.max(1, Math.ceil((target.getTime() - now.getTime()) / 86400000));
    }
  }
  const chosen = weakTypes && weakTypes.length ? weakTypes : ['1', '4', '7', '9', '12', '13', '16'];
  const topics = chosen.map((tp) => {
    const row = STRUCTURE.find((r) => r[0] === tp);
    return { type: tp, title: row ? row[1] : `Задание ${tp}`, pts: row ? Number(row[3]) : 1 };
  });
  const plan = topics.map((t, i) => ({
    day: i + 1,
    type: t.type,
    title: t.title,
    pts: t.pts,
    note: `Реши 4–5 заданий № ${t.type} и запиши правило в тетрадь (+${ballySlovo(t.pts)}).`,
  }));
  return { daysLeft, topics, plan };
}

// Контуры собственные: опорные долготы и широты берегов, без заимствованных карт.
// Равнопромежуточная проекция: X=30+180+lon, Y=24+90-lat.
export const COASTS={
 northAmerica:[[-168,65],[-166,61],[-161,59],[-153,57],[-151,60],[-145,60],[-139,59],[-135,57],[-132,54],[-130,51],[-128,50],[-125,48],[-124,43],[-124,40],[-122,37],[-119,34],[-117,32],[-115,30],[-114,27],[-111,24],[-109,23],[-110,27],[-113,31],[-109,31],[-106,29],[-105,25],[-102,22],[-99,19],[-96,16],[-92,15],[-90,15],[-88,16],[-86,15],[-84,11],[-82,9],[-79,9],[-78,8],[-77,10],[-80,12],[-82,15],[-86,18],[-87,21],[-90,22],[-94,19],[-97,22],[-97,27],[-94,29],[-89,29],[-85,30],[-83,29],[-81,25],[-80,26],[-80,32],[-77,35],[-75,38],[-74,40],[-70,42],[-67,45],[-64,46],[-60,47],[-58,51],[-60,54],[-63,57],[-66,60],[-70,61],[-76,62],[-79,57],[-83,53],[-88,52],[-94,57],[-92,62],[-86,65],[-81,68],[-84,72],[-95,73],[-103,70],[-112,70],[-123,70],[-129,70],[-137,69],[-146,70],[-157,71],[-164,69],[-168,66]],
 southAmerica:[[-79,9],[-76,10],[-73,12],[-70,11],[-67,10],[-64,10],[-61,10],[-59,8],[-57,6],[-53,5],[-51,2],[-50,0],[-48,-1],[-44,-2],[-40,-3],[-37,-5],[-35,-6],[-35,-9],[-37,-12],[-39,-15],[-39,-18],[-40,-21],[-43,-23],[-46,-24],[-48,-27],[-50,-29],[-52,-32],[-55,-35],[-58,-36],[-61,-38],[-62,-41],[-65,-42],[-67,-45],[-68,-48],[-69,-51],[-67,-54],[-70,-55],[-74,-52],[-75,-49],[-74,-45],[-73,-42],[-73,-39],[-72,-36],[-72,-33],[-71,-30],[-71,-26],[-70,-22],[-71,-19],[-73,-17],[-76,-14],[-78,-10],[-80,-6],[-81,-3],[-80,0],[-78,2],[-77,5]],
 africa:[[-5,36],[-2,35],[3,36],[7,36],[10,37],[11,34],[14,33],[18,32],[22,32],[25,31],[29,31],[32,30],[34,28],[35,25],[37,21],[39,17],[42,12],[44,11],[47,11],[51,11],[50,8],[48,5],[46,2],[44,-1],[42,-4],[40,-8],[40,-11],[41,-15],[39,-18],[36,-20],[35,-23],[33,-26],[30,-29],[28,-32],[25,-34],[20,-35],[18,-34],[16,-32],[15,-28],[13,-24],[12,-20],[12,-16],[12,-12],[13,-8],[10,-4],[9,0],[9,4],[5,5],[2,6],[-1,5],[-5,5],[-8,4],[-10,6],[-13,9],[-15,11],[-17,14],[-16,18],[-16,21],[-14,25],[-12,28],[-10,30],[-8,32],[-6,34]],
 eurasia:[[-9,36],[-6,36],[-2,37],[0,39],[3,42],[6,43],[8,44],[10,44],[12,42],[16,39],[17,41],[15,45],[18,46],[20,42],[23,38],[26,40],[29,41],[30,44],[34,46],[39,46],[41,43],[36,42],[36,37],[32,36],[29,36],[30,32],[34,31],[35,29],[36,27],[39,22],[43,17],[46,14],[50,15],[55,20],[59,23],[56,26],[52,27],[48,30],[48,31],[50,30],[55,27],[60,25],[64,25],[68,23],[70,21],[72,20],[73,16],[75,11],[77,8],[80,10],[81,16],[83,19],[87,21],[90,22],[93,21],[94,17],[97,16],[98,12],[99,9],[100,5],[103,1],[104,3],[103,7],[101,12],[102,13],[106,10],[109,11],[109,16],[107,21],[110,21],[114,22],[117,24],[120,28],[122,31],[121,36],[124,39],[127,39],[129,42],[130,45],[135,48],[140,51],[140,56],[146,59],[153,58],[157,51],[161,53],[162,57],[164,61],[169,62],[172,65],[179,65],[180,69],[180,71],[171,71],[164,70],[159,72],[150,72],[143,73],[136,72],[129,72],[124,73],[115,73],[108,74],[102,76],[95,76],[88,75],[80,73],[74,73],[69,72],[66,70],[61,69],[57,68],[54,69],[50,68],[45,66],[41,65],[39,67],[36,69],[32,70],[27,71],[22,70],[18,68],[15,65],[13,61],[5,60],[7,58],[11,58],[13,56],[16,56],[18,58],[19,61],[21,64],[24,66],[26,65],[24,61],[22,60],[25,59],[28,60],[29,59],[24,57],[21,55],[16,54],[12,54],[10,55],[8,57],[8,54],[5,52],[3,51],[0,50],[-4,48],[-1,46],[-2,44],[-6,43],[-9,43],[-9,39]],
 australia:[[113,-22],[114,-25],[114,-28],[115,-32],[117,-35],[120,-34],[123,-34],[126,-33],[129,-32],[132,-32],[134,-33],[135,-35],[137,-35],[138,-37],[140,-38],[143,-39],[145,-38],[147,-38],[149,-36],[150,-34],[152,-32],[153,-29],[153,-27],[152,-25],[151,-23],[149,-21],[148,-20],[147,-18],[146,-16],[145,-14],[144,-12],[143,-11],[142,-10],[141,-12],[141,-15],[140,-17],[138,-17],[136,-15],[136,-12],[133,-12],[131,-11],[129,-14],[127,-14],[125,-16],[123,-17],[121,-19],[118,-20],[116,-21]],
 antarctica:[[-180,-77],[-170,-77],[-160,-78],[-150,-76],[-140,-74],[-130,-74],[-122,-73],[-115,-74],[-106,-73],[-98,-73],[-90,-72],[-83,-73],[-77,-72],[-70,-70],[-67,-66],[-61,-63],[-58,-64],[-62,-67],[-65,-72],[-57,-77],[-52,-79],[-40,-78],[-28,-76],[-19,-73],[-12,-71],[-2,-70],[7,-70],[18,-70],[28,-69],[38,-69],[46,-67],[55,-67],[65,-68],[75,-69],[84,-67],[93,-66],[103,-66],[113,-66],[123,-66],[133,-66],[142,-67],[152,-69],[161,-72],[168,-74],[174,-76],[180,-77],[180,-90],[-180,-90]]
};
const ISLANDS=[
 [[-73,78],[-67,81],[-54,83],[-39,83],[-23,81],[-17,77],[-21,72],[-28,69],[-33,66],[-43,60],[-49,62],[-53,67],[-57,72],[-65,76]],
 [[-10,51],[-6,50],[-3,50],[1,52],[0,54],[-4,57],[-6,58],[-7,55]],
 [[-11,52],[-10,55],[-6,55],[-6,52],[-9,51]],
 [[-24,64],[-22,66],[-16,66],[-13,65],[-15,63],[-21,63]],
 [[45,-12],[49,-15],[50,-18],[47,-22],[44,-25],[43,-22],[44,-16]],
 [[128,32],[131,34],[133,35],[137,37],[140,42],[144,44],[145,42],[141,39],[140,36],[136,34],[131,33]],
 [[95,5],[100,2],[104,-2],[106,-5],[103,-6],[99,-3],[96,1]],
 [[106,-6],[111,-6],[115,-8],[110,-8]],
 [[109,1],[112,6],[116,7],[119,2],[118,-4],[114,-4],[110,-2]],
 [[119,1],[121,3],[124,1],[123,-3],[120,-4]],
 [[120,18],[122,19],[124,15],[123,12],[121,14]],[[124,10],[127,8],[126,5],[123,6]],
 [[131,-2],[138,-2],[145,-5],[151,-6],[151,-9],[145,-9],[140,-6],[135,-4]],
 [[76,10],[80,10],[82,8],[80,6],[79,8]],
 [[146,-40],[149,-41],[148,-43],[145,-44],[144,-42]],
 [[166,-34],[174,-35],[178,-39],[175,-41],[171,-39],[170,-36]],
 [[166,-42],[172,-40],[174,-42],[170,-45],[166,-47],[164,-46]],
 [[-85,22],[-80,23],[-75,20],[-78,19],[-83,21]],
 [[-74,20],[-70,20],[-68,18],[-72,18]],
 [[-56,48],[-53,51],[-52,48],[-55,46]],
 [[-88,70],[-80,74],[-77,72],[-80,68]],[[ -100,74],[-96,78],[-88,77],[-85,74],[-92,72]],
 [[-117,72],[-110,75],[-103,73],[-108,71]], [[-122,75],[-115,77],[-111,75],[-117,73]],
 [[178,66],[180,65],[180,71],[177,70]], [[-180,65],[-172,66],[-169,65],[-168,66],[-170,70],[-180,71]]
];
const RIVERS=[
 [[-73,-5],[-69,-5],[-65,-4],[-61,-3],[-56,-2],[-51,0]],
 [[31,3],[31,8],[32,15],[31,20],[30,25],[31,30]],
 [[-95,47],[-92,42],[-91,38],[-90,35],[-91,32],[-90,29]],
 [[90,31],[96,30],[101,29],[105,30],[111,30],[118,32],[121,31]],
 [[85,50],[82,53],[79,57],[71,61],[68,66]],
 [[33,57],[38,57],[44,56],[48,53],[47,49],[48,46]]
];
export const project=(lon,lat)=>[210+lon,114-lat];
const L=(x1,y1,x2,y2,w=1,c='#222')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,f='#fff',s='#222',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const R=(x,y,w,h,f='#fff',stroke='#222')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${stroke}" stroke-width="0.8"/>`;
const P=(pts,f='#eee',w=1)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}" stroke="#222" stroke-width="${w}"/>`;
const Q=(pts,w=1,c='#222')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const T=(x,y,v,size=11,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#222">${esc(v)}</text>`;
const svg=(w,h,b)=>`<svg class="vgpya-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Рисунок к заданию">${b}</svg>`;
function arrow(a,b,w=1.2,head=5){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),u=[dx/len,dy/len];return L(...a,...b,w)+P([b,[b[0]-u[0]*head-u[1]*head/2,b[1]-u[1]*head+u[0]*head/2],[b[0]-u[0]*head+u[1]*head/2,b[1]-u[1]*head-u[0]*head/2]],'#222',0.5);}
function mapBody(d){
 let s=R(30,24,360,180,'#fff');
 for(const p of [...Object.values(COASTS),...ISLANDS])s+=P(p.map(([x,y])=>project(x,y)),'#eee',0.75);
 for(const p of RIVERS)s+=Q(p.map(([x,y])=>project(x,y)),0.65,'#555');
 for(let lon=-180;lon<=180;lon+=30){const [x]=project(lon,0);s+=L(x,24,x,204,lon===0?1.2:0.5,'#777');s+=T(x,17,Math.abs(lon)+'°',11)+T(x,218,Math.abs(lon)+'°',11);}
 for(let lat=-90;lat<=90;lat+=30){const [,y]=project(0,lat);s+=L(30,y,390,y,lat===0?1.2:0.5,'#777');s+=T(23,y+3,Math.abs(lat)+'°',11,'end')+T(397,y+3,Math.abs(lat)+'°',11,'start');}
 s+=T(115,232,'западная долгота',11)+T(300,232,'восточная долгота',11);
 if(d.highlight){const [kind,v]=d.highlight;if(kind==='параллель'){const [,y]=project(0,v);s+=L(30,y,390,y,2.8);}else{const [x]=project(v,0);s+=L(x,24,x,204,2.8);}}
 // Маркер: центр кружка – точная координата; белый фон отделяет букву от линий.
 for(const [v,lon,lat] of d.markers||[]){const [x,y]=project(lon,lat);s+=C(x,y,7.4,'#fff','#222',1.4)+T(x,y+3.8,v,11);}
 return s;
}
function planBody(index,print=false){
 const d=PLANS[index],[[x1,y1],[x2,y2]]=d.river,a=d.a,b=d.b,v=d.test;
 const mid=[(x1+x2)/2,(y1+y2)/2],vec=[(x2-x1)*.18,(y2-y1)*.18];
 let s=R(1,1,158,78,'#fff');
 // Отдельная полоска легенды под полем; север сверху.
 s+=L(x1,y1,x2,y2,5,'#bbb')+L(x1,y1,x2,y2,0.6,'#555')+arrow([mid[0]-vec[0],mid[1]-vec[1]],[mid[0]+vec[0],mid[1]+vec[1]],0.9,3);
 // Дорога проходит в нижней части; лес и холм размещаются в свободных областях.
 s+=Q([[4,74],[33,71],[62,75],[100,73],[136,76],[156,74]],0.7,'#555');
 const reserved=[a,b,v];const segmentDist=(p,q,r)=>{let dx=r[0]-q[0],dy=r[1]-q[1],t=Math.max(0,Math.min(1,((p[0]-q[0])*dx+(p[1]-q[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-q[0]-t*dx,p[1]-q[1]-t*dy);};
 const candidates=[[14,14],[144,18],[14,53],[145,58],[42,12],[115,10],[58,49],[108,62],[43,55],[145,39]];
 const ok=p=>reserved.every(r=>Math.hypot(p[0]-r[0],p[1]-r[1])>17)&&segmentDist(p,[x1,y1],[x2,y2])>12&&segmentDist(p,a,b)>12&&p[0]<140;
 const forest=candidates.find(ok)||[10,47],hill=candidates.find(p=>ok(p)&&Math.hypot(p[0]-forest[0],p[1]-forest[1])>20)||[143,59];
 const tree=(x,y)=>P([[x,y-3],[x-2.8,y+2],[x+2.8,y+2]],'#bbb',0.5)+L(x,y+2,x,y+3.5,0.5);
 for(const [dx,dy] of [[-5,-4],[4,-4],[-5,4],[4,4]])s+=tree(forest[0]+dx,forest[1]+dy);
 for(const r of [8,5,2.8])s+=C(hill[0],hill[1],r,'none','#555',.65);
 const labels=[[a,'А'],[b,'Б'],[v,'В']];
 // geometry measured centre to centre; no length hint on paper.
 s+=L(...a,...b,0.55,'#555');
 const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy); const normal=[-dy/dist,dx/dist];
 for(const [p,n] of labels){const lp=n==='В'?[p[0]+4,p[1]-3]:[p[0]+normal[0]*5,p[1]+normal[1]*5+1.5];s+=C(...p,1.4,'#222','#222',.4)+T(lp[0],lp[1],n,4.5);}
 s+=arrow([151,22],[151,10],.85,3)+T(151,7,'С',4.5)+T(151,27,'Ю',4.5);
 s+=T(4,85,'в 1 см '+d.scale+' м',4.5,'start')+tree(57,83)+T(62,85,'лес',4.5,'start')+C(89,83,2.7,'none','#555',.65)+T(94,85,'холм',4.5,'start')+Q([[120,83],[129,83]],.7,'#555')+T(132,85,'дорога',4.5,'start');
 if(!print)s+=T(80,93,'Длина АБ на листе: '+String(Math.hypot(a[0]-b[0],a[1]-b[1])/10).replace('.',',')+' см',4.5);
 return svg(160,print?89:97,s);
}
function treeBody(d){return svg(280,112,R(59,3,162,28,'#eee')+T(140,20,'География',13)+L(140,31,140,43)+L(74,43,206,43)+L(74,43,74,55)+L(206,43,206,55)+R(4,55,140,26,'#fff')+T(74,71,d.science,12)+R(150,55,126,26,'#fff')+T(213,71,'Другие науки',12)+L(74,81,74,91)+R(4,91,140,19,'#fff')+T(74,104,'?',12));}
function layersBody(d){const cx=78,cy=70;let s=C(cx,cy,59,'#eee')+C(cx,cy,54,'#ddd')+C(cx,cy,30,'#bbb')+C(cx,cy,13,'#fff');const p=[[cx,cy-57,18,13],[cx+38,cy-24,145,26],[cx+18,cy+17,145,90],[cx,cy,145,128]];p.forEach(([a,b,c,e],i)=>s+=L(a,b,c,e,.8)+T(c+(i===0?-4:6),e+4,d.order[i],12));return svg(165,142,s);}
function crustBody(d){let s=mapBody(d);const names=['осадочный','гранитный','базальтовый'];d.sections.forEach((layers,i)=>{
 const x=8+(i%2)*208,y=244+Math.floor(i/2)*82;s+=T(x+12,y+12,i+1,12);
 layers.forEach((l,j)=>{s+=R(x+25,y+j*20+2,173,20,['#fff','#ddd','#bbb'][names.indexOf(l)])+T(x+111,y+j*20+15,l,11);});
 });return svg(420,409,s);}
export function svgZadaniya(t,options={}){if(!t?.svgType)return '';if(t.svgType==='world')return svg(420,238,mapBody(t.data));if(t.svgType==='plan')return planBody(t.data.plan,!!options.print);if(t.svgType==='tree')return treeBody(t.data);if(t.svgType==='layers')return layersBody(t.data);if(t.svgType==='crust')return crustBody(t.data);return '';}
