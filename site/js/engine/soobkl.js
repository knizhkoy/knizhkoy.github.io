// Движок страниц «Сообщения» для 2, 3 и 4 класса: сборка текста по плану, время чтения, 3 листа PDF.
import { KLASSY, VIDY_TEM, VIKTORINA, VOPROSY_VIDOV } from './soobkl-temy.js';
import { shirina } from './shirina.js';

export { KLASSY, VIDY_TEM, VIKTORINA, VOPROSY_VIDOV };

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Русское склонение после числа n. */
export const sklonenie = (n, one, few, many) => {
  const m = Math.abs(Math.trunc(Number(n) || 0));
  const m100 = m % 100;
  const m10 = m % 10;
  if (m100 >= 11 && m100 <= 19) return many;
  if (m10 === 1) return one;
  if (m10 >= 2 && m10 <= 4) return few;
  return many;
};

export const slovSlovom = (n) => `${n}\u00a0${sklonenie(n, 'слово', 'слова', 'слов')}`;
export const minutSlovom = (min) => {
  const t = String(min).replace('.', ',');
  const cel = Math.floor(min);
  if (min !== cel) return `${t}\u00a0минуты`;
  return `${cel}\u00a0${sklonenie(cel, 'минута', 'минуты', 'минут')}`;
};

export const vidPoId = (id) => VIDY_TEM.find((v) => v.id === id) ?? VIDY_TEM[0];

/** Подсчёт слов (буквы/цифры, без тире и знаков). */
export const poschitatSlova = (tekst) => String(tekst ?? '').trim().split(/\s+/).filter((w) => /[А-Яа-яЁёA-Za-z0-9]/.test(w)).length;

/** Темп спокойного чтения вслух у доски (слов в минуту) по классу. */
export const tempKlassa = (klass) => {
  const k = Number(klass);
  if (k === 2) return 70;
  if (k === 3) return 85;
  return 100;
};

/** Время чтения вслух в минутах (с округлением до 0,5 мин) и готовая строка. */
export function vremyaChteniya(slov, klass = 3) {
  const temp = tempKlassa(klass);
  const s = Math.max(0, Number(slov) || 0);
  if (!s) return { min: 0, sek: 0, temp, stroka: '0 секунд' };
  const sek = Math.round((s / temp) * 60);
  const minPol = Math.max(0.5, Math.round((s / temp) * 2) / 2);
  const m = Math.floor(sek / 60);
  const ost = sek % 60;
  const stroka = m === 0 ? `${ost}\u00a0${sklonenie(ost, 'секунда', 'секунды', 'секунд')}` : ost === 0 ? minutSlovom(m) : `${minutSlovom(m)} ${ost}\u00a0${sklonenie(ost, 'секунда', 'секунды', 'секунд')}`;
  return { min: minPol, sek, temp, stroka };
}

/** Очистить и поставить точку в конце фразы, если нужно. */
const zavershit = (s) => {
  const t = String(s ?? '').trim().replace(/\s+/g, ' ');
  if (!t) return '';
  return /[.!?]$/.test(t) ? t : `${t}.`;
};

const PUSTAYA_STROKA = '____________________________';

/**
 * Складывает ответы ученика в связный текст по плану (начало, основная часть, вывод).
 * Чужой текст НЕ подставляется: пустое поле остаётся строчкой для ручки.
 */
