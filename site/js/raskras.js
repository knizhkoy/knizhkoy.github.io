// «Раскрасить на экране»: лист раскраски открывается во весь экран, деталь закрашивается одним касанием.
// Рисунок берётся из того же PDF, что и для печати. Раскрашенное остаётся только в этом браузере.
import { pdfPage } from './thumbs.js';
import { oblasti, ramka } from './engine/oblasti.js';
import { kraski, tochka } from './engine/kraski.js';
import { savePdf, savePng } from './save-pdf.js';
import { IOS } from './pick.js';
import { goal } from './stats.js';

const DLINA = 1400; // длинная сторона листа в точках: на неё рассчитаны области
const KLYUCH = 'raskras:';
const BELYJ = '#ffffff';
const RADIUS = { 1: 4, 2: 10, 3: 20 }; // кисть, точек экрана: приблизили рисунок — мазок стал тоньше
const NABORY = [
  ['Яркие', 'e53935 красный|fb8c00 оранжевый|ffd91a жёлтый|a4d63a салатовый|3fa648 зелёный|55c3f5 голубой|1e6fe0 синий|8a3fc0 фиолетовый|ff9cc6 розовый|ffffff белый|e5007d малиновый|d9853b рыжий|ffd8b5 телесный|1d6b3c тёмно-зелёный|17b3a6 бирюзовый|283a8e тёмно-синий|c7a2ea сиреневый|7b4a2b коричневый|9aa0a6 серый|222222 чёрный'],
  ['Нежные', 'fbb4b4 коралловый|fcd0a8 персиковый|fdf0a6 лимонный|d5ecab фисташковый|b5e0b9 мятный|b9e3f7 небесный|b3c8f2 васильковый|d3bdee лавандовый|fbcfe3 нежно-розовый|ffffff белый|e9a3c0 пудровый|e7b98f карамельный|f6e3cf кремовый|9cc9a5 шалфей|a8dcd6 аквамарин|94a9dc сизый|e6d0f0 светло-сиреневый|c9a68c какао|d4d6da светло-серый|8f8f95 дымчатый'],
  ['Лесные', 'b5432e кирпичный|d97b29 тыквенный|e8b73a горчичный|8a9a3b оливковый|4f7a3a травяной|5e8fa8 серо-голубой|34566f морской|6b4a6e сливовый|c98b8b пыльная роза|ffffff белый|7a2f2a вишнёвый|a8622d ореховый|f1dcb4 песочный|2f4f34 еловый|8fb0a0 полынный|2b3a4f ночной|a58fb0 вересковый|5a3b28 шоколадный|a39a8c каменный|2a2624 угольный'],
].map(([imya, s]) => [imya, s.split('|').map((c) => [`#${c.slice(0, 6)}`, c.slice(7)])]);

