// Движок ВПР по географии 8 класс (2026–2027 учебный год, формат 2027):
// проверка ответов, оценка, сборка вариантов, расчёт плана подготовки и точные SVG-схемы.
import { META, TASKS, TYPE_ORDER, VARIANTS, WEATHER, CLIMATES, POP, CITIES } from './vprgeo8-dannye.js';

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
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) {
    throw new Error('Некорректное число баллов');
  }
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

const digits=s=>/^\s*[0-9](?:[0-9,;\s]*)$/.test(String(s))?String(s).replace(/[,;\s]/g,''):'';
const parts=s=>Array.isArray(s)?s.map(String):String(s??'').split(/[;\n]+/);
const numeric=s=>/^[+−-]?\d+(?:[.,]\d+)?$/.test(String(s).trim())?Number(String(s).trim().replace('−','-').replace(',','.')):NaN;
export function proveritOtvet(t,raw){
 if(!t||!t.auto)return {verno:false,bally:0,pusto:true};
 const r=String(raw??'').trim();if(!r)return {verno:false,bally:0,pusto:true};
 let bally=0;
 if(t.mode==='pair'){const a=parts(raw),w=parts(t.answer);if(normOtvet(a[0])===normOtvet(w[0]))bally++;if(numeric(a[1])===numeric(w[1]))bally++;}
 else if(t.mode==='ordered2'){const a=Array.isArray(raw)?raw.map(String):digits(raw).split('');const w=t.answer.split('');if(a.length<=2){for(let i=0;i<2;i++)if(a[i]===w[i])bally++;}}
 else if(t.mode==='climTable'){const a=parts(raw),w=parts(t.answer);const letter=normOtvet(a[0]).replace(/a/g,'а').replace(/b/g,'б');if(letter===normOtvet(w[0]))bally++;if(a.length===4&&[1,2,3].every(i=>numeric(a[i])===numeric(w[i])))bally++;}
 else if(t.mode==='digits'||t.mode==='set'){let a=digits(raw),w=t.answer;if(t.mode==='set'){a=[...a].sort().join('');w=[...w].sort().join('');}bally=a===w?1:0;}
 else bally=normOtvet(raw)===normOtvet(t.answer)?1:0;
 return {verno:bally===t.points,bally,pusto:false};
}
export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((t, i) => {
    if (!t) return;
    sum += Number(scores[i]) || 0;
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t ? Number(t.points) : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === String(type));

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

export function sobratVariant(seed){
 const rnd=seed===undefined?Math.random:lcg(seed),w=Math.floor(rnd()*8),c=Math.floor(rnd()*8);
 return TYPE_ORDER.map(tp=>zadaniyaPoTipu(tp)[['8','9'].includes(tp)?w:['10','11'].includes(tp)?c:Math.floor(rnd()*8)]);
}
export function podgotovkaPoTemam(weakTypes, targetMark, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const markNum = Number(targetMark) || 4;
  const needPts = markNum === 5 ? 17 : markNum === 4 ? 11 : 6;
  const items = unique.length ? unique : ['1', '2', '3', '10', '13', '14'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;
  const ptsOf = (tp) => TASKS.find((t) => t.type === tp)?.points ?? 1;

  // Сортируем: сначала задания по 2 балла, потом по номеру
  const prioritized = [...items].sort((a, b) => ptsOf(b) - ptsOf(a) || Number(a) - Number(b));
  const potentialPts = prioritized.reduce((s, tp) => s + ptsOf(tp), 0);

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(prioritized.length, Math.min(21, daysLeft)));
  for (let i = 0; i < totalDays; i++) {
    const tp = prioritized[i % prioritized.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      points: ptsOf(tp),
      note: i < prioritized.length ? 'Разбери правило и реши 3 задачи этого номера.' : 'Повторение без подсказок.',
    });
  }
  return {
    daysLeft,
    targetMark: markNum,
    needPts,
    potentialPts,
    topics: prioritized.map((tp) => ({ type: tp, title: nameOf(tp), points: ptsOf(tp) })),
    plan,
  };
}

