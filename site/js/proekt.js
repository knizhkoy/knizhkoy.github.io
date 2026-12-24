// Школьный проект: отметить, кто войдёт, поправить слова и картинку на любом листе, скачать PDF или Word. Всё собирается в браузере.
import { nadpisat, OKNO_DREVA, razlozhit, sobrat, vSvg } from './engine/proekt.js';
import { otkrytFoto } from './pick.js';
import { savePdf, saveWord } from './save-pdf.js';
import { goal } from './stats.js';
import { sheetsWord } from './words.js';

const form = document.getElementById('proekt');
const kit = form.closest('.pismo-kit');
const [view, schyot, note, panel] = ['proekt-view', 'proekt-schyot', 'proekt-note', 'proekt-pravka'].map((id) => document.getElementById(id));
const pdfKnopka = form.querySelector('[type="submit"]');
const POLYA = ['imya', 'klass', 'uchitel', 'shkola', 'gorod', 'god', 'cvet', 'tekst', 'moyo', 'pol']; // moyo и pol — только в «Тайне имени»
const val = (n) => form.elements.namedItem(n)?.value ?? '';
const dannye = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); }).catch((e) => { note.textContent = 'Листы не загрузились. Проверьте интернет и обновите страницу.'; throw e; });
let D = await dannye('proekt.json');

/* ---------- Что выбрано и что поправили ---------- */

let pravki = {}; // лист → что на нём поменяли (см. sobrat)
let svoi = []; // свои страницы: { id, chto }
const snimki = new Map(); // «foto:лист» → { url, vys, lico }: своё фото вместо рисунка
let nomer = 0; // какой лист на экране
let list; // он сам
let naPaneli = ''; // чьи слова сейчас в полях

const otmecheny = (n) => [...form.querySelectorAll(`[name="${n}"]:checked`)].map((e) => e.value);
const izSnimkov = (chto) => Object.fromEntries([...snimki].map(([k, s]) => [k, s[chto]]));
const oform = () => ({ cvetno: val('cvet') === 'cvet', gotovo: val('tekst') !== 'stroki', cveta: D.cveta, akcent: D.akcent });
const listy = () => sobrat(D, { ...Object.fromEntries(POLYA.map((n) => [n, val(n)])), vidy: otmecheny('vid'), listy: otmecheny('list'), svoi, pravki, vysoty: izSnimkov('vys'), lica: izSnimkov('lico') });
const fayl = (kart) => `kart/${kart}${val('cvet') === 'cvet' ? '' : '-raskraska'}`;
const adres = (kart) => snimki.get(kart)?.url ?? `${fayl(kart)}.webp`;

// Набранное живёт до закрытия вкладки: перезагрузка страницы его не сотрёт
const PAMYAT = `knizhkoy-proekt-${form.dataset.vid}`;
function zapomnit(foto) {
  try {
    sessionStorage.setItem(PAMYAT, JSON.stringify({ pravki, svoi, polya: Object.fromEntries(POLYA.map((n) => [n, val(n)])), vid: otmecheny('vid'), list: otmecheny('list') }));
    if (foto) sessionStorage.setItem(`${PAMYAT}-foto`, JSON.stringify(Object.fromEntries(snimki)));
  } catch { /* память запрещена или фото не поместились: работаем без неё */ }
}
try {
  const b = JSON.parse(sessionStorage.getItem(PAMYAT));
  if (b) {
    for (const [k, s] of Object.entries(JSON.parse(sessionStorage.getItem(`${PAMYAT}-foto`)) ?? {})) snimki.set(k, s);
    pravki = b.pravki;
    for (const p of Object.values(pravki)) if (p.kart?.startsWith('foto:') && !snimki.has(p.kart)) delete p.kart;
    svoi = b.svoi.filter((s) => D.svoiSlova[s.chto]);
    for (const [n, v] of Object.entries(b.polya)) if (v && form.elements.namedItem(n)) form.elements.namedItem(n).value = v;
    for (const n of ['vid', 'list']) form.querySelectorAll(`[name="${n}"]`).forEach((e) => { e.checked = b[n].includes(e.value); });
  }
} catch { /* начинаем с чистого листа */ }