const znak = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const vybor = (name, value, tekst, da, d = '') => `<label><input type="radio" name="${name}" value="${value}" autocomplete="off"${da ? ' checked' : ''}><span>${d && znak(d)}${tekst}</span></label>`;
const knopka = (delo, tekst, d) => `<button type="button" data-delo="${delo}">${znak(d)}${tekst}</button>`;
const okno = document.createElement('dialog');
okno.className = 'raskras ym-hide-content';
okno.setAttribute('aria-labelledby', 'raskras-imya');
okno.innerHTML = `<p class="raskras-verh"><b id="raskras-imya"></b><button type="button" class="btn" data-delo="zakryt">Закрыть</button></p>
<div class="raskras-pole"><div class="raskras-list" role="img"><canvas></canvas><canvas></canvas></div></div>
<p class="raskras-podskazka" role="status"></p>
<form class="raskras-panel">
<fieldset class="raskras-kist" hidden><legend>Толщина</legend>${[1, 2, 3].map((n) => `<label><input type="radio" name="tolshchina" value="${n}" autocomplete="off" aria-label="${['тонкая', 'средняя', 'толстая'][n - 1]}"${n === 2 ? ' checked' : ''}><span><i style="--r:${RADIUS[n]}px"></i></span></label>`).join('')}<label class="vnutri"><input type="checkbox" name="vnutri" autocomplete="off" checked> не выходить за линии</label></fieldset>
<fieldset class="raskras-cveta"><legend>Цвет</legend></fieldset>
<fieldset class="raskras-nabory"><legend>Краски</legend>${NABORY.map(([imya], i) => vybor('nabor', i, imya, !i)).join('')}<label class="svoj"><input type="color" name="svoj" value="#e5007d" autocomplete="off"><span>Свой</span></label><button type="button" data-delo="krupnee" aria-label="Крупнее">+</button><button type="button" data-delo="melche" aria-label="Мельче">−</button></fieldset>
<fieldset class="raskras-dela"><legend>Чем красить</legend>${vybor('chem', 'zalit', 'Залить', true, '<path d="M4 12l8-8 8 8-8 8z"/><path d="M4.5 12.500h15M12 4L9.500 1.500"/><path d="M21 16.500c1 1.500 1.500 2.400 1.500 3.200a1.500 1.500 0 0 1-3 0c0-.8.5-1.700 1.500-3.200z" fill="currentColor"/>')}${vybor('chem', 'kist', 'Кисть', false, '<path d="M20.500 3c-4 1.600-8.300 5.600-10.500 9l2.300 2.300c3.300-2 7.200-6.500 8.200-11.300z"/><path d="M9 13.200c-2.200-.1-3.300 1.400-3.400 3.100-.1 1.600-1 2.500-2.600 2.900 1.700 1.500 6.900 1.700 8.500-1.500.5-1 .3-2-.4-2.700z" fill="currentColor"/>')}${vybor('chem', 'lastik', 'Ластик', false, '<path d="M9 20h11"/><path d="M4.600 14.400l9-9a2 2 0 0 1 2.800 0l3.200 3.200a2 2 0 0 1 0 2.800L11 20H8.500l-3.900-3.900a1.200 1.200 0 0 1 0-1.700z"/><path d="M9.500 9.500l6 6"/>')}${knopka('otmenit', 'Отмена', '<path d="M8.500 13.500L4 9l4.500-4.500"/><path d="M4.500 9H14a5.500 5.500 0 0 1 0 11h-4"/>')}${knopka('zanovo', 'Заново', '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>')}${knopka('gotovo', 'Готово', '<path d="M4 12.500l5.500 5.500L20 6.500"/>')}</fieldset>
</form>
<div class="raskras-itog"><b>Готово, красота!</b><img alt=""><p><button type="button" class="btn primary" data-delo="png">Сохранить картинку</button> <button type="button" class="btn" data-delo="otpravit">Отправить</button> <button type="button" class="btn" data-delo="pdf">Лист А4 для печати</button> <button type="button" class="btn" data-delo="dalshe">Красить дальше</button> <button type="button" class="btn" data-delo="drugaya">Ещё картинку</button></p><small role="status"></small></div>`;
document.body.append(okno);

const [imyaEl, pole, listEl, podskazka, panel, kistEl, cvetaEl, itog] = ['#raskras-imya', '.raskras-pole', '.raskras-list', '.raskras-podskazka', '.raskras-panel', '.raskras-kist', '.raskras-cveta', '.raskras-itog'].map((s) => okno.querySelector(s));
const [holst, linii] = okno.querySelectorAll('canvas');
const g = holst.getContext('2d');
const el = panel.elements;
const delo = (d) => okno.querySelector(`[data-delo="${d}"]`);
let list = null; // открытый лист: { id, imya, href, bytes, im, k, x, y, w, h, shirina, menyali }
let cvet = NABORY[0][1][0][0];
let masshtab = 1;

/* ---------- Краски ---------- */

