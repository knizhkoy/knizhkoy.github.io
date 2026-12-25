// Техника чтения: счёт слов, скорость и ориентиры по классам.

/** Темп чтения вслух к концу класса: programma — федеральная программа, без отметки; shkola — частые школьные ориентиры за первое и второе полугодие. */
export const ORIENTIRY = {
  1: { programma: 30, shkola: ['15–20', '25–30'] },
  2: { programma: 40, shkola: ['35–40', '45–50'] },
  3: { programma: 60, shkola: ['60–65', '75–80'] },
  4: { programma: 80, shkola: ['95–100', '110–120'] },
};

/** Слова текста: тире и отдельные знаки словами не считаются. */
export const slova = (t) => t.split(/\s+/).filter((s) => /[\p{L}\p{N}]/u.test(s));

export const skorost = (n, sekund) => Math.round((n * 60) / Math.max(1, sekund));

const formy = (n, a, b, c) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c}`;
export const slovV = (n) => formy(n, 'слово', 'слова', 'слов');
export const oshibok = (n) => formy(n, 'ошибка', 'ошибки', 'ошибок');

/** Что сказать о замере: спокойно и без отметки. */
export function sovet(k, vMinutu, oshibki, prochitano) {
  const vyvod = [];
  const o = ORIENTIRY[k];
  if (o) {
    vyvod.push(vMinutu >= o.programma
      ? `Ориентир программы на конец ${k} класса, ${slovV(o.programma)} в минуту, уже есть.`
      : `До ориентира программы на конец ${k} класса, ${slovV(o.programma)} в минуту, осталось ${o.programma - vMinutu}.`);
  }
  if (oshibki * 10 > prochitano) vyvod.push('Ошибок многовато: в следующий раз возьмите текст полегче и не торопите.');
  else if (oshibki) vyvod.push('Перечитайте вместе слова с ошибками, по одному разу каждое.');
  return vyvod.join(' ');
}