/* ---------- «Тайна имени»: имя из формы заполняет листы ---------- */

const vpisatImya = 'imena' in form.dataset && await (async () => {
  const [{ OT_IMENI, poImeni, polnye }, spisok] = await Promise.all([import('./engine/imena.js'), dannye('imena.json')]);
  const [pustoy, moyo, pol, slovo] = [D, form.elements.moyo, form.elements.pol, document.getElementById('moyo-note')];
  let bylo;
  return () => {
    const est = poImeni(pustoy, moyo.value, spisok, pol.value);
    if (bylo !== undefined && est.name !== bylo) { // прежние правки были про другое имя
      for (const id of OT_IMENI) delete pravki[id];
      delete pravki.oblozhka?.podzag;
    }
    bylo = est.name;
    D = est.D;
    naPaneli = '';
    pol.closest('label').hidden = !est.name || Boolean(est.zapis);
    form.querySelectorAll('[name="list"]').forEach((e) => { e.closest('label').hidden = !D.listy.some((l) => l.id === e.value); });
    const chyo = est.zapis ? [] : polnye(est.name, spisok);
    if (chyo.length) slovo.innerHTML = `Это короткое имя. Выберите полное, и листы заполнятся:<br>${chyo.map((z) => `<button class="btn" type="button" data-imya="${z}">${z}</button>`).join(' ')}`;
    else slovo.textContent = est.zapis ? 'Имя нашлось: листы заполнены.' : est.name ? 'Этого имени в списке нет. Падежи, буквы и шифр посчитаны, остальное впишите сами.' : moyo.value.trim() ? 'Напишите имя русскими буквами.' : '';
  };
})();
if (vpisatImya) {
  vpisatImya();
  /** Рассказы об именах на странице: ссылка открывает нужный, кнопка переносит имя в проект. */
  const otkrytRasskaz = () => { const d = document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
  addEventListener('hashchange', otkrytRasskaz);
  otkrytRasskaz();
  document.addEventListener('click', ({ target }) => {
    const imya = target.closest('[data-imya]')?.dataset.imya;
    if (!imya) return;
    form.elements.moyo.value = imya;
    form.elements.moyo.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('sdelat').scrollIntoView();
  });
}

/* ---------- Лист на экране ---------- */

function draw() {
  const vse = listy();
  nomer = Math.max(0, Math.min(nomer, vse.length - 1));
  list = vse[nomer];
  view.innerHTML = list ? `<svg viewBox="0 0 210 297" role="img" aria-label="Лист ${nomer + 1}">${vSvg(razlozhit(list, oform()), (q) => `<image href="${adres(q.kart)}" x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}"/>`)}</svg>` : '<p>Отметьте хотя бы один лист.</p>';
  schyot.textContent = list ? `${nomer + 1} из ${vse.length}` : '';
  const kto = list ? `${list.id} ${val('tekst')}` : '';
  if (kto !== naPaneli) { naPaneli = kto; panel.innerHTML = list ? polya() : ''; }
  panel.hidden = !list;
  if (list) panel.querySelector('[data-vernut]').hidden = list.svoy || !pravki[list.id];
  kit.querySelectorAll('[data-proekt-list]').forEach((b) => { b.disabled = !vse[nomer + Number(b.dataset.proektList)]; });
  pdfKnopka.textContent = `Скачать PDF, ${sheetsWord(vse.length)}`;
  form.querySelectorAll('.primary, [data-word]').forEach((b) => (b.disabled = !vse.length));
  zapomnit();
}
/** Показать лист, который только что поменяли. */
function pokazat(id) {
  const i = listy().findIndex((l) => l.id === id);
  if (i >= 0) nomer = i;
}

