// Движок страниц «Сообщения» для 5 и 6 класса: сборка текста по плану, подсчёт слов и времени, 3 листа PDF.
import { KLASSY, VIDY_TEM, VIKTORINA, VOPROSY_VIDOV } from './soob56-temy.js';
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

/** Темп спокойного устного выступления у доски (слов в минуту) по классу. */
export const tempKlassa = (klass) => (Number(klass) === 6 ? 110 : 100);

/** Время чтения вслух (с округлением до 0,5 мин) и готовая строка. */
export function vremyaChteniya(slov, klass = 5) {
  const temp = tempKlassa(klass);
  const s = Math.max(0, Number(slov) || 0);
  if (!s) return { min: 0, sek: 0, temp, stroka: '0\u00a0секунд' };
  const sek = Math.round((s / temp) * 60);
  const minPol = Math.max(0.5, Math.round((s / temp) * 2) / 2);
  const m = Math.floor(sek / 60);
  const ost = sek % 60;
  const stroka = m === 0
    ? `${ost}\u00a0${sklonenie(ost, 'секунда', 'секунды', 'секунд')}`
    : ost === 0
      ? minutSlovom(m)
      : `${minutSlovom(m)} ${ost}\u00a0${sklonenie(ost, 'секунда', 'секунды', 'секунд')}`;
  return { min: minPol, sek, temp, stroka };
}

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
export function sobratSoobshchenie({ vid = 'istoriya', nazvanie = '', klass = 5, avtor = '', predmet = '', otvety = {} } = {}) {
  const v = vidPoId(vid);
  const k = KLASSY.includes(Number(klass)) ? Number(klass) : 5;
  const voprosy = VOPROSY_VIDOV[v.id] ?? VOPROSY_VIDOV.istoriya;
  const chistoNazv = String(nazvanie ?? '').trim();
  const chistoAvtor = String(avtor ?? '').trim();
  const chistoPredmet = String(predmet ?? '').trim();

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

  const nachaloZag = chistoNazv ? `Тема: «${chistoNazv}».` : `Тема: ${PUSTAYA_STROKA}.`;
  const nachaloTekst = chasti[0].pusto ? `${chasti[0].nachalo}${PUSTAYA_STROKA}` : zavershit(chasti[0].otvet);
  const abz1 = [nachaloZag, nachaloTekst];
  const abz2 = chasti.slice(1, 4).map((c) => (c.pusto ? `${c.nachalo}${PUSTAYA_STROKA}` : zavershit(c.otvet)));
  const abz3 = [chasti[4].pusto ? `${chasti[4].nachalo}${PUSTAYA_STROKA}` : zavershit(chasti[4].otvet)];

  const vseZapolneny = chasti.every((c) => !c.pusto) && Boolean(chistoNazv);
  const zapolneno = chasti.filter((c) => !c.pusto).length;

  const realnyyTekst = [chistoNazv, ...chasti.filter((c) => !c.pusto).map((c) => zavershit(c.otvet))].filter(Boolean).join(' ');
  const slov = poschitatSlova(realnyyTekst);
  const vremya = vremyaChteniya(slov, k);

  const opora = chasti.map((c) => {
    const sl = c.pusto ? [] : c.otvet.split(/\s+/).filter(Boolean).slice(0, 5);
    return {
      punkt: c.nachalo.replace(/:\s*$/, ''),
      tekst: sl.length ? `${sl.join(' ')}${c.otvet.split(/\s+/).length > 5 ? '…' : ''}` : PUSTAYA_STROKA
    };
  });

  return {
    vid: v,
    klass: k,
    nazvanie: chistoNazv,
    avtor: chistoAvtor,
    predmet: chistoPredmet,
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

// ---------- Сборка 3 листов А4 (формат engine/list.js для PDF) ----------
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
 * Возвращает массив из 3 листов (примитивы для listyPdf / vSvg):
 * 1) Титульный лист, 2) Текст сообщения, 3) Карточка выступления.
 */
