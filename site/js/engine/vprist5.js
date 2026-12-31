// Движок ВПР по истории 5 класс (2026–2027): проверка ответов, оценка, сборка вариантов,
// счёт лет до н. э. и н. э., SVG-схемы ленты времени, карты и памятников.
import { META, TASKS, TYPE_ORDER, VARIANTS, TIMELINES, REGIONS, ordinal, historical, yearName } from './vprist5-dannye.js';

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
export const letSlovo = (n) => `${n} ${sklonenie(n, 'год', 'года', 'лет')}`;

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
export const MAP_TOLERANCE=12;
export function proveritOtvet(t,raw){
 if(!t||!t.auto)return {verno:false,bally:0,pusto:true};
 let bally=0,pusto=false;
 if(t.mode==='timeline'){
 const val=Array.isArray(raw)?raw:String(raw??'').trim().split(/[ ,;]+/);const want=TIMELINES[t.data.index].indices;
 pusto=!val.some(x=>String(x??'').trim());for(let i=0;i<2;i++)if(/^\d+$/.test(String(val[i]??''))&&+val[i]===want[i])bally++;
 }else if(t.mode==='map'){
 const val=Array.isArray(raw)?raw:[];pusto=!val.some(Boolean);const region=t.data.region;
 t.data.targets.forEach((p,i)=>{const v=val[i];if(!Array.isArray(v)||v.length!==2||!v.every(Number.isFinite))return;const [x,y]=projectMap(region,...v),[a,b]=projectMap(region,p[1],p[2]);if(Math.hypot(x-a,y-b)<=MAP_TOLERANCE)bally++;});
 }else{const r=String(raw??'').trim();pusto=!r;if(r){
 if(t.mode==='ordered'){const d=digits(r);if(d)bally=Math.max(0,2-lev(d,t.answer));}
 else if(t.mode==='letter'){const u=normOtvet(r);const idx='абвг'.indexOf(normOtvet(t.answer));bally=u===normOtvet(t.answer)||u===String(idx+1)?1:0;}
 else bally=[t.answer,...(t.aliases||[])].some(a=>normOtvet(a)===normOtvet(r))?1:0;
 }}
 return {verno:bally===t.points,bally,pusto};
}
export function autoPart(t,raw){
 if(t.mode==='alternate'){const v=t.data.items[Number(raw?.choice)];return !!v&&raw.choice!==''&&String(raw.term).trim()===String(v.number)?1:0;}
 if(t.mode==='cause')return String(raw?.term??'').trim()===String(t.answer)?1:0;
 return 0;
}
export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((t, i) => {
    const sc = Math.max(0, Math.min(t.points, Number(scores[i]) || 0));
    sum += sc;
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t ? t.points : 0), 0);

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
  const rnd = seed === undefined ? Math.random : lcg(seed);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

// ---------- Интерактивный счёт лет до н. э. и н. э. ----------
export const formatGod = (y) => (y < 0 ? `${Math.abs(y)} г. до н. э.` : `${y} г. н. э.`);

export function schetaLet(rawA, eraA, rawB, eraB) {
  const aNum = Number(String(rawA ?? '').trim().replace(/\s+/g, ''));
  const bNum = Number(String(rawB ?? '').trim().replace(/\s+/g, ''));
  if (!Number.isInteger(aNum) || aNum < 1 || aNum > 100000) {
    return { error: 'Введите первый год целым числом от 1 до 100 000.' };
  }
  if (!Number.isInteger(bNum) || bNum < 1 || bNum > 100000) {
    return { error: 'Введите второй год целым числом от 1 до 100 000.' };
  }
  if(!['bce','ce'].includes(eraA)||!['bce','ce'].includes(eraB))return {error:'Выберите эру каждой даты.'};
  const yA = eraA === 'bce' ? -aNum : aNum;
  const yB = eraB === 'bce' ? -bNum : bNum;
  let diff = 0;
  let rule = '';
  if ((yA < 0 && yB > 0) || (yA > 0 && yB < 0)) {
    diff = Math.abs(yA) + Math.abs(yB) - 1;
    rule = 'Даты лежат по разные стороны от рубежа эр (нулевого года нет): складываем числа и вычитаем 1.';
  } else {
    diff = Math.abs(Math.abs(yA) - Math.abs(yB));
    rule = 'Обе даты относятся к одной эре: вычитаем меньшее число из большего.';
  }
  const vek = (n) => Math.ceil(n / 100);
  const earlier = yA <= yB ? yA : yB;
  const later = yA <= yB ? yB : yA;
  return {
    yA,
    yB,
    diff,
    rule,
    labelA: formatGod(yA),
    labelB: formatGod(yB),
    earlier: formatGod(earlier),
    later: formatGod(later),
    centuryA: `${vek(aNum)} в. ${eraA === 'bce' ? 'до н. э.' : 'н. э.'}`,
    centuryB: `${vek(bNum)} в. ${eraB === 'bce' ? 'до н. э.' : 'н. э.'}`,
  };
}

