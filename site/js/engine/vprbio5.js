// Движок ВПР по биологии 5 класс (2026–2027 учебный год):
// проверка ответов, оценка по шкале, сборка вариантов, SVG-схемы клетки и растения, план подготовки.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprbio5-dannye.js';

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

const digits = (s) => {
  const t=String(s??'').trim();
  return /^[0-9,;\s]+$/.test(t)?t.replace(/[,;\s]/g,''):'';
};
function errorsOrdered(a,b) {
  let prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}return prev[b.length];
}
function errorsSet(a,b){
  const pool=[...b];let extra=0;
  for(const c of a){const j=pool.indexOf(c);if(j<0)extra++;else pool.splice(j,1);}
  return Math.max(extra,pool.length);
}
export function proveritOtvet(task,raw) {
  if(task?.parts){const r=task.parts.map((p,i)=>proveritOtvet(p,Array.isArray(raw)?raw[i]:''));return {verno:r.every(x=>x.verno),bally:r.reduce((s,x)=>s+x.bally,0),pusto:r.some(x=>x.pusto),parts:r};}
  if(!task?.auto)return {verno:false,bally:0,pusto:true};
  const u=normOtvet(raw);
  if(!u)return {verno:false,bally:0,pusto:true};
  let bally=0;
  if(task.mode==='set'||task.mode==='ordered'){
    const input=digits(raw),want=digits(task.answer);
    if(input){const error=task.mode==='set'?errorsSet(input,want):errorsOrdered(input,want);bally=Math.max(0,task.points-error);}
  }else if([task.answer,...(task.aliases||[])].some(a=>normOtvet(a)===u)){bally=task.points;}
  return {verno:bally===task.points,bally,pusto:false};
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((_, i) => {
    sum += Number(scores[i]) || 0;
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (t ? t.points : 0), 0);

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

// ---------- SVG-схемы (чёрно-белые/контрастные, подходят и для экрана, и для печати) ----------
export function svgZadaniya(task) {
  if (!task?.svgType) return '';
  if (task.svgType === 'cell') {
    return `<svg class="vbpya-svg" viewBox="0 0 220 130" role="img" aria-label="Схема с цифрами от 1 до 4">
      <rect x="0" y="0" width="220" height="130" fill="#fff" rx="4"/>
      <rect x="28" y="18" width="150" height="94" rx="14" fill="#eef7ea" stroke="#222" stroke-width="2.5"/>
      <rect x="36" y="26" width="134" height="78" rx="10" fill="#fff" stroke="#666" stroke-width="1"/>
      <circle cx="72" cy="64" r="18" fill="#d8cfe8" stroke="#222" stroke-width="1.6"/>
      <rect x="104" y="38" width="54" height="50" rx="16" fill="#d6edf9" stroke="#222" stroke-width="1.4"/>
      <circle cx="52" cy="40" r="5" fill="#7fc17a" stroke="#222" stroke-width="1"/>
      <circle cx="88" cy="40" r="5" fill="#7fc17a" stroke="#222" stroke-width="1"/>
      <circle cx="54" cy="92" r="5" fill="#7fc17a" stroke="#222" stroke-width="1"/>
      <circle cx="146" cy="96" r="5" fill="#7fc17a" stroke="#222" stroke-width="1"/>
      <line x1="16" y1="24" x2="29" y2="24" stroke="#222" stroke-width="1"/>
      <text x="12" y="27" font-size="11" font-weight="700" text-anchor="end" fill="#222">1</text>
      <line x1="72" y1="64" x2="18" y2="64" stroke="#222" stroke-width="1"/>
      <text x="12" y="67" font-size="11" font-weight="700" text-anchor="end" fill="#222">2</text>
      <line x1="158" y1="54" x2="194" y2="54" stroke="#222" stroke-width="1"/>
      <text x="200" y="57" font-size="11" font-weight="700" text-anchor="start" fill="#222">3</text>
      <line x1="151" y1="96" x2="194" y2="96" stroke="#222" stroke-width="1"/>
      <text x="200" y="99" font-size="11" font-weight="700" text-anchor="start" fill="#222">4</text>
    </svg>`;
  }
  if (task.svgType === 'plant' && task.data?.labels) {
    const petals = [[110, 17], [120.5, 24.6], [116.5, 37], [103.5, 37], [99.5, 24.6]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#222" stroke-width="1.3"/>`).join('');
    return `<svg class="vbpya-svg" viewBox="30 4 170 130" role="img" aria-label="Схема с цифрами от 1 до 4">
      <rect x="30" y="4" width="170" height="130" fill="#fff" rx="4"/>
      <line x1="40" y1="96" x2="180" y2="96" stroke="#666" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="110" y1="96" x2="110" y2="36" stroke="#222" stroke-width="2.6"/>
      <line x1="110" y1="96" x2="110" y2="128" stroke="#222" stroke-width="2"/>
      <line x1="110" y1="106" x2="90" y2="120" stroke="#222" stroke-width="1.4"/>
      <line x1="110" y1="108" x2="132" y2="122" stroke="#222" stroke-width="1.4"/>
      <line x1="110" y1="116" x2="96" y2="130" stroke="#222" stroke-width="1.2"/>
      <path d="M110 76 Q90 54 74 64 Q86 82 110 76Z" fill="#8ccf86" stroke="#222" stroke-width="1.2"/>
      <path d="M110 66 Q128 44 146 52 Q134 70 110 66Z" fill="#8ccf86" stroke="#222" stroke-width="1.2"/>
      ${petals}
      <circle cx="110" cy="28" r="6" fill="#ffe27a" stroke="#222" stroke-width="1.3"/>
      <line x1="132" y1="122" x2="168" y2="122" stroke="#222" stroke-width="1"/>
      <text x="174" y="126" font-size="11" font-weight="700" text-anchor="start" fill="#222">1</text>
      <line x1="110" y1="86" x2="62" y2="86" stroke="#222" stroke-width="1"/>
      <text x="56" y="90" font-size="11" font-weight="700" text-anchor="end" fill="#222">2</text>
      <line x1="136" y1="55" x2="168" y2="55" stroke="#222" stroke-width="1"/>
      <text x="174" y="59" font-size="11" font-weight="700" text-anchor="start" fill="#222">3</text>
      <line x1="124" y1="24" x2="168" y2="24" stroke="#222" stroke-width="1"/>
      <text x="174" y="28" font-size="11" font-weight="700" text-anchor="start" fill="#222">4</text>
    </svg>`;
  }
  return otherSvg(task);
}

// ---------- План подготовки по слабым темам ----------
export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '4', '5', '10', '13', '17', '18'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(items.length, Math.min(21, daysLeft)));
  for (let i = 0; i < totalDays; i++) {
    const tp = items[i % items.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      note: i < items.length ? 'Повторите правило и решите 3–4 задачи этого номера.' : 'Закрепите тему без подсказки.',
    });
  }
  return { daysLeft, topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })), plan };
}