export function sobratSoobshchenie({ vid = 'zhivotnoe', nazvanie = '', klass = 3, avtor = '', otvety = {} } = {}) {
  const v = vidPoId(vid);
  const k = KLASSY.includes(Number(klass)) ? Number(klass) : 3;
  const voprosy = VOPROSY_VIDOV[v.id] ?? VOPROSY_VIDOV.zhivotnoe;
  const chistoNazv = String(nazvanie ?? '').trim();
  const chistoAvtor = String(avtor ?? '').trim();

  const chasti = voprosy.map((item, i) => {
    const raw = String(otvety?.[item.kl] ?? otvety?.[i] ?? '').trim();
    return {
      kl: item.kl,
      vopros: item.vopros,
      nachalo: item.nachalo,
      otvet: raw,
      pusto: !raw
    };
  });

  // 1. Начало
  const nachaloZag = chistoNazv ? `Тема: «${chistoNazv}».` : `Тема: ${PUSTAYA_STROKA}.`;
  const nachaloTekst = chasti[0].pusto ? `${chasti[0].nachalo}${PUSTAYA_STROKA}` : zavershit(chasti[0].otvet);
  const abz1 = [nachaloZag, nachaloTekst];

  // 2. Основная часть (пункты 2–4)
  const abz2 = chasti.slice(1, 4).map((c) => (c.pusto ? `${c.nachalo}${PUSTAYA_STROKA}` : zavershit(c.otvet)));

  // 3. Вывод (пункт 5)
  const abz3 = [chasti[4].pusto ? `${chasti[4].nachalo}${PUSTAYA_STROKA}` : zavershit(chasti[4].otvet)];

  const vseZapolneny = chasti.every((c) => !c.pusto) && Boolean(chistoNazv);
  const zapolneno = chasti.filter((c) => !c.pusto).length;

  // Считаем слова только по реально введённым ответам (без подчёркиваний и служебных меток).
  const realnyyTekst = [chistoNazv, ...chasti.filter((c) => !c.pusto).map((c) => zavershit(c.otvet))].filter(Boolean).join(' ');
  const slov = poschitatSlova(realnyyTekst);
  const vremya = vremyaChteniya(slov, k);

  // Опорные слова для шпаргалки (первые 3 слова каждого введённого ответа).
  const opora = chasti.map((c) => {
    const sl = c.pusto ? [] : c.otvet.split(/\s+/).filter(Boolean).slice(0, 4);
    return {
      punkt: c.nachalo.replace(/:\s*$/, ''),
      tekst: sl.length ? `${sl.join(' ')}${c.otvet.split(/\s+/).length > 4 ? '…' : ''}` : PUSTAYA_STROKA
    };
  });

  return {
    vid: v,
    klass: k,
    nazvanie: chistoNazv,
    avtor: chistoAvtor,
    chasti,
    abzacy: [
      { zag: 'Начало', stroki: abz1 },
      { zag: 'Основная часть', stroki: abz2 },
      { zag: 'Вывод', stroki: abz3 }
    ],
    opora,
    zapolneno,
    vsego: chasti.length,
    vseZapolneny,
    slov,
    vremya
  };
}

// ---------- Сборка 3 листов А4 (формат engine/list.js для PDF и предпросмотра) ----------
const T_PDF = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T_PDF(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pryam = (x, y, w, h, fill = 'none', lw = 0, stroke = '#222222') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke, lw } : {}) });

