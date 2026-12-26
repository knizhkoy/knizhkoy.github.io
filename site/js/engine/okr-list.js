// Листы как списки частей. Изображения передаёт сборщик, на печати это JPEG.
import {shirina} from './shirina.js';
import {vSvg} from './list.js';
import {display,esc,shuffle,rndPosev,plantSvg,seasonSvg,waterSvg,extraPlantSvg,PLANT_PARTS} from './okr.js';
const C='#222',G='#777',R='#c2185b',Y='#fff3c9';
const tx=(t,x,y,size=5,c=C,b=false)=>({t:String(t),x,y,size,c,sleva:false,zhirno:b});
const left=(t,x,y,size=5,c=C,b=false)=>({...tx(t,x,y,size,c,b),sleva:true});
const l=(x,y,X,Y,c=G,lw=.35)=>({d:'M'+x+' '+y+'L'+X+' '+Y,m:[0,0,1],stroke:c,lw});
const box=(x,y,w,h,fill='#fff',stroke='#bbb')=>({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill,stroke,lw:.28});
const image=(w,x,y,size)=>({img:w.img,x,y,size,alt:w.name});
function wrap(s,w,z,b=false){const a=[];for(const part of String(s??'').split(/\n/)){let t='';for(const q of part.trim().split(/\s+/)){if(!q)continue;const next=t?t+' '+q:q;if(t&&shirina(next,z,b)>w){a.push(t);t=q;}else t=next;}if(t)a.push(t);}return a;}
function block(p,s,x,y,w,z=5,c=C,b=false,center=false){const rows=wrap(s,w,z,b);rows.forEach((a,i)=>p.push((center?tx:left)(a,x,y+i*(z+1),z,c,b)));return rows.length;}
function title(t,sub,name=false){const p=[tx(t,105,18,Math.max(7,Math.min(8.2,186/shirina(t,1,true))),C,true),tx(sub,105,26,Math.max(4.4,Math.min(4.6,186/shirina(sub,1,true))),G)];if(name)p.push(left('Имя:',12,35,4.6),l(28,36,198,36));return p;}
const page=p=>Object.assign(p,{width:210,height:297});
const grouped=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(Math.floor(i*a.length/Math.ceil(a.length/n)),Math.floor((i+1)*a.length/Math.ceil(a.length/n))));
const name=d=>d.h1.replace(/ для детей.*$/i,'').replace(/ в природе.*$/i,'');
const toSvg=(p,x,y,w,h,markup)=>p.push({svg:markup,x,y,w,h});
function pic(p,w,x,y,size,bw=false){if(w.img&&!bw)p.push(image(w,x,y,size));else{p.push(box(x,y,size,size));block(p,'Нарисуй',x+size/2,y+size/2,size-2,4.4,G,false,true);}}
export function svgOkrParts(p,resolve=x=>'kart/'+x){return p.map(q=>q.img?'<image href="'+esc(resolve(q.img))+'" x="'+q.x+'" y="'+q.y+'" width="'+q.size+'" height="'+q.size+'" preserveAspectRatio="xMidYMid meet"/>':q.svg?q.svg.replace(/^<svg /,'<svg x="'+q.x+'" y="'+q.y+'" width="'+q.w+'" height="'+q.h+'" ').replace(/__VODA__/g,()=>esc(resolve('voda-shema.webp'))):q.t?vSvg([q]).replace('<text ','<text style="text-anchor:'+(q.sleva?'start':'middle')+';fill:'+q.c+'" '):vSvg([q])).join('');}
function detailLines(d,w){
 const f=w.fields||{},cols=d.columns||[];
 if(d.id==='zhivotnye-i-ih-detenyshi')return ['Папа: '+display(f.father)+' · мама: '+display(f.mother),'Детёныш: '+display(f.baby)+' · '+display(f.plural),'Дом: '+display(f.home)+' · голос: '+display(f.voice)];
 if(d.id==='poleznye-iskopaemye')return [display(f.group)+' · '+display(f.svoystva),'Добыча: '+display(f.dobycha)+' · применение: '+display(f.primenenie),'Где в России: '+display(f.mesto)];
 if(d.id==='professii-dlya-detey')return ['Работа: '+display(f.do),'Место: '+display(f.place)+' · нужен: '+display(f.tool),'Умение: '+display(f.skill)];
 if(d.id==='vremena-goda'||d.id==='krugovorot-vody')return [w.summary,...cols.slice(0,2).map(c=>c.label+': '+display(f[c.key]))].filter(Boolean);
 return cols.map(c=>c.label+': '+display(f[c.key])).filter(s=>!s.endsWith(': '));
}
// Печатная справка: каждое свойство начинается с новой строки.
const tableSub={
 'poleznye-iskopaemye':'Свойства, добыча и применение',
 'pereletnye-pticy':'Когда прилетают, где зимуют и чем питаются',
 'narodnye-promysly':'Как узнать промысел и где он появился',
 'professii-dlya-detey':'Кто что делает и чем пользуется',
 'zhivotnye-i-ih-detenyshi':'Кто как называется и где живёт',
};
const labelRows=(d,w,width,z=5.4)=>{
 const f=w.fields||{}, fields=d.columns.map(c=>[c.label,display(f[c.key])]);let rows=[];
 for(const [key,value] of fields){if(!value)continue;const label=key+':',avail=width-shirina(label+' ',z,true),words=value.split(/\s+/);let first='';while(words.length&&shirina(first?first+' '+words[0]:words[0],z,false)<=avail)first+=(first?' ':'')+words.shift();
 rows.push({label,t:first});for(const t of wrap(words.join(' '),width,z))rows.push({t});}
 return rows;
};
function table(d,bw){
 if(d.id==='krugovorot-vody'||d.id==='stroenie-rasteniya'){
  const water=d.id==='krugovorot-vody',p=title(name(d),water?'Путь воды в природе':'Части цветкового растения'),diagram=water?waterSvg({src:'__VODA__',bw}):plantSvg({answer:true,bw}).replace(bw?/stroke="#[0-9a-f]{3,6}"/gi:/$^/g,'stroke="#222"');
  toSvg(p,32,31,146,146,diagram);let y=185;
  for(const w of water?d.steps:d.items){const n=block(p,w.name+': '+w.summary,12,y,186,5.2);y+=n*6.2+3;}
  return[page(p)];
 }
 if(d.id==='vremena-goda'){
  const a=d.items.filter(w=>w.img).slice(0,4),p=title(name(d),'Месяцы и приметы средней полосы России');
  const signs=[['Морозы','Снег и лёд','Короткие дни','Птицы ищут корм'],['Тает снег','Появляются ручьи','Набухают почки','Прилетают птицы'],['Длинные дни','Зелёная листва','Цветы и ягоды','Много насекомых'],['Дни короче','Листопад','Дожди и заморозки','Многие птицы улетают']];
  a.forEach((w,i)=>{const x=12+i%2*93,y=31+Math.floor(i/2)*122;p.push(box(x,y,93,122));block(p,w.name,x+46.5,y+10,87,8,C,true,true);pic(p,w,x+17,y+14,59,bw);block(p,display(w.fields.months),x+46.5,y+81,87,5.4,C,true,true);signs[i].forEach((v,j)=>block(p,'• '+v,x+5,y+91+j*7,84,5.4));});return[page(p)];
 }
 const units=d.items.map(w=>{const illustrated=!bw&&!!w.img,x=illustrated?65:17,width=198-x-3,heads=wrap(w.name,width,8,true),rows=labelRows(d,w,width,5.4);return{w,illustrated,x,width,heads,rows,h:Math.max(illustrated?51:40,heads.length*9+rows.length*6.5+7)};});
 const groups=[];let a=[],h=0;for(const q of units){if(a.length&&(a.length>=4||h+q.h>245)){groups.push(a);a=[];h=0;}a.push(q);h+=q.h;}if(a.length)groups.push(a);
 if(groups.length>1&&groups[groups.length-1].length===1){const prior=groups[groups.length-2],last=groups[groups.length-1];if(prior.length>2&&last[0].h+prior[prior.length-1].h<=245)last.unshift(prior.pop());}
 return groups.map((a,k)=>{const p=title(name(d),(tableSub[d.id]||'Названия и свойства')+(bw?' (без рисунков)':''));let y=31;const extra=(245-a.reduce((sum,q)=>sum+q.h,0))/a.length;
 a.forEach(q=>{const h=q.h+extra;p.push(box(12,y,186,h,bw?'#fff':'#fff'));if(q.illustrated)pic(p,q.w,15,y+(h-46)/2,46);let yy=y+Math.max(9,(h-q.h)/2+8);
 for(const t of q.heads){p.push(left(t,q.x,yy,8,C,true));yy+=9;}
 for(const r of q.rows){if(r.label){p.push(left(r.label,q.x,yy,5.4,C,true));if(r.t)p.push(left(r.t,q.x+shirina(r.label+' ',5.4,true),yy,5.4));}else p.push(left(r.t,q.x,yy,5.4));yy+=6.5;}y+=h;
 });p.push(left((k+1)+' / '+groups.length,12,284,3.6,G));return page(p);});
}
const pictured=d=>{const a=d.items.filter(w=>w.img);if(d.id==='vremena-goda')return [...a,...(d.months||[]).filter(w=>w.img)];if(a.length>=4)return a;return [...a,...(d.gallery||[]).filter(w=>w.img&&!a.some(x=>x.img===w.img))];};
function cards(d){const a=pictured(d);if(!a.length)throw Error('Нет изображений');let offset=0;return grouped(a,8).flatMap(words=>{const h=245/Math.ceil(words.length/2),f=title('Карточки: '+name(d),'Лицевая сторона · переворот по длинному краю'),b=title('Карточки: '+name(d),'Оборот · описание · переворот по длинному краю');words.forEach((w,i)=>{const x=12+i%2*93,xb=12+(1-i%2)*93,y=31+Math.floor(i/2)*h;f.push(box(x,y,93,h));b.push(box(xb,y,93,h));const ps=Math.min(60,h-22);pic(f,w,x+(93-ps)/2,y+(h-ps-15)/2,ps);block(f,w.name,x+46.5,y+(h-ps-15)/2+ps+10,86,6,C,true,true);block(b,w.name,xb+46.5,y+12,85,6,C,true,true);const s=d.id==='zhivotnye-i-ih-detenyshi'?'Детёныш: '+display(w.fields?.baby)+' · детёныши: '+display(w.fields?.plural):w.summary||detailLines(d,w)[0]||w.name;const rows=wrap(s,83,4.8);block(b,s,xb+46.5,y+Math.max(24,(h-rows.length*5.8)/2+12),83,4.8,C,false,true);f.push(left((offset+i+1)+')',x+3,y+6,4.4,G));b.push(left((offset+i+1)+')',xb+3,y+6,4.4,G));});offset+=words.length;return[page(f),page(b)];});}
function match(d){const a=d.id==='poleznye-iskopaemye'?[]:d.id==='vremena-goda'?(d.gallery||[]).filter(w=>['snegovik.webp','posadka.webp','klubnika.webp','zont.webp','gnездование.webp','moroz-uzor.webp','gnezdovanie.webp'].includes(w.img)).slice(0,6):pictured(d).slice(0,6),words=a.length>=4?a:d.items.slice(0,6),other=shuffle(words,rndPosev(9)),usePics=d.id!=='poleznye-iskopaemye'&&words.every(w=>w.img),h=237/words.length;
 return[false,true].map(answer=>{const p=title(answer?'Ответы: соедини пары':'Соедини пары',name(d)+' – '+(usePics?'название и рисунок':'название и объяснение'),true);words.forEach((w,i)=>{const y=42+i*h,cy=y+h/2,sz=Math.min(38,h-2);p.push(left((i+1)+')',12,cy,5.8,C,true));const lines=wrap(w.name,73,5.7,true),last=lines[lines.length-1];lines.forEach((x,j)=>p.push(left(x,25,cy+(j-(lines.length-1)/2)*7,5.7,C,true)));const x1=Math.min(101,25+Math.max(...lines.map(x=>shirina(x,5.7,true)))+3),x2=usePics?153:112;
  p.push({d:'M '+x1+' '+cy+'a 1 1 0 1 0 .01 0Z',m:[0,0,1],fill:C});const o=other[i];if(usePics)pic(p,o,x2+2,y+(h-sz)/2,sz);else block(p,display(o.fields.svoystva)+'; '+display(o.fields.primenenie),x2+3,y+6,198-x2-4,5.2);p.push({d:'M '+x2+' '+cy+'a 1 1 0 1 0 .01 0Z',m:[0,0,1],fill:C});if(answer)p.push(l(x1,cy,x2,42+other.indexOf(w)*h+h/2,R,.65));});return page(p);});}