function pokazatNabor() {
  const cveta = NABORY[el.nabor.value][1];
  const n = Math.max(0, [...cvetaEl.querySelectorAll('input')].findIndex((q) => q.checked)); // тот же по счёту цвет другого набора
  cvetaEl.querySelectorAll('label').forEach((q) => q.remove());
  cvetaEl.insertAdjacentHTML('beforeend', cveta.map(([c, slovo], i) => `<label><input type="radio" name="cvet" value="${c}" autocomplete="off" aria-label="${slovo}"${i === n ? ' checked' : ''}><span style="--c:${c}"></span></label>`).join(''));
  vzyat(cveta[n][0]);
}
function vzyat(c) {
  cvet = c;
  const svoj = !cvetaEl.querySelector(':checked');
  el.svoj.parentElement.classList.toggle('vybran', svoj);
  panel.style.setProperty('--svoj', el.svoj.value);
  if (el.chem.value === 'lastik') el.chem.value = 'zalit'; // взяли краску — значит, стирать закончили
  kistEl.hidden = el.chem.value === 'zalit';
}
panel.addEventListener('input', ({ target }) => {
  if (target.name === 'nabor') pokazatNabor();
  if (target.name === 'cvet') vzyat(target.value);
  if (target.name === 'svoj') { cvetaEl.querySelectorAll(':checked').forEach((q) => (q.checked = false)); vzyat(target.value); }
  if (target.name === 'chem') kistEl.hidden = target.value === 'zalit';
});
panel.addEventListener('submit', (e) => e.preventDefault());

/* ---------- Лист ---------- */

