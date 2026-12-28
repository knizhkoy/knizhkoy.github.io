import {slovar, predlogi, bezN, vyborN, padezhi, razryady, lichnye, gruppy} from './mestoim-slova.js';

const index = new Map();
const key = x => x.replace(/ё/g,'е');
for (const entry of slovar) {
  function put(word,col,p) {
    const k=key(word);
    if (!index.has(k)) index.set(k,[]);
    index.get(k).push({word,entry,col,p});
  }
  if (!entry.cols.length) put(entry.base,null,null);
  entry.cols.forEach(c=>c.forms.forEach((forms,p)=>forms.forEach(w=>put(w,c,p))));
}
const split = /^(никто|ничто|некого|нечего|никакой|ничей)$/;
export function forma(entry,word,p) {
  if (p!==5) return word;
  if (split.test(entry.base)) return word.slice(0,2)+' о '+word.slice(2);
  if (word.startsWith('кое-')) return 'кое о '+word.slice(4);
  return (['мне','всём','всех'].includes(word)?'обо ': /^[аиоуыэ]/.test(word)?'об ':'о ')+word;
}
const hint='Введите одно местоимение, например «мне», «у него» или «кое с кем».';
export function razbor(value) {
  const str=String(value??'').trim().toLowerCase().replace(/\u0301/g,'').replace(/[‑‐–]/g,'-').replace(/\s+/g,' ');
  const fail=error=>({error,items:[]});
  if(!str || str.length>60 || !/^[а-яё -]+$/.test(str)) return fail(hint);
  if(/^ихн/.test(str)) return fail('В литературной речи пишут «их». Попробуйте эту форму.');
  if(/^евон/.test(str)) return fail('Для обозначения принадлежности используйте «его».');
  const parts=str.split(' ');
  let word=parts.pop(), prep=parts.pop()||'', prefix=parts.pop()||'';
  if(parts.length || (prep&&!Object.prototype.hasOwnProperty.call(predlogi,prep)) || (prefix&&!['ни','не','кое'].includes(prefix)))
    return fail('Проверьте пробелы и дефисы. '+hint);
  if(prefix) word=prefix+(prefix==='кое'?'-':'')+word;
  const matches=index.get(key(word))||[];
  const items=[];
  for(const {entry,col,p,word:w} of matches) {
    if(word.includes('ё')&&word!==w) continue;
    const divided=split.test(entry.base)||entry.base.startsWith('кое-');
    if(prefix&&!divided) continue;
    if (prep) {
      if (!col || !predlogi[prep].includes(String(p)) || (divided&&!prefix&&entry.base!=='кое-какой')) continue;
      if(entry.person===3 && !vyborN.includes(prep) && w.startsWith('н')===bezN.includes(prep)) continue;
    } else if(p===5 && divided && entry.cols.length===1) continue;
    let item=items.find(t=>t.entry===entry && t.word===w);
    if(!item){item={entry,word:w,hits:[]};items.push(item)}
    if(!col) continue;
    let h=item.hits.find(t=>t.col===col);
    if(!h){h={col,cases:[]};item.hits.push(h)}
    h.cases.push(p);
  }
  if(!items.length) {
    if(str==='не о чём') return fail('Под ударением «не» – «не о чем». Сравните с «ни о чём».');
    if(prep && matches.some(t=>t.entry.person===3))
      return fail('Проверьте падеж и начальную «н». Сравните «у него», «к нему», «благодаря ему». Для притяжательного значения введите «его», «её» или «их» отдельно.');
    if(matches.length) return fail('Проверьте падеж и место предлога. Пишут «ни о ком», «не с кем», «кое у кого».');
    return fail('Такой формы в словаре нет. '+hint);
  }
  return {items,prep,prefix};
}
export function priznaki({entry:e,hits}) {
  if(!hits.length) return ['Не изменяется. Лицо, число и падеж не определяются.'];
  return hits.map(({col,cases})=>[
    e.person?e.person+'-е лицо':'Лицо не определяется',
    col.number?col.number+' число':'число не определяется',
    col.gender && col.gender+' род',
    cases.map(i=>padezhi[i]).join(' или ')+' падеж'
  ].filter(Boolean).join(', ')+'.');
}
export function peremeshat(a) {
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  return b;
}
export function zadachi() {
  const tasks=[];
  function add(line,r,p,base) {
    const [sentence,why]=line.split('|'), [left,word,right]=sentence.split('*');
    const hit=razbor(word).items.find(t=>t.entry.r===r && (!base || t.entry.base===base));
    if(!hit || (p!==undefined&&!hit.hits.some(h=>h.cases.includes(p)))) throw Error(sentence);
    const e=hit.entry, personal=p!==undefined;
    const options=personal?padezhi:razryady.map(x=>x[0]);
    const answer=options[personal?p:r];
    const info=personal?'«'+base+'», '+e.person+'-е лицо, '+e.cols[0].number+' число.':'Начальная форма – «'+e.base+'».';
    tasks.push({tip:personal?'p':'r',sentence:left+word+right,pole:left+'<b>'+word+'</b>'+right,
      vopros:personal?'В каком падеже стоит выделенное местоимение?':'Какое это местоимение по значению?',
      answer,options,why:why+' '+info});
  }
  lichnye.forEach((row,i)=>row.forEach((line,p)=>add(line,0,p,slovar[i].base)));
  gruppy.forEach((row,r)=>row.forEach(line=>add(line,r)));
  return tasks;
}
export function varianty(q) {
  const other=peremeshat(q.options.filter(t=>t!==q.answer)).slice(0,2);
  return peremeshat([...other,q.answer]).map(t=>({t,verno:t===q.answer,h:q.why}));
}

