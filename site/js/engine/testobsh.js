// Движок страницы «Тесты по обществознанию»: банк из 12 тем (300 вопросов), 80 пар суждений А и Б, отметки и сборка контрольной.
import { TEMY_1, VOPROSY_1 } from './testobsh-slova-1.js';
import { TEMY_2, VOPROSY_2 } from './testobsh-slova-2.js';
import { TEMY_3, VOPROSY_3 } from './testobsh-slova-3.js';
import { SUZHDENIYA, SUZHDENIYA_VAR } from './testobsh-suzhdeniya.js';

export const TEMY = [...TEMY_1, ...TEMY_2, ...TEMY_3];
export const VSE_VOPROSY = [...VOPROSY_1, ...VOPROSY_2, ...VOPROSY_3];
export { SUZHDENIYA, SUZHDENIYA_VAR };

export const TEMA_NAZV = Object.fromEntries(TEMY.map((t) => [t.id, t.nazv]));

/** Детерминированный перемешиватель для воспроизводимой контрольной и тестов. */
export function peremeshat(arr, nomer = 1) {
  const out = [...arr];
  let s = (Math.abs(Math.floor(nomer)) * 1664525 + 1013904223) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Вопросы по выбранной теме или по всем сразу. */
export function voprosyPoTeme(tema = 'vse') {
  if (!tema || tema === 'vse') return [...VSE_VOPROSY];
  return VSE_VOPROSY.filter((q) => q.tema === tema);
}

/** Выборка n вопросов (без повторов). */
export function vybratVoprosy(tema = 'vse', n = 10, nomer = 1) {
  const spisok = peremeshat(voprosyPoTeme(tema), nomer);
  return spisok.slice(0, Math.min(Math.max(1, n), spisok.length));
}

/** Выборка n пар суждений А и Б. */
export function vybratSuzhdeniya(n = 10, nomer = 1) {
  const spisok = peremeshat(SUZHDENIYA, nomer);
  return spisok.slice(0, Math.min(Math.max(1, n), spisok.length)).map((s) => ({
    a: s.a,
    b: s.b,
    p: s.p,
    ob: s.ob,
    var: SUZHDENIYA_VAR,
  }));
}

/** Отметка и словесный итог по числу верных ответов. */
export function otmetka(verno, vsego) {
  if (!vsego || vsego <= 0) return { ball: 2, slovom: 'Нет ответов', kratko: 'попробуйте ещё раз' };
  const dolya = verno / vsego;
  if (dolya >= 0.85) return { ball: 5, slovom: 'Отлично', kratko: 'уверенное знание темы' };
  if (dolya >= 0.65) return { ball: 4, slovom: 'Хорошо', kratko: 'основной материал усвоен' };
  if (dolya >= 0.45) return { ball: 3, slovom: 'Удовлетворительно', kratko: 'стоит повторить ошибки' };
  return { ball: 2, slovom: 'Нужно повторить', kratko: 'пройдите разбор ошибок и попробуйте снова' };
}

/** Сборка вариантов контрольной: вопросы не повторяются между вариантами, пока их хватает в теме. */
export function sobratKontrolnuyu(tema = 'vse', kolVoprosov = 5, kolVariantov = 2, nomer = 1) {
  const v = Math.min(4, Math.max(1, Math.floor(kolVariantov)));
  const k = Math.max(1, Math.floor(kolVoprosov));
  const pool = peremeshat(voprosyPoTeme(tema), nomer);
  const bukvy = ['А', 'Б', 'В', 'Г'];
  const varianty = [];
  let ukaz = 0;

  for (let i = 0; i < v; i++) {
    const zadaniya = [];
    for (let j = 0; j < k; j++) {
      const q = pool[ukaz % pool.length];
      ukaz++;
      zadaniya.push({
        nomer: j + 1,
        v: q.v,
        var: q.var,
        p: q.p,
        otvetBukva: bukvy[q.p],
        otvetTekst: q.var[q.p],
        ob: q.ob,
      });
    }
    varianty.push({ nomer: i + 1, zadaniya });
  }
  return {
    tema,
    temaNazv: tema === 'vse' ? 'Все темы' : (TEMA_NAZV[tema] || tema),
    varianty,
  };
}

/** Склонение слова «вопрос». */
export function sklonitVopros(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return `${n} вопросов`;
  if (b === 1) return `${n} вопрос`;
  if (b >= 2 && b <= 4) return `${n} вопроса`;
  return `${n} вопросов`;
}

/** Склонение слова «балл». */
export function sklonitBall(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return `${n} баллов`;
  if (b === 1) return `${n} балл`;
  if (b >= 2 && b <= 4) return `${n} балла`;
  return `${n} баллов`;
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