const holstOf = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
const pokazat = (z) => { if (z) g.putImageData(list.im, 0, 0, z[0], z[1], z[2] - z[0] + 1, z[3] - z[1] + 1); };
function vpisat() {
  if (!list) return;
  const k = Math.min((pole.offsetWidth - 16) / list.w, (pole.offsetHeight - 16) / list.h) * masshtab;
  Object.assign(listEl.style, { width: `${list.w * k}px`, height: `${list.h * k}px` });
}
new ResizeObserver(vpisat).observe(pole);
const dolya = ([x, y]) => { const b = listEl.getBoundingClientRect(); return [(x - b.left) / b.width, (y - b.top) / b.height]; };
/** Изменить масштаб так, чтобы это место листа осталось под этой точкой экрана. */
function priblizit(m, tochkaEkrana, mesto = dolya(tochkaEkrana)) {
  if (!list) return;
  masshtab = Math.max(1, Math.min(8, m));
  vpisat();
  const b = listEl.getBoundingClientRect();
  pole.scrollLeft += b.left + mesto[0] * b.width - tochkaEkrana[0];
  pole.scrollTop += b.top + mesto[1] * b.height - tochkaEkrana[1];
}
const seredina = () => { const b = pole.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
pole.addEventListener('wheel', (e) => { e.preventDefault(); priblizit(masshtab * Math.exp(-e.deltaY / 400), [e.clientX, e.clientY]); }, { passive: false });

function obnovit() {
  delo('otmenit').disabled = !list?.k.shagov;
  delo('zanovo').disabled = delo('gotovo').disabled = !list || list.k.chisto;
}
let zapis;
function zakonchit() {
  if (!list.k.gotovo()) return;
  podskazka.textContent = '';
  if (!list.menyali) goal('download', { mode: 'raskras', kind: list.id });
  list.menyali = true;
  obnovit();
  clearTimeout(zapis);
  zapis = setTimeout(sohranit, 1500);
}

/* ---------- Пальцы и мышь ---------- */

const palcy = new Map(); // палец → [x, y, где коснулся x, y, когда]
let mazok = null; // кисть ведут: { r, c, k, byl }
let nazhali = null; // заливка сработает, когда палец поднимут
let shchipok = null; // два пальца: приближают и двигают
const naListe = (e) => { const [x, y] = dolya([e.clientX, e.clientY]); return [x * list.w, y * list.h]; };

pole.addEventListener('pointerdown', (e) => {
  if (!list || e.button > 0) return;
  if (e.target === pole && (e.offsetX > pole.clientWidth || e.offsetY > pole.clientHeight)) return; // полоса прокрутки
  pole.setPointerCapture(e.pointerId);
  palcy.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY, e.timeStamp]);
  if (palcy.size > 1) {
    if (mazok) pokazat(list.k.brosit());
    mazok = nazhali = null;
    const [a, b] = palcy.values();
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    shchipok = { masshtab, mezhdu: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, mesto: dolya(c) };
    return;
  }
  const t = naListe(e);
  if (el.chem.value === 'zalit') { nazhali = { t, x: e.clientX, y: e.clientY, l: pole.scrollLeft, v: pole.scrollTop, vedut: false }; return; }
  mazok = { r: (RADIUS[el.tolshchina.value] * list.w) / listEl.offsetWidth, c: tochka(el.chem.value === 'lastik' ? BELYJ : cvet), k: el.vnutri.checked ? list.k.oblast(...t) : 0, byl: t };
  pokazat(list.k.mazok(t, t, mazok.r, mazok.c, mazok.k));
});
pole.addEventListener('pointermove', (e) => {
  if (!palcy.has(e.pointerId)) return;
  palcy.get(e.pointerId).splice(0, 2, e.clientX, e.clientY);
  if (shchipok) {
    if (palcy.size < 2) return;
    const [a, b] = palcy.values();
    return priblizit((shchipok.masshtab * Math.hypot(a[0] - b[0], a[1] - b[1])) / shchipok.mezhdu, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], shchipok.mesto);
  }
  if (mazok) {
    const vse = e.getCoalescedEvents?.() ?? [];
    for (const q of vse.length ? vse : [e]) { const t = naListe(q); pokazat(list.k.mazok(mazok.byl, t, mazok.r, mazok.c, mazok.k)); mazok.byl = t; }
  } else if (nazhali && masshtab > 1) { // приближенный лист двигают пальцем или мышью
    const [dx, dy] = [e.clientX - nazhali.x, e.clientY - nazhali.y];
    if (Math.hypot(dx, dy) > 12) nazhali.vedut = true;
    if (nazhali.vedut) { pole.scrollLeft = nazhali.l - dx; pole.scrollTop = nazhali.v - dy; }
  }
});
for (const sobytie of ['pointerup', 'pointercancel']) pole.addEventListener(sobytie, (e) => {
  const palec = palcy.get(e.pointerId);
  if (!palcy.delete(e.pointerId) || !list) return;
  if (shchipok) {
    if (!palcy.size) shchipok = null;
    // Один палец давно лежит на листе (держат планшет), другим коснулись детали — это всё-таки касание
    const [lezhit] = palcy.values();
    if (!lezhit || palec[4] - lezhit[4] < 400 || e.timeStamp - palec[4] > 400 || Math.hypot(palec[0] - palec[2], palec[1] - palec[3]) > 12 || el.chem.value !== 'zalit') return;
    nazhali = { t: naListe(e) };
  }
  if (nazhali && !nazhali.vedut && sobytie === 'pointerup') pokazat(list.k.zalit(list.k.oblast(...nazhali.t), tochka(cvet)));
  mazok = nazhali = null;
  zakonchit();
});

/* ---------- Сохранение в этом браузере ---------- */

