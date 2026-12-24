// Сведения об именах для проекта «Тайна имени». Пишутся обычным текстом в imena/*.txt:
// имя от имени отделено пустой строкой, у каждой строки первая буква говорит, что это.
//   = Имя|ударный слог|откуда пришло   а то же имя по-другому|ударный слог
//   з значение   и история   н интересное   к короткие   у ласковые   о отчества   ф фамилии   д именины
//   с в других странах: код, как пишут, как читают   т то же по смыслу
//   л знаменитые тёзки   г герои книг и фильмов   м города, цветы и прочее: значок, кто: рассказ
import { readFileSync } from 'node:fs';

const PAPKA = new URL('./imena/', import.meta.url);
const FAYLY = { m: ['malchiki-1', 'malchiki-2', 'malchiki-3', 'malchiki-4'], zh: ['devochki-1', 'devochki-2', 'devochki-3', 'devochki-4', 'devochki-5'] };
export const YAZYKI = ['gr', 'lat', 'evr', 'slav', 'skan', 'kelt', 'tyurk', 'arab', 'germ', 'pers', 'egip'];
export const STRANY = { en: 'В Англии', fr: 'Во Франции', it: 'В Италии', es: 'В Испании', de: 'В Германии', pl: 'В Польше', cz: 'В Чехии', gr: 'В Греции', sv: 'В Швеции', tr: 'В Турции', hu: 'В Венгрии' };

const spisok = (s) => s.split(',').map((t) => t.trim()).filter(Boolean);
const strana = (smysl) => (s) => {
  const m = s.trim().match(/^(\S+) (\S+) (.+)$/);
  if (!m || !STRANY[m[1]]) throw new Error('страна: ' + s);
  return smysl ? [m[1], m[2], m[3], 1] : [m[1], m[2], m[3]];
};
const kartochka = (s) => {
  const m = s.match(/^([a-z-]+) ([^:]+): (.+)$/);
  if (!m) throw new Error('карточка: ' + s);
  return [m[1], m[2], m[3][0].toUpperCase() + m[3].slice(1)];
};

function odno(kusok, pol) {
  const o = { pol, strany: [], lyudi: [], geroi: [], mesta: [] };
  for (const s of kusok.split('\n')) {
    const k = s[0], t = s.slice(2).trim();
    if (!t) throw new Error('пустая строка: ' + kusok.slice(0, 40));
    if (k === '=') { const [name, udar, yazyk] = t.split('|'); Object.assign(o, { name, udar: Number(udar), yazyk }); }
    else if (k === 'а') o.eshche = spisok(t).map((q) => { const [a, b] = q.split('|'); return [a, Number(b)]; });
    else if (k === 'з') o.zn = t;
    else if (k === 'и') o.ist = t;
    else if (k === 'н') o.int = t;
    else if (k === 'к') o.kor = spisok(t);
    else if (k === 'у') o.lask = spisok(t);
    else if (k === 'о') o.otch = spisok(t);
    else if (k === 'ф') o.fam = spisok(t);
    else if (k === 'д') o.den = t;
    else if (k === 'с') o.strany.push(...t.split(';').map(strana(false)));
    else if (k === 'т') o.strany.push(...t.split(';').map(strana(true)));
    else if (k === 'л') o.lyudi.push(kartochka(t));
    else if (k === 'г') o.geroi.push(kartochka(t));
    else if (k === 'м') o.mesta.push(kartochka(t));
    else throw new Error(`${o.name}: не знаю строку «${s}»`);
  }
  return o;
}

export const IMENA = Object.entries(FAYLY).flatMap(([pol, fayly]) => fayly.flatMap((f) =>
  readFileSync(new URL(f + '.txt', PAPKA), 'utf8').replace(/\r/g, '').trim().split(/\n\s*\n/).map((k) => odno(k, pol))));