// Опорные координаты контуров материков для учебной карты.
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
// Схематический контур основной территории РФ по опорным координатам (долгота, широта).
// Долготы восточнее 180° продолжаются до 191°.
export const RUSSIA=[
 [30.9,69.9],[32.2,69.9],[35.1,69.2],[38.9,68.9],[41.3,66.4],[39.9,66.1],[36.6,66.5],[34,67.2],[33,66.8],[35.8,65.3],[36.8,64.5],[39.9,64.5],[40.4,65.6],[43.5,66.1],[44.1,67.9],[47.9,67.7],[49.7,68.6],[53.2,68.1],[55.1,68.8],[59.5,68.9],[60.5,69],[66,68.2],[68,69.1],[68,71.3],[70.5,72.8],[73.3,72.0],[73.5,70.1],[75.7,67],[77.2,69.0],[78,72.2],[80,73.3],[83,73.4],[86,72.0],[87,70.7],[89,71.2],[90,73.2],[95,75.0],[100,76.0],[104.25,77.72],[108,76.5],[112,75.7],[116,74.1],[119,73.3],[122,72.5],[126,73.7],[130,71.6],[134,71.3],[139,71.7],[144,72.2],[148,71.1],[152,70.7],[158,70.0],[163,69.8],[166,69.7],[170,69.6],[174,69.9],[179,69.6],[183,68.9],[188,66.5],[190.35,66.08],[189,65.3],[186,64.5],[181,64.3],[177,63.4],[175,62.5],[170,60.0],[166,60.3],[164,58.3],[162,56.2],[160,54.5],[158,52.3],[156.6,50.9],[155.6,51.7],[156,53.4],[156.6,55.3],[155.6,57],[158,59],[160,61.3],[157,62.0],[154,60.0],[150,59.4],[146,59.1],[142.5,58.2],[140.1,56.3],[137.4,54.8],[139.7,53.4],[141.4,52.3],[140.8,50.5],[138.3,47.9],[136.7,45.3],[134.9,43.9],[132.0,43.1],[130.7,42.4],[130.4,43.2],[131.2,44.9],[133.1,45.1],[134.3,47.2],[134.8,48.5],[132,47.8],[129.6,48.7],[127.5,50.3],[124.7,53.1],[121.4,53.3],[120.0,52.1],[119.0,50.4],[116.8,49.8],[115,49.9],[113,49.6],[110,50.0],[108.0,49.4],[105,50.3],[103,50.2],[100,50.6],[97.7,49.8],[95.5,50.0],[92,50.8],[90.0,49.0],[87.8,49.2],[86.7,49.8],[85,49],[82.0,50.1],[80,51.5],[77,53.4],[74,54],[71,54.1],[69,55.1],[65.5,54.2],[61.0,54.1],[60.0,52.0],[58.6,51.1],[56.5,51.1],[54.5,50.7],[51,51.5],[49.0,51.1],[48.5,49.8],[47.1,49.0],[47.0,48.2],[49.0,46.8],[48.7,46.3],[47.4,45.8],[47.0,44.6],[47.6,43.7],[48.6,41.9],[47.7,41.3],[46.5,41.9],[45.6,42.7],[44.5,42.7],[43.6,43.0],[42.9,43.2],[41.7,43.5],[40.0,43.4],[38.5,44.0],[37.6,44.7],[37,45.3],[38,46.0],[38.9,47.1],[39.3,47.9],[39.9,48.3],[40.1,49.5],[38.4,49.9],[37.5,50.4],[36.5,50.3],[35,50.6],[34,51.8],[33,52.4],[32.0,52.0],[31.2,52.1],[31.5,53.1],[32.2,54.1],[31,55.0],[30.0,55.8],[28.2,56.1],[27.5,57.5],[27.8,58.6],[28.0,59.5],[29.8,60.1],[28.6,61.1],[29.6,62.4],[30.1,63.5],[30.3,65],[29.7,66.2],[29.4,67.5],[28.9,68.8],[30.9,69.9]
];
const RU_ISLANDS=[
 [[19,54.3],[20.1,54.3],[22.8,54.4],[22.9,55.1],[21.0,55.3],[19.1,54.9]], // Калининградская область
 [[52,71],[55,71.5],[57,73],[60,75],[65,77],[68,76],[65,74],[61,72],[57,71]], // Новая Земля
 [[90,77],[96,79],[102,79],[104,78],[100,77],[95,77]], [[97,80],[104,81],[107,79],[102,79]],
 [[138,74],[143,75.5],[149,75],[147,73],[141,73]], [[142,76],[149,77],[152,76],[147,75]],
 [[179,70.8],[184,71.5],[187,71],[182,70.8]],
 [[142,54.1],[143,54.4],[144,53],[144.3,51],[143.6,49],[142.9,47],[143.1,45.9],[142,46.5],[141.9,48.4],[142,51.2]],
 [[145,44],[146,45],[147,46],[149,46.7],[148,45.4]],[[151,46.8],[153,48.4],[152,49.3],[150,48.0]]
];
const RU_RIVERS=[
 [[32.5,57.3],[35,57],[38,57.9],[43.8,56.3],[48.5,55.9],[49.1,53.2],[46.4,51.5],[44.5,48.7],[48.1,46.4]],
 [[38,54],[40,52],[41,50],[40.7,48.7],[42,48],[43,48.7],[41,47.6],[39.5,47.2]],
 [[85,52],[83,54.9],[81.5,56.5],[79,59],[74.5,61],[69.4,62],[68.5,65.6],[66.5,66.5],[72.2,67.2]],
 [[94,51.7],[92,55],[92.8,56],[89.6,59],[89.3,62],[87.5,66],[86.2,69.4],[81,71.8]],
 [[107,53],[109,56],[114,59],[124,60],[129.7,62],[124,66.5],[123.6,69],[127,71.5],[129,73.5]],
 [[120,53],[123,53],[127.5,50.3],[130,48.8],[134,48.5],[135.1,48.5],[140,50.5],[140.7,53]],
 [[46,61.2],[45,63],[42,64.5],[40.5,64.5]]
];
const NEIGHBOR_BORDERS=[[[11,59],[12,62],[14,64],[16,66],[20,69]],[[23,66],[22,68],[20.7,69]],[[24.3,58],[25.8,57.8],[27.4,57.5]],[[21.1,56],[24.3,56.0],[26.5,55.7]],[[14.2,54],[14.7,52],[15,51]],[[22.8,54.4],[23.5,54]],[[87.8,49.2],[90,46],[96,42.8],[105,42],[111,44],[116,46],[119,49]],[[80.5,43],[82.7,45],[84,47],[86.7,49.8]],[[55,43],[58,45],[61,44],[64,41],[69,41],[71,42]],[[124,40],[126,41.5],[129.7,42.4]]];
const WATER_POLYS=[[[30.2,60.2],[30.5,61.2],[31.4,61.6],[32.4,61.0],[32.7,60.5],[31.2,60.1]],[[33.7,61],[34.3,62.8],[35.6,62.9],[36,61.5],[35.5,60.9]],[[103.7,51.6],[104.5,52],[106.2,53],[108,54.7],[109.5,55.7],[109.7,54.8],[108.6,53.3],[106.5,52.3],[105,51.7]]];
const L=(x1,y1,x2,y2,w=1,c='#222')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const R=(x,y,w,h,f='#fff',s='#222')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="0.8"/>`;
const C=(x,y,r,f='#fff',s='#222',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const P=(pts,f='#eee',w=1)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}" stroke="#222" stroke-width="${w}"/>`;
const Q=(pts,w=1,c='#222')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const T=(x,y,v,size=11,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#222">${esc(v)}</text>`;
const path=(d,f='none',w=1)=>`<path d="${d}" fill="${f}" stroke="#222" stroke-width="${w}"/>`;
const svg=(w,h,b)=>`<svg class="vgvos-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Рисунок к заданию">${b}</svg>`;
const BOXES={all:[15,192,40,83],west:[8,45,46,73],southwest:[38,115,32,64],southcentral:[60,130,32,64],southeast:[58,150,30,64]};
export function mapFrame(box='all'){
 const [lon0,lon1,lat0,lat1]=Array.isArray(box)?box:BOXES[box]||BOXES.all;const scale=Math.min(360/(lon1-lon0),192/(lat1-lat0));let width=(lon1-lon0)*scale,height=(lat1-lat0)*scale;return {lon0,lon1,lat0,lat1,scale,width,height,left:(420-width)/2,top:24,H:height+52};
}
export const projectMap=(b,lon,lat)=>{const f=mapFrame(b);return [f.left+(lon-f.lon0)*f.scale,f.top+(f.lat1-lat)*f.scale];};
function clipPoly(points,r){let p=points;for(const [axis,bound,sgn] of [[0,r.lon0,1],[0,r.lon1,-1],[1,r.lat0,1],[1,r.lat1,-1]]){const inside=a=>(a[axis]-bound)*sgn>=0;const cross=(a,b)=>{const d=(bound-a[axis])/(b[axis]-a[axis]);return axis===0?[bound,a[1]+d*(b[1]-a[1])]:[a[0]+d*(b[0]-a[0]),bound];};let q=[];for(let j=0;j<p.length;j++){const a=p[(j+p.length-1)%p.length],b=p[j];if(inside(b)){if(!inside(a))q.push(cross(a,b));q.push(b);}else if(inside(a))q.push(cross(a,b));}p=q;if(!p.length)break;}return p;}
function clipSegment(a,b,r){const dx=b[0]-a[0],dy=b[1]-a[1];let u=0,v=1;for(const [p,q] of [[-dx,a[0]-r.lon0],[dx,r.lon1-a[0]],[-dy,a[1]-r.lat0],[dy,r.lat1-a[1]]]){if(!p){if(q<0)return null;}else{const t=q/p;if(p<0)u=Math.max(u,t);else v=Math.min(v,t);if(u>v)return null;}}return [[a[0]+u*dx,a[1]+u*dy],[a[0]+v*dx,a[1]+v*dy]];}
function baseMap(box,markers=[],names=false){
 const f=mapFrame(box),proj=p=>projectMap(box,...p);let s=R(f.left,f.top,f.width,f.height,'#fff');
 for(const p of [COASTS.eurasia,...ISLANDS]){const q=clipPoly(p,f);if(q.length>=3)s+=P(q.map(proj),'#eee',.65);}
 for(const p of [RUSSIA,...RU_ISLANDS]){const q=clipPoly(p,f);if(q.length>=3)s+=P(q.map(proj),'#ddd',1);}
 for(const p of WATER_POLYS){const q=clipPoly(p,f);if(q.length>=3)s+=P(q.map(proj),'#fff',.7);}
 for(const river of NEIGHBOR_BORDERS)for(let j=1;j<river.length;j++){const p=clipSegment(river[j-1],river[j],f);if(p)s+=Q(p.map(proj),.55,'#777');}
 for(const river of RU_RIVERS)for(let j=1;j<river.length;j++){const p=clipSegment(river[j-1],river[j],f);if(p)s+=Q(p.map(proj),.85,'#555');}
 // Сетка на равнопромежуточной карте. Восточные долготы >180 подписаны западными.
 const step=[2,5,10,15,20,30,45].find(n=>n*f.scale>=49)||45;
 for(let lon=Math.ceil(f.lon0/step)*step;lon<=f.lon1;lon+=step){const [x]=proj([lon,f.lat0]),txt=lon>180?360-lon+'° з.':lon+'° в.';s+=L(x,f.top,x,f.top+f.height,.5,'#777')+T(x,17,txt,11);}
 for(let lat=Math.ceil(f.lat0/step)*step;lat<=f.lat1;lat+=step){const [,y]=proj([f.lon0,lat]);s+=L(f.left,y,f.left+f.width,y,.5,'#777')+T(f.left-4,y+3,lat+'°',11,'end');}
 // Моря названы только на общей обзорной карте, но в заданиях на их определение названия скрыты.
 if(names){for(const [v,lon,lat] of [['Баренцево море',36,78],['Карское море',72,79],['Море Лаптевых',122,80],['Охотское море',151,53],['Берингово море',178,57]]){if(lon>f.lon0&&lon<f.lon1&&lat>f.lat0&&lat<f.lat1){const [x,y]=proj([lon,lat]);s+=T(x,y,v,11);}}}
 for(const [v,lon,lat] of markers){const [x,y]=proj([lon,lat]);if(lon>=f.lon0&&lon<=f.lon1&&lat>=f.lat0&&lat<=f.lat1)s+=C(x,y,6.8,'#fff','#222',1.2)+T(x,y+3.7,v,11);}
 return s;
}
function russia(t){let box=t.data.region||'all';return svg(420,mapFrame(box).H,baseMap(box,t.data.markers||[]));}
function strata(t){const o=t.data.order,shape=t.data.shape;let s='';const x0=20,x1=260;
 // horizontal or uniformly inclined strata, no inversion.
 const slope=[0,-12,12,-7][shape];
 for(let i=0;i<4;i++){const y=20+i*28;const pts=[[x0,y],[x1,y+slope],[x1,y+28+slope],[x0,y+28]];s+=P(pts,['#fff','#eee','#ccc','#bbb'][i]);s+=T(145,y+17+slope/2,o[i],13);}
 s+=T(140,12,'Поверхность',12);
 return svg(280,150,s);
}
function plotWeather(d){
 const c=d.cities.map(k=>CITIES[k]),lons=c.map(x=>x[1]),lats=c.map(x=>x[2]);
 const box=[Math.min(...lons)-12,Math.max(...lons)+12,Math.min(...lats)-7,Math.max(...lats)+7],f=mapFrame(box),pr=p=>projectMap(box,p[1],p[2]);
 let s=baseMap(box),pts=c.map(pr);const l=pts[d.low],h=pts[d.high],low=[l[0]-10,l[1]-10],high=[h[0]+10,h[1]-10],dist=Math.hypot(high[0]-low[0],high[1]-low[1]);let radius=Math.max(12,Math.min(21,dist/4));
 const rings=(center,letter)=>{const [x,y]=center;let r='';for(let i=0;i<3;i++){const z=radius+8*i;const pts=Array.from({length:49},(_,j)=>[Math.max(f.left,Math.min(f.left+f.width,x+z*Math.cos(j*Math.PI/24))),Math.max(f.top,Math.min(f.top+f.height,y+z*.72*Math.sin(j*Math.PI/24)))]);r+=Q(pts,.85,'#555');}return r+C(x,y,8,'#fff','#222',.7)+T(x,y+4,letter,13);};
 s+=rings(low,'Ц')+rings(high,'А');
 const front=(city,kind,off)=>{
  const [x,y]=city,yy=Math.max(f.top+10,Math.min(f.top+f.height-10,y+off));
  const left=Math.max(f.left+3,x-36),right=Math.min(f.left+f.width-3,x+36);
  let r=L(left,yy,right,yy,1.5);
  for(let a=left+7;a<right-3;a+=13){if(kind==='cold')r+=P([[a-4,yy],[a+4,yy],[a,yy-6]],'#222',.7);else r+=path(`M${a-4} ${yy} Q${a} ${yy-9} ${a+4} ${yy}Z`,'#bbb',.7);}
  return r;
 };
 const isFront=['warm','cold'].includes(d.kind),fp=isFront?pts[d.frontCity]:low;
 s+=front(fp,d.kind==='warm'?'warm':'cold',12)+front(low,d.kind==='warm'?'cold':'warm',27);
 // Размещаем подписи без пересечения с другими подписями и центрами давления.
 const boxes=[...pts.map(([x,y])=>[x-5,y-5,x+5,y+5]),[low[0]-9,low[1]-9,low[0]+9,low[1]+9],[high[0]-9,high[1]-9,high[0]+9,high[1]+9]];
 const overlaps=(a,b)=>a[0]<b[2]+2&&a[2]+2>b[0]&&a[1]<b[3]+2&&a[3]+2>b[1];
 c.forEach((v,i)=>{
  const [x,y]=pts[i],name=v[0],w=Math.max(45,name.length*6.6+5),ht=26;
  let opts=[[x+8,y-13],[x-w-8,y-13],[x-w/2,y-34],[x-w/2,y+9],[x+8,y+7],[x-w-8,y+7],[x+8,y-34],[x-w-8,y-34]];
  let b=opts.map(([l,t])=>[l,t,l+w,t+ht]).find(q=>q[0]>=f.left+1&&q[2]<=f.left+f.width-1&&q[1]>=f.top+1&&q[3]<=f.top+f.height-1&&!boxes.some(a=>overlaps(a,q)));
  if(!b){for(let ty=f.top+2;ty<f.top+f.height-ht&&!b;ty+=5)for(let tx=f.left+2;tx<f.left+f.width-w&&!b;tx+=5){const q=[tx,ty,tx+w,ty+ht];if(!boxes.some(a=>overlaps(a,q)))b=q;}}
  if(!b)b=[x+8,y+7,x+8+w,y+7+ht];boxes.push(b);
  const [bx,by]=b;s+=L(x,y,Math.max(bx,Math.min(x,b[2])),Math.max(by,Math.min(y,b[3])),.6,'#222')+C(x,y,3,'#222','#fff',.8)+R(bx,by,w,ht,'#fff','#fff')+T(bx+2,by+10,name,11,'start')+T(bx+2,by+21,(d.temp[i]>0?'+':'')+d.temp[i]+'° '+({ясно:'Я',облачно:'О',дождь:'Д',снег:'С'}[d.sky[i]]),11,'start');
 });
 const y=f.top+f.height+24;
 s+=T(18,y,'Я – ясно; О – облачно; Д – дождь; С – снег',11,'start')+T(18,y+13,'Ц – циклон, изобары от центра: 990, 995, 1000 гПа',11,'start')+T(18,y+26,'А – антициклон: 1030, 1025, 1020 гПа',11,'start');
 s+=L(18,y+39,48,y+39,1.5)+P([[26,y+39],[34,y+39],[30,y+33]],'#222')+T(53,y+42,'холодный фронт',11,'start');
 s+=L(214,y+39,244,y+39,1.5)+path(`M222 ${y+39} Q226 ${y+30} 230 ${y+39}Z`,'#bbb')+T(249,y+42,'тёплый фронт',11,'start');
 return svg(420,y+49,s);
}
function climateChart(d,y,label){
 const x=44,w=310,h=86,y0=y+18,yb=y0+h,ts=v=>y0+(40-v)*h/90,ps=v=>yb-v*h/180;
 let s=T(210,y+11,'Климатограмма '+label,12)+R(x,y0,w,h,'#fff');
 for(const v of [-40,-20,0,20,40]){const yy=ts(v);s+=L(x,yy,x+w,yy,.5,'#777')+T(x-5,yy+3,v,11,'end');}
 for(const v of [0,60,120,180])s+=T(x+w+5,ps(v)+3,v,11,'start');
 s+=T(x-15,y0-4,'°C',11)+T(x+w+20,y0-4,'мм',11);
 const pts=[];
 for(let i=0;i<12;i++){let xx=x+(i+.5)*w/12;let p=d.p[i],v=d.t[i];s+=R(xx-8,ps(p),16,yb-ps(p),'#ddd','#555');pts.push([xx,ts(v)]);s+=T(xx,yb+12,String(i+1),11);}
 s+=Q(pts,1.8,'#222');for(const j of [0,6]){const [xx,yy]=pts[j];s+=C(xx,yy,2.8,'#222','#fff',.7)+R(xx-12,yy-16,24,12,'#fff','#fff')+T(xx,yy-6,d.t[j]+'°',11);}
 s+=T(210,yb+25,'Осадки за год: '+d.p.reduce((a,b)=>a+b,0)+' мм; 1–12 – месяцы',11);
 return s;
}
function climates(t){const d=CLIMATES[t.data.index];return svg(420,278,climateChart(d.profiles[0],0,'А')+climateChart(d.profiles[1],139,'Б'));}
function population(t){const r=POP[t.data.index],cs=r.map(([k,n])=>[CITIES[k],n]);const lons=cs.map(r=>r[0][1]),lats=cs.map(r=>r[0][2]);const box=[Math.min(...lons)-10,Math.max(...lons)+10,Math.min(...lats)-6,Math.max(...lats)+6],f=mapFrame(box);let s=baseMap(box);cs.forEach(([v,n],i)=>{const [x,y]=projectMap(box,v[1],v[2]);s+=C(x,y,7,'#fff','#222')+T(x,y+3.5,['А','Б','В'][i],11)+T(x,y-10,n,11);});return svg(420,f.H,s);}
function demo(t){const a=t.data.birth,b=t.data.death,x0=45,y0=20,yb=115,H=90;let s=R(x0,y0,315,95,'#fff');for(let k=0;k<=16;k+=4){const y=yb-k*H/16;s+=L(x0,y,360,y,.5,'#777')+T(x0-5,y+3,k,11,'end');}for(let i=0;i<4;i++){const x=85+i*78;const h1=a[i]*H/16,h2=b[i]*H/16;s+=R(x-20,yb-h1,19,h1,'#fff')+R(x+1,yb-h2,19,h2,'#bbb')+T(x-10,yb-h1-3,a[i],11)+T(x+10,yb-h2-3,b[i],11)+T(x,yb+13,i+1,11);}s+=R(65,137,12,9,'#fff')+T(83,145,'рождаемость',11,'start')+R(221,137,12,9,'#bbb')+T(239,145,'смертность',11,'start')+T(210,161,'Число на 1000 жителей',11);return svg(420,169,s);}
export function svgZadaniya(t){if(!t?.svgType)return '';if(t.svgType==='russia')return russia(t);if(t.svgType==='strata')return strata(t);if(t.svgType==='weather')return plotWeather(WEATHER[t.data.index]);if(t.svgType==='climato')return climates(t);if(t.svgType==='population')return population(t);if(t.svgType==='demo')return demo(t);return '';}