/** Краски и поверх линии. */
function sobrat(shirina = list.w) {
  const [c, q] = holstOf(shirina, Math.round((list.h * shirina) / list.w));
  q.imageSmoothingQuality = 'high';
  q.drawImage(holst, 0, 0, c.width, c.height);
  q.drawImage(linii, 0, 0, c.width, c.height);
  return c;
}
/** Что уже раскрашивали здесь, последнее — первым. */
export function svoi() {
  try {
    return Object.keys(localStorage).filter((k) => k.startsWith(KLYUCH)).map((k) => ({ id: k.slice(KLYUCH.length), ...JSON.parse(localStorage.getItem(k)) })).sort((a, b) => b.kogda - a.kogda);
  } catch {
    return [];
  }
}
function sohranit() {
  clearTimeout(zapis);
  if (!list?.menyali) return;
  const klyuch = KLYUCH + list.id;
  try {
    if (list.k.chisto) return localStorage.removeItem(klyuch);
    const dannye = JSON.stringify({ imya: list.imya, href: list.href, kogda: Date.now(), mini: sobrat(240).toDataURL('image/jpeg', 0.8), kraski: holst.toDataURL() });
    for (;;) {
      try {
        return localStorage.setItem(klyuch, dannye);
      } catch (e) {
        const staraya = svoi().filter((q) => q.id !== list.id).pop(); // место кончилось — уступает самая давняя
        if (!staraya) throw e;
        localStorage.removeItem(KLYUCH + staraya.id);
      }
    }
  } catch {
    /* приватный режим: хранить негде */
  }
}
async function vernut(id, w, h) {
  try {
    const { kraski: url } = JSON.parse(localStorage.getItem(KLYUCH + id));
    const img = new Image();
    img.src = url;
    await img.decode();
    if (img.width !== w || img.height !== h) return null; // рисунок с тех пор поменялся
    const q = holstOf(w, h)[1];
    q.drawImage(img, 0, 0);
    return q.getImageData(0, 0, w, h);
  } catch {
    return null;
  }
}
document.addEventListener('visibilitychange', () => document.hidden && sohranit());

/* ---------- Открыть и закрыть ---------- */

/** Открыть лист: href — PDF раскраски, imya — подпись на карточке. */
export async function otkryt(href, imya) {
  const id = href.split('/').pop().replace(/^raskraska-|\.pdf$/g, '');
  const moj = (list = null, okno.moj = {}); // пока грузится этот лист, могли открыть другой
  imyaEl.textContent = imya;
  podskazka.textContent = 'Открываю раскраску…';
  okno.dataset.vid = 'zhdem';
  obnovit();
  if (!okno.open) {
    okno.showModal();
    if (history.state?.raskras) history.replaceState({ raskras: id }, '', `#raskrasit-${id}`); // страницу перезагрузили
    else {
      if (location.hash.startsWith('#raskrasit-')) history.replaceState(null, '', location.pathname + location.search); // пришли по ссылке: «Назад» закроет окно, а не страницу
      history.pushState({ raskras: id }, '', `#raskrasit-${id}`);
    }
  }
  try {
    const r = await fetch(href);
    if (!r.ok) throw new Error(href);
    const bytes = await r.arrayBuffer();
    const stranica = await pdfPage(bytes, 1, DLINA);
    const { width: W, height: H } = stranica;
    const { data } = stranica.getContext('2d').getImageData(0, 0, W, H);
    const ves = new Uint8Array(W * H);
    for (let i = 0; i < ves.length; i++) ves[i] = (data[i * 4] * 3 + data[i * 4 + 1] * 6 + data[i * 4 + 2]) / 10;
    const [x, y, w, h] = ramka(ves, W, H);
    const seryj = new Uint8Array(w * h);
    const linija = new ImageData(w, h);
    for (let j = 0; j < h; j++) seryj.set(ves.subarray((j + y) * W + x, (j + y) * W + x + w), j * w);
    for (let i = 0; i < seryj.length; i++) linija.data[i * 4 + 3] = 255 - seryj[i];
    const im = (await vernut(id, w, h)) ?? new ImageData(new Uint8ClampedArray(w * h * 4).fill(255), w, h);
    if (okno.moj !== moj || !okno.open) return;
    Object.assign(holst, { width: w, height: h });
    Object.assign(linii, { width: w, height: h });
    list = { id, imya, href, bytes, im, x, y, w, h, shirina: W, menyali: false, k: kraski(new Uint32Array(im.data.buffer), w, h, oblasti(seryj, w, h)) };
    g.putImageData(im, 0, 0);
    linii.getContext('2d').putImageData(linija, 0, 0);
    listEl.setAttribute('aria-label', `Раскраска ${imya}`);
    masshtab = 1;
    okno.dataset.vid = 'krasim';
    vpisat();
    obnovit();
    podskazka.textContent = list.k.chisto ? 'Выберите цвет и нажмите на картинку' : '';
  } catch {
    if (okno.moj === moj) podskazka.textContent = 'Не получилось открыть. Проверьте интернет и попробуйте ещё раз.';
  }
}
okno.addEventListener('close', () => {
  sohranit();
  list = okno.moj = null;
  palcy.clear();
  mazok = nazhali = shchipok = null;
  if (history.state?.raskras) history.back();
  document.dispatchEvent(new CustomEvent('raskras')); // страница обновит «Вы уже раскрашивали»
});
addEventListener('popstate', () => { if (okno.open && !history.state?.raskras) okno.close(); });