function fill(d){const a=d.id==='vremena-goda'?(d.months||[]).map(w=>({name:w.name,fields:{season:w.season},summary:w.season})):d.items.slice(0,10),k=d.id==='vremena-goda'?'season':d.id==='zhivotnye-i-ih-detenyshi'?'baby':d.columns[0]?.key,cap=d.id==='vremena-goda'?'Время года':d.id==='zhivotnye-i-ih-detenyshi'?'Детёныш':d.columns[0]?.label||'Описание';return[false,true].map(answer=>{const p=title(answer?'Ответы: заполни таблицу':'Заполни таблицу',name(d)+' · впиши «'+cap.toLowerCase()+'»',true);const h=230/a.length;p.push(box(12,42,186,8,Y));block(p,'Название',17,47.5,80,4.6,C,true);block(p,cap,108,47.5,88,4.6,C,true);a.forEach((w,i)=>{const y=50+i*h;p.push(box(12,y,186,h));p.push(l(103,y,103,y+h));block(p,(i+1)+')',15,y+8,14,4.6,C,true);block(p,w.name,30,y+8,70,5.4);if(answer)block(p,display(w.fields?.[k]||w.summary),108,y+8,86,5.2,R,true);else p.push(l(108,y+h-3,193,y+h-3));});return page(p);});}
function extra(d){
 const rng=rndPosev(46),groups=[...new Set(d.items.map(w=>w.group).filter(Boolean))].filter(g=>d.items.filter(w=>w.group===g).length>=3),questions=shuffle(d.questions,rng),rows=[];
 // Разные вопросы: принадлежность к группе, признаки, действие, свойства и рисунок.
 for(const g of groups.slice(0,2)){const yes=shuffle(d.items.filter(w=>w.group===g),rng).slice(0,3),no=shuffle(d.items.filter(w=>w.group!==g),rng)[0];if(!no)continue;rows.push({prompt:'Три относятся к группе «'+g+'». Какое лишнее?',answer:no.name,options:shuffle([...yes,no].map(x=>x.name),rng)});}
 const pool=d.items.filter(x=>x.img&&x.name!=='Палехская миниатюра');if(pool.length>=4&&!['vremena-goda','poleznye-iskopaemye'].includes(d.id)){const w=shuffle(pool,rng)[0],others=shuffle(pool.filter(x=>x!==w),rng).slice(0,3);rows.push({prompt:'Что изображено на рисунке?',img:w.img,answer:w.name,options:shuffle([w.name,...others.map(x=>x.name)],rng)});}
 const seen=new Set();for(const q of questions){if(rows.length===6)break;const k=q.prompt.split(' ').slice(0,3).join(' ');if(seen.has(k)||q.options.some(o=>shirina(o,5.2)>152)||shirina(q.prompt,5.4)>325)continue;seen.add(k);rows.push({...q,options:shuffle(q.options,rng)});}for(const q of questions){if(rows.length===6)break;if(!rows.some(r=>r.prompt===q.prompt))rows.push({...q,options:shuffle(q.options,rng)});}
 return[false,true].map(ans=>{const p=title(ans?'Ответы: выбери верное':'Разные задания',name(d),true),h=237/rows.length;rows.forEach((q,i)=>{const y=42+i*h,x=q.img?66:27,w=q.img?131:170;p.push(left((i+1)+')',12,y+7,6,C,true));if(q.img)pic(p,q,25,y+3,32);const n=block(p,q.prompt,x,y+7,w,5.4);const long=q.options.some(o=>shirina('А) '+o,5.2)>w/2-3),single=long&&q.options.length<=3;let yy=y+8+n*6.4;for(let j=0;j<q.options.length;){const count=single?1:2;let nr=1;for(let k=0;k<count&&j+k<q.options.length;k++){const i=j+k,o=q.options[i],xx=x+k*w/2;nr=Math.max(nr,block(p,'АБВГ'[i]+') '+o,xx,yy,single?w:w/2-2,5.2,ans&&o===q.answer?R:C,ans&&o===q.answer));}yy+=nr*6.2;j+=count;}p.push(l(12,y+h-1,198,y+h-1,'#ddd',.3));});return page(p);});
}
function scheme(d){return[false,true].map(ans=>{const p=title(ans?'Ответы: подпиши схему':'Подпиши схему',name(d),true);
 if(d.id==='stroenie-rasteniya'){toSvg(p,12,40,186,164,plantSvg({answer:ans,bw:false}));PLANT_PARTS.forEach((s,i)=>{const x=14+i%2*93,y=219+Math.floor(i/2)*19;p.push(left((i+1)+')',x,y,5,C,true));if(ans)block(p,s,x+15,y,74,5.2,R,true);p.push(l(x+15,y+2,x+86,y+2));});}
 else if(d.id==='krugovorot-vody'){toSvg(p,21,37,168,168,waterSvg({src:'__VODA__'}));(d.steps||d.items).forEach((w,i)=>{const y=216+i*12;p.push(left((i+1)+')',12,y,5,C,true));if(ans)block(p,w.name,29,y,165,5.2,R,true);p.push(l(29,y+2,198,y+2));});}
 else {toSvg(p,12,40,186,177,seasonSvg({answer:ans}));for(const [i,t] of ['Слева','Снизу','Справа','Сверху'].entries()){const x=12+i%2*93,y=227+Math.floor(i/2)*17;block(p,(i+1)+') '+t,x,y,88,5.4,C,true);if(ans)block(p,['лето','осень','зима','весна'][i],x+38,y,48,5.4,R,true);p.push(l(x+38,y+2,x+88,y+2));}block(p,'Почему меняются времена года?',12,266,186,5.4,C,true);if(ans)block(p,'Ось Земли наклонена к плоскости её орбиты.',12,276,186,5.4,R);p.push(l(12,278,198,278));}
 return page(p);});}
