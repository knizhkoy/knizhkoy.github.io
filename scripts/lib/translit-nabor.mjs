import {T,levo,liniya,pole,listy,OTV} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';
import {text} from './listy.mjs';
import {bukvy,IMENA,LEVELS,pasport,translit,obratno} from '../../site/js/engine/translit.js';
const head=(title,sub)=>[T(title,105,20,7.4),T(sub,105,30,4.6,{c:'#444444'})];
function grid(title,sub,rows,widths,h,top=39){
 const out=head(title,sub);const x=[12];widths.forEach(w=>x.push(x.at(-1)+w));
 rows.forEach((row,i)=>{const y=top+i*h;if(i===0||i%2===0)out.push(pole(12,y,186,h,i===0?'#fff3c9':'#f6f3e8'));row.forEach((s,j)=>out.push(T(s,(x[j]+x[j+1])/2,y+h*.68,i===0?4.6:5.1)));out.push(liniya(12,y,198,y));});
 const bot=top+rows.length*h;out.push(liniya(12,bot,198,bot));x.forEach(a=>out.push(liniya(a,top,a,bot)));return out;
}
const alphabet=(part)=>()=>{const a=bukvy().filter((_,i)=>part===1?i<17:i>=17),out=grid('Транслитерация букв: '+part+' из 2',part===1?'Три системы записи':'Паспорт / ГОСТ 7.79-2000, Б / сайт',[['Буква','Паспорт','ГОСТ','Сайт'],...a],[33,51,51,51],part===1?12.4:13.1,37);out.push(T(part===1?'В ГОСТ: Ц = c перед i, e, y, j; иначе cz.':'Тире – знак пропускается. ` – обратная кавычка.',105,280,4.6));return out;};
const names=(part)=>()=>grid('Имена в загранпаспорте: '+part+' из 2','По таблице ИКАО, заглавными буквами',[['Имя','Латиницей'],...IMENA.filter((_,i)=>part===1?i<30:i>=30).map(n=>[n,pasport(n)])],[88,98],7.8,37);
function cipher(level){return (answers)=>{const q=LEVELS[level],out=head('Зашифруй и расшифруй: '+q.title.toLowerCase()+(answers?' – ответы':''),'Система Б ГОСТ. Пользуйся таблицей букв.');
 for(const [j,col] of [q.shifr,q.rasshifr].entries()){const x=14+j*94;out.push(levo(j===0?'Запиши латиницей':'Запиши по-русски',x,45,5.2,{zhirno:true,c:OTV}));
 col.forEach((w,i)=>{const y=62+i*37.5;const t=translit(w,'gost'),prompt=j===0?w:t,ans=j===0?t:obratno(t,'gost');out.push(levo((i+1)+'. '+prompt,x,y,6.3));if(answers)out.push(levo(ans,x+3,y+17,6,{c:OTV,zhirno:true}));else out.push(liniya(x,y+19,x+86,y+19,0.35,'#777'));});}
 out.push(T('Сверь результат с таблицей букв.',105,280,4.8));return out;};}
export const PARTS=[alphabet(1)(),alphabet(2)(),names(1)(),names(2)(),cipher(0)(false),cipher(0)(true),cipher(1)(false),cipher(1)(true)];
export const LISTY=[
{id:'bukvy',n:'Таблица транслитерации 33 русских букв',alt:'Два листа букв по паспорту, ГОСТ и схеме сайта',t:'Таблица букв, 2 листа',listy:listy(alphabet(1),alphabet(2))},
{id:'imena',n:'60 имён латиницей для загранпаспорта',alt:'Два листа имён латиницей по ИКАО',t:'Имена, 2 листа',listy:listy(names(1),names(2))},
{id:'shifr',n:'Задания зашифруй и расшифруй по ГОСТ',alt:'Два уровня шифрования слов и листы ответов',t:'Зашифруй слова, 4 листа',listy:listy(()=>cipher(0)(false),()=>cipher(0)(true),()=>cipher(1)(false),()=>cipher(1)(true))}];
export const NABORY={translit:nabor('transliteraciya',LISTY,[0,1,2,'#b30062'],['Транслит','буквы латиницей',text('A Б C',60,40,11)])};
