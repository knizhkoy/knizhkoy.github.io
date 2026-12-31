import { istoriya, reshit, zapis } from './ostatok.js';
import { stroki } from './list.js';

export const sheets = [
 ['pamyatka','Деление с остатком','Как разделить 23 на 6 и проверить себя','Цветная памятка'],
 ['pamyatka-chb','Деление с остатком','Как разделить 34 на 8 и проверить себя','Памятка без цвета'],
 ['tablica','Табличные случаи • 1','Раздели на 2, 3, 4 или 5. Запиши частное и остаток.','Делители от 2 до 5'],
 ['slozhnee','Табличные случаи • 2','Раздели на 6, 7, 8 или 9. Проверь себя умножением.','Делители от 6 до 9'],
 ['stolbik','Деление столбиком','Запиши решение в клетках. Сравни остаток с делителем.','Шесть делений столбиком'],
 ['oshibka','Найди ошибку','В каждом ответе ошибка. Запиши верный ответ и проверку.','Исправь восемь ответов'],
 ['zadachi','Полные группы и остаток','Запиши действие и ответ. Обрати внимание на вопрос.','Пять задач из жизни'],
 ['kartochki','Какой остаток?','Разрежь лист по линиям. Впиши в окошко только остаток.','12 карточек для разрезания'],
 ['otvety','Ответы','Сверяй по номерам. В первых четырёх наборах в скобках указан остаток.','Ответы к шести наборам']
];
const pairs = [
 [[7,2],[11,3],[14,4],[13,5],[17,3],[19,2],[23,4],[27,5],[25,3],[29,4],[36,5],[43,5]],
 [[29,6],[39,7],[45,8],[31,9],[41,6],[46,7],[55,8],[61,9],[53,6],[65,8],[67,9],[69,7]],
 [[257,6],[485,7],[725,8],[916,9],[1259,12],[2473,24]],
 [[16,3],[22,5],[26,4],[37,6],[40,7],[51,8],[59,9],[62,7]],
 [[26,6,0,'коробок'],[32,5,1,'букетов'],[38,7,2,'марки'],[43,8,3,'лодок'],[47,6,10,'ластиков']],
 [[9,2],[13,3],[18,4],[21,5],[28,6],[34,7],[38,8],[44,9],[57,8],[64,7],[73,9],[85,12]]
];
export const sets = pairs.map(set=>set.map(([a,b,i,unit])=>{
  const {q,r}=reshit(a,b);
  return {a,b,q,r,story:i===undefined ? null : {...istoriya(i,a,b),unit}};
}));
const pink='#c2185b', blue='#2a5db0', ink='#222222', gray='#a5a5a5';