/* ---------- Поля этого листа ---------- */

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const stroka = (pole, slovo, t, primer = '', dlina = 60) => `<label class="full">${esc(slovo)} <input data-pole="${pole}" value="${esc(t)}" maxlength="${dlina}" placeholder="${esc(primer)}" autocomplete="off"></label>`;
const abzac = (pole, slovo, t, primer = '', dlina = 260, rows = 2) => `<label class="full">${esc(slovo)} <textarea data-pole="${pole}" rows="${rows}" maxlength="${dlina}" placeholder="${esc(primer)}">${esc(t)}</textarea></label>`;
const vybor = (pole, slovo, chto, seychas) => `<label>${esc(slovo)} <select data-pole="${pole}">${chto.map(([v, t]) => `<option value="${esc(v)}"${v === seychas ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;

/** Какие картинки можно поставить на лист: [имя, подпись]. */
function kartinki(bylo, svoya) {
  const svoyo = `foto:${list.id}`;
  return [
    ...(svoya ? [] : D.varianty?.[list.id] ?? [[bylo.kart ?? list.id, 'готовый рисунок']]),
    ...(D.ramki ?? []),
    ['', 'пустое место'],
    ...(svoya ? D.svoiKartinki ?? [] : []),
    ...(snimki.has(svoyo) ? [[svoyo, 'своё фото']] : []),
  ];
}
function polya() {
  const bylo = D.listy.find((l) => l.id === list.id) ?? D.vidy[list.id] ?? {};
  const svoya = svoi.find((s) => s.id === list.id);
  const p = pravki[list.id] ?? {};
  const slovami = val('tekst') !== 'stroki';
  const obl = list.tip === 'oblozhka';
  const primery = svoya ? D.svoiSlova[svoya.chto].map((k) => [k].flat()[2]) : (bylo.bloki ?? []).map((b) => b[3]);
  const out = [svoya ? vybor('chto', 'О ком или о чём', Object.entries(D.svoiNazvaniya), svoya.chto) : ''];
  if (svoya && D.cveta) out.push(vybor('lenta', 'Цвет страницы', [['', 'не знаю'], ...Object.entries(D.cveta).map(([k, [, name]]) => [k, name.split(' ')[0].toLowerCase()])], list.lenta));
  out.push(stroka('zag', obl ? 'Название проекта' : 'Заголовок', obl ? list.tema : svoya ? p.zag : list.zag, svoya ? list.zag : ''));
  if (obl) out.push(stroka('nad', 'Над названием', list.nad), stroka('podzag', 'Под названием', list.podzag));
  if (obl || (list.tip === 'rasskaz' && (list.kart || list.ramka))) {
    out.push(vybor('kart', 'Картинка', kartinki(bylo, svoya), list.kart ?? ''), '<label>Своё фото или рисунок <input type="file" accept="image/*"></label>', '<p class="full" role="status" data-foto-note></p>');
  }
  if (list.tip === 'rasskaz' && slovami) {
    list.bloki.forEach(([k, t, n, i]) => out.push(n === 1 ? stroka(`blok:${i}`, k, t, primery[i], 120) : abzac(`blok:${i}`, k, t, primery[i])));
    if (svoya || bylo.fakt) out.push(abzac('fakt', 'Интересно', list.fakt, '', 200));
  }
  if (list.tip === 'karty' && slovami) {
    out.push('<p class="full">Сотрите слово, и строчка уйдёт с листа.</p>', ...(p.karty ?? bylo.karty).map(([k, t], i) => `<div class="full proekt-karta"><input data-pole="karta:${i}:0" value="${esc(k)}" maxlength="40" aria-label="Слово ${i + 1}" autocomplete="off"><textarea data-pole="karta:${i}:1" rows="2" maxlength="140" aria-label="Пояснение ${i + 1}">${esc(t)}</textarea></div>`));
  }
  if (list.tip === 'padezhi' && slovami) {
    out.push('<p class="full">Сотрите слово, и на его месте будет строчка.</p>', ...list.ryady.map(([k, v, forma, slova], i) => `<div class="full proekt-karta"><input data-pole="ryad:${i}:0" value="${esc(forma)}" maxlength="30" aria-label="${esc(`${k}: ${v}`)}" autocomplete="off"><input data-pole="ryad:${i}:1" value="${esc(slova)}" maxlength="50" aria-label="Предложение: ${esc(k.toLowerCase())}" autocomplete="off"></div>`), abzac('razbor', 'Разбор', list.razbor, '', 120), ...list.chisla.map(([k, t], i) => stroka(`chislo:${i}`, k, t, '', 5).replace(' class="full"', '')));
  }
  if (list.tip === 'bukvy' && slovami) out.push(...list.bukvy.map(([b, t], i) => stroka(`bukva:${i}`, b || `Буква ${i + 1}`, t, '', 24).replace(' class="full"', '')));
  if (!slovami && ['rasskaz', 'karty', 'cveta', 'padezhi', 'bukvy'].includes(list.tip)) out.push('<p class="full">Вместо рассказа на листе строчки: его напишут ручкой.</p>');
  if (list.tip === 'spisok') out.push(abzac('punkty', 'Каждая строка станет отдельным пунктом', (p.punkty ?? bylo.punkty).join('\n'), '', 1500, 9));
  if (list.tip === 'drevo') out.push(vybor('lica', 'В кружках', [['', 'лица с картинок'], ['net', 'пусто: нарисуем или наклеим']], p.lica ?? ''), '<p class="full">Имена берутся с листов мамы, папы и остальных: впишите их там.</p>');
  if (list.tip === 'soderzhanie') out.push('<p class="full">Содержание собирается само.</p>');
  return `<legend>Лист «${esc(svoya ? 'своя страница' : bylo.name ?? bylo.korotko ?? bylo.zag)}»</legend>${out.join('')}
    <p class="full"><button class="btn" type="button" data-proekt-list="-1">‹ Назад</button> <button class="btn" type="button" data-proekt-list="1">Дальше ›</button> ${svoya ? '<button class="btn" type="button" data-ubrat>Убрать эту страницу</button>' : ''} <button class="btn" type="button" data-vernut>Вернуть как было</button></p>`;
}
/** Поле изменили: запоминаем в правках листа. */
function popravit(pole, t) {
  const { id } = list;
  if (pole === 'chto') { svoi.find((s) => s.id === id).chto = t; naPaneli = ''; return; }
  const p = (pravki[id] ??= {});
  const [chto, i, j] = pole.split(':');
  if (chto === 'blok') (p.bloki ??= [])[i] = t;
  else if (chto === 'karta') (p.karty ??= D.listy.find((l) => l.id === id).karty.map(([a, b]) => [a, b]))[i][j] = t;
  else if (chto === 'ryad') ((p.ryady ??= [])[i] ??= [])[j] = t;
  else if (chto === 'chislo') (p.chisla ??= [])[i] = t;
  else if (chto === 'bukva') (p.bukvy ??= [])[i] = t;
  else p[chto] = chto === 'punkty' ? t.split('\n') : t;
}
form.addEventListener('input', ({ target }) => {
  if (target.type === 'file') return;
  if (['moyo', 'pol'].includes(target.name)) { if (target.name === 'moyo') form.elements.pol.value = ''; vpisatImya(); }
  if (target.dataset.pole) popravit(target.dataset.pole, target.value);
  else if (['vid', 'list'].includes(target.name)) { if (target.checked) pokazat(target.value); } else if (!['cvet', 'tekst'].includes(target.name)) pokazat('oblozhka');
  draw();
});
kit.addEventListener('click', ({ target }) => {
  const b = target.closest('button');
  if (!b) return;
  const { proektList: kuda } = b.dataset;
  if (kuda) {
    nomer += Number(kuda);
    const izPaneli = panel.contains(b);
    draw();
    if (!izPaneli) return;
    // Поля сменились: возвращаемся к началу листа, на телефоне он стоит над полями
    panel.querySelector(`[data-proekt-list="${kuda}"]:enabled`)?.focus({ preventScroll: true });
    const verh = getComputedStyle(view.parentElement).position === 'sticky' ? panel : view.parentElement;
    if (verh.getBoundingClientRect().top < 0) verh.scrollIntoView({ block: 'start' });
  } else if ('dobavit' in b.dataset) {
    const id = `svoe-${svoi.length}-${Date.now().toString(36)}`;
    svoi.push({ id, chto: Object.keys(D.svoiSlova)[0] });
    pokazat(id);
    draw();
    panel.querySelector('[data-pole="zag"]').focus();
  } else if ('ubrat' in b.dataset || 'vernut' in b.dataset) {
    if ('ubrat' in b.dataset) svoi = svoi.filter((s) => s.id !== list.id);
    delete pravki[list.id];
    snimki.delete(`foto:${list.id}`);
    naPaneli = '';
    draw();
    zapomnit(true);
  } else if ('kPravke' in b.dataset) {
    panel.scrollIntoView({ block: 'start' });
    panel.querySelector('[data-pole]')?.focus({ preventScroll: true });
  }
});

/** Снимок или рисунок → картинка листа, углы закруглены, как у остальных. Широкий заполняет её целиком, высокий виден весь. */
function vRamku(bmp, obl) {
  const shirokiy = bmp.width / bmp.height > 1.15;
  const [w, h, r] = [1188, shirokiy && !obl ? 724 : 840, 36];
  const [c, g] = holst(w, h);
  const [kw, kh] = [w / bmp.width, h / bmp.height];
  const k = shirokiy ? Math.max(kw, kh) : Math.min(kw, kh);
  const [sw, sh] = [bmp.width * k, bmp.height * k];
  const x = shirokiy ? 3 : (w - sw) / 2 + 3;
  const [prav, niz] = [w - x, h - 3];
  g.beginPath();
  g.moveTo(x + r, 3); g.arcTo(prav, 3, prav, niz, r); g.arcTo(prav, niz, x, niz, r); g.arcTo(x, niz, x, 3, r); g.arcTo(x, 3, prav, 3, r); g.closePath();
  g.save();
  g.clip();
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, (w - sw) / 2, (h - sh) / 2, sw, sh);
  g.restore();
  g.lineWidth = 4.8;
  g.strokeStyle = '#222';
  g.stroke();
  const krug = Math.min(prav - x, niz) / 2 - 6; // лицо на снимке в рост обычно вверху
  return { url: c.toDataURL('image/jpeg', 0.88), vys: (176 * h) / w, lico: [w / 2, shirokiy ? h / 2 : Math.min(h / 2, krug + 12), krug].map((n) => n / 4) };
}
form.addEventListener('change', async ({ target }) => {
  if (target.type !== 'file' || !target.files[0]) return;
  const { id, tip } = list;
  try {
    const bmp = await otkrytFoto(target.files[0]);
    snimki.set(`foto:${id}`, vRamku(bmp, tip === 'oblozhka'));
    bmp.close();
  } catch {
    panel.querySelector('[data-foto-note]').textContent = 'Не получилось открыть этот файл. Если фото с iPhone (HEIC), сохраните его как JPG или сделайте скриншот.';
    return;
  }
  (pravki[id] ??= {}).kart = `foto:${id}`;
  naPaneli = '';
  pokazat(id);
  draw();
  zapomnit(true);
});

