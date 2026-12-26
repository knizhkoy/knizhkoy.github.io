import {readFileSync} from 'node:fs';
import {chromium} from '@playwright/test';
import {listyOkr,svgOkrParts} from '../../site/js/engine/okr-list.js';
import {zagruzit,PAGES} from '../../site/js/engine/okr-dannye.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
// WebP на сайте, JPEG в печатном SVG. Большая картина воды – до 500 точек.
const cache=new Map();
async function vJpeg(id,files){const need=[...new Set(files)].filter(f=>f&&!cache.has(id+'/'+f));if(!need.length)return;
 const b=await chromium.launch({channel:process.env.KANAL||undefined,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}),p=await b.newPage();
 try{for(const f of need){const raw=readFileSync('site/shablony/'+id+'/kart/'+f).toString('base64');cache.set(id+'/'+f,await p.evaluate(async ([s,name])=>{const im=new Image();im.src=s;await im.decode();const c=document.createElement('canvas'),scale=Math.min(1,(name==='voda-shema.webp'?500:400)/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.round(im.naturalWidth*scale);c.height=Math.round(im.naturalHeight*scale);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82);},['data:image/webp;base64,'+raw,f]));}}finally{await b.close();}
}
export async function kartJPEG(id,files){await vJpeg(id,files);return f=>{const v=cache.get(id+'/'+f);if(!v)throw Error('Рисунок не подготовлен '+id+'/'+f);return v;};}
const titles={table:'Справочная таблица',bw:'Чёрно-белая таблица',cards:'Карточки для вырезания',match:'Соедини пары',fill:'Заполни таблицу',extra:'Четвёртый лишний или тест',scheme:'Подпиши схему',loto:'Лото без чтения',obs:'Дневник роста фасоли',message:'План сообщения',riddles:'Загадки о профессиях'};
const descriptions={table:'цветные рисунки и краткое описание',bw:'рамки для своих рисунков, без серых заливок',cards:'6–8 карточек на листе, описание на обороте',match:'задание на соответствие, ответы отдельно',fill:'таблица с пропусками, ответы отдельным листом',extra:'выбери один ответ, ключ отдельно',scheme:'схема с местом для подписей, ответы отдельно',loto:'поле и карточки, не требуется чтение',obs:'14 дней наблюдений, место для записей',message:'план и строки для собственного сообщения',riddles:'8 загадок, ответы отдельно'};
// Раскраски на весь лист: [файл в scripts/risunki/okr, название, что на рисунке].
export const RASKRASKI={
 'vremena-goda':[['vremena','Четыре времени года','один домик зимой, весной, летом и осенью'],['podsnezhnik','Ранняя весна','ручей, подснежники и птица на ветке'],['tyulpany','Весенние цветы','тюльпаны, нарциссы, крокусы и бабочка']],
 'pereletnye-pticy':[['lastochki','Ласточки у гнезда','птенцы в гнезде под крышей'],['skvorec','Птица у скворечника','берёза с серёжками и скворечник'],['aisty','Аисты на гнезде','два аиста над деревенским домом'],['lebedi','Лебеди с птенцами','пруд, камыши и кувшинки'],['zhuravli','Журавль на болоте','стая улетает на юг']],
 'krugovorot-vody':[['voda','Путешествие капельки','солнце, туча, горы, река и море']],
 'narodnye-promysly':[['posuda','Расписная посуда','тарелка, чайник и чашка с узором'],['igrushki-glina','Глиняные игрушки','барыня, конь и индюк']],
};
const raskraska=(f,podpis)=>'<image href="data:image/png;base64,'+readFileSync('scripts/risunki/okr/'+f+'.png').toString('base64')+'" x="5" y="10" width="200" height="266.7"/>'+text(podpis,10,289.6,4.4,'l b');
export async function nabor(id){
 const d=await zagruzit(id);await vJpeg(id,[...d.items.flatMap(w=>[w.img,w.babyImg]),...(d.gallery||[]).map(w=>w.img),...(d.months||[]).map(w=>w.img),d.scheme].filter(Boolean));
 const resolve=f=>{const v=cache.get(id+'/'+f);if(!v)throw Error('Рисунок не подготовлен '+id+'/'+f);return v;};
 const wrap=p=>sheet(P,svgOkrParts(p,resolve));
 const types=['table','bw','cards','match','fill','extra'];
 if(id==='vremena-goda')types.push('scheme','loto');
 else if(id==='stroenie-rasteniya')types.push('scheme','obs');
 else if(id==='krugovorot-vody')types.push('scheme','message');
 else if(id==='narodnye-promysly')types.push('message');
 else if(id==='professii-dlya-detey')types.splice(0,types.length,'table','match','fill','extra'); // карточки, лото и загадки на странице свои
 else if(id==='zhivotnye-i-ih-detenyshi')types.push('loto','message');
 else types.push('message');
 
 const LISTY=types.map(t=>{const title=titles[t];return {id:id+'-'+t,r:'listy',n:PAGES[id]+': '+title,alt:t==='bw'?(id==='vremena-goda'?'четыре времени года, рамки для рисунков':id==='stroenie-rasteniya'||id==='krugovorot-vody'?'контурная схема, без цветной заливки':'справочная таблица без рисунков и цветной заливки'):t==='cards'?'карточки на листе, описание на обороте':descriptions[t],t:title,listy:()=>listyOkr(d,t).map(wrap)};});
 for(const [f,n,alt] of RASKRASKI[id]||[])LISTY.push({id:id+'-raskraska-'+f,r:'raskraski',n:'Раскраска: '+n.toLowerCase(),alt,t:n,listy:()=>[sheet(P,raskraska(f,n))]});
 const first=d.items.find(w=>w.img)||d.gallery?.find(w=>w.img);
 return {LISTY,svgGlavnaya:()=>stol(naStole(110,195,170,-8,LISTY[2].listy()[0])+naStole(420,199,170,8,LISTY[3].listy()[0])+naStole(270,178,225,0,LISTY[0].listy()[0])+karandash(27,336,-14,'#c2185b')),svgKarty:()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+(first?'<image href="'+resolve(first.img)+'" x="25" y="13" width="70" height="70"/>':'')+vpisat(PAGES[id],60,100,8.6,96)+'</svg>'};
}