// Все координаты и размеры в миллиметрах. Линии храним отдельными отрезками.
export function listOstatok(id) {
  const k=sheets.findIndex(row=>row[0]===id);
  if(k<0) throw new RangeError(id);
  const [,title,note]=sheets[k], parts=[];
  const text=(t,x,y,size=5,c=ink,sleva=false)=>parts.push({t:String(t),x,y,size,c,sleva});
  const line=(x,y,x2,y2,stroke=gray,lw=.32)=>parts.push({d:`M${x} ${y}L${x2} ${y2}`,m:[0,0,1],stroke,lw});
  const rect=(x,y,w,h,c=gray)=>{
    line(x,y,x+w,y,c); line(x,y+h,x+w,y+h,c);
    line(x,y,x,y+h,c); line(x+w,y,x+w,y+h,c);
  };
  text(title,105,18,8.3);
  text(note,105,28,4.6);
  text('книжкой.рф',105,285,3.6);
  if(k<2) {
    const {a,b,q,r,answer}=k ? reshit(34,8) : reshit(23,6);
    const m=q*b, accent=k ? ink : blue, result=k ? ink : pink;
    text(answer,105,46,9,result);
    const steps=[
      ['1. Найди ближайшее подходящее произведение',`${b} · ${q} = ${m} и ${b} · ${q+1} = ${m+b}`,`Берём ${m}. Следующее число, ${m+b}, уже больше ${a}.`],
      ['2. Сосчитай полные группы',`${m} : ${b} = ${q}`,`В каждой группе по ${b}. Число полных групп – частное.`],
      ['3. Вычти то, что вошло в группы',`${a} − ${m} = ${r}`,`Не вошло в группы: ${r}. Это остаток.`],
      ['4. Сравни остаток с делителем',`${r} < ${b}`,`На ещё одну группу не хватает: ${b} − ${r} = ${b-r}.`],
      ['5. Вернись к делимому',`${b} · ${q} + ${r} = ${a}`,'Умножь делитель на частное и прибавь остаток.']
    ];
    steps.forEach(([label,eq,why],i)=>{
      const y=55+i*45;
      line(12,y,198,y,accent);
      text(label,105,y+10,6,accent);
      text(eq,105,y+24,8.4,result);
      text(why,105,y+36,5.2);
    });
  } else if(k===8) {
    sets.forEach((set,j)=>{
      const x=12+j%2*95, y=35+Math.floor(j/2)*81;
      const name=['Делители 2–5','Делители 6–9','Столбик','Найди ошибку','Задачи','Карточки'][j];
      text(name,x+45,y+7,5.8);
      line(x,y+11,x+90,y+11);
      set.forEach(({q,r,story},i)=>{
        const col=j===4?0:i%2, row=j===4?i:Math.floor(i/2);
        const t=story ? story.value+' '+story.unit : j===5 ? r : `${q} (${r})`;
        const xx=x+col*45, yy=y+21+row*(j===4?13:j===3?16:j===2?22:10.7);
        text((i+1)+'.',xx+5,yy,4.5);
        text(t,xx+(story?46:26),yy,7,pink);
      });
    });
  } else {
    const set=sets[k-2];
    if(k===7) {
      for(let j=0;j<=6;j++) line(12,35+j*40,198,35+j*40,ink);
      for(let j=0;j<=2;j++) line(12+j*93,35,12+j*93,275,ink);
    }
    set.forEach(({a,b,q,r,story},i)=>{
      const expr=`${a} : ${b}`;
      const num=(x,y)=>text((i+1)+'.',x,y,4.6);
      if(k<=3) {
        const x=12+i%2*96,y=41+Math.floor(i/2)*40;
        num(x+5,y+9);
        text(expr+' =',x+30,y+9,8);
        line(x+49,y+11,x+89,y+11,ink);
        text('Проверка',x+12,y+30,4.5);
        line(x+26,y+31,x+89,y+31);
      } else if(k===4) {
        const x=12+i%2*96,y=48+Math.floor(i/2)*80;
        num(x+5,y-3);
        text(expr,x+45,y-3,8);
        for(let j=0;j<=18;j++) line(x+5*j,y,x+5*j,y+65,gray,.18);
        for(let j=0;j<=13;j++) line(x,y+5*j,x+90,y+5*j,gray,.18);
      } else if(k===5) {
        const y=40+i*30;
        num(17,y+8);
        text(zapis({a,b,q:q-1,r:b+r}),62,y+8,7);
        text('Верно',114,y+8,4.5);
        line(124,y+9,198,y+9,ink);
        text('Проверка',35,y+23,4.5);
        line(50,y+24,198,y+24);
      } else if(k===6) {
        const y=35+i*49;
        num(16,y+5);
        stroki(story.pole+' '+story.ask,174,5.3).forEach((s,j)=>text(s,23,y+5+7*j,5.3,ink,true));
        line(23,y+29,198,y+29);
        line(23,y+42,198,y+42);
      } else {
        const x=12+i%2*93,y=35+Math.floor(i/2)*40;
        num(x+8,y+9);
        text(expr,x+46.5,y+14,9);
        text('Остаток',x+34,y+30,5.5);
        rect(x+52,y+21,24,13,ink);
      }
    });
  }
  return parts;
}