const perenos = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t ?? '').replace(/\s+/g, ' ').trim().split(' ')) {
    if (!s) continue;
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

const abzacPdf = (t, x, y, w, size, o = {}) => {
  const st = perenos(t, w, size, o.zhirno);
  const shag = o.shag ?? size * 1.48;
  return { chasti: st.map((s, i) => levo(s, x, y + i * shag, size, o)), niz: y + st.length * shag };
};

/**
 * Возвращает массив из 3 листов (каждый – массив примитивов для listyPdf / vSvg):
 * 1) Титульный лист, 2) Текст сообщения, 3) Карточка-шпаргалка для ответа у доски.
 */
export function listySoobshcheniya(s) {
  const nazv = s.nazvanie || '________________________';
  const avtor = s.avtor || '________________________';
  const vidNazv = s.vid?.nazv ?? 'Сообщение';
  const k = s.klass || 3;

  // Лист 1: Титульный лист
  const list1 = [
    pryam(12, 12, 186, 270, '#fffdf5', 0.6, '#222222'),
    pryam(16, 16, 178, 262, 'none', 0.25, '#b30062'),
    T_PDF(`Сообщение · ${k} класс`, 105, 38, 6.2, { c: '#b30062' }),
    T_PDF(`Вид темы: ${vidNazv}`, 105, 49, 4.4, { c: '#555555' }),
    liniya(36, 56, 174, 56, 0.35, '#222222'),
    ...abzacPdf(nazv, 24, 72, 162, 6.4, { zhirno: true, c: '#222222', shag: 9.2 }).chasti,
    pryam(28, 100, 154, 112, '#ffffff', 0.35, '#999999'),
    T_PDF('Место для рисунка или фотографии', 105, 158, 4.2, { c: '#888888' }),
    levo('Подготовил(а):', 32, 232, 4.4, { zhirno: true }),
    levo(avtor, 74, 232, 4.4),
    liniya(74, 234, 174, 234, 0.25, '#777777'),
    levo('Класс:', 32, 248, 4.4, { zhirno: true }),
    levo(`${k} класс`, 74, 248, 4.4),
    liniya(74, 250, 120, 250, 0.25, '#777777'),
    levo('Дата:', 32, 264, 4.4, { zhirno: true }),
    liniya(74, 266, 134, 266, 0.25, '#777777')
  ];

  // Лист 2: Текст сообщения
  const list2 = [
    T_PDF('Текст сообщения', 105, 20, 7, { c: '#222222' }),
    T_PDF(`${k} класс · ${vidNazv} · слов: ${s.slov} · читать: ${s.vremya.stroka}`, 105, 29, 4.0, { c: '#555555' }),
    liniya(14, 34, 196, 34, 0.4, '#b30062')
  ];
  let y = 44;
  for (const b of s.abzacy) {
    list2.push(levo(b.zag, 14, y, 4.8, { zhirno: true, c: '#b30062' }));
    y += 7;
    for (const st of b.stroki) {
      if (st.includes(PUSTAYA_STROKA)) {
        const a = abzacPdf(st.replace(PUSTAYA_STROKA, '').trim(), 14, y, 176, 4.4, { shag: 6.6 });
        list2.push(...a.chasti);
        y = a.niz + 4;
        list2.push(liniya(14, y, 194, y, 0.25, '#777777'));
        y += 8;
        list2.push(liniya(14, y, 194, y, 0.25, '#777777'));
        y += 9;
      } else {
        const a = abzacPdf(st, 14, y, 176, 4.4, { shag: 6.6 });
        list2.push(...a.chasti);
        y = a.niz + 3.5;
      }
      if (y > 266) break;
    }
    y += 4;
    if (y > 266) break;
  }
  const footY = Math.max(y + 4, 248);
  if (footY < 276) {
    list2.push(pryam(14, Math.min(footY, 256), 182, 22, '#fff8db', 0.3, '#222222'));
    list2.push(levo('Проверь перед уроком: я понимаю все слова и умею читать текст не спеша.', 18, Math.min(footY, 256) + 13, 4.0, { c: '#222222' }));
  }

  // Лист 3: Карточка-шпаргалка для ответа у доски
  const list3 = [
    T_PDF('Карточка-шпаргалка для ответа у доски', 105, 20, 6.4, { c: '#222222' }),
    T_PDF('Вырежи по рамке и держи в руках во время рассказа', 105, 28, 4.0, { c: '#555555' }),
    pryam(16, 36, 178, 172, '#fffdf5', 0.5, '#222222'),
    levo(`Тема: ${nazv}`, 22, 49, 4.8, { zhirno: true, c: '#b30062' }),
    liniya(22, 54, 188, 54, 0.3, '#999999')
  ];
  let sy = 64;
  s.opora.forEach((op, idx) => {
    list3.push(levo(`${idx + 1}. ${op.punkt}:`, 22, sy, 4.4, { zhirno: true }));
    sy += 6.5;
    if (op.tekst === PUSTAYA_STROKA) {
      list3.push(liniya(28, sy + 2, 184, sy + 2, 0.25, '#777777'));
      sy += 12;
    } else {
      const a = abzacPdf(op.tekst, 28, sy, 156, 4.3, { shag: 6.2 });
      list3.push(...a.chasti);
      sy = a.niz + 6;
    }
  });
  list3.push(
    pryam(16, 218, 178, 56, '#f4f8ff', 0.35, '#222222'),
    levo('Памятка выступающего:', 22, 230, 4.6, { zhirno: true, c: '#b30062' }),
    levo('1. Начни спокойно: поздоровайся и назови тему.', 22, 240, 4.2),
    levo('2. Подглядывай в пункты плана, но говори своими словами.', 22, 249, 4.2),
    levo('3. Иногда поднимай глаза и смотри на класс.', 22, 258, 4.2),
    levo('4. В конце скажи вывод и «Спасибо за внимание!»', 22, 267, 4.2)
  );

  return [list1, list2, list3];
}