export function listySoobshcheniya(s) {
  const nazv = s.nazvanie || '________________________';
  const avtor = s.avtor || '________________________';
  const predmet = s.predmet || '________________________';
  const vidNazv = s.vid?.nazv ?? 'Сообщение';
  const k = s.klass || 5;

  // Лист 1: Титульный лист
  const list1 = [
    pryam(12, 12, 186, 266, '#fffdf5', 0.6, '#222222'),
    pryam(16, 16, 178, 258, 'none', 0.25, '#b30062'),
    T_PDF(`Сообщение · ${k} класс`, 105, 38, 6.2, { c: '#b30062' }),
    T_PDF(`Вид темы: ${vidNazv}`, 105, 49, 4.6, { c: '#555555' }),
    liniya(36, 56, 174, 56, 0.35, '#222222'),
    ...abzacPdf(nazv, 24, 72, 162, 6.2, { zhirno: true, c: '#222222', shag: 9.0 }).chasti,
    pryam(28, 100, 154, 102, '#ffffff', 0.35, '#999999'),
    T_PDF('Место для рисунка, карты или схемы', 105, 153, 4.6, { c: '#888888' }),
    levo('Кто подготовил:', 32, 224, 4.6, { zhirno: true }),
    levo(avtor, 76, 224, 4.6),
    liniya(74, 226, 174, 226, 0.25, '#777777'),
    levo('Предмет:', 32, 240, 4.6, { zhirno: true }),
    levo(predmet, 76, 240, 4.6),
    liniya(74, 242, 174, 242, 0.25, '#777777'),
    levo('Класс:', 32, 256, 4.6, { zhirno: true }),
    levo(`${k} класс`, 76, 256, 4.6),
    levo('Дата:', 126, 256, 4.6, { zhirno: true }),
    liniya(142, 258, 174, 258, 0.25, '#777777'),
    liniya(74, 258, 120, 258, 0.25, '#777777')
  ];

  // Лист 2: Текст сообщения. Кегль уменьшается (не ниже 4,6), пока всё не войдёт; свободное место – под заметки.
  const list2 = [
    T_PDF('Текст сообщения', 105, 20, 7, { c: '#222222' }),
    T_PDF(`${k} класс · слов: ${s.slov} · время: ${s.vremya.stroka}`, 105, 29, 4.6, { c: '#555555' }),
    liniya(14, 34, 196, 34, 0.4, '#b30062')
  ];
  const nabrat = (kegl) => {
    const out = [];
    const shag = kegl * 1.45;
    let y = 44;
    for (const b of s.abzacy) {
      out.push(levo(b.zag, 14, y, kegl + 0.4, { zhirno: true, c: '#b30062' }));
      y += shag + 1;
      for (const st of b.stroki) {
        const pusto = st.includes(PUSTAYA_STROKA);
        const a = abzacPdf(pusto ? st.replace(PUSTAYA_STROKA, '').replace(/:\s*\.$/, ':').trim() : st, 14, y, 182, kegl, { shag });
        out.push(...a.chasti);
        y = a.niz + (pusto ? 2 : 2.5);
        if (pusto) {
          out.push(liniya(14, y, 196, y, 0.25, '#777777'), liniya(14, y + 8.5, 196, y + 8.5, 0.25, '#777777'));
          y += 16;
        }
      }
      y += 3;
    }
    return { out, niz: y };
  };
  let r = nabrat(5.6);
  for (let kegl = 5.4; r.niz > 260 && kegl >= 4.6; kegl -= 0.2) r = nabrat(kegl);
  list2.push(...r.out);
  if (r.niz < 232) {
    list2.push(levo('Мои заметки', 14, r.niz + 6, 4.8, { zhirno: true, c: '#b30062' }));
    for (let y = r.niz + 16; y <= 256; y += 9) list2.push(liniya(14, y, 196, y, 0.25, '#999999'));
  }
  const footY = 262;
  list2.push(
    pryam(14, footY, 182, 18, '#fff8db', 0.3, '#222222'),
    levo('Проверь перед уроком даты, термины и главную мысль рассказа.', 18, footY + 11, 4.6, { c: '#222222' })
  );

  // Лист 3: Карточка выступления
  const list3 = [
    T_PDF('Карточка выступления для ответа у доски', 105, 20, 6.2, { c: '#222222' }),
    T_PDF('Вырежи по рамке и держи перед глазами во время рассказа', 105, 28, 4.6, { c: '#555555' }),
    pryam(16, 36, 178, 170, '#fffdf5', 0.5, '#222222'),
    levo(`Тема: ${nazv}`, 22, 49, 4.6, { zhirno: true, c: '#b30062' }),
    liniya(22, 54, 188, 54, 0.3, '#999999')
  ];
  let sy = 64;
  s.opora.forEach((op, idx) => {
    list3.push(levo(`${idx + 1}. ${op.punkt}:`, 22, sy, 4.6, { zhirno: true }));
    sy += 6.5;
    if (op.tekst === PUSTAYA_STROKA) {
      list3.push(liniya(28, sy + 2, 184, sy + 2, 0.25, '#777777'));
      sy += 12;
    } else {
      const a = abzacPdf(op.tekst, 28, sy, 152, 4.6, { shag: 6.4 });
      list3.push(...a.chasti);
      sy = a.niz + 6;
    }
  });
  list3.push(
    pryam(16, 216, 178, 58, '#f4f8ff', 0.35, '#222222'),
    levo('Как выступать спокойно:', 22, 228, 4.6, { zhirno: true, c: '#b30062' }),
    levo('1. Поздоровайся и чётко назови тему своего сообщения.', 22, 238, 4.6),
    levo('2. Говори своими словами, в карточку только подглядывай.', 22, 247, 4.6),
    levo('3. Переводи взгляд с карточки на одноклассников.', 22, 256, 4.6),
    levo('4. Закончи выводом и словами «Спасибо за внимание!»', 22, 265, 4.6)
  );

  return [list1, list2, list3];
}
