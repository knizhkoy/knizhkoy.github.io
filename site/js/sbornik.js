// Страницы «Фразеологизмы», «Загадки», «Пословицы», «Скороговорки», «Физминутки», «Пальчиковая гимнастика», «Артикуляционная гимнастика», «Викторины», «Консультации для родителей»: отбор по теме и слову, случайная карточка, свой лист PDF, тренажёр.
import { peremeshat } from './engine/alfavit.js';
import { FRAZ, POSL, bezSlova, bol, otgadki, sPropuskom, triVarianta } from './engine/sbornik.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const forma = $('sb-forma'); const razdel = forma.dataset.razdel; // fraz | zag | posl | skor | fizm | palch | art | vikt | kons
const { VSE, TEMY, VOZRAST, KOMPLEKSY } = await import(`./engine/${{ fraz: 'frazeologizmy', zag: 'zagadki', posl: 'poslovicy', skor: 'skorogovorki', fizm: 'fizminutki', palch: 'palchikovaya', art: 'artikulyaciya', vikt: 'viktoriny', kons: 'konsultacii' }[razdel]}.js`);
const NAZV = { fraz: 'Фразеологизмы', zag: 'Загадки', posl: 'Пословицы', skor: 'Скороговорки', fizm: 'Физминутки', palch: 'Пальчиковая гимнастика', art: 'Артикуляционная гимнастика', vikt: 'Викторина', kons: 'Консультации для родителей' }[razdel];
let igral = false;
const nachali = () => { if (!igral) { igral = true; goal('play', { igra: `sbornik-${razdel}` }); } };

