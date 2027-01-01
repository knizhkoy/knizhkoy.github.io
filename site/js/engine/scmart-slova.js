// Общие слова и настройки страниц «Сценарий на 8 Марта» и «Конкурсы на 8 Марта».
export const VOZRASTY = [['sad34', 'Сад, 3–4 года'], ['sad57', 'Сад, 5–7 лет'], ['kl12', '1–2 класс'], ['kl34', '3–4 класс'], ['kl57', '5–7 класс'], ['doma', 'Дома, всей семьёй']];
export const VOZRAST_NAZV = Object.fromEntries(VOZRASTY);
/** Сколько минут дети этого возраста обычно выдерживают. */
export const PREDEL = { sad34: 20, sad57: 40, kl12: 45, kl34: 45, kl57: 45, doma: 60 };
/** Возрасты, где все играют вместе и на команды не делятся. */
export const DOMA = 'doma';
export const MINUTY = [10, 15, 20, 25, 30, 35, 40, 45, 60];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** skl(5, 'минута', 'минуты', 'минут') – «минут». */
export function skl(n, one, two, five) {
  const a = Math.abs(Math.trunc(Number(n) || 0)); const m100 = a % 100; const m10 = a % 10;
  if (m100 >= 11 && m100 <= 14) return five;
  if (m10 === 1) return one;
  return m10 >= 2 && m10 <= 4 ? two : five;
}
export const formatMinut = (n) => `${n}\u00a0${skl(n, 'минута', 'минуты', 'минут')}`;
export const formatLyudey = (n) => `${n}\u00a0${skl(n, 'участник', 'участника', 'участников')}`;
export const formatKonkursov = (n) => `${n}\u00a0${skl(n, 'игра', 'игры', 'игр')}`;