const line=(x1,y1,x2,y2,w=1.8)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="${w}"/>`;
const rect=(x,y,w,h,f='#eee')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#222" stroke-width="1.5"/>`;
const circle=(x,y,r,f='#fff')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#222" stroke-width="1.5"/>`;
const path=(d,f='none',w=1.8)=>`<path d="${d}" fill="${f}" stroke="#222" stroke-width="${w}"/>`;
const poly=(pts,f='#eee')=>`<polygon points="${pts}" fill="${f}" stroke="#222" stroke-width="1.5"/>`;
const label=(x,y,t,size=12)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#222">${esc(t)}</text>`;
const arrow=(x,y,x2,y2)=>line(x,y,x2,y2)+poly(`${x2},${y2} ${x2-7},${y2-4} ${x2-7},${y2+4}`,'#222');
const wrap=(w,h,s)=>`<svg class="vbpya-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Рисунок к заданию">${s}</svg>`;
function figure(kind,x=0,y=0,labels=false){
 const P=(d,f,w)=>path(d,f,w);
 const L=(a,b,c,d,w)=>line(a+x,b+y,c+x,d+y,w);
 const C=(a,b,r,f)=>circle(a+x,b+y,r,f);
 const R=(a,b,w,h,f)=>rect(a+x,b+y,w,h,f);
 const Q=(pts,f)=>poly(pts.map(([a,b])=>[a+x,b+y].join(',')).join(' '),f);
 const D=(d,f,w)=>P(d.replace(/([MLCQ])([^MLCQZ]+)/g,(_,cmd,ns)=>cmd+ns.trim().split(/\s+/).map((v,i)=>Number(v)+(i%2?y:x)).join(' ')),f,w);
 const tag=(a,b,c,d,num)=>L(a,b,c,d,1)+label(c+x+(c<a?-8:8),d+y+4,num,13);
 if(kind==='plant')return L(50,95,50,28,2.5)+D('M50 65 Q20 40 14 52 Q24 72 50 65Z','#aad3a1')+D('M50 50 Q75 25 87 39 Q75 56 50 50Z','#aad3a1')+D('M50 95 L50 120 M50 98 L30 115 M50 103 L70 118 M50 108 L38 125','none')+[[-9,0],[9,0],[0,-9],[0,9]].map(([a,b])=>C(50+a,22+b,8,'#eee')).join('')+C(50,22,6,'#ffe27a');
 if(kind==='fish'){
 let s=D('M9 58 Q28 27 61 38 Q77 42 86 55 L101 35 L101 79 L85 62 Q54 92 9 58Z','#eee')+D('M40 38 L56 20 L68 41Z','#ccc')+D('M50 64 L63 81 L69 61Z','#ccc')+C(23,53,3,'#222')+D('M34 43 Q41 58 34 70','none')+L(9,58,15,58,1);
 if(labels)s+=tag(23,53,8,24,'1')+tag(97,58,114,49,'2')+tag(60,70,82,96,'3')+tag(37,59,20,100,'4');return s;
 }
 if(kind==='insect'){
 // Вид сверху: голова, грудь с крыльями и тремя парами ног, членистое брюшко.
 let s=D('M46 33 Q20 24 4 40 Q18 58 46 41Z','#ddd')+D('M58 33 Q84 24 100 40 Q86 58 58 41Z','#ddd');
 for(const [a,b,c,d,e,f] of [[43,30,28,22,23,7],[42,39,27,62,13,70],[46,45,33,78,28,104]]){s+=L(a,b,c,d,2.2)+L(c,d,e,f,2.2)+L(104-a,b,104-c,d,2.2)+L(104-c,d,104-e,f,2.2);}
 s+=D('M45 45 Q30 62 35 84 Q40 102 52 104 Q64 102 69 84 Q74 62 59 45Z','#eee')+L(35,66,69,66,1)+L(35,79,69,79,1)+L(41,91,63,91,1);
 s+=C(52,36,12,'#bbb')+C(52,16,10,'#eee')+D('M47 7 Q42 0 30 0','none')+D('M57 7 Q62 0 74 0','none')+C(48,14,2,'#222')+C(56,14,2,'#222');
 if(labels)s+=tag(34,1,10,6,'1')+tag(90,41,112,22,'2')+tag(27,62,2,92,'3')+tag(58,86,96,100,'4');return s;
 }
 if(kind==='fungus'){
 let s=D('M39 51 L37 93 Q52 100 65 93 L61 51Z','#eee')+D('M8 52 Q13 15 52 13 Q90 15 99 52 Q52 60 8 52Z','#bbb')+D('M10 52 Q52 62 97 52','none')+L(10,99,100,99,1);
 for(let k=0;k<5;k++)s+=D(`M50 98 L${15+k*17} 115 L${9+k*18} 126 M${15+k*17} 115 L${25+k*16} 122`,'none',1);
 if(labels)s+=tag(64,43,111,26,'1')+tag(63,76,111,76,'2')+tag(83,119,111,119,'3');return s;
 }
 if(kind==='bacterium')return D('M16 51 C16 28 82 28 82 51 L82 67 C82 90 16 90 16 67Z','#eee')+D('M29 48 Q62 32 67 51 Q71 75 38 73 Q20 62 29 48Z','none')+D('M82 59 Q96 40 100 62 Q101 82 93 84','none')+[[33,56],[45,79],[71,60],[60,46],[23,62]].map(([a,b])=>C(a,b,2,'#222')).join('');
 if(kind==='virus')return Q([[52,10],[72,22],[72,45],[52,57],[32,45],[32,22]],'#ddd')+R(47,57,10,40,'#eee')+L(39,97,66,97,3)+L(40,97,27,117)+L(49,97,44,120)+L(59,97,65,120)+L(65,97,79,117);
 // ласточка: острые длинные крылья и вильчатый хвост
 if(kind==='bird')return D('M44 56 Q30 62 4 56 L30 70 L8 94 Q34 80 50 78Z','#888')+D('M42 58 Q62 44 84 46 Q100 44 101 57 L113 61 L100 65 Q84 84 56 80 Q44 74 42 58Z','#eee')+D('M60 58 Q44 20 12 8 Q52 10 84 56Z','#888')+D('M62 68 Q52 92 30 112 Q70 100 82 68Z','#aaa')+C(92,54,2,'#222');
 if(kind==='mole')return D('M9 67 Q18 35 60 38 Q90 40 101 62 L112 72 L90 76 Q54 96 16 80Z','#bbb')+D('M74 79 L93 97 L74 99 L57 87Z','#eee')+L(93,97,101,101)+L(84,98,90,105)+L(74,99,77,107)+D('M27 78 L18 91 L42 94 L47 82Z','#eee')+L(10,70,1,80)+C(90,60,1.2,'#222');
 if(kind==='lily')return D('M13 35 Q55 2 101 35 Q79 71 15 50 L53 38Z','#aad3a1')+D('M56 43 Q50 70 67 99 Q69 110 50 124','none',2)+L(6,64,109,64,1);
 if(kind==='worm')return D('M8 84 C28 12 55 28 63 63 C74 104 89 77 100 30 L109 33 C95 96 66 122 51 69 C45 42 32 33 20 89Z','#eee')+L(14,73,25,77)+L(22,55,32,60)+L(35,40,38,51)+L(52,47,61,43)+L(56,63,66,59)+L(64,80,74,76)+L(85,77,96,80)+L(93,56,104,59);
 if(kind==='roundworm')return D('M10 95 C20 20 55 10 70 61 C85 105 100 69 109 24 C108 82 91 124 62 65 C43 14 24 40 10 95Z','#eee');
 if(kind==='cactus')return D('M40 119 L40 55 Q24 58 22 44 L22 26 Q22 19 29 19 Q36 19 36 27 L36 40 L40 40 L40 16 Q40 7 52 7 Q64 7 64 16 L64 57 L75 57 L75 37 Q75 29 82 29 Q89 29 89 37 L89 60 Q89 75 64 75 L64 119Z','#aad3a1')+Array.from({length:5},(_,i)=>L(46,22+i*18,53,28+i*18,1)+L(58,25+i*18,63,20+i*18,1)).join('')+L(10,119,100,119,1);
 if(kind==='strider')return D('M48 30 Q57 16 63 30 L62 82 Q52 95 48 80Z','#bbb')+[[49,40,14,18,4,38],[49,54,5,59,5,88],[49,67,17,102,2,115],[62,40,95,18,111,38],[62,54,105,59,110,88],[62,67,96,102,110,115]].map(p=>L(...p.slice(0,4))+L(...p.slice(2))).join('')+[[5,38],[5,88],[2,115],[111,38],[110,88],[110,115]].map(([a,b])=>L(a-5,b+2,a+5,b+2,1)).join('');
 return '';
}
function otherSvg(t){
 const k=t.svgType,d=t.data||{};
 const box=(vb,s)=>`<svg class="vbpya-svg" viewBox="${vb}" role="img" aria-label="Рисунок к заданию">${s}</svg>`;
 if(k==='three')return wrap(360,152,d.objects.map((v,i)=>figure(v,10+i*120,3)+label(65+i*120,148,['А','Б','В'][i],15)).join(''));
 if(k==='microscope'){
 let s=rect(78,10,40,13,'#bbb')+rect(88,23,20,45)+rect(82,68,32,9,'#bbb')+rect(90,77,16,16)+path('M108 37 C178 40 177 105 147 130 L114 130 L114 118 Q148 105 143 68 Q135 51 108 49Z','#ccc')+rect(54,97,89,8,'#bbb')+rect(87,105,24,10)+rect(79,116,40,8,'#ddd')+rect(52,130,108,12,'#bbb')+circle(148,81,13,'#fff');
 s+=line(78,16,40,16)+label(30,20,'1')+line(90,84,43,78)+label(34,82,'2')+line(55,101,28,101)+label(18,105,'3')+line(160,81,190,81)+label(201,85,'4');return box('6 2 208 146',s);
 }
 if(k==='loupe')return box('6 6 190 130',circle(74,51,39,'#eee')+circle(74,51,31,'#fff')+poly('95,80 105,73 154,119 144,128','#bbb')+line(74,40,29,18)+label(18,22,'1')+line(132,104,167,96)+label(179,100,'2'));
 if(k==='animalcell'){
 let s=path('M32 37 Q75 9 148 28 Q187 44 182 85 Q172 125 96 121 Q40 125 26 88 Q16 54 32 37Z','#eee')+circle(91,67,23,'#bbb');
 s+=line(29,41,8,20)+label(8,15,'1')+line(91,67,51,13)+label(48,9,'2')+line(155,83,201,83)+label(211,87,'3');return box('0 0 220 130',s);
 }
 if(k==='foodweb'){
 const [a,b,c,d0]=d.words;
 const s=rect(6,5,142,28,'#fff')+label(77,23,a,12)+rect(6,52,142,28,'#fff')+label(77,70,b,12)+rect(6,99,142,28,'#fff')+label(77,117,c,12)+rect(158,52,136,28,'#fff')+label(226,70,d0,12)+line(77,33,77,52)+poly('73,45 81,45 77,52','#222')+line(77,80,77,99)+poly('73,92 81,92 77,99','#222')+line(148,20,226,52)+poly('215,43 219,51 226,52','#222');
 return wrap(300,134,s);
 }
 if(k==='scheme'||k==='food'){
 const words=d.words,w=300,h=words.length*42;let s='';
 words.forEach((word,i)=>{s+=rect(10,i*42+3,280,26,'#fff')+label(150,i*42+21,word,12);if(i<words.length-1)s+=line(150,i*42+29,150,i*42+45)+poly(`146,${i*42+38} 154,${i*42+38} 150,${i*42+45}`,'#222');});return wrap(w,h-8,s);
 }
 if(k==='community'){
 const ss=[
 ['карась','ряска','стрекоза'],['дятел','ель','белка'],['кузнечик','клевер','шмель'],['сфагнум','осока','клюква'],['белка','сосна','дятел'],['кувшинка','карась','ряска'],['одуванчик','тимофеевка','кузнечик'],['лягушка','сфагнум','осока']
 ][d.index];
 // Наблюдение описывает особенность строения и не называет, для чего она нужна.
 const observations=['На теле есть плоские выросты с лучами','Пальцы с острыми загнутыми когтями','Задние ноги намного длиннее передних','В листьях есть крупные пустые клетки','На лапах острые загнутые когти','Широкие листья лежат на поверхности воды','На плоде есть пучок тонких волосков','Между пальцами задних лап натянута кожа'];
 let s=ss.map((v,i)=>rect(8+i*96,8,92,28,'#fff')+label(54+i*96,25,v,12)).join('');
 s+=rect(8,48,284,34,'#eee')+label(150,62,'Наблюдение:',11)+label(150,76,observations[d.index],11);
 return wrap(300,88,s);
 }
 if(k==='sign'){
 let s=circle(70,70,58,'#fff');let i=d.index;
 if(i===0)s+=path('M53 93 Q36 65 63 45 Q60 70 76 30 Q108 65 89 93Z','#ddd')+line(40,106,100,94,5)+line(40,94,100,106,5);
 if(i===1)s+=circle(56,68,11)+circle(77,66,11)+circle(68,76,11)+path('M28 77 Q70 122 112 77Z','#bbb')+path('M26 80 L104 94 M34 94 L114 78 M40 84 L86 108 M100 86 L58 108','none',2);
 if(i===2)s+=line(70,70,70,114,3)+path('M70 100 Q50 82 38 92 Q52 108 70 100Z','#bbb')+path('M70 92 Q88 74 102 84 Q90 100 70 92Z','#bbb')+[[-15,-5],[0,-16],[15,-5],[9,12],[-9,12]].map(([a,b])=>circle(70+a,53+b,11,'#eee')).join('')+circle(70,53,9,'#bbb');
 if(i===3)s+=poly('38,45 59,45 65,95 33,95','#bbb')+rect(44,32,9,13)+poly('77,57 103,45 111,91 75,96','#eee');
 if(i===4){
  const leaf=(x,y,dx,dy)=>path(`M${x} ${y} Q${x+dx/2-dy/3} ${y+dy/2+dx/3} ${x+dx} ${y+dy} Q${x+dx/2+dy/3} ${y+dy/2-dx/3} ${x} ${y}Z`,'#bbb',1.5);
  // ветка надломлена посередине
  s+=line(24,104,66,74,6)+line(74,80,112,62,6)+path('M66 74 L72 68 L70 77 L74 80','none',2)+line(46,88,42,60,3)+line(92,71,94,42,3)+leaf(42,62,-14,-20)+leaf(42,62,14,-22)+leaf(94,44,-14,-20)+leaf(94,44,16,-16)+leaf(112,62,14,8)+leaf(52,84,20,14);
 }
 if(i===5){
  s+=path('M20 104 Q34 92 44 70 Q57 40 72 40 Q88 42 98 72 Q108 94 120 104Z','#ddd');
  s+=path('M40 90 L56 82 M62 56 L76 66 M80 80 L96 92 M52 70 L60 60 M70 96 L88 98 M34 100 L50 96 M82 56 L90 68','none',2);
  for(const [x,y] of [[55,93],[72,78],[86,66],[48,36]])s+=circle(x,y,3,'#222')+circle(x+6,y,2.5,'#222')+circle(x+12,y,3.5,'#222')+line(x+4,y,x,y+6,1)+line(x+6,y,x+7,y+7,1)+line(x+8,y,x+12,y+6,1)+line(x+4,y,x,y-6,1)+line(x+8,y,x+12,y-6,1);
 }
 if(i===6)s+=poly('32,59 50,59 76,39 76,100 50,80 32,80','#bbb')+path('M84 54 Q104 70 84 86 M96 43 Q127 70 96 97','none');
 if(i===7){
  // сачок сверху, лягушка под ним
  s+=path('M42 34 Q58 76 74 34Z','#eee')+path('M50 36 L60 54 M66 36 L56 54 M46 42 L70 42','none',1)+line(42,34,74,34,4)+line(74,34,108,22,4);
  s+=circle(70,92,19,'#bbb')+circle(59,75,8)+circle(81,75,8)+circle(59,75,3,'#222')+circle(81,75,3,'#222')+path('M60 99 Q70 105 80 99','none',2)+path('M54 100 L32 94 L44 116 L30 118 M86 100 L108 94 L96 116 L110 118','none',4);
 }
 return box('9 9 122 122',s+line(29,29,111,111,6));
 }
 if(d.labels){
  const vb={fish:'2 14 136 104',insect:'-2 -4 138 120',fungus:'10 12 130 124'}[k];
  return box(vb,figure(k,8,5,true));
 }
 const vb={fish:'8 18 112 72',mole:'0 34 134 86',bird:'6 8 122 114',lily:'-4 12 148 122',worm:'2 20 130 96',roundworm:'2 24 130 106',cactus:'-19 8 164 122',strider:'-14 14 162 112'}[k]||'0 0 140 140';
 return box(vb,figure(k,8,5,false));
}