/* ---------- Готово ---------- */

const [itogImg, itogSlova] = ['img', 'small'].map((s) => itog.querySelector(s));
/** Лист А4: краски с экрана, а линии заново из PDF, крупнее — на бумаге они ровные. */
async function listA4() {
  const linijaA4 = await pdfPage(list.bytes, 1, 2600);
  const [c, q] = holstOf(linijaA4.width, linijaA4.height);
  const m = c.width / list.shirina;
  q.fillStyle = '#fff';
  q.fillRect(0, 0, c.width, c.height);
  q.imageSmoothingQuality = 'high';
  q.drawImage(holst, list.x * m, list.y * m, list.w * m, list.h * m);
  q.globalCompositeOperation = 'multiply';
  q.drawImage(linijaA4, 0, 0);
  const jpg = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle(list.imya);
  const [W, H] = (c.width > c.height ? [297, 210] : [210, 297]).map((mm) => (mm * 72) / 25.4);
  doc.addPage([W, H]).drawImage(await doc.embedJpg(await jpg.arrayBuffer()), { x: 0, y: 0, width: W, height: H });
  return doc.save();
}
const DELA = {
  zakryt: () => okno.close(),
  krupnee: () => priblizit(masshtab * 1.6, seredina()),
  melche: () => priblizit(masshtab / 1.6, seredina()),
  otmenit() { pokazat(list.k.otmenit()); obnovit(); list.menyali = true; clearTimeout(zapis); zapis = setTimeout(sohranit, 1500); },
  zanovo() { pokazat(list.k.ochistit()); zakonchit(); },
  gotovo() {
    sohranit();
    itogImg.src = sobrat().toDataURL('image/jpeg', 0.92);
    itogImg.alt = `Раскрашенная картинка: ${list.imya}`;
    itogSlova.textContent = '';
    okno.dataset.vid = 'itog';
  },
  dalshe() { okno.dataset.vid = 'krasim'; vpisat(); },
  drugaya() { // с этой же страницы, лучше ещё не раскрашенную
    const vse = [...document.querySelectorAll('.pics a[href*="raskraska-"]')].filter((a) => a.href !== list.href);
    const byli = new Set(svoi().map((q) => q.href));
    const novye = vse.filter((a) => !byli.has(a.href));
    const a = (novye.length ? novye : vse)[Math.floor(Math.random() * (novye.length || vse.length))];
    if (a) otkryt(a.href, a.querySelector('span').textContent);
  },
  png: () => savePng(sobrat(), `${list.imya}.png`),
  otpravit: () => savePng(sobrat(), `${list.imya}.png`, true),
  async pdf(b) {
    b.disabled = true;
    try {
      savePdf(await listA4(), `${list.imya}.pdf`, b.parentElement);
    } catch {
      itogSlova.textContent = 'Не получилось собрать лист. Проверьте интернет и попробуйте ещё раз.';
    } finally {
      b.disabled = false;
    }
  },
};
okno.addEventListener('click', (e) => { const b = e.target.closest('[data-delo]'); if (b) DELA[b.dataset.delo](b); });
okno.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !delo('otmenit').disabled) { e.preventDefault(); DELA.otmenit(); } });
// На телефоне картинку можно сразу отправить; на айфоне и «Сохранить» открывает то же меню
delo('otpravit').hidden = IOS || !matchMedia('(hover: none)').matches || !navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
pokazatNabor();
