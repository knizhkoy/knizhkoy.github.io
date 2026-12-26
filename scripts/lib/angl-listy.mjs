import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {listyAngl,svgAnglParts} from '../../site/js/engine/angl-list.js';
import {zagruzit,PAGES} from '../../site/js/engine/angl-dannye.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
const font=readFileSync('site/fonts/LiberationSerif-Regular.ttf').toString('base64');
const style='<style>@font-face{font-family:AnglIPA;font-weight:400;src:url(data:font/ttf;base64,'+font+') format("truetype")}</style>';
const NAZV={all:'Английские слова',cveta:'Цвета на английском',chisla:'Числа на английском',dni:'Дни недели на английском',mesyacy:'Месяцы на английском',semya:'Семья на английском',zhivotnye:'Животные на английском',eda:'Еда на английском',professii:'Профессии на английском',odezhda:'Одежда на английском',telo:'Части тела на английском'};
// Карточка страницы: рисунок со словом, а где рисунка нет – сами слова.
const SLOVA={chisla:['1 one','2 two','3 three'],dni:['Monday','Tuesday','Wednesday'],mesyacy:['January','February','March']};
const karta=(id,t)=>{const w=t.words.find(q=>q.img&&(id!=='telo'||q.en==='hand'))??t.words.find(q=>q.img);return '<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+(SLOVA[id]?SLOVA[id].map((s,i)=>vpisat(s,60,40+i*26,17,94)).join(''):'<image href="'+src(w.img)+'" x="29" y="13" width="62" height="62"/>'+vpisat(w.en,60,89,15,94)+vpisat(w.ru,60,103,9,94))+'</svg>';};
const cache=new Map();
const src=f=>cache.get(f);
/** webp в PDF раздувается, поэтому рисунки переводятся в JPEG. */
async function vJpeg(files){const {chromium}=createRequire(import.meta.url)('@playwright/test'),b=await chromium.launch({channel:'msedge'}),p=await b.newPage();for(const f of files)if(!cache.has(f))cache.set(f,await p.evaluate(async s=>{const im=new Image();im.src=s;await im.decode();const c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,400,400);g.drawImage(im,0,0,400,400);return c.toDataURL('image/jpeg',.82);},'data:image/webp;base64,'+readFileSync('site/shablony/angliyskie-slova/kart/'+f).toString('base64')));await b.close();}
const wrap=p=>sheet(P,style+svgAnglParts(p,src));
export async function nabor(id){
 const themes=await zagruzit(id),slug=PAGES[id],a=themes[0];
 await vJpeg(themes.flatMap(t=>t.words).map(w=>w.img).filter(Boolean));
 const t=id==='all'?{id:'all',name:'Английские слова',words:themes.filter(t=>!['chisla','dni','mesyacy','vremena'].includes(t.id)).map(t=>t.words.find(w=>w.img)).filter(Boolean).slice(0,12)}:{...a,words:themes.flatMap(t=>t.words)};
 const sets=id==='all'?[['table','Словарик по темам'],['cards','Карточки по темам'],['match','Соедини слова и рисунки'],['kitten','Where is the kitten?']]:[['table','Словарик цветной'],['bw','Словарик без рисунков'],['cards','Карточки для вырезания'],['match',t.words.filter(w=>w.img&&!w.noPictureQuiz&&t.id!=='mesyacy').length>=8?'Соедини слово и рисунок':'Впиши английское слово'],['gaps','Впиши пропущенные буквы'],['search','Найди слова'],...(['cveta','chisla','dni','mesyacy','semya','eda'].includes(id)?[['special',({cveta:'Раскрась по слову',chisla:'Посчитай и напиши словом',dni:'Расписание на неделю',mesyacy:'Календарик',semya:'Рассказ My family',eda:'I like / I don’t like'})[id]]]:[])];
 const LISTY=sets.map(([tip,n])=>({id:slug+'-'+tip,r:'listy',n:NAZV[id]+': '+n[0].toLowerCase().replace('w','W')+n.slice(1),alt:'лист А4',t:n,listy:()=>listyAngl(tip==='kitten'?themes.find(t=>t.id==='predlogi'):t,tip).map(wrap)}));
 return{LISTY,svgGlavnaya:()=>stol(naStole(110,200,170,-9,LISTY[1].listy()[0])+naStole(420,200,170,9,LISTY[2].listy()[0])+naStole(270,178,225,0,LISTY[0].listy()[0])+karandash(27,336,-14,'#c2185b')),svgKarty:()=>karta(id,t)};
}
