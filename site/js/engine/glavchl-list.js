import {predlozheniya as bank} from './glavchl.js';
import {shirina} from './shirina.js';

const find=prefix=>{
  const a=bank.find(a=>a.text.startsWith(prefix));
  if(!a)throw Error(prefix);
  return a;
};
const pick=s=>s.split('|').map(find);
export const gruppy=[
  pick('Синица|Крот|Часы|Дедушка колет|Капли|Пчёлы|Лодка|Мяч|Катя включила|Мы встречаем'),
  pick('Рыжая|Папа не|У причала|Москва|Снег будет|Река широка|Снег и|Миша читает|На кочке|Собака и'),
  pick('Письмо|Сестра умеет|Подморозило|Вера любит|Лодку|Мама с|Спешу|Гриша перестал|Капусту|Дедушка с'),
  pick('Оля собрала|Муравьи|Ты несёшь|Старый|В больнице|Брат не|Оркестр|Мальчик старается'),
  pick('Белка прячет|Красная|Петух|Птицы свистят|Шмель|Густой|Лиса бежит|Кошка умывает')
];
export const target=a=>a.parts.find(x=>x.r==='a')||a.parts.find(x=>['d','o'].includes(x.r));
const keys=['Уровень 1','Уровень 2','Уровень 3','Составь основу','Вопросы к словам'];
const pink='#c2185b', ink='#222222';
const memo=[
  ['Подлежащее · кто? что?','Ёж несёт','Несёт (кто?) ёж. О нём говорится в предложении.','Под словом «ёж» проведи одну прямую черту.'],
  ['Сказуемое · что делает?','Ветер качает','Ветер (что делает?) качает. Это действие ветра.','Под словом «качает» проведи две прямые черты.'],
  ['Посмотри в конец предложения','На холме','Растёт (что?) сосна. Сосна (что делает?) растёт.','Растёт (где?) на холме. Место в основу не входит.'],
  ['Проверь, все ли слова на месте','Катя будет','Катя (что будет делать?) будет читать.','Обе части будущего времени подчеркни дважды.'],
  ['Поищи сказуемое без глагола','Байкал','Байкал (что такое?) озеро. Тире не подчёркивай.','Сказуемое называет то, чем является Байкал.'],
  ['Различай признак и действие','Воздух','Воздух (каков?) свеж. Это признак воздуха.','Слово «свеж» здесь служит сказуемым.']
];
export function listGlavchl(id){
  const list=[], accent=id===1?ink:'#00675e';
  function text(t,x,y,size,w,b=false,c=ink){
    const h=Math.min(size,w/shirina(t,1,b));
    if(h<4.4)throw Error('Слишком мелко: '+t);
    list.push({t,x,y,size:h,sleva:true,zhirno:b,c});
    return x+shirina(t,h,b);
  }
  function center(t,y,h,b=true,c=ink){
    h=Math.min(h,186/shirina(t,1,b));
    text(t,105-shirina(t,h,b)/2,y,h,186,b,c);
  }
  function line(x,y,len,c='#888888',lw=.3){
    list.push({d:'M0 0h'+len,m:[x,y,1],stroke:c,lw});
  }
  function header(t,d){
    center(t,17,8.2);
    center(d,26,4.6,false);
    line(11,30,188,ink,.45);
  }
  // Размеченные отрезки совпадают с шириной слов, включая буквы с нижними выносными элементами.
  function marked(a,x,y,max,h,answer){
    const tokens=answer?a.base.split(' ').map(w=>a.tokens.find(z=>z.w===w)):a.tokens;
    const width=tokens.reduce((sum,z)=>sum+shirina(z.w,1,true),0)+(tokens.length-1)*.27+(answer?0:.27);
    h=Math.min(h,max/width);
    tokens.forEach((z,i)=>{
      const c=answer?pink:id===1?ink:z.r==='p'?accent:z.r==='s'?pink:ink;
      const end=text(z.w,x,y,h,max,true,c);
      if(z.r==='p'||z.r==='s')line(x,y+.28*h,end-x,c,.36);
      if(z.r==='s')line(x,y+.28*h+.94,end-x,c,.36);
      x=end+(i+1===tokens.length?0:.27*h);
    });
    if(!answer)text('.',x,y,h,6,true);
  }
  if(id<2){
    header('Главные члены предложения',id?'Памятка для тетради · одна черта и две черты':'Памятка · подлежащее выделено зелёным, сказуемое – розовым');
    memo.forEach(([name,s,d,e],i)=>{
      const y=38+i*41.3;
      text(name,12,y,5.8,186,true,accent);
      marked(find(s),12,y+11,185,7.6,false);
      text(d,12,y+22,5.3,185);
      text(e,12,y+30,5.3,185);
      if(i<5)line(12,y+34,186);
    });
    center('Проверь себя · что осталось бы, если убрать подробности?',285,4.8,true,accent);
  }else if(id<7){
    const g=id-2,rows=gruppy[g];
    if(g<3)header('Подчеркни главные члены',keys[g]+' · Подлежащее – одна черта, сказуемое – две. Выпиши основу.');
    if(g===3)header('Составь основу','Из каждой строки выбери подлежащее и сказуемое. Запиши их и подчеркни.');
    if(g===4)header('Второстепенные члены: задай вопрос','Запиши главное слово и вопрос к выделенному слову или сочетанию.');
    const step=250/rows.length;
    rows.forEach((a,i)=>{
      const y=41+i*step;
      text((i+1)+'.',11,y,5.4,9,true);
      if(g===3){
        const dep=a.parts.filter(z=>z.r!=='p'&&z.r!=='s').map(z=>z.t);
        const mixed=[[...dep,a.s,a.p],[a.s,a.p,...dep],[a.p,...dep,a.s]][i%3];
        text(mixed.join('  ·  '),22,y,7.6,176);
      }else if(g<3)text(a.text,22,y,7.6,176);
      else{
        const z=target(a),h=6.7;
        let x=22;
        for(const part of a.parts){
          x=text(part.t,x,y,h,198-x,part===z,part===z?accent:ink);
          x+=part===a.parts.at(-1)?0:1.9;
        }
        text('.',x,y,h,5);
      }
      line(22,y+step-8,176);
    });
  }else{
    header('Ответы к пяти листам','В первых четырёх разделах одна черта отмечает подлежащее, две – сказуемое.');
    let y=38;
    gruppy.forEach((rows,g)=>{
      text(keys[g],11,y,5.5,186,true);
      y+=9;
      rows.forEach((a,i)=>{
        const x=i%2?107:11;
        text((i+1)+'.',x,y,4.6,8,true);
        if(g===4){
          const z=target(a);
          text(z.from+' ('+z.q+')',x+9,y,5,82,true,pink);
        }else marked(a,x+9,y,82,5.1,true);
        if(i%2)y+=8.9;
      });
    });
  }
  return list;
}