export function podgotovkaPoTemam(weakTypes, targetDateStr, targetMark = 4, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '3', '4', '6', '7', '8'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;
  const ptsOf = (tp) => TASKS.find((t) => t.type === tp)?.points ?? 1;

  let daysLeft = 21;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const ordered = [...items].sort((a, b) => ptsOf(b) - ptsOf(a));
  const gain = ordered.reduce((s, tp) => s + ptsOf(tp), 0);
  const need = targetMark === 5 ? 14 : targetMark === 4 ? 10 : 5;
  const weeks = [];
  const totalWeeks = Math.max(1, Math.min(6, Math.ceil(daysLeft / 7)));
  for (let w = 0; w < totalWeeks; w++) {
    const tp = ordered[w % ordered.length];
    weeks.push({
      week: w + 1,
      type: tp,
      title: nameOf(tp),
      points: ptsOf(tp),
      note: w < ordered.length ? 'Повторите правило и решите 3–4 задания этого номера.' : 'Закрепите тему на новом варианте без подсказок.',
    });
  }
  return {
    daysLeft,
    needPoints: need,
    potentialGain: gain,
    topics: ordered.map((tp) => ({ type: tp, title: nameOf(tp), points: ptsOf(tp) })),
    weeks,
  };
}

// Собственные опорные береговые координаты, используются для построения региональных карт.
export const COASTS={
 northAmerica:[[-168,65],[-166,61],[-161,59],[-153,57],[-151,60],[-145,60],[-139,59],[-135,57],[-132,54],[-130,51],[-128,50],[-125,48],[-124,43],[-124,40],[-122,37],[-119,34],[-117,32],[-115,30],[-114,27],[-111,24],[-109,23],[-110,27],[-113,31],[-109,31],[-106,29],[-105,25],[-102,22],[-99,19],[-96,16],[-92,15],[-90,15],[-88,16],[-86,15],[-84,11],[-82,9],[-79,9],[-78,8],[-77,10],[-80,12],[-82,15],[-86,18],[-87,21],[-90,22],[-94,19],[-97,22],[-97,27],[-94,29],[-89,29],[-85,30],[-83,29],[-81,25],[-80,26],[-80,32],[-77,35],[-75,38],[-74,40],[-70,42],[-67,45],[-64,46],[-60,47],[-58,51],[-60,54],[-63,57],[-66,60],[-70,61],[-76,62],[-79,57],[-83,53],[-88,52],[-94,57],[-92,62],[-86,65],[-81,68],[-84,72],[-95,73],[-103,70],[-112,70],[-123,70],[-129,70],[-137,69],[-146,70],[-157,71],[-164,69],[-168,66]],
 southAmerica:[[-79,9],[-76,10],[-73,12],[-70,11],[-67,10],[-64,10],[-61,10],[-59,8],[-57,6],[-53,5],[-51,2],[-50,0],[-48,-1],[-44,-2],[-40,-3],[-37,-5],[-35,-6],[-35,-9],[-37,-12],[-39,-15],[-39,-18],[-40,-21],[-43,-23],[-46,-24],[-48,-27],[-50,-29],[-52,-32],[-55,-35],[-58,-36],[-61,-38],[-62,-41],[-65,-42],[-67,-45],[-68,-48],[-69,-51],[-67,-54],[-70,-55],[-74,-52],[-75,-49],[-74,-45],[-73,-42],[-73,-39],[-72,-36],[-72,-33],[-71,-30],[-71,-26],[-70,-22],[-71,-19],[-73,-17],[-76,-14],[-78,-10],[-80,-6],[-81,-3],[-80,0],[-78,2],[-77,5]],
 africa:[[-5,36],[-2,35],[3,36],[7,36],[10,37.4],[11.1,37.1],[10.8,36.65],[11,34],[14,33],[18,32],[22,32],[25,31],[29,31],[32,30],[34,28],[35,25],[37,21],[39,17],[42,12],[44,11],[47,11],[51,11],[50,8],[48,5],[46,2],[44,-1],[42,-4],[40,-8],[40,-11],[41,-15],[39,-18],[36,-20],[35,-23],[33,-26],[30,-29],[28,-32],[25,-34],[20,-35],[18,-34],[16,-32],[15,-28],[13,-24],[12,-20],[12,-16],[12,-12],[13,-8],[10,-4],[9,0],[9,4],[5,5],[2,6],[-1,5],[-5,5],[-8,4],[-10,6],[-13,9],[-15,11],[-17,14],[-16,18],[-16,21],[-14,25],[-12,28],[-10,30],[-8,32],[-6,34]],
 eurasia:[[-9,36],[-6,36],[-2,37],[0,39],[3,42],[6,43],[8,44],[10,44],[12,42],[16,39],[17,41],[15,45],[18,46],[19,43],[20,40],[21,38],[21.1,37.2],[22.2,36.4],[23.2,36.6],[24.0,37.9],[23.7,38.4],[24.5,40.0],[26,40],[29,41],[30,44],[34,46],[39,46],[41,43],[36,42],[36,37],[32,36],[29,36],[30,32],[34,31],[35,29],[36,27],[39,22],[43,17],[46,14],[50,15],[55,20],[59,23],[56,26],[52,27],[48,30],[48,31],[50,30],[55,27],[60,25],[64,25],[68,23],[70,21],[72,20],[73,16],[75,11],[77,8],[80,10],[81,16],[83,19],[87,21],[90,22],[93,21],[94,17],[97,16],[98,12],[99,9],[100,5],[103,1],[104,3],[103,7],[101,12],[102,13],[106,10],[109,11],[109,16],[107,21],[110,21],[114,22],[117,24],[120,28],[122,31],[121,36],[124,39],[127,39],[129,42],[130,45],[135,48],[140,51],[140,56],[146,59],[153,58],[157,51],[161,53],[162,57],[164,61],[169,62],[172,65],[179,65],[180,69],[180,71],[171,71],[164,70],[159,72],[150,72],[143,73],[136,72],[129,72],[124,73],[115,73],[108,74],[102,76],[95,76],[88,75],[80,73],[74,73],[69,72],[66,70],[61,69],[57,68],[54,69],[50,68],[45,66],[41,65],[39,67],[36,69],[32,70],[27,71],[22,70],[18,68],[15,65],[13,61],[5,60],[7,58],[11,58],[13,56],[16,56],[18,58],[19,61],[21,64],[24,66],[26,65],[24,61],[22,60],[25,59],[28,60],[29,59],[24,57],[21,55],[16,54],[12,54],[10,55],[8,57],[8,54],[5,52],[3,51],[0,50],[-4,48],[-1,46],[-2,44],[-6,43],[-9,43],[-9,39]],
 australia:[[113,-22],[114,-25],[114,-28],[115,-32],[117,-35],[120,-34],[123,-34],[126,-33],[129,-32],[132,-32],[134,-33],[135,-35],[137,-35],[138,-37],[140,-38],[143,-39],[145,-38],[147,-38],[149,-36],[150,-34],[152,-32],[153,-29],[153,-27],[152,-25],[151,-23],[149,-21],[148,-20],[147,-18],[146,-16],[145,-14],[144,-12],[143,-11],[142,-10],[141,-12],[141,-15],[140,-17],[138,-17],[136,-15],[136,-12],[133,-12],[131,-11],[129,-14],[127,-14],[125,-16],[123,-17],[121,-19],[118,-20],[116,-21]],
 antarctica:[[-180,-77],[-170,-77],[-160,-78],[-150,-76],[-140,-74],[-130,-74],[-122,-73],[-115,-74],[-106,-73],[-98,-73],[-90,-72],[-83,-73],[-77,-72],[-70,-70],[-67,-66],[-61,-63],[-58,-64],[-62,-67],[-65,-72],[-57,-77],[-52,-79],[-40,-78],[-28,-76],[-19,-73],[-12,-71],[-2,-70],[7,-70],[18,-70],[28,-69],[38,-69],[46,-67],[55,-67],[65,-68],[75,-69],[84,-67],[93,-66],[103,-66],[113,-66],[123,-66],[133,-66],[142,-67],[152,-69],[161,-72],[168,-74],[174,-76],[180,-77],[180,-90],[-180,-90]]
};
const ISLANDS=[
 [[12.4,38.1],[13.4,38.2],[15.6,38.2],[15.1,37.0],[14.5,36.7],[13.2,37.4]], [[8.2,41.1],[9.5,41.3],[9.6,39.1],[8.5,39.0]], [[8.6,42.9],[9.5,43.0],[9.5,41.4],[8.7,41.5]], [[23.5,35.5],[24.7,35.6],[26.3,35.3],[26.0,34.9],[24.0,35.0]], [[32.2,35.2],[33.6,35.7],[34.6,35.7],[34.1,34.9],[32.6,34.7]],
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
// Речные линии – упрощённые опорные точки (долгота, широта).
const RIVERS=[
 [[31,20],[30.5,23],[32.9,24.0],[32.64,25.7],[32.1,26.6],[31.2,27.3],[30.8,28.3],[31.25,29.85],[31.24,30.05],[30.5,31.15]],
 [[31.24,30.05],[31.6,30.75],[31.8,31.5]],
 [[39,39],[38.5,37],[38.2,36.7],[39.5,35.7],[41,34.8],[42.1,34.3],[43,33.7],[44.42,32.54],[45.1,31.7],[46.10,30.96],[48.0,30.4]],
 [[40,38],[42,37.5],[43.15,36.36],[43.7,35.3],[44.4,33.4],[45.6,32.1],[46.9,31.5],[48,30.4]],
 [[78,34],[75,35],[73,34.5],[71.8,32.5],[70.7,31.1],[69,29],[68.14,27.33],[68.4,25.4],[67.5,24.0]],
 [[79,30.9],[80,29],[82,27],[84,26],[87,25],[89,24],[90.2,23],[90,22]],
 [[101,34.7],[103,36.1],[105.9,37.5],[107,40.5],[110.0,40.6],[111.2,39.5],[110.3,36.5],[110.4,34.6],[112.4,34.9],[115.1,35.3],[117.1,36.8],[119.1,37.8]],
 [[96,33],[100,30],[103,29],[106,29.5],[109,30.5],[112,30.4],[115,29.8],[118,31.2],[121.5,31.3]]
];
const L=(x1,y1,x2,y2,w=1,c='#222')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,f='#fff',stroke='#222',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${stroke}" stroke-width="${w}"/>`;
const R=(x,y,w,h,f='#fff',st='#222')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${st}" stroke-width="0.9"/>`;
const P=(pts,f='#eee',w=1)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}" stroke="#222" stroke-width="${w}"/>`;
const Q=(pts,w=1,c='#222')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const T=(x,y,v,size=11,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#222">${esc(v)}</text>`;
const path=(d,f='none',w=1)=>`<path d="${d}" fill="${f}" stroke="#222" stroke-width="${w}"/>`;
const svg=(w,h,b)=>`<svg class="vipya-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Рисунок к заданию">${b}</svg>`;
export const timelineX=(d,i)=>34+(i-1)*352/(d.count-1);
export function timelinePick(task,x){const d=TIMELINES[task.data.index],i=Math.round((x-34)*(d.count-1)/352)+1;return i>=1&&i<=d.count?i:null;}
function timelineBody(t,marks=[]){
 const d=TIMELINES[t.data.index];let s=L(16,39,404,39,1.5)+P([[404,39],[396,35],[396,43]],'#222');
 for(let i=1;i<=d.count;i++){const x=timelineX(d,i);s+=L(x,31,x,47,1)+T(x,62,i,12);if(d.labels.includes(i)){const yr=historical(ordinal(d.start)+(i-1)*d.step);s+=T(x,18,Math.abs(yr)+(yr<0?' до н. э.':' н. э.'),11);}}
 // Labels and marks never contain answers unless an answer key is requested.
 marks.forEach((v,j)=>{if(j===1&&String(v)===String(marks[0]))return;if(v!==''&&Number.isInteger(+v)&&+v>=1&&+v<=d.count){const x=timelineX(d,+v);s+=C(x,39,5.5,'#222','#222',0.5)+T(x,76,j===0&&String(marks[0])===String(marks[1])?'А, Б':j===0?'А':'Б',12);}});
 return svg(420,82,s);
}
export function svgTimeline(yA,yB){
 const a=ordinal(yA),b=ordinal(yB),lo=Math.min(a,b),hi=Math.max(a,b);const x=v=>hi===lo?210:48+324*(v-lo)/(hi-lo);
 const pa=x(a),pb=x(b);let s=L(20,40,400,40,1.3)+P([[400,40],[392,36],[392,44]],'#222')+C(pa,40,4.4,'#222')+C(pb,40,4.4,'#222')+T(pa,24,yearName(yA),11)+T(pb,60,yearName(yB),11);
 if(lo<=0&&hi>=1){const boundary=x(.5);s+=L(boundary,30,boundary,50,1,'#777')+T(boundary,76,'рубеж эр',11);}
 return svg(420,82,s);
}
export function mapFrame(region){
 const r=REGIONS[region];const scale=Math.min(360/(r.lon1-r.lon0),196/(r.lat1-r.lat0));const width=(r.lon1-r.lon0)*scale,height=(r.lat1-r.lat0)*scale;return {...r,scale,width,height,left:(420-width)/2,top:25,W:420,H:height+52};
}
export function projectMap(region,lon,lat){const d=mapFrame(region);return [d.left+(lon-d.lon0)*d.scale,d.top+(d.lat1-lat)*d.scale];}
export function unprojectMap(region,x,y){const d=mapFrame(region);if(x<d.left||x>d.left+d.width||y<d.top||y>d.top+d.height)return null;return [d.lon0+(x-d.left)/d.scale,d.lat1-(y-d.top)/d.scale];}
// Sutherland–Hodgman polygon clipping, single coordinate system, no SVG clipping paths.
function clipPoly(points,r){
 let p=points;
 for(const [axis,bound,sgn] of [[0,r.lon0,1],[0,r.lon1,-1],[1,r.lat0,1],[1,r.lat1,-1]]){
  const inside=a=>(a[axis]-bound)*sgn>=0;const cross=(a,b)=>{const z=(bound-a[axis])/(b[axis]-a[axis]);return axis===0?[bound,a[1]+z*(b[1]-a[1])]:[a[0]+z*(b[0]-a[0]),bound];};
  const q=[];for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i];if(inside(b)){if(!inside(a))q.push(cross(a,b));q.push(b);}else if(inside(a))q.push(cross(a,b));}p=q;if(!p.length)break;
 }
 return p;
}
function clipSegment(a,b,r){
 const dx=b[0]-a[0],dy=b[1]-a[1];let u=0,v=1;
 for(const [p,q] of [[-dx,a[0]-r.lon0],[dx,r.lon1-a[0]],[-dy,a[1]-r.lat0],[dy,r.lat1-a[1]]]){if(p===0){if(q<0)return null;}else{const t=q/p;if(p<0)u=Math.max(u,t);else v=Math.min(v,t);if(u>v)return null;}}
 return [[a[0]+u*dx,a[1]+u*dy],[a[0]+v*dx,a[1]+v*dy]];
}
function mapBody(t,marks=[]){
 const region=t.data.region,f=mapFrame(region),proj=p=>projectMap(region,...p);
 let s=R(f.left,f.top,f.width,f.height,'#fff');
 for(const poly of [...Object.values(COASTS),...ISLANDS]){const p=clipPoly(poly,f);if(p.length>=3)s+=P(p.map(proj),'#eee',.8);}
 for(const river of RIVERS)for(let j=1;j<river.length;j++){const p=clipSegment(river[j-1],river[j],f);if(p)s+=Q(p.map(proj),1.4,'#555');}
 const step=[1,2,5,10,15,20,30,45].find(k=>k*f.scale>=49)||45;
 for(let lon=Math.ceil(f.lon0/step)*step;lon<=f.lon1;lon+=step){const [x]=proj([lon,f.lat0]);s+=L(x,f.top,x,f.top+f.height,.55,'#777')+T(x,17,Math.abs(lon)+'°'+(lon<0?' з.':lon>0?' в.':''),11)+T(x,f.top+f.height+15,Math.abs(lon)+'°',11);}
 for(let lat=Math.ceil(f.lat0/step)*step;lat<=f.lat1;lat+=step){const [,y]=proj([f.lon0,lat]);s+=L(f.left,y,f.left+f.width,y,.55,'#777')+T(f.left-4,y+3,Math.abs(lat)+'°',11,'end');}
 // A compass indicator is outside the plot. Latitudes of all regions are north.
 s+=T(16,12,'С ↑',11);
 const gl={egypt:[['Нил',33.5,27.6]],meso:[['Евфрат',37.6,32.7],['Тигр',46.3,37.2]],aegean:[['Эгейское море',27.4,36.5]],mediterranean:[['Средиземное море',22,32.6]],west:[['Средиземное море',19,34.5],['Нил',34,26]],persia:[['Персидский залив',53,26.4]],india:[['Инд',66,31.2]],china:[['Хуанхэ',114.5,39.4]]};
 for(const [v,lon,lat] of gl[region]||[]){if(t.mode==='text'&&t.answer.toLowerCase()===v.toLowerCase())continue;const [x,y]=proj([lon,lat]);s+=T(x,y,v,11);}
 const mark=(p,v)=>{const [x,y]=proj(p);return C(x,y,7,'#fff','#222',1.4)+T(x,y+3.8,v,11);};
 for(const [v,lon,lat] of t.data.markers||[])s+=mark([lon,lat],v);
 marks.forEach((p,j)=>{if(Array.isArray(p)&&p.every(Number.isFinite))s+=mark(p,j===0?'А':'Б');});
 return svg(420,f.H,s);
}
// Все памятники рисуются из собственных векторных контуров, без готовых картинок.
function monument(k,x0){
 const L2=(a,b,c,d,w=1)=>L(x0+a,b,x0+c,d,w);
 const C2=(a,b,r,f)=>C(x0+a,b,r,f);
 const R2=(a,b,w,h,f)=>R(x0+a,b,w,h,f);
 const P2=(p,f,w)=>P(p.map(([a,b])=>[x0+a,b]),f,w);
 const Q2=(p,w)=>Q(p.map(([a,b])=>[x0+a,b]),w);
 let s=L2(4,105,132,105);
 if(k==='egypt'){
  s+=P2([[5,74],[46,10],[85,74]],'#ddd')+P2([[46,10],[98,69],[85,74]],'#bbb')+P2([[73,75],[110,28],[132,75]],'#eee')+L2(46,10,46,73,.7);
  // Sphinx: recumbent body, lion paws and human head with headdress.
  s+=P2([[13,97],[17,85],[58,85],[65,90],[65,74],[78,74],[82,88],[88,95],[126,95],[126,103],[10,103]],'#ccc')+P2([[63,74],[60,62],[65,52],[79,52],[83,64],[80,74]],'#bbb')+C2(72,64,7,'#eee')+L2(75,66,78,67)+L2(52,97,83,97);
 }else if(k==='ziggurat'){
  s+=P2([[7,103],[15,81],[120,81],[130,103]],'#bbb')+R2(23,61,91,20,'#ccc')+R2(36,43,65,18,'#ddd')+R2(50,27,36,16,'#eee')+P2([[31,102],[55,61],[70,61],[54,102]],'#fff');
  for(let i=0;i<7;i++)s+=L2(34+i*3.2,97-i*5,55+i*2.9,97-i*5,.7);
  s+=R2(60,32,12,11,'#555');
 }else if(k==='parthenon'){
  s+=P2([[9,35],[68,8],[126,35]],'#eee')+R2(12,35,112,9,'#bbb')+R2(9,92,118,6,'#ddd')+R2(4,98,128,7,'#eee');
  for(let i=0;i<7;i++){const a=15+i*16;s+=R2(a,44,8,48,'#fff')+L2(a+2,46,a+2,90,.6)+R2(a-1,43,10,3,'#bbb');}
 }else if(k==='colosseum'){
  s+=P2([[9,47],[22,30],[51,22],[90,27],[126,45],[126,99],[12,104]],'#ddd')+Q2([[9,47],[46,41],[90,42],[126,45]],1.4)+L2(12,62,126,60)+L2(12,80,126,79);
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){const a=17+i*17,b=48+row*18;s+=R2(a,b+6,9,9,'#fff')+C2(a+4.5,b+6,4.5,'#fff')+R2(a,b+6,9,9,'#fff');}
 }else if(k==='wall'){
  s+=P2([[3,88],[26,65],[49,70],[65,42],[93,55],[119,16],[133,22],[104,74],[84,71],[59,97],[33,89],[7,105]],'#ddd');
  for(const [a,b] of [[18,57],[61,33],[111,10]]){s+=R2(a,b,19,24,'#bbb')+R2(a-2,b-4,23,5,'#eee');for(let j=0;j<3;j++)s+=R2(a+j*7,b-7,5,4,'#ccc');s+=R2(a+7,b+8,5,8,'#fff');}
  s+=Q2([[28,73],[49,77],[78,55],[94,61],[119,33]],.9);
 }else if(k==='stupa'){
  s+=R2(10,94,116,10,'#ddd')+R2(21,85,94,9,'#bbb');
  s+=path(`M${x0+25} 85 C${x0+25} 15 ${x0+111} 15 ${x0+111} 85Z`,'#eee',1.5)+R2(53,32,30,10,'#bbb')+L2(68,32,68,12,1.3)+P2([[47,20],[89,20],[68,13]],'#ddd')+P2([[53,10],[83,10],[68,4]],'#eee');
  for(let i=0;i<6;i++)s+=R2(15+i*19,96,3,9,'#bbb');
 }else if(k==='ship'){
  s+=P2([[10,77],[125,77],[115,94],[33,100],[19,88]],'#bbb')+Q2([[10,77],[6,61],[11,53]],2)+Q2([[125,77],[131,58],[126,48]],2)+L2(66,13,66,77,2)+L2(29,23,104,23,1.5)+P2([[31,24],[103,24],[96,66],[37,66]],'#eee')+Q2([[44,25],[45,65],[58,25],[60,65],[73,25],[76,65],[88,25],[89,65]],.6)+L2(66,16,14,74,.7)+L2(66,16,123,74,.7);
  s+=P2([[125,59],[123,48],[126,37],[128,35],[129,41],[135,40],[136,46],[129,49],[129,60]],'#bbb')+C2(130,43,1,'#222'); for(let i=0;i<5;i++)s+=C2(35+i*15,84,2.5,'#fff');
 }else if(k==='ishtar'){
  s+=R2(10,26,25,77,'#bbb')+R2(101,26,25,77,'#bbb')+R2(35,37,66,66,'#ddd');
  for(const a of [12,22,102,112])s+=R2(a,19,8,8,'#bbb');
  s+=path(`M${x0+48} 103 L${x0+48} 74 Q${x0+48} 52 ${x0+68} 47 Q${x0+88} 52 ${x0+88} 74 L${x0+88} 103Z`,'#fff',1.5);
  for(let y=36;y<=86;y+=16)for(const a of [20,112]){s+=P2([[a-7,y],[a+4,y],[a+7,y+3],[a+2,y+5],[a-7,y+5]],'#fff')+L2(a-5,y+5,a-5,y+10,.7)+L2(a+2,y+5,a+2,y+10,.7);}
 }
 return s;
}
function monumentsBody(t){return svg(420,128,t.data.keys.map((k,i)=>monument(k,3+i*138)+T(70+i*138,121,['А','Б','В'][i],13)).join(''));}
export function svgZadaniya(t,opts={}){
 if(!t.svgType)return '';
 if(t.svgType==='timeline')return timelineBody(t,opts.answers?TIMELINES[t.data.index].indices:opts.marks||[]);
 if(t.svgType==='map'||t.svgType==='pickmap')return mapBody(t,opts.answers&&t.svgType==='pickmap'?t.data.targets.map(p=>p.slice(1)):opts.marks||[]);
 if(t.svgType==='monuments')return monumentsBody(t);return '';
}