/* ---------- Файлы ---------- */

const load = async (adresFayla) => {
  const r = await fetch(adresFayla);
  if (!r.ok) throw new Error(adresFayla);
  return new Uint8Array(await r.arrayBuffer());
};
function holst(w, h) {
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  return [c, g];
}
const bayty = (url) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0));
const jpg = (c) => bayty(c.toDataURL('image/jpeg', 0.9));
const otkryt = async (src) => { const img = new Image(); img.src = src; await img.decode(); return img; };
const kartListov = (vse, o) => [...new Set(vse.flatMap((l) => razlozhit(l, o).flatMap((q) => q.kart ?? [])))];
async function vPdf(vse, o, nazvanie) {
  const kart = kartListov(vse, o);
  const [{ proektPdf }, regular, bold, ...fayly] = await Promise.all([
    import('./engine/proekt-pdf.js'),
    ...['Regular', 'Bold'].map((n) => load(new URL(`../fonts/PTSans-${n}.ttf`, import.meta.url))),
    ...kart.map(async (k) => (snimki.has(k) ? { jpg: bayty(snimki.get(k).url) } : { pdf: await load(`${fayl(k)}.pdf`) })),
  ]);
  return proektPdf(vse, o, Object.fromEntries(kart.map((k, i) => [k, fayly[i]])), [regular, bold], nazvanie);
}
const napisat = (g, q) => {
  g.font = `${q.b ? 700 : 400} ${q.size}px "PT Sans", Arial, sans-serif`;
  g.fillStyle = q.c;
  g.fillText(q.t, q.x, q.y, q.w);
};
/** Древо для Word: те же линии, буквы и лица, но одной картинкой. */
async function drevoKartinkoy(l, o) {
  const [x0, y0, w, h] = OKNO_DREVA;
  const k = 8; // точек на миллиметр
  const [c, g] = holst(w * k, h * k);
  g.scale(k, k);
  g.translate(-x0, -y0);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const q of razlozhit(l, o)) {
    g.save();
    if (q.kart) {
      g.beginPath();
      g.arc(...q.klip, 0, 7);
      g.clip();
      g.drawImage(await otkryt(adres(q.kart)), q.x, q.y, q.w, q.h);
    } else if (q.d) {
      const put = new Path2D(q.d);
      if (q.m) { g.translate(q.m[0], q.m[1]); g.scale(q.m[2], q.m[2]); }
      if (q.c) { g.fillStyle = q.c; g.fill(put); }
      if (q.l) { g.strokeStyle = q.l; g.lineWidth = q.lw; g.stroke(put); }
    } else if (q.y < y0 + h) napisat(g, q);
    g.restore();
  }
  return jpg(c);
}
/** Картинки для Word: он понимает jpg; столбик значков режем на отдельные. */
async function vWord(vse, o) {
  const kartinkiWord = {};
  await Promise.all(kartListov(vse.filter((l) => l.tip !== 'drevo'), o).map(async (k) => {
    if (snimki.has(k)) { kartinkiWord[k] = bayty(snimki.get(k).url); return; }
    const img = await otkryt(`${fayl(k)}.webp`);
    const slova = vse.find((l) => l.kart === k)?.nadpisi;
    const snyat = (sverhu, w, h) => { const [c, g] = holst(w, h); g.drawImage(img, 0, -sverhu); for (const q of nadpisat(slova, 0, 0, w / 297)) napisat(g, q); return jpg(c); };
    const stolbik = vse.find((l) => l.id === k && l.karty && !l.znaki);
    if (stolbik) for (const [, , i] of stolbik.karty) kartinkiWord[`${k}-${i}`] = snyat((img.naturalHeight / stolbik.znachkov) * i, img.naturalWidth, img.naturalWidth);
    else kartinkiWord[k] = snyat(0, img.naturalWidth, img.naturalHeight);
  }));
  const drevo = vse.find((l) => l.tip === 'drevo');
  if (drevo) kartinkiWord.drevo = await drevoKartinkoy(drevo, o);
  const { docxProekt } = await import('./engine/docx-proekt.js');
  return docxProekt(vse, o, kartinkiWord);
}
async function skachat(kuda) {
  const [vse, o] = [listy(), oform()];
  const knopki = form.querySelectorAll('.primary, [data-word]');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = 'Собираю…';
  try {
    const imya = `Проект ${pravki.oblozhka?.zag?.trim() || D.tema}${D.krupno && D.podzag ? ` ${D.podzag}` : ''}${val('imya').trim() ? `, ${val('imya').trim()}` : ''}`.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    if (kuda === 'word') saveWord(await vWord(vse, o), `${imya}.docx`, form); else savePdf(await vPdf(vse, o, imya), `${imya}.pdf`, form);
    note.textContent = '';
    goal('download', { mode: 'proekt', kind: form.dataset.vid, fayl: kuda, pages: vse.length }); // имена и свои тексты в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}
form.addEventListener('submit', (e) => { e.preventDefault(); skachat('pdf'); });
form.querySelector('[data-word]').addEventListener('click', () => skachat('word'));
draw(); // браузер мог восстановить выбор после «Назад»