function loto(d){let a=d.id==='zhivotnye-i-ih-detenyshi'?d.items.filter(w=>w.img&&w.babyImg).slice(0,6):pictured(d).slice(0,6);if(a.length<6)a=pictured(d).slice(0,6);const b=shuffle(a,rndPosev(123)),c=shuffle(a,rndPosev(321)),cols=2,h=246/3;
 return [a,b,c].map((words,k)=>{const p=title(k===1?'Лото: разрежь карточки':'Лото: игровое поле '+(k===0?'1':'2'),name(d)+' – без чтения');words.forEach((w,i)=>{const x=12+i%cols*93,y=31+Math.floor(i/cols)*h;p.push(box(x,y,93,h));const item=k===1&&w.babyImg?{...w,img:w.babyImg}:w;const size=Math.min(76,h-6);pic(p,item,x+(93-size)/2,y+(h-size)/2,size);});return page(p);});}
const plans={
 'vremena-goda':['Моё время года','Месяцы','Что происходит в природе','Животные и птицы','Одежда и занятия'],
 'poleznye-iskopaemye':['Название и группа','Внешний вид, свойства','Как добывают','Где в России','Как используют','Как беречь'],
 'stroenie-rasteniya':['Название растения','Корень и стебель','Листья','Цветок, плод и семена','Что нужно для роста'],
 'krugovorot-vody':['Испарение','Конденсация','Осадки','Сток','Почему вода возвращается'],
 'pereletnye-pticy':['Название птицы','Внешность','Чем питается','Когда улетает и прилетает','Где зимует','Почему перелетает'],
 'narodnye-promysly':['Название промысла','Место и время возникновения','Из чего делают','Цвета и узор','Как узнать'],
 'zhivotnye-i-ih-detenyshi':['Название животного','Как называют самца и самку','Детёныш и детёныши','Где живёт','Какой голос'],
};
function message(d){const p=title('План сообщения',name(d),true),a=plans[d.id]||['Название','Что узнал','Что было интереснее всего','Пример','Мой вывод'],h=237/a.length;a.forEach((s,i)=>{const y=42+i*h;block(p,(i+1)+') '+s,12,y+7,186,5,C,true);for(let pos=17;pos<h-2;pos+=9)p.push(l(12,y+pos,198,y+pos));});return[page(p)];}
function observations(d){const days=d.observations||Array.from({length:14},(_,i)=>({day:i+1,prompt:'Что изменилось?'}));return [days.slice(0,7),days.slice(7)].map((a,j)=>{const p=title('Дневник роста фасоли','Дни '+(j*7+1)+'–'+(j*7+7)+' – наблюдай и зарисуй.',true),h=233/7;a.forEach((w,i)=>{const y=41+i*h;p.push(box(12,y,186,h));block(p,String(w.day||j*7+i+1)+')',15,y+8,15,6,C,true);block(p,w.prompt||w.text||'Наблюдение',29,y+8,93,5.2);p.push(box(128,y+2,67,h-4));p.push(l(29,y+h-4,122,y+h-4));});return page(p);});}
function riddles(d){const a=d.riddles||[];if(!a.length)return message(d);return[false,true].map(ans=>{const p=title(ans?'Ответы: загадки':'Угадай профессию',name(d),true),h=237/a.length;a.forEach((q,i)=>{const y=42+i*h;p.push(left((i+1)+')',12,y+6,5,C,true));block(p,q.text.replace(/\s*\/\s*/g,' '),27,y+6,168,4.8);if(ans)block(p,q.answer,29,y+h-3,165,5,R,true);else p.push(l(29,y+h-3,198,y+h-3));});return page(p);});}
// Собственные контурные узоры: каждый предмет и детали замкнуты.
export function listyOkr(d,tip){switch(tip){case'table':return table(d,false);case'bw':return table(d,true);case'cards':return cards(d);case'match':return match(d);case'fill':return fill(d);case'extra':return extra(d);case'scheme':return scheme(d);case'loto':return loto(d);case'obs':return observations(d);case'riddles':return riddles(d);default:return message(d);}}
