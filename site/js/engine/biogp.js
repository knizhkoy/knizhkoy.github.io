// Движок страниц «Биографии писателей», «Биография Пушкина», «Биография Лермонтова».
// Без зависимостей от DOM: работает в браузере и в node --test.

import { PISATELI_1 } from './biogp-data-1.js';
import { PISATELI_2 } from './biogp-data-2.js';
import { PUSHKIN } from './biogp-pushkin.js';
import { LERMONTOV } from './biogp-lermontov.js';
import { shirina } from './shirina.js';

export const PISATELI = [...PISATELI_1, ...PISATELI_2];
export { PUSHKIN, LERMONTOV };

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Подсчёт слов (без регулярных выражений с lookbehind для совместимости со старыми телефонами). */
export function poschitatSlova(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  return s
    .split(/[\s\u00a0]+/)
    .map((w) => w.replace(/^[«»"'(\[–−\u2014,.!?:;…]+|[«»"')\],.!?:;…]+$/g, ''))
    .filter((w) => w.length > 0 && /[а-яёa-z0-9]/i.test(w)).length;
}

/** Склонение существительных после числа: (3, 'слово', 'слова', 'слов') -> 'слова'. */
export function sklonenie(n, f1, f2, f5) {
  const a = Math.abs(Math.floor(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return f5;
  if (b === 1) return f1;
  if (b >= 2 && b <= 4) return f2;
  return f5;
}

export const slovSlovom = (n) => `${n}\u00a0${sklonenie(n, 'слово', 'слова', 'слов')}`;
export const letSlovom = (n) => `${n}\u00a0${sklonenie(n, 'год', 'года', 'лет')}`;

/** Разница между старым (юлианским) и новым (григорианским) стилем для дат до 14.02.1918. */
export function raznicaStiley(god, mesyac = 6) {
  if (god > 1918 || (god === 1918 && mesyac > 2)) return 0;
  if (god > 1900 || (god === 1900 && mesyac > 2)) return 13;
  if (god > 1800 || (god === 1800 && mesyac > 2)) return 12;
  if (god > 1700 || (god === 1700 && mesyac > 2)) return 11;
  return 10;
}

/** Перевод даты из старого стиля в новый стиль. mesyac: 1..12. */
export function vNovyyStil(den, mesyac, god) {
  const diff = raznicaStiley(god, mesyac);
  const d = new Date(Date.UTC(god, mesyac - 1, den + diff));
  return {
    den: d.getUTCDate(),
    mesyac: d.getUTCMonth() + 1,
    god: d.getUTCFullYear(),
    raznica: diff,
  };
}

const MESYACY_ROD = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

export function formatDvuhStiley(den, mesyac, god) {
  const n = vNovyyStil(den, mesyac, god);
  if (n.raznica === 0) return `${den} ${MESYACY_ROD[mesyac - 1]} ${god}`;
  if (n.god === god && n.mesyac === mesyac) {
    return `${den} (${n.den}) ${MESYACY_ROD[mesyac - 1]} ${god}`;
  }
  if (n.god === god) {
    return `${den} ${MESYACY_ROD[mesyac - 1]} (${n.den} ${MESYACY_ROD[n.mesyac - 1]}) ${god}`;
  }
  return `${den} ${MESYACY_ROD[mesyac - 1]} ${god} (${n.den} ${MESYACY_ROD[n.mesyac - 1]} ${n.god})`;
}

/** «2 (13) февраля 1769», «29 января (9 февраля) 1783», «27 декабря 1877 (8 января 1878)», «18 июня 1936» → { st, nov }: [день, месяц, год] по старому и новому стилю. */
export function razobratDatu(s) {
  const M = '([а-я]+)';
  const mes = (x) => MESYACY_ROD.indexOf(x) + 1;
  let m = String(s).match(new RegExp(`^(\\d+) \\((\\d+)\\) ${M} (\\d{4})$`));
  if (m) return { st: [+m[1], mes(m[3]), +m[4]], nov: [+m[2], mes(m[3]), +m[4]] };
  m = String(s).match(new RegExp(`^(\\d+) ${M} \\((\\d+) ${M}\\) (\\d{4})$`));
  if (m) return { st: [+m[1], mes(m[2]), +m[5]], nov: [+m[3], mes(m[4]), +m[5]] };
  m = String(s).match(new RegExp(`^(\\d+) ${M} (\\d{4}) \\((\\d+) ${M} (\\d{4})\\)$`));
  if (m) return { st: [+m[1], mes(m[2]), +m[3]], nov: [+m[4], mes(m[5]), +m[6]] };
  m = String(s).match(new RegExp(`^(\\d+) ${M} (\\d{4})$`));
  return m ? { st: null, nov: [+m[1], mes(m[2]), +m[3]] } : null;
}

function polnyeGody(r, u) {
  return u[2] - r[2] - (u[1] < r[1] || (u[1] === r[1] && u[0] < r[0]) ? 1 : 0);
}

/** Сколько полных лет прожил человек. */
export function polnyhLet(w) {
  return polnyeGody(razobratDatu(w.dataRozhd).nov, razobratDatu(w.dataSmerti).nov);
}

/** Поиск и сортировка списка 30 писателей. */
export function filtrPisateley({ poisk = '', klass = 'vse', sortirovka = 'god' } = {}) {
  const bezYo = (s) => String(s).toLowerCase().replace(/ё/g, 'е');
  const slova = bezYo(poisk).split(/[^а-яa-z0-9-]+/).filter(Boolean);
  const list = PISATELI.filter((w) => {
    if (klass && klass !== 'vse' && !w.klass.includes(klass)) return false;
    const hay = bezYo(`${w.imya} ${w.mestoRozhd} ${w.proizvedeniya.map((p) => p[0]).join(' ')}`);
    return slova.every((s) => hay.includes(s));
  });
  if (sortirovka === 'imya') return list.sort((a, b) => a.kratko.localeCompare(b.kratko, 'ru'));
  return list.sort((a, b) => (sortirovka === 'god-ub' ? b.rodilsya - a.rodilsya : a.rodilsya - b.rodilsya));
}

/** Современники: сколько лет оба жили одновременно, сначала – у кого больше. */
export function sovremenniki(id) {
  const me = PISATELI.find((x) => x.id === id);
  if (!me) return [];
  // Даты по новому стилю учитывают и переход на следующий год.
  const sravni = (a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0];
  const r = razobratDatu(me.dataRozhd).nov;
  const u = razobratDatu(me.dataSmerti).nov;
  const list = [];
  for (const w of PISATELI) {
    if (w.id === id) continue;
    const r2 = razobratDatu(w.dataRozhd).nov;
    const u2 = razobratDatu(w.dataSmerti).nov;
    const start = sravni(r, r2) > 0 ? r : r2;
    const end = sravni(u, u2) < 0 ? u : u2;
    if (sravni(start, end) <= 0) list.push({ w, let: polnyeGody(start, end) });
  }
  return list.sort((a, b) => b.let - a.let);
}

// ---------- Куски HTML: их ставит и сборщик страницы, и скрипт ----------
const PODROBNO = {
  pushkin: ' <a href="../biografiya-pushkina/">Подробная страница о Пушкине</a>.',
  lermontov: ' <a href="../biografiya-lermontova/">Подробная страница о Лермонтове</a>.',
};
export const kartochkaHtml = (w) => `<div class="biog-karta" id="xb-w-${esc(w.id)}">
  <h3>${esc(w.imya)}</h3>
  <p class="biog-gody">${esc(w.dataRozhd)} – ${esc(w.dataSmerti)}</p>
  <p class="biog-meta"><b>Где родился:</b> ${esc(w.mestoRozhd)}. <b>Где учился:</b> ${esc(w.mestoUcheby)}. <b>Прожил</b> ${letSlovom(polnyhLet(w))}.</p>
  <p class="biog-doklad-kratko">${esc(w.doklad)}${PODROBNO[w.id] ?? ''}</p>
  <details class="biog-detali">
    <summary>События, книги и случай из жизни</summary>
    <p class="biog-meta"><b>Главные события</b> (в скобках – сколько лет исполнялось в том году):</p>
    <ul>${w.sobytiya.map(([g, t]) => `<li><b>${g}</b> – ${esc(t)}${g > w.rodilsya && g < w.umer ? ` (${letSlovom(g - w.rodilsya)})` : ''}.</li>`).join('')}</ul>
    <p class="biog-meta"><b>Что написал</b> (год работы или первой публикации):</p>
    <ul>${w.proizvedeniya.map(([n, g]) => `<li>${esc(n)} (${g})</li>`).join('')}</ul>
    <p class="biog-meta"><b>Случай из жизни.</b> ${esc(w.sluchay)}</p>${w.zametka ? `\n    <p class="biog-meta"><b>О датах.</b> ${esc(w.zametka)}</p>` : ''}
  </details>
</div>`;

export function lentaHtml() {
  const [minG, maxG] = [1765, 1955];
  const dolya = (x) => `${((x / (maxG - minG)) * 100).toFixed(1)}%`;
  const vekam = [1800, 1850, 1900, 1950].map((g) => `<span style="left:${dolya(g - minG)}">${g}</span>`).join('');
  return `<div class="biog-polosa-stroka"><div></div><div class="biog-shkala">${vekam}</div></div>${[...PISATELI].sort((a, b) => a.rodilsya - b.rodilsya).map((w) => `
<div class="biog-polosa-stroka"><div class="biog-polosa-imya">${esc(w.kratko)} <span class="hint biog-nr">${w.rodilsya}–${w.umer}</span></div><div class="biog-polosa-fon"><div class="biog-polosa-zaliv" style="left:${dolya(w.rodilsya - minG)};width:${dolya(w.umer - w.rodilsya)}"></div></div></div>`).join('')}`;
}

export function sovremHtml(id) {
  const me = PISATELI.find((x) => x.id === id);
  const list = sovremenniki(id);
  return `<p><b>${esc(me.imya)}</b> (${me.rodilsya}–${me.umer}). ${sklonenie(list.length, 'Современник', 'Современника', 'Современников')} из этого списка: ${list.length}. Рядом указано, сколько полных лет они жили в одно время. Для подсчёта взяты даты из карточек по новому стилю.</p>
<ul>${list.map((x) => `<li>${esc(x.w.kratko)} (${x.w.rodilsya}–${x.w.umer}) – ${x.let === 0 ? 'меньше года' : letSlovom(x.let)}</li>`).join('')}</ul>`;
}

/** Викторина без скрипта: вопрос, варианты и ответ под раскрывающейся строкой. */
export const viktorinaHtml = (data) => data.viktorina.map((q, i) => `<div class="biog-viktorina-karta">
  <p class="biog-viktorina-vopros">${i + 1}. ${esc(q.vopros)}</p>
  <p>${q.otvety.map((t, j) => `${'АБВГ'[j]}) ${esc(t)}`).join('; ')}</p>
  <details class="biog-podskazka"><summary>Ответ</summary><p>${'АБВГ'[q.verno]}) ${esc(q.otvety[q.verno])}. ${esc(q.poyasnenie)}</p></details>
</div>`).join('\n');

// ---------- Помощник «Собрать доклад» ----------
export const CHASTI_DOKLADA = [
  ['semya', 'Семья и детство'],
  ['ucheba', 'Учёба'],
  ['ssylki', 'Ссылки'],
  ['druzya', 'Друзья'],
  ['tvorchestvo', 'Главные книги'],
  ['fakty', 'Интересные факты'],
  ['duel', 'Дуэль и последние дни'],
];

/** Сколько минут читать вслух: младшие читают медленнее. */
export const minutVsluh = (slov, klass) => Math.max(1, Math.round(slov / ({ '1-4': 75, 9: 110 }[klass] ?? 100)));

/** Связный доклад: вступление, выбранные части по порядку жизни, вывод. Чем больше минут, тем подробнее каждая часть. */
export function sobratDoklad({ geroj = 'pushkin', klass = '5-7', minuty = '3', chasti = CHASTI_DOKLADA.map((c) => c[0]) } = {}) {
  const data = geroj === 'lermontov' ? LERMONTOV : PUSHKIN;
  const k = ['1-4', '5-7', '9'].includes(String(klass)) ? String(klass) : '5-7';
  const m = ['1', '3', '5'].includes(String(minuty)) ? String(minuty) : '3';
  const vid = k === '1-4' ? 'm' : 's';
  const stupeney = { 1: 1, 3: 2, 5: 3 }[m];
  const dev = (id) => k === '9' && (m === '5' || (m === '3' && ['vstup', 'ssylki', 'tvorchestvo'].includes(id)));
  const kusok = (id) => {
    const c = data.doklad[id];
    return [...[].concat(c[vid]).slice(0, stupeney), ...(dev(id) && c.dev ? [c.dev] : [])].join(' ');
  };
  const vybrano = CHASTI_DOKLADA.filter(([id]) => chasti.includes(id));
  const abzacy = [kusok('vstup'), ...vybrano.map(([id]) => kusok(id)), kusok('vyvod')];
  // На минуту доклад короткий: абзац на каждое предложение не нужен.
  const tekst = m === '1' ? abzacy.join(' ') : abzacy.join('\n\n');
  return {
    zagolovok: `Доклад: ${data.imya}`,
    podpis: `${k.replace('-', '–')} класс`,
    klass: k,
    plan: ['Вступление', ...vybrano.map((c) => c[1]), 'Вывод'],
    tekst,
    slov: poschitatSlova(tekst),
  };
}

// ---------- Листы для кнопки «Скачать PDF» ----------
const VERH = 38, NIZ = 276, SHIR = 174, KEGL = 5, SHAG = 7.4;
const razbitPoShirine = (t, w, size, zhirno) => {
  const st = [''];
  for (const s of t.split(/\s+/)) {
    const p = `${st[st.length - 1]} ${s}`.trim();
    if (st[st.length - 1] && shirina(p, size, zhirno) > w) st.push(s); else st[st.length - 1] = p;
  }
  return st;
};
/** Знаков, которых нет в шрифте листа (смайлики), в PDF быть не должно. */
const dlyaPechati = (t) => String(t ?? '').replace(/\r/g, '').replace(/[^\n -~\u00a0-\u017f\u0400-\u045f\u2010-\u2014\u2018-\u201e\u2026\u2116]/g, '');

export function listyRasskaza(zagolovok, tekst, podzagolovok = '') {
  const stranicy = [];
  let list, y;
  const novaya = () => {
    list = [{ t: zagolovok, x: 105, y: 20, size: Math.min(7, (7 * 180) / shirina(zagolovok, 7, true)), zhirno: true }];
    if (podzagolovok) list.push({ t: podzagolovok, x: 105, y: 28, size: 4.4, c: '#444444' });
    stranicy.push(list);
    y = VERH;
  };
  novaya();
  for (const ab of dlyaPechati(tekst).split('\n').map((s) => s.trim()).filter(Boolean)) {
    const zag = /^(План|Текст)$/.test(ab);
    for (const st of razbitPoShirine(ab, SHIR, KEGL, zag)) {
      if (y > NIZ) novaya();
      list.push({ t: st, x: 18, y, size: KEGL, sleva: true, ...(zag ? { zhirno: true, c: '#b30062' } : {}) });
      y += SHAG;
    }
    y += zag ? 0 : 2.4;
  }
  if (stranicy.length > 1) stranicy.forEach((l, i) => l.push({ t: `Лист ${i + 1} из ${stranicy.length}`, x: 105, y: 286, size: 4, c: '#666666' }));
  return stranicy;
}

export const listyDoklada = (d) => listyRasskaza(d.zagolovok, `План\n${d.plan.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nТекст\n${d.tekst}`, d.podpis);
