import { gruppy, smysl } from './pristavki-slova.js';

export const temy = {
  pre: 'Пре- или при-', zs: 'З или с', post: 'Неизменяемые приставки',
  yi: 'Ы или и', znak: 'Ъ или ь', raz: 'Раз- или роз-'
};
const prichiny = {
  очень: 'Пре- усиливает признак. Подходит подсказка «очень».',
  через: 'Пре- по смыслу близка к пере-. Речь о преграде, перерыве или изменении.',
  путь: 'При- указывает на приближение или доставку к месту.',
  рядом: 'При- означает близость к месту. Можно сказать «рядом с».',
  вместе: 'При- указывает на соединение, добавление или соприкосновение.',
  чуть: 'При- обозначает неполное действие, слабую степень или короткое время.',
  корень: 'Первые три буквы входят в корень. Запомните написание целиком.',
  память: 'По значению здесь трудно выбрать букву. Запомните слово.',
  словарь: 'Ориентируйтесь на значение и запомните это написание.'
};
function pravilo(w, k) {
  if (prichiny[k]) return ['pre', 2, 'еи', prichiny[k]];
  if (k === 'начало') return ['zs', 0, 'зс', 'Начальная з входит в корень. Приставки з- нет.'];
  if (k === 'зс') {
    const i = w.match(/^(?:бе|р[ао]|во|ни|и|в)[зс]/)[0].length - 1;
    const b = w[i+1];
    if (b === 'ъ') return ['zs',i,'зс','Перед разделительным ъ в приставке ' + w.slice(0,i+1) + '- сохраняется з. Дальше стоит «' + w[i+2] + '».'];
    const tip = 'кпстфхцчшщ'.includes(b) ? 'глухой согласный' :
      'аеёиоуыэюя'.includes(b) ? 'гласный' : 'звонкий согласный';
    return ['zs', i, 'зс', 'После приставки ' + tip + ' «' + b + '». Пишем ' + w.slice(0,i+1) + '-.' +
      (b === w[i] ? ' На стыке остаются обе буквы.' : '')];
  }
  if (k === 'а' || k === 'о') {
    return ['raz', 1, 'ао', (k === 'а' ? 'Без ударения пишем а' : 'Под ударением пишем о') +
      ' в приставке ' + w.slice(0,3) + '-.'];
  }
  if (k === 'ь') return ['znak',w.indexOf('ь'),'ъь','Здесь нет приставки на согласную. Внутри слова перед гласной пишем разделительный ь.'];
  if (k === 'ъ') {
    const i = w.indexOf('ъ');
    return ['znak', i, 'ъь', 'Приставка ' + w.slice(0,i) + '- оканчивается на согласную. Перед «' + w[i+1] + '» нужен разделительный ъ.'];
  }
  if (k === 'ы' || k === 'и') {
    const i = w.indexOf(k);
    const pref = w.slice(0,i);
    const why = k === 'ы' ? 'После русской приставки ' + pref + '- на согласную начальное и меняется на ы.' :
      pref === 'вз' ? 'Взимать и родственные слова пишем с и. Это особый случай.' :
      ['меж','сверх'].includes(pref) ? 'После приставки ' + pref + '- сохраняется начальное и, хотя приставка оканчивается на согласную.' :
      ['супер','дез','пост','контр'].includes(pref) ? 'После иноязычной приставки ' + pref + '- сохраняется и.' :
      'Приставка ' + pref + '- заканчивается на гласную. Начальное и сохраняется.';
    return ['yi', i, 'ыи', why];
  }
  const i = k.length-1;
  return ['post', i, k === 'с' ? 'сз' : ({д:'дт',т:'тд',б:'бп',а:'ао',о:'оа',е:'еи'})[w[i]],
    'Приставка ' + k + '- пишется одинаково перед разными буквами.' + (k === 'с' ? ' Приставки з- нет.' : '')];
}

function kartochka(w, key, gloss) {
  const [tema, i, options, reason] = pravilo(w,key);
  const context = gloss || smysl[w] || '';
  const mask = w.slice(0,i) + '…' + w.slice(i+1);
  return { w, tema, i, mask, options, context, letter:w[i],
    why: (context ? 'Здесь слово означает «' + context + '». ' : '') + reason };
}
export const slovar = new Map();
function add(w,key,gloss) {
  if (!slovar.has(w)) slovar.set(w,[]);
  const rows = slovar.get(w);
  const q = kartochka(w,key,gloss);
  if (!rows.some(x=>x.i === q.i)) rows.push(q);
}
for (const [key,line] of gruppy) {
  for (const entry of line.split(line.includes('|') ? '\n' : ' ')) {
    const [w,gloss] = entry.split('|');
    add(w,key,gloss);
  }
}
for (const w of slovar.keys()) {
  if (/^р[ао][зс]/.test(w)) {
    add(w,w[1]);
    add(w,'зс');
  } else if (/^(?:из|вз)ъ/.test(w)) {
    add(w,'зс');
  } else if (/^(под|от|об|пред|с)ъ/.test(w)) {
    add(w,w.slice(0,w.indexOf('ъ')));
  }
}
const flat = [...slovar.values()].flat();
const norm = s => s.replace(/ё/g,'е');
export function reshit(value) {
  const s = String(value ?? '').trim().toLowerCase().replace(/\u0301/g,'')
    .replace(/\.{1,3}|_+|[?*…]/g,'…');
  const empty = hint => ({ hint, rows:[] });
  if (!s) return empty('Введите слово целиком или оставьте один пропуск, например пр…красный.');
  if (s.length > 45 || !/^[а-яё]*…?[а-яё]*$/.test(s) || s === '…')
    return empty('Нужно одно русское слово. Одну букву можно заменить точками или знаком вопроса.');
  const hole = s.includes('…');
  const match = t => t === s || (!s.includes('ё') && norm(t) === s);
  let rows = hole ? flat.filter(q=>match(q.mask)) : flat.filter(q=>match(q.w));
  let hint = '';
  if (!rows.length && !hole) {
    rows = flat.filter(q=>q.options.includes(s[q.i]) && match(q.w.slice(0,q.i)+s[q.i]+q.w.slice(q.i+1)));
    if (rows.length) hint = 'Возможно, вы имели в виду другое написание. Проверьте смысл.';
  }
  if (!rows.length && !hole) {
    rows = flat.filter(q=>q.tema==='znak' && match(q.mask.replace('…','')));
    if (rows.length) hint = 'Проверьте, не пропущен ли разделительный знак.';
  }
  if (!rows.length) return empty('Такого разбора в словаре нет. Попробуйте начальную форму или выберите слово ниже.');
  if (new Set(rows.map(q=>q.w)).size > 1) hint = 'Выберите слово по смыслу. Возможны разные написания.';
  return {hint,rows};
}

export const zadaniya = flat.filter(q => {
  // В вопросах без контекста не допускаем неоднозначных масок.
  return q.context || !flat.some(x=>x.w !== q.w && norm(x.mask) === norm(q.mask));
});
export function peremeshat(a) {
  const b = a.slice();
  for (let i=b.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [b[i],b[j]] = [b[j],b[i]];
  }
  return b;
}
export function seria(tema, n=10) {
  const seen = new Set();
  return peremeshat(zadaniya.filter(q=>!tema || q.tema === tema))
    .filter(q=>!seen.has(q.w) && seen.add(q.w)).slice(0,n);
}
export function varianty(q) {
  return peremeshat([...q.options]).map(t=>({ t, verno:t===q.letter, h:q.why }));
}
