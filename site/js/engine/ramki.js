// Рамка А4 с текстом: где стоит каждая строка (мм). Один расчёт на предпросмотр, PDF, картинку и Word.
import { stroki } from './pismo.js';
import { RAMKI } from './ramki-spisok.js';
import { shirina } from './shirina.js';

export { RAMKI };
export const razmery = (lezha) => (lezha ? [297, 210] : [210, 297]);
/** Имя файла без расширения: их делает scripts/make-ramki.mjs. */
export const fayl = (id, { lezha = false, chb = false } = {}) => `ramka-${id}${lezha ? '-gorizontalnaya' : ''}${chb ? '-cherno-belaya' : ''}`;
/** Свободное место внутри рамки. */
export function pole(id, lezha) {
  const [W, H] = razmery(lezha);
  const [l, p, v, n] = RAMKI[id].p;
  return { x: l, y: v, w: W - l - p, h: H - v - n };
}

/** Готовые тексты: свои, без имён настоящих людей. levo — ровнять по левому краю. */
export const TEKSTY = {
  obyavlenie: ['Объявление', 'Объявление', 'Уважаемые родители!\n\nРодительское собрание пройдёт в пятницу, 15 января, в 18:00, в кабинете 12.\n\nБудем рады видеть вас!', 'Классный руководитель'],
  pozdravlenie: ['Поздравление', '', '', ''],
  priglashenie: ['Приглашение', 'Приглашаем!', 'Дорогие мамы и папы, бабушки и дедушки!\n\nЖдём вас на праздник в среду, в 10:00, в музыкальном зале. Будут песни, стихи и игры.\n\nВозьмите сменную обувь и хорошее настроение.', 'Дети и воспитатели'],
  pravila: ['Правила группы', 'Правила нашей группы', '1. Здороваемся и прощаемся.\n2. Говорим «спасибо» и «пожалуйста».\n3. Играем дружно и делимся.\n4. Слушаем, не перебиваем.\n5. Убираем игрушки на место.\n6. Помогаем друг другу.', '', true],
  proekt: ['Страница проекта', 'Птицы зимой', 'Цель: узнать, какие птицы остаются у нас на зиму и чем их кормить.\n\n1. Прочитаю о птицах в книгах.\n2. Сделаю кормушку и повешу её у дома.\n3. Каждый день запишу, кто прилетел.\n4. Расскажу об этом классу.', 'Иванов Иван, 2 «Б» класс', true],
  menyu: ['Праздничное меню', 'Праздничное меню', 'Салаты\nСвежие овощи с зеленью\n\nГорячее\nКурица с картофелем\n\nСладкое\nДомашний торт и мандарины\n\nНапитки\nМорс, чай, какао', 'Приятного аппетита!'],
  svoy: ['Без готового текста, напишу сам', '', '', ''],
};
const POZDRAVLENIYA = {
  'novyy-god': ['С Новым годом!', 'Дорогие друзья!\n\nПусть в новом году сбудется то, что вы загадали, дома будет тепло, а рядом будут те, кого вы любите.\n\nЗдоровья, радости и снежных прогулок!', 'Ваши друзья'],
  rozhdestvo: ['С Рождеством!', 'Пусть в доме будет светло и мирно, а в сердце тепло.\n\nЗдоровья вам, добра и радости каждый день!', 'С любовью, ваши близкие'],
  'den-rozhdeniya': ['С днём рождения!', 'Желаем крепкого здоровья, верных друзей и много весёлых дней.\n\nПусть мечты сбываются, а каждое утро приносит что-нибудь хорошее!', 'Ваши друзья'],
  '23-fevralya': ['С 23 Февраля!', 'Дорогие папы и дедушки!\n\nПоздравляем с Днём защитника Отечества! Желаем здоровья, сил и удачи во всех делах. Мы вами гордимся!', 'Ваши дети и внуки'],
  '8-marta': ['С 8 Марта!', 'Милые мамы и бабушки!\n\nСпасибо вам за доброту, терпение и вкусные пироги. Пусть весна принесёт тепло, улыбки и хорошие новости!', 'Ваши дети и внуки'],
  maslenica: ['С Масленицей!', 'Приходите на блины! Будут горячий чай, мёд, сметана, песни и игры.\n\nПусть зима уйдёт, а с весной придёт радость.', 'Ждём вас!'],
  '9-maya': ['С Днём Победы!', 'Спасибо всем, кто отстоял наш мир. Мы помним и гордимся.\n\nЖелаем здоровья, тепла и мирного неба!', ''],
  serdechki: ['С любовью', 'Спасибо, что ты есть. С тобой светлее, веселее и теплее.\n\nПусть у тебя всё получится!', ''],
  semya: ['Наша семья', 'Мы любим гулять, печь пироги и придумывать игры. Нам хорошо вместе!', ''],
};
/** Поздравление подходит к рамке: ёлка — Новый год, торт — день рождения. */
const pozdravlenie = (id) => POZDRAVLENIYA[id] ?? POZDRAVLENIYA[RAMKI[id].r] ?? ['Поздравляем!', 'От всего сердца желаем здоровья, удачи и новых побед.\n\nПусть всё задуманное получится!', 'Ваши друзья'];
export function gotovyy(chto, id) {
  const [, zag, tekst, podpis, levo = false] = chto === 'pozdravlenie' ? ['', ...pozdravlenie(id)] : TEKSTY[chto];
  return { zag, tekst, podpis, levo };
}

