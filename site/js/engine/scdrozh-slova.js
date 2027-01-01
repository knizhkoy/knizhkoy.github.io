// Общие слова страниц «Сценарий дня рождения» и «Игры на день рождения».
export const VOZRASTY = [
  ['3-4', '3–4 года'],
  ['5-6', '5–6 лет'],
  ['7-8', '7–8 лет'],
  ['9-10', '9–10 лет'],
  ['11-13', '11–13 лет'],
  ['podrostki', 'Подростки'],
  ['semya', 'Вся семья за столом'],
  ['yubiley', 'Взрослый юбилей'],
];
export const VOZRAST_NAZV = Object.fromEntries(VOZRASTY);

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** skl(5, 'минута', 'минуты', 'минут') – «минут». */
export function skl(n, one, two, five) {
  const a = Math.abs(Math.trunc(Number(n) || 0)); const m100 = a % 100; const m10 = a % 10;
  if (m100 >= 11 && m100 <= 14) return five;
  if (m10 === 1) return one;
  return m10 >= 2 && m10 <= 4 ? two : five;
}
export const formatMinut = (n) => `${n}\u00a0${skl(n, 'минута', 'минуты', 'минут')}`;
export const formatGostey = (n) => `${n}\u00a0${skl(n, 'гость', 'гостя', 'гостей')}`;
export const formatIgr = (n) => `${n}\u00a0${skl(n, 'игра', 'игры', 'игр')}`;