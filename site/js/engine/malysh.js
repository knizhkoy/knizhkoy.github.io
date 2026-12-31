import {TEMY,ZHIVOTNYE,RASTENIYA,SHAGI,PROVERKA} from './malysh-slova.js';
import {RISUNKI} from './malysh-risunki.js';
import {shirina} from './shirina.js';
import {vSvg} from './list.js';
export {TEMY,ZHIVOTNYE,RASTENIYA,SHAGI,PROVERKA,RISUNKI};
export const W=74.25,H=105, MW=297,MH=210;
export const RASKLADKA=Object.freeze([[5,4,3,2],[6,7,8,1]]);
export const KARTINKI={
paw:'След лапы',forest:'Лес',tree:'Дерево',bird:'Птица',flower:'Цветок',leaf:'Лист',trash:'Мусор',bin:'Контейнер',sign:'Знак',watering:'Лейка',seed:'Росток',earth:'Земля',river:'Река',heart:'Сердце',book:'Книга',nest:'Гнездо',feeder:'Кормушка',bee:'Пчела',butterfly:'Бабочка',drop:'Капля',fish:'Рыба',tap:'Кран',sun:'Солнце',snow:'Снежинка',dog:'Собака',bowl:'Миска',brush:'Щётка',home:'Дом',road:'Дорога',traffic:'Светофор',crosswalk:'Переход',bus:'Автобус',apple:'Яблоко',...Object.fromEntries([...ZHIVOTNYE,...RASTENIYA].map(h=>[h.id,h.nazv]))};
export const CVETA={green:'#d3edc9',blue:'#d7e9f8',peach:'#f9dfbd',pink:'#f5d9e1',white:'#ffffff'};
const clean=(s)=>String(s??'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim();
const ru=(s)=>clean(s).replace(/[^а-яёА-ЯЁ0-9 .,!?:;«»()–-]/g,'');
const text=(t,x,y,size,bold=false,c='#222222')=>({t,x,y,size,zhirno:bold,sleva:true,c});
const center=(t,x,y,size,c='#222222')=>({t,x,y,size,c,zhirno:true});
const line=(x,y,X,Y,c='#777777',lw=.25)=>({d:`M${x} ${y}L${X} ${Y}`,m:[0,0,1],stroke:c,lw});
const rect=(x,y,w,h,fill,stroke='#999999')=>({d:`M${x} ${y}h${w}v${h}h${-w}Z`,m:[0,0,1],...(fill?{fill}:{}),stroke,lw:.33});
export const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function razbit(s,size,bold=false,w=58){
  const out=[];let q='';
  for(const word of clean(s).split(' ').filter(Boolean)){
    if(shirina(word,size,bold)*1.08>w) throw Error('Слишком длинное слово. Разделите его на части.');
    const a=q?q+' '+word:word;
    if(shirina(a,size,bold)*1.08>w){out.push(q);q=word;}else q=a;
  }
  if(q)out.push(q);return out;
}
export function geroi(id){return id==='zhivotnye'?ZHIVOTNYE:id==='rasteniya'?RASTENIYA:[];}
export function defaults(tema='zhivotnye',variant=1,hero,imya='Коля',klass='3',mesto='Мой родной край',oblozhka='green'){
  const t=TEMY[tema]||TEMY.zhivotnye;tema=TEMY[tema]?tema:'zhivotnye';
  variant=Number(variant); if(![0,1,2].includes(variant))variant=1;
  const list=geroi(tema);const h=list.find(x=>x.id===hero)||list[0];
  const pages=[{h:t.nazv,body:[ru(imya),ru(klass)+' класс',ru(mesto)].filter(Boolean).join('. ')+'.',icon:t.icon}];
  for(const [i,[heading,icon,...s]] of t.p.entries()){
    if(i===2 && h) pages.push({h:h.nazv,body:[h.kto,h.ugroza,h.pomoshch].slice(0,variant+1).join(' '),icon:h.id});
    else pages.push({h:heading,body:s.slice(0,variant+1).join(' '),icon});
  }
  const backs=['Береги природу каждый день.','Я запомню эти правила. Расскажу о них друзьям.','Небольшое доброе дело важно. Я буду соблюдать эти правила и помогать другим их запомнить.'];
  pages.push({h:'Мой вывод',body:backs[variant],icon:'heart'});
  return {tema,variant,hero:h?.id||'',imya:ru(imya),klass:ru(klass),mesto:ru(mesto),oblozhka,pages,lines:false,cvet:true,large:false,blank:false};
}
export function iconParts(id,x,y,size,cvet){
  if(!RISUNKI[id])return [];
  const k=size/100;
  return RISUNKI[id].filter(q=>cvet||q.kf!==0).map(q=>{
    const fill=q.kf===undefined?((!cvet&&q.fill!=='#222222'&&q.fill!=='none')?'#ffffff':q.fill):cvet?q.fill:q.kf;
    const stroke=q.s===undefined?'#222222':cvet||!q.s?q.s:'#222222';
    return {d:q.d,m:[x,y,k],...(fill&&fill!=='none'?{fill}:{}),...(stroke?{stroke,lw:q.w?Math.max(.25,q.w*k):.4}:{})};
  });
}
export function pageParts(book,index,{photo=false}={}){
  const p=book.pages[index];if(!p)throw Error('Нет такой страницы.');
  const a=[],cover=index===0, s=book.large?4.65:4.25, hsize=book.large?5.05:4.8;
  if(cover&&book.cvet&&!book.blank)a.push(rect(5,5,W-10,H-10,CVETA[book.oblozhka]||CVETA.green,CVETA[book.oblozhka]||CVETA.green));
  if(book.blank){
    a.push(center('Страница '+(index+1),W/2,16,5.1));
    a.push(center(index===0?'Передняя обложка':index===7?'Задняя обложка':'Текст и рисунок',W/2,25,4.2));
    a.push(rect(9,35,56,30,null));for(let i=0;i<3;i++)a.push(line(9,75+i*7,65,75+i*7));
  } else {
    const hh=razbit(p.h,hsize,true,59);
    if(!hh.length||hh.length>4)throw Error('Сократите заголовок страницы '+(index+1)+'.');
    hh.forEach((x,j)=>a.push(center(x,W/2,11+j*6,hsize)));
    const top=11+hh.length*6+4;
    if(book.lines&&!cover){
      const hint=razbit('Напиши о главном.',4.2,false,58);
      hint.forEach((x,j)=>a.push(text(x,8,top+j*5.5,4.2)));
      for(let j=0;j<4;j++)a.push(line(8,top+8+j*7,66,top+8+j*7,'#ababab'));
    }else{
      const ls=razbit(p.body,s,false,58);
      const lineH=s*1.28;
      if(!ls.length)throw Error('Добавьте текст на странице '+(index+1)+'.');
      if(top+(ls.length-1)*lineH>68)throw Error('Текст на странице '+(index+1)+' не помещается. Сократите его или выберите обычный шрифт.');
      ls.forEach((x,j)=>a.push(text(x,8,top+j*lineH,s)));
    }
    if(cover&&!book.imya){const aY=a.filter(q=>q.t).reduce((m,q)=>Math.max(m,q.y),0)+8;a.push(text('Имя:',8,aY,4.2),line(22,aY+1,66,aY+1,'#888888'));}
    const last=a.filter(q=>q.t).reduce((m,q)=>Math.max(m,q.y),0);
    const y=Math.max(book.lines&&!cover?top+32:last+5,cover?43:42);
    const h=Math.min(90-y,cover?44:42);
    if(h<12)throw Error('Освободите место для рисунка на странице '+(index+1)+'.');
    const x=(W-h)/2;
    if(photo){a.push(rect(x,y,h,h,null,'#cccccc'));}
    else if(p.icon&&RISUNKI[p.icon])a.push(...iconParts(p.icon,x,y,h,book.cvet));
    else {a.push(rect(8,y,W-16,h,null));a.push(center('Нарисуй сам',W/2,y+h/2+1.5,4.2));}
  }
  a.push(center(String(index+1),W/2,98,4.2));
  return a;
}
export function guideParts(){
  const a=[];
  const dash=(x,y,X,Y)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/4);for(let i=0;i<n;i++){const b=i/n,e=(i+.57)/n;a.push(line(x+(X-x)*b,y+(Y-y)*b,x+(X-x)*e,y+(Y-y)*e,'#999999',.22));}};
  for(let i=1;i<4;i++)dash(W*i,0,W*i,MH);
  dash(0,H,W,H);dash(W*3,H,MW,H);a.push(line(W,H,W*3,H,'#222222',.6));
  // Ножницы: две окружности и лезвия, а не символ шрифта.
  const k=10, x=W+3,y=H-2;
  a.push({d:'M0 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0M0 4a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0M2 0L9 5M2 4L9 -1',m:[x,y,1],stroke:'#222222',lw:.35});
  return a;
}
const photoRect=(parts)=>{const q=parts.find(p=>p.d&&p.stroke==='#cccccc');if(!q)return null; const ns=q.d.match(/[\d.]+/g).map(Number);return {x:ns[0],y:ns[1],w:ns[2],h:ns[3]};};
export {photoRect};
export function pageSvg(book,i,photoUrl=''){
  const p=pageParts(book,i,{photo:!!photoUrl});const r=photoRect(p);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Страница ${i+1}" font-family="PT Sans, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${vSvg(p)}${photoUrl&&r?`<image x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" href="${esc(photoUrl)}" preserveAspectRatio="xMidYMid slice"/>`:''}</svg>`;
}
export function listSvg(book,photos={}){
  const cells=RASKLADKA.flatMap((row,r)=>row.map((n,c)=>`<g transform="translate(${c*W} ${r*H})${r===0?` translate(${W} ${H}) rotate(180)`:''}">${pageSvg(book,n-1,photos[n-1]||'').replace(/<svg[^>]*>/,'').replace('</svg>','')}</g>`));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}" role="img" aria-label="Развёртка книжки на листе А4" font-family="PT Sans, sans-serif">${cells.join('')}${vSvg(guideParts())}</svg>`;
}
export function spread(book,n){if(n===0)return [0];if(n===4)return [7];return [2*n-1,2*n];}
export function rasskaz(book,count=8){
  const full=defaults(book.tema,2,book.hero,book.imya,book.klass,book.mesto,book.oblozhka);
  const all=book.pages.slice(1,7).flatMap((p,i)=>{
    const s=p.body.match(/[^.!?]+[.!?]?/g)?.map(x=>x.trim()).filter(Boolean)||[];
    const back=full.pages[i+1].body.match(/[^.!?]+[.!?]?/g)?.map(x=>x.trim()).filter(Boolean)||[];
    return [s[0]||back[0],s[1]||back[1]];
  });
  if(count===5)return [all[0],all[2],all[4],all[8],all[10]];
  if(count===8)return [all[0],all[1],all[2],all[4],all[5],all[6],all[8],all[10]];
  return all;
}
export function questions(book){
  const [p1,p2,p3,p4,p5,p6]=book.pages.slice(1,7);
  return [
    ['Как называется ваша книжка?',book.pages[0].h],
    ['Сколько страниц в книжке?','Восемь.'],
    ['О чём первая страница после обложки?',p1.h],
    ['Что вы рассказали на третьей странице?',p2.body],
    ['Что вы рассказали на четвёртой странице?',p3.body],
    ['Что написано на пятой странице?',p4.body],
    ['Что вы запомнили с шестой страницы?',p5.body],
    ['Что вы можете сделать сами?',p6.body],
    ['Что нужно, чтобы собрать книжку?','Лист А4 и один разрез с помощью взрослого.'],
    ['Как проверить порядок страниц?','Открыть книжку и проверить номера от 1 до 8.'],
    ['Как вы оформили книжку?','В книжке есть текст и рисунки.'],
    ['Какой вывод вы сделали?',book.pages[7].body]
  ];
}
export function plain(book){return book.pages.map((p,i)=>`${i+1}. ${p.h}\n${p.body}`).join('\n\n');}
export function validate(book,photos={}){try{for(let i=0;i<8;i++)pageParts(book,i,{photo:!!photos[i]});return '';}catch(e){return e.message;}}