/* ---------- Отбор ---------- */
const spisok = [...document.querySelectorAll('[data-n]')]; const razdely = [...document.querySelectorAll('[data-razd]')];
const [note, karta] = [$('sb-note'), $('sb-karta')];
const prosto = (t) => t.toLowerCase().replaceAll('ё', 'е').replace(/[\u0301\u00ad]/g, '');
const tekst = spisok.map((li) => prosto(li.textContent)); const glavnoe = spisok.map((li) => prosto([...li.querySelectorAll('b, dt')].map((x) => x.textContent).join(' ')));
let vidno = [];
function otobrat() {
  const el = forma.elements; const slova = prosto(el.q.value).split(/[^а-яa-z0-9-]+/).filter(Boolean).map((s) => (s.length > 4 ? s.slice(0, -1) : s));
  vidno = [];
  // Сначала ищем в самом выражении, а если там слова нет, то и в объяснении
  const gde = slova.length && glavnoe.some((t) => slova.every((s) => t.includes(s))) ? glavnoe : tekst;
  spisok.forEach((li, i) => { const q = VSE[li.dataset.n]; const da = (el.t.value === 'vse' || q.t === Number(el.t.value) || q.z?.includes?.(Number(el.t.value))) && (el.k.value === 'vse' || (q.k ?? q.u) === Number(el.k.value) || q.g?.includes(Number(el.k.value))) && slova.every((s) => gde[i].includes(s)); li.hidden = !da; if (da) vidno.push(Number(li.dataset.n)); });
  for (const r of razdely) r.hidden = !r.querySelector('[data-n]:not([hidden])');
  note.textContent = vidno.length === spisok.length ? `Всего: ${spisok.length}.` : vidno.length ? `Подошло: ${vidno.length}. Смотрите ниже, в списке.` : 'Ничего не нашлось. Попробуйте другое слово или другую тему.';
  $('sb-pdf').disabled = !vidno.length; $('sb-sluchay').disabled = !vidno.length;
}
forma.addEventListener('input', () => { karta.hidden = true; otobrat(); });
forma.addEventListener('submit', (e) => { e.preventDefault(); nachali(); otobrat(); (razdely.find((r) => !r.hidden) ?? note).scrollIntoView({ behavior: 'smooth' }); });
const pokazat = (n) => { karta.hidden = false; karta.innerHTML = spisok.find((li) => li.dataset.n === String(n)).innerHTML; if (razdel === 'kons') for (const d of karta.querySelectorAll('details')) d.open = true; };
let ochered = [];
$('sb-sluchay').addEventListener('click', () => { nachali(); ochered = ochered.filter((n) => vidno.includes(n)); if (!ochered.length) ochered = peremeshat(vidno); pokazat(ochered.pop()); });
$('sb-pdf').addEventListener('click', async (e) => {
  const knopka = e.currentTarget; knopka.disabled = true; note.textContent = 'Собираю файл…';
  try {
    const [{ listySbornika }, { listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/sbornik-list.js'), import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
    const t = forma.elements.t.value; const imya = t === 'vse' ? NAZV : `${NAZV}: ${TEMY[t][1][0].toLowerCase()}${TEMY[t][1].slice(1)}`;
    const listy = listySbornika(razdel, vidno.map((n) => VSE[n]), imya);
    savePdf(await listyPdf(listy, await Promise.all([shrift('Regular'), shrift('Bold')]), imya), `${imya.replace(':', ' –')}.pdf`, note.parentElement);
    note.textContent = `Готово, файл сохранён. Листов: ${listy.length}.`;
    goal('download', { mode: `sbornik-${razdel}` });
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = !vidno.length; }
});
otobrat();

/* ---------- Текст консультации в чат ---------- */
if (razdel === 'kons') document.addEventListener('click', async (e) => {
  const knopka = e.target.closest('[data-kopiya]'); if (!knopka) return;
  const q = VSE[knopka.dataset.kopiya]; const { skopirovat } = await import('./azbuka-obshchee.js');
  skopirovat([q.n, q.v, q.s.map((t, i) => `${i + 1}. ${t}`).join('\n'), `Чего не делать. ${q.ne}`, `Вместе с ребёнком. ${q.i}`, 'Источник: книжкой.рф'].join('\n\n'), knopka); nachali();
});

/* ---------- Тренажёр ---------- */
const foto = (r, alt = '') => `<img src="kartinki/${r}.webp" width="400" height="400" alt="${alt}">`;
const fraza = (t) => `<p class="mr-fraza">${t}</p>`;
const odin = (f) => (d) => (d.k ? null : (d.s ??= f(d.q)));
const VIDY = {
  fraz: {
    znach: [() => VSE, (q) => ({ pole: `${fraza(`<b>${bol(q.f)}</b>`)}${fraza(q.p)}`, vopros: 'Что значит это выражение?', v: FRAZ.znach(q, VSE) })],
    kartinka: [() => VSE.filter((q) => q.r), (q) => ({ pole: `<div class="sb-odin">${foto(q.r, 'Какой фразеологизм нарисован?')}</div>`, vopros: 'Какой фразеологизм нарисован?', v: FRAZ.kartinka(q, VSE) })],
    slovo: [() => sPropuskom(VSE), (q) => ({ pole: fraza(`${bol(bezSlova(q.f)[0])} <b>…</b>`), vopros: 'Какое слово пропущено?', v: FRAZ.slovo(q, VSE) })],
    zamena: [() => VSE, (q) => ({ pole: fraza(q.p), vopros: `Каким словом можно объяснить <b>«${q.f}»</b>?`, v: FRAZ.zamena(q, VSE) })],
  },
  /** Задания викторины – это темы: выбор темы и есть выбор задания. */
  vikt: Object.fromEntries(['vse', ...TEMY.keys()].map((t) => [t, [() => VSE.filter((q) => t === 'vse' || q.t === t), (q) => ({ pole: fraza(`<b>${q.v}</b>`), vopros: '', v: triVarianta(q).map((x) => ({ t: x, verno: x === q.da, h: 'Подумайте ещё: осталось два варианта.' })) })]])),
  zag: { otgadka: [() => VSE, (q) => ({ pole: fraza(q.z.join('<br>')), vopros: 'Что это или кто это?', v: otgadki(q, VSE, foto) })] },
  posl: {
    konec: [() => VSE.filter((q) => q.n), (q) => ({ pole: fraza(`${q.n[0]} <b>…</b>`), vopros: 'Как заканчивается пословица?', v: POSL.konec(q, VSE) })],
    smysl: [() => VSE, (q) => ({ pole: fraza(`<b>${q.p}</b>`), vopros: 'Что она значит?', v: POSL.smysl(q, VSE) })],
    sluchay: [() => VSE, (q) => ({ pole: fraza(q.s), vopros: 'Какая пословица сюда подходит?', v: POSL.sluchay(q, VSE) })],
    kartinka: [() => VSE.filter((q) => q.r), (q) => ({ pole: `<div class="sb-odin">${foto(q.r, 'К какой пословице картинка?')}</div>`, vopros: 'К какой пословице эта картинка?', v: POSL.kartinka(q, VSE) })],
  },
}[razdel];
const KARTA = {
  fraz: (q) => `${q.r ? `<div class="sb-odin">${foto(q.r)}</div>` : ''}<p class="cr-slovo"><b>${bol(q.f)}</b></p><p>${bol(q.z)}.</p><p>${q.p}</p>`,
  zag: (q) => `<div class="sb-odin">${foto(q.r, bol(q.o))}</div><p>${q.z.join('<br>')}</p><p class="cr-slovo"><b>${bol(q.o)}</b></p>`,
  vikt: (q) => `<p>${q.v}</p><p class="cr-slovo"><b>${q.da}</b></p><p>${q.f}</p>`,
  posl: (q) => `${q.r ? `<div class="sb-odin">${foto(q.r)}</div>` : ''}<p class="cr-slovo"><b>${q.p}</b></p><p>${q.o}</p><p>Например: ${q.s}</p>`,
}[razdel];
const IMYA = { fraz: (q) => `${bol(q.f)} – ${q.z}`, zag: (q) => bol(q.o), posl: (q) => q.p, vikt: (q) => `${q.v} <b>${q.da}</b>` }[razdel];
if (VIDY) {
  const { trenazher } = await import('./engine/trenazher.js');
  const [nabor, klass, skolko] = [$('tr-nabor'), $('tr-klass'), $('tr-skolko')];
  /** Вопрос запоминает свой вид: ряд с ошибками можно повторить и после смены задания. */
  const vzyat = () => { const [otkuda, shag] = VIDY[nabor?.value ?? 'otgadka']; const k = klass.value; return peremeshat(otkuda().filter((q) => k === 'vse' || (razdel === 'zag' ? q.t === Number(k) : q.k === Number(k)))).slice(0, Number(skolko.value)).map((q) => ({ ...q, shag: odin(shag) })); };
  const novyy = trenazher({ vzyat, nachali, shag: (d) => d.q.shag(d), karta: KARTA, imya: IMYA });
  for (const x of [nabor, klass, skolko]) x?.addEventListener('change', () => novyy());
}

/* ---------- Скороговорка на время ---------- */
const chas = $('sk-start');
if (chas) {
  const [itog, tek] = [$('sk-itog'), $('sk-tekst')]; let nachalo = 0; let luchshee = 0;
  const novaya = () => { nachalo = 0; luchshee = 0; chas.textContent = 'Старт'; itog.textContent = 'Нажмите «Старт», скажите три раза подряд и нажмите «Стоп».'; tek.textContent = VSE[peremeshat(vidno.length ? vidno : [...VSE.keys()])[0]].s; };
  chas.addEventListener('click', () => {
    nachali();
    if (!nachalo) { nachalo = performance.now(); chas.textContent = 'Стоп'; itog.textContent = 'Говорите три раза подряд, не проглатывая звуков.'; return; }
    const t = (performance.now() - nachalo) / 1000; nachalo = 0; chas.textContent = 'Старт';
    const luchshe = luchshee && t < luchshee; const sek = (x) => x.toFixed(1).replace('.', ',');
    itog.textContent = `${sek(t)} с.${luchshe ? ' Быстрее, чем раньше!' : luchshee ? ` Лучшее время: ${sek(luchshee)} с.` : ' Попробуйте ещё раз, чуть быстрее.'}`;
    luchshee = luchshee ? Math.min(luchshee, t) : t;
  });
  $('sk-drugaya').addEventListener('click', novaya); forma.addEventListener('input', novaya); novaya();
}

/* ---------- Показ на экране: строка за строкой, крупно ---------- */
const ekran = $('fm-ekran');
if (ekran) {
  // В артикуляционной гимнастике по шагам идёт готовый комплекс, а не одно упражнение
  const PO_SHAGAM = KOMPLEKSY?.map((k) => ({ n: k.n, d: k.d, z: k.z.map((i) => [VSE[i].n, `${VSE[i].kak} <b>${bol(VSE[i].s)}.</b>`, VSE[i].m ?? VSE[i].r]) })) ?? VSE;
  const [start, dalshe, temp, schet] = ['fm-start', 'fm-drugaya', 'fm-temp', 'fm-schet'].map($);
  let q = null; let shag = -1; let chasy = 0;
  const kadr = () => {
    const s = q.z[shag];
    ekran.innerHTML = s ? `${s[2] ? `<div class="sb-odin">${foto(s[2])}</div>` : ''}<p class="mr-fraza"><b>${s[0]}</b></p><p>${s[1]}</p>` : `<p class="mr-fraza"><b>${q.n}</b></p><p>${bol(q.d ?? `${VOZRAST[q.k - 1]}, ${TEMY[q.t][1].toLowerCase()}`)}. ${shag < 0 ? 'Нажмите «Начать» и повторяйте движения.' : 'Молодцы! Можно повторить или взять другую.'}</p>`;
    schet.textContent = s ? `${KOMPLEKSY ? 'Упражнение' : 'Строка'} ${shag + 1} из ${q.z.length}` : '';
  };
  const stop = () => { clearInterval(chasy); chasy = 0; start.textContent = 'Начать'; };
  const nachalo = (n) => { stop(); q = PO_SHAGAM[n]; shag = -1; kadr(); };
  const novaya = () => nachalo(KOMPLEKSY ? (PO_SHAGAM.indexOf(q) + 1) % PO_SHAGAM.length : peremeshat(vidno.length ? vidno : [...VSE.keys()])[0]);
  const vpered = () => { shag++; if (shag >= q.z.length) { kadr(); shag = -1; stop(); return; } kadr(); };
  const pusk = () => { stop(); if (Number(temp.value)) { chasy = setInterval(vpered, Number(temp.value) * 1000); start.textContent = 'Пауза'; } else start.textContent = 'Дальше'; };
  start.addEventListener('click', () => { nachali(); if (chasy) { clearInterval(chasy); chasy = 0; start.textContent = 'Продолжить'; return; } vpered(); if (shag >= 0) pusk(); });
  temp.addEventListener('change', () => { if (chasy) pusk(); });
  dalshe.addEventListener('click', () => { nachali(); novaya(); });
  if (!KOMPLEKSY) forma.addEventListener('input', novaya);
  document.addEventListener('click', (e) => { const n = e.target.closest('[data-ekran]')?.dataset.ekran; if (n === undefined) return; nachali(); nachalo(Number(n)); $('na-ekrane').scrollIntoView({ behavior: 'smooth' }); });
  novaya();
}