/** «кабинете 12», «№ 5», «15 января», «10 лет» не разрываются. */
const skleit = (t) => t.replace(/(№|кабинет[а-я]*|каб\.|квартир[а-я]*|кв\.|дом[а-я]*|школ[а-я]*|групп[а-я]*) (?=\d)/giu, '$1\u00a0').replace(/(\d) (?=(?:январ|феврал|март|апрел|ма[яй]|июн|июл|август|сентябр|октябр|ноябр|декабр|год|лет|час|мин|руб|₽|класс|«))/giu, '$1\u00a0');
const samoeShirokoe = (t) => Math.max(0.01, ...t.trim().split(/\s+/).map((s) => shirina(s, 1, true)));
/** Буквы для текста на много страниц, мм: в Word это 16, 14 и 12 пунктов. */
export const krupnost = (razmer) => (razmer > 0.9 ? 6.07 : razmer > 0.7 ? 5.31 : 4.55);
/** d: { zag, tekst, podpis, levo, razmer: 1 | 0.75 | 0.55 }. Буквы уменьшаются, пока всё не поместится; tochno — взять ровно такой размер.
 *  → { stroki: [{ t, x, y, size, w, bold, role }], abzacy: [{ t, size, bold, role, jc, sverhu }], vlezlo } */
export function razlozhit({ zag = '', tekst = '', podpis = '', levo = false, razmer = 1 }, { x, y, w, h }, tochno = 0) {
  for (let s = tochno || 11 * razmer; ; s -= 0.15) {
    const [out, abzacy] = [[], []];
    let v = 0;
    let zapas = 0; // пустые строки станут отступом перед следующим абзацем
    const put = (t, size, shag, role, jc, bold = false, sverhu = 0) => {
      const otstup = abzacy.length ? sverhu + zapas : 0;
      zapas = 0;
      v += otstup;
      abzacy.push({ t: t.trim(), size, bold, role, jc, sverhu: otstup });
      for (const q of stroki(skleit(t), size, w, bold)) {
        v += size * shag;
        const len = shirina(q, size, bold);
        out.push({ t: q, x: x + (w - len) * { left: 0, center: 0.5, right: 1 }[jc], y: v, size, w: len, bold, role });
      }
    };
    if (zag.trim()) put(zag, Math.min(s * 1.6, w / samoeShirokoe(zag)), 1.12, 'zag', 'center', true);
    for (const t of tekst.replace(/\s+$/, '').split('\n')) if (t.trim()) put(t, s, 1.32, 'tekst', levo ? 'left' : 'center', false, abzacy.length === 1 && zag.trim() ? s * 0.6 : s * 0.16); else zapas += s * 0.55;
    if (podpis.trim()) put(podpis, s * 0.95, 1.3, 'podpis', 'right', true, s * 0.7);
    const lishnee = h - v - s * 0.25;
    const vlezlo = lishnee >= 0 && out.every((q) => q.w <= w + 0.01);
    if (!vlezlo && !tochno && s > 2.9) continue;
    const sdvig = Math.max(0, lishnee * 0.42);
    if (abzacy.length) abzacy[0].sverhu = sdvig;
    return { stroki: out.map((q) => ({ ...q, y: q.y + y + sdvig })), abzacy, vlezlo };
  }
}
