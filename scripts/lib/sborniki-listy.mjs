// Листы страниц «Фразеологизмы», «Загадки», «Пословицы»: карточки с картинками, списки по темам, задания с ответами.
import { VSE as FRAZ, TEMY as TEMY_FRAZ } from '../../site/js/engine/frazeologizmy.js';
import { VSE as POSL, TEMY as TEMY_POSL } from '../../site/js/engine/poslovicy.js';
import { VSE as ZAG, TEMY as TEMY_ZAG } from '../../site/js/engine/zagadki.js';
import { bezSlova, bol, sPropuskom } from '../../site/js/engine/sbornik.js';
import { listySbornika } from '../../site/js/engine/sbornik-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { VSE as SKOR, TEMY as TEMY_SKOR, VOZRAST } from '../../site/js/engine/skorogovorki.js';
import { P, rule, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { abzac as abz, f1, kartinka, naStole, razbit, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { TEKSTY, ZADANIYA_FRAZ } from './sborniki-teksty.mjs';
import { imya, krug, ramka, setka, testLista } from './zony-listy.mjs';

const abzac = (t, ...o) => abz(t.replace(/ – /g, '\u00a0– '), ...o);
const [KR, SIN] = ['#c2185b', '#1f5fae'];
const cvet = (c) => ` style="fill:${c}"`;
const krasnym = (s) => s.replaceAll('<text ', `<text style="fill:${KR}" `);
const poseredine = (s) => s.replaceAll('<text ', '<text style="text-anchor:middle" ');
const FONY = ['#eaf2fb', '#e9f6e6', '#fff6d6', '#fdecef', '#ebe6f5', '#fdeccf'];
const list = (l) => sheet(P, tekst(vSvg(l.filter((q) => q.t !== 'книжкой.рф'))));
/** Равномерная выборка: каждый раз одна и та же. */
const vyborka = (vse, n, ot = 0) => { const shag = vse.length / n; return Array.from({ length: Math.min(n, vse.length) }, (_, i) => vse[Math.floor(ot + i * Math.max(1, shag)) % vse.length]); };
const porcii = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));
/** Порядок правого столбика: вперемешку, но всегда одинаковый. */
const peremesh = (n) => { const shag = [7, 5, 11, 3].find((x) => n % x) ?? 1; return Array.from({ length: n }, (_, i) => (i * shag + 2) % n); };

export async function gotovit(papka) {
  if (!papka || papka === 'frazeologizmy') await zagruzit('frazeologizmy', FRAZ.filter((q) => q.r).map((q) => q.r));
  if (!papka || papka === 'poslovicy') await zagruzit('poslovicy', POSL.filter((q) => q.r).map((q) => q.r));
  if (!papka || papka === 'skorogovorki') await zagruzit('skorogovorki', SKOR.filter((q) => q.r).map((q) => q.r));
  if (!papka || papka === 'zagadki') await zagruzit('zagadki', ZAG.map((q) => q.r));
}

/* ---------- Общее ---------- */
/** Девять карточек на листе: картинка, крупная подпись, пояснение. */
const kartochki = (vse, verh, niz) => () => porcii(vse, 9).map((c) => sheet(P, setka(c.length, 3, [66, 92], 10.5, (i, x, y) => {
  const [a, w] = [54, 60]; if (!verh(c[i])) { let m = 5.4; let n = razbit(niz(c[i]), w, m); while (n.length * m * 1.22 > 27) { m -= 0.1; n = razbit(niz(c[i]), w, m); } return `${kartinka(c[i].r, f1(x + 6), f1(y + 3), a)}${n.map((t, j) => poseredine(text(t, f1(x + 33), f1(y + a + 10 + j * m * 1.22), f1(m), 'l'))).join('')}`; } let s = 5.6; let r = razbit(verh(c[i]), w, s); while (r.length > 2 || r.some((t) => t.length > 26)) { s -= 0.2; r = razbit(verh(c[i]), w, s); if (s < 4) break; }
  const y1 = y + a + 10; let m = 4.5; let n = razbit(niz(c[i]), w, m); while (n.length * m * 1.2 + r.length * 6.2 > 27.5) { m -= 0.1; n = razbit(niz(c[i]), w, m); }
  return `${kartinka(c[i].r, f1(x + (66 - a) / 2), f1(y + 3), a)}${r.map((t, j) => text(t, f1(x + 33), f1(y1 + j * 6.2), f1(s))).join('')}${n.map((t, j) => poseredine(text(t, f1(x + 33), f1(y1 + r.length * 6.2 - 0.2 + j * m * 1.2), f1(m), 'l'))).join('')}`;
})));
/** Соедини: слева текст или картинка, справа текст; strok пар на листе. */
const soedini = (pary, nazv, chto, { levo, pravo, h, x1, x2 }) => [false, true].map((otv) => { const p = peremesh(pary.length); const y = (i) => 44 + i * h; return sheet(P, `${zagolovok(otv ? `${nazv}: ответы` : nazv, otv ? '' : chto)}${imya(otv)}${pary.map((q, i) => `${levo(q, y(i), i)}<circle cx="${x1}" cy="${f1(y(i) + h / 2 - 2)}" r="1.300" fill="#222"/>${pravo(pary[p[i]], y(i))}<circle cx="${x2}" cy="${f1(y(i) + h / 2 - 2)}" r="1.300" fill="#222"/>${otv ? `<path d="M${x1 + 1.6} ${f1(y(i) + h / 2 - 2)}L${x2 - 1.6} ${f1(y(p.indexOf(i)) + h / 2 - 2)}" stroke="${KR}" stroke-width=".6"/>` : ''}`).join('')}`); });
const vBloke = (t, x, y, w, h, size, cls) => { let s = size; let r = razbit(t.replace(/ – /g, '\u00a0– '), w, s); while (r.length * s * 1.25 > h || r.some((q) => q.length * s * 0.5 > w * 1.25)) { s -= 0.1; r = razbit(t.replace(/ – /g, '\u00a0– '), w, s); if (s < 3.6) break; } const y0 = y + (h - r.length * s * 1.25) / 2 + s * 0.95; return r.map((q, i) => text(q, x, f1(y0 + i * s * 1.25), f1(s), cls)).join(''); };
/** Строки с пропуском, в который нужно вписать конец. */
const dopishi = (vse, na, nazv, chto, kuski, podskazka) => porcii(vse, na).flatMap((c, l) => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? `${nazv}: ответы` : nazv, otv ? '' : chto)}${imya(otv)}${c.map((q, i) => { const y = 52 + i * (232 / na); const [a, b] = kuski(q); const s = Math.min(6.2, (6.2 * 88) / shirina(a, 6.2)); const x = f1(27 + shirina(a, s)); const p = podskazka?.(q); const xp = 136; return `${krug(l * na + i + 1, 17, y - 1.8, 4.4)}${text(a, 25, y, f1(s), 'l')}${otv ? krasnym(vpisat(b, x, y, f1(s), 197 - x, 'b l')) : rule(x, p ? 132 : 197, f1(y + 1))}${p ? vpisat(p, xp, y, 4.4, 61, 's l') : ''}`; }).join('')}`)));

/* ================= Фразеологизмы ================= */
const slovar = (vse, nazv) => () => listySbornika('fraz', vse, nazv).map(list);
const poKlassu = (k) => FRAZ.filter((q) => q.k === k);
/** Пары, в которых смыслы не близки: иначе ответов было бы два. */
const neBlizkie = (vse, n) => { const out = []; for (const q of vse) if (out.length < n && !out.some((x) => x.s === q.s || x.g?.some((g) => q.g?.includes(g)))) out.push(q); return out; };
const soediniFraz = (k) => () => soedini(neBlizkie(vyborka(poKlassu(k), poKlassu(k).length, k * 7), 12), `Фразеологизмы: соедини, ${k} класс`, 'Проведи линию от выражения к его значению', { h: 19.6, x1: 88, x2: 112, levo: (q, y) => vBloke(bol(q.f), 13, y, 70, 15.6, 5.8, 'b l'), pravo: (q, y) => vBloke(q.z, 117, y, 80, 15.6, 5, 'l') });
const zamenaFraz = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Замени одним словом: ответы' : 'Замени выражение одним словом', otv ? 'Подойдут и другие близкие слова' : 'Найди фразеологизм и запиши, каким словом его можно заменить')}${imya(otv)}${ZADANIYA_FRAZ.zamena.map((q, i) => { const y = 50 + i * 23; return `${krug(i + 1, 17, y - 1.8, 4.6)}${vpisat(q.t, 26, y, 6.2, 170, 'l')}${otv ? krasnym(text(q.o, 26, f1(y + 10), 6, 'b l')) : rule(26, 120, f1(y + 11.4))}`; }).join('')}`));
const naytiFraz = () => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? 'Найди фразеологизм: ответы' : 'Найди фразеологизм', otv ? '' : 'Подчеркни выражение, которое нельзя понимать буквально')}${imya(otv)}${ZADANIYA_FRAZ.nayti.map((q, i) => { const y = 49 + i * 23.4; const [t, n] = abzac(q.t, 26, y, 170, 5.4, 6.8); return `${krug(i + 1, 17, y - 1.6, 4.6)}${t}${otv ? krasnym(text(bol(q.o), 26, f1(n - 0.6), 4.9, 'b l')) : ''}`; }).join('')}`));
const narisuyFraz = () => [sheet(P, `${zagolovok('Нарисуй фразеологизм', 'Слева – как звучит, справа – что значит на самом деле')}${imya(false)}${[0, 1].map((n) => { const y = 46 + n * 104; return `${text('Выражение', 14, y, 5, 'b l')}${rule(44, 196, f1(y + 0.8))}${['Если понять буквально', 'Что это значит'].map((t, i) => `<rect x="${12 + i * 95}" y="${y + 6}" width="91" height="74" rx="3" fill="none" stroke="#222" stroke-width=".5"/>${text(t, f1(57.5 + i * 95), f1(y + 86), 4.6, 's')}`).join('')}${rule(12, 198, f1(y + 95))}`; }).join('')}${ramka(12, 256, 186, 26, '#fff6d6')}${abzac('Что выбрать: белая ворона, как белка в колесе, сесть в калошу, вешать лапшу на уши, медвежья услуга, считать ворон, на седьмом небе, купить кота в мешке.', 17, 264.6, 176, 5, 6.6)[0]}`)];
const obyasniFraz = () => porcii(vyborka(FRAZ.filter((q) => q.k < 4), 10, 4), 5).map((c, l) => sheet(P, `${zagolovok(`Объясни фразеологизм, лист ${l + 1}`, 'Напиши, что он значит, и придумай своё предложение')}${imya(false)}${c.map((q, i) => { const y = 50 + i * 47; return `${krug(i + 1, 17, y - 2, 4.8)}${text(bol(q.f), 26, y, 7, 'b l')}${text('Значит:', 26, f1(y + 10), 4.6, 's l')}${rule(45, 196, f1(y + 10.8))}${text('Моё предложение:', 26, f1(y + 21), 4.6, 's l')}${rule(66, 196, f1(y + 21.8))}${rule(26, 196, f1(y + 32.6))}`; }).join('')}`));
const testFraz = () => { const v = neBlizkie(vyborka(FRAZ.filter((q) => q.k < 4), 90, 1), 45).filter((_, i) => i % 3 === 0).slice(0, 9); return testLista(v.map((q, i) => { const net = [v[(i + 4) % v.length], v[(i + 7) % v.length]]; return { v: `Что значит «${q.f}»?`, da: q.z, net: net.map((x) => x.z), p: '' }; }), 'Фразеологизмы: тест', 'Отметь один верный ответ'); };

/* ================= Загадки ================= */
const temaZ = (i) => ZAG.filter((q) => q.t === i);
/** Пять карточек на листе: слева загадка, справа отгадка. Сложить по серой линии, и отгадка окажется сзади. */
const skladnye = (vse) => () => { const na = 5; const h = 56; return porcii(vse, na).map((c) => sheet(P, `${Array.from({ length: c.length + 1 }, (_, i) => `<path class="cut" d="M8 ${f1(8 + i * h)}H202"/>`).join('')}<path d="M105 8V${f1(8 + c.length * h)}" stroke="#bbb" stroke-width=".4"/>${c.map((q, i) => { const y = 8 + i * h; const r = q.z; const s = f1(Math.min(6.4, ...r.map((t) => (6.4 * 85) / shirina(t, 6.4)))); const y0 = y + (h - r.length * 9) / 2 + 6.4; return `${r.map((t, j) => text(t, 14, f1(y0 + j * 9), s, 'l')).join('')}${kartinka(q.r, 132, f1(y + 3), 42)}${vpisat(bol(q.o), 153, f1(y + 51.6), 6, 80)}`; }).join('')}`)); };
const soediniZ = (u) => () => { const v = vyborka(ZAG.filter((q) => (u === 1 ? q.u === 1 : q.u > 1) && q.z.length === 2), 7, u * 5); return soedini(v, u === 1 ? 'Соедини загадку с отгадкой' : 'Соедини загадку с отгадкой: посложнее', 'Прочитай и проведи линию к картинке', { h: 34, x1: 118, x2: 146, levo: (q, y, i) => `${krug(i + 1, 16, y + 15, 4.6)}${q.z.map((t, j) => vpisat(t, 25, f1(y + 13 + j * 8.6), 6.2, 90, 'l')).join('')}`, pravo: (q, y) => kartinka(q.r, 154, f1(y), 30) }); };
const narisuyZ = () => [[0, 'Нарисуй отгадку'], [6, 'Нарисуй отгадку, лист 2']].map(([ot, n]) => { const v = vyborka(ZAG.filter((q) => q.u === 1 && [0, 2, 7, 8, 9, 10, 12, 16, 17].includes(q.t) && q.z.length === 2), 12, 3).slice(ot, ot + 6); return sheet(P, `${zagolovok(n, 'Прочитай загадку и нарисуй ответ в рамке')}${v.map((q, i) => { const [x, y] = [12 + (i % 2) * 95, 33 + Math.floor(i / 2) * 84]; return `${q.z.map((t, j) => vpisat(t, x + 1, f1(y + 5 + j * 7), 5.2, 89, 'l')).join('')}<rect x="${x}" y="${f1(y + 16)}" width="91" height="62" rx="3" fill="none" stroke="#222" stroke-width=".5"/>`; }).join('')}`); });
const zapishiZ = () => { const v = vyborka(ZAG.filter((q) => q.z.length === 2), 24, 2); return porcii(v, 12).flatMap((c, l) => [false, true].map((otv) => sheet(P, `${zagolovok(otv ? `Отгадай и запиши: ответы, лист ${l + 1}` : `Отгадай и запиши, лист ${l + 1}`, otv ? '' : 'Впиши отгадку. Как она пишется, проверь по словарю')}${imya(otv)}${c.map((q, i) => { const y = 47 + i * 20; return `${krug(i + 1, 16, y + 2, 4.6)}${q.z.map((t, j) => vpisat(t, 25, f1(y + j * 7.6), 5.8, 105, 'l')).join('')}${otv ? krasnym(text(bol(q.o), 142, f1(y + 5), 6.4, 'b l')) : rule(140, 197, f1(y + 7.6))}`; }).join('')}`))); };

/* ================= Пословицы ================= */
const temaP = (i) => POSL.filter((q) => q.t === i);
const plakatP = (i) => () => { const vse = temaP(i); const listov = Math.ceil(vse.length / 9); return porcii(vse, 9).map((c, l) => sheet(P, `${zagolovok(`Пословицы и поговорки ${TEMY_POSL[i][2]}${listov > 1 ? `, лист ${l + 1}` : ''}`)}${c.map((q, n) => { const y = 25 + n * 28.8; return `${ramka(12, y, 186, 27, FONY[n % FONY.length])}${q.r ? `<rect x="15.400" y="${f1(y + 1.900)}" width="23.200" height="23.200" rx="1.6" fill="#fff"/>${kartinka(q.r, 16, f1(y + 2.5), 22)}` : krug(l * 9 + n + 1, 27, y + 13.5, 7)}${(() => { const a = abzac(q.p, 44, y + 9.4, 150, 6.2, 7.2, 'b l'); return `${a[0]}${abzac(q.o, 44, a[1] + 0.4, 150, 4.7, 5.6)[0]}`; })()}`; }).join('')}`)); };
const soberiP = () => { const v = vyborka(POSL.filter((q) => q.n && q.n[1].length > 8 && q.k < 4), 24, 1); return [...porcii(v, 12).map((c, l) => { const p = peremesh(c.length); return sheet(P, `${zagolovok(`Собери пословицу, лист ${l + 1}`, 'Разрежь по пунктиру, перемешай и найди пары')}${Array.from({ length: 13 }, (_, i) => `<path class="cut" d="M10 ${f1(33 + i * 20.6)}H200"/>`).join('')}<path class="cut" d="M105 33V280.200M10 33V280.200M200 33V280.200"/>${c.map((q, i) => `${vBloke(q.n[0], 15, 33 + i * 20.6, 85, 20.6, 6.4, 'b l')}${vBloke(c[p[i]].n[1], 110, 33 + i * 20.6, 85, 20.6, 6.4, 'l')}`).join('')}`); }), sheet(P, `${zagolovok('Собери пословицу: ответы')}${v.map((q, i) => vpisat(`${i + 1}. ${q.p}`, 14, f1(34 + i * 10.4), 5.6, 182, 'l')).join('')}`)]; };
const zakonchiP = (k, nazv) => () => dopishi(vyborka(POSL.filter((q) => q.n && (k === 1 ? q.k < 3 : q.k === k) && q.n.every((t) => t.length < 34)), 28, k), 14, `Закончи пословицу, ${nazv}`, 'Вспомни и впиши конец', (q) => q.n);
const obyasniP = () => porcii(vyborka(POSL.filter((q) => q.k > 1 && q.k < 4), 8, 6), 4).map((c, l) => sheet(P, `${zagolovok(`Объясни пословицу, лист ${l + 1}`, 'Что она значит? Когда так говорят?')}${imya(false)}${c.map((q, i) => { const y = 50 + i * 59; return `${krug(i + 1, 17, y - 2, 4.8)}${vpisat(q.p, 26, y, 6.8, 170, 'b l')}${text('Как я понимаю:', 26, f1(y + 11), 4.6, 's l')}${rule(60, 196, f1(y + 11.8))}${rule(26, 196, f1(y + 22.6))}${text('Случай из жизни:', 26, f1(y + 33), 4.6, 's l')}${rule(63, 196, f1(y + 33.8))}${rule(26, 196, f1(y + 44.6))}`; }).join('')}`));
const rasskazP = () => [
  sheet(P, `${zagolovok('Рассказ по пословице', 'План на одну страницу')}${imya(false)}${(() => { let y = 47; return [['Моя пословица', 1], ['Что она значит', 2], ['Герой и место: кто и где', 2], ['Что случилось', 4], ['Как поступил герой', 4], ['Чем всё закончилось', 3], ['Проверяю: видно ли из рассказа, что пословица права', 1]].map(([t, k]) => { const s = `${text(t, 14, f1(y), 5, 'b l', cvet(SIN))}${Array.from({ length: k }, (_, i) => rule(14, 196, f1(y + 9.6 + i * 9.6))).join('')}`; y += 11.8 + k * 9.6; return s; }).join(''); })()}`),
  ...porcii(TEKSTY.posl.rasskazy, 2).map((c, l) => sheet(P, `${zagolovok(`Рассказ по пословице: образцы, лист ${l + 1}`, 'Прочитай, найди начало, событие и конец. Свой рассказ придумай сам')}${(() => { let y = 38; return c.map((q) => { const a = abzac(q.t, 18, y + 24, 174, 5.4, 7.6); const h = a[1] - y + 2; const s = `${ramka(12, y, 186, h, FONY[l * 2])}${text(q.n, 18, f1(y + 9), 6.4, 'b l')}${vpisat(`${q.k}. Пословица: «${q.p}»`, 18, f1(y + 16), 4.8, 174, 's l')}${a[0]}`; y += h + 8; return s; }).join(''); })()}`)),
];
const testP = () => { const v = vyborka(POSL.filter((q) => q.k < 4 && q.o.length < 66), 48, 2).reduce((r, q) => (r.length < 9 && !r.some((x) => x.t === q.t) ? [...r, q] : r), []); return testLista(v.map((q, i) => ({ v: q.p, da: q.o.replace(/\.$/, ''), net: [v[(i + 4) % v.length], v[(i + 7) % v.length]].map((x) => x.o.replace(/\.$/, '')), p: '' })), 'Пословицы: тест', 'Отметь, что значит пословица'); };

/* ================= Скороговорки ================= */
const poZvuku = (i) => SKOR.filter((q) => q.t === i);
const spisokS = (vse, nazv) => () => listySbornika('skor', vse, nazv).map(list);
const stupeni = () => [sheet(P, `${zagolovok('Как говорить скороговорку', 'Поднимайся по ступенькам. На каждой повтори три раза')}${[['Прочитай молча', 'Всё ли понятно? Спроси про трудное слово.'], ['Скажи по слогам', 'Медленно, широко открывая рот.'], ['Скажи шёпотом', 'Шёпотом, но чтобы слышали в другом углу комнаты.'], ['Скажи вслух', 'Спокойно, как обычную фразу.'], ['Скажи с настроением', 'Весело, сердито, удивлённо, как робот.'], ['Скажи быстро', 'Три раза подряд. Сбился – шаг вниз.']].map(([a, b], i) => { const y = 226 - i * 38; const x = 12 + i * 11; return `${ramka(x, y, 198 - x, 34, FONY[i])}${krug(i + 1, x + 13, y + 17, 8)}${text(a, x + 27, f1(y + 15), 8, 'b l')}${vpisat(b, x + 27, f1(y + 25), 5.2, 198 - x - 32, 'l')}`; }).join('')}`)];
const zvukS = () => porcii(vyborka(SKOR.filter((q) => q.t && q.k === 3), 16, 1), 8).map((c, l) => sheet(P, `${zagolovok(`Найди звук, лист ${l + 1}`, 'Подчеркни буквы, которые повторяются чаще всего. Потом скажи быстро')}${imya(false)}${c.map((q, i) => { const y = 50 + i * 28.6; return `${krug(i + 1, 17, y - 1.8, 4.8)}${abzac(q.s, 27, y, 168, 7, 9)[0]}`; }).join('')}`));
const svoyaS = () => [sheet(P, `${zagolovok('Сочиняю скороговорку', 'Выбери звук и собери слова, где он есть')}${imya(false)}${[['Мой звук', 1], ['Кто? (животное или имя)', 2], ['Какой?', 2], ['Что делает?', 2], ['Где? С чем?', 2], ['Моя скороговорка', 4]].reduce(([s, y], [t, k]) => [`${s}${text(t, 14, f1(y), 5.2, 'b l', cvet(SIN))}${Array.from({ length: k }, (_, i) => rule(14, 196, f1(y + 10.4 + i * 10.4))).join('')}`, y + 13 + k * 10.4], ['', 49])[0]}${text('Образец: Щенок ищет щётку. Жук жужжит на жёлуде.', 14, 277, 5, 's l')}`)];

/* ================= Наборы ================= */
const LISTY = {
  frazeologizmy: [
    { id: 'frazeologizmy-kartinki', r: 'listy', n: 'Фразеологизмы в картинках', alt: 'муха и слон, кот с платком, белая ворона, черепаха с рюкзаком', t: `${FRAZ.filter((q) => q.r).length} карточек с картинками и значением`, listy: kartochki(FRAZ.filter((q) => q.r), (q) => bol(q.f), (q) => `${bol(q.z)}.`) },
    { id: 'frazeologizmy-slovar', r: 'listy', n: 'Словарик фразеологизмов', alt: 'выражения, значения и примеры списком', t: `Словарик: все ${FRAZ.length} с примерами`, listy: slovar([...FRAZ].sort((a, b) => a.t - b.t), 'Словарик фразеологизмов') },
    ...[2, 3, 4].map((k) => ({ id: `frazeologizmy-${k}-klass`, r: 'listy', n: `Фразеологизмы, ${k} класс`, alt: 'список с объяснением и предложением', t: `${k} класс: ${poKlassu(k).length} фразеологизмов с объяснением`, listy: slovar(poKlassu(k), `Фразеологизмы, ${k} класс`) })),
    ...[2, 3, 4].map((k) => ({ id: `frazeologizmy-soedini-${k}`, r: 'zadaniya', n: `Соедини фразеологизм и значение, ${k} класс`, alt: 'два столбика, которые нужно соединить линиями', t: `${k} класс: соедини с объяснением, с ответами`, listy: soediniFraz(k) })),
    { id: 'frazeologizmy-vstav', r: 'zadaniya', n: 'Вставь слово во фразеологизм', alt: 'двадцать восемь выражений без последнего слова', t: 'Вставь пропущенное слово, с ответами', listy: () => dopishi(vyborka(sPropuskom(FRAZ).filter((q) => q.k < 4), 28, 3), 14, 'Вставь пропущенное слово', 'Вспомни выражение и впиши последнее слово. Справа подсказка', (q) => bezSlova(q.f).map((t, i) => (i ? t : bol(t))), (q) => q.z) },
    { id: 'frazeologizmy-zameni', r: 'zadaniya', n: 'Замени фразеологизм одним словом', alt: 'десять предложений и строки для ответа', t: 'Замени выражение одним словом, с ответами', listy: zamenaFraz },
    { id: 'frazeologizmy-nayti', r: 'zadaniya', n: 'Найди фразеологизм в тексте', alt: 'десять коротких текстов', t: 'Найди и подчеркни в тексте, с ответами', listy: naytiFraz },
    { id: 'frazeologizmy-narisuy', r: 'zadaniya', n: 'Нарисуй фразеологизм', alt: 'две рамки: как звучит и что значит', t: 'Нарисуй: буквально и на самом деле', listy: narisuyFraz },
    { id: 'frazeologizmy-obyasni', r: 'zadaniya', n: 'Объясни фразеологизм и составь предложение', alt: 'десять выражений и строки', t: 'Объясни и составь предложение', listy: obyasniFraz },
    { id: 'frazeologizmy-test', r: 'zadaniya', n: 'Тест «Фразеологизмы»', alt: 'двенадцать вопросов, три варианта ответа', t: 'Тест: 12 вопросов с ответами', listy: testFraz },
  ],
  zagadki: [
    ...TEMY_ZAG.map(([k, n, pro], i) => ({ id: `zagadki-${k}`, r: 'listy', n: `Загадки про ${pro}`, alt: `карточки: загадка и отгадка-картинка, ${temaZ(i).slice(0, 3).map((q) => q.o).join(', ')}`, t: `${n}: ${temaZ(i).length} ${temaZ(i).length > 4 ? 'загадок' : 'загадки'}`, listy: skladnye(temaZ(i)) })),
    { id: 'zagadki-soedini', r: 'zadaniya', n: 'Соедини загадку с отгадкой', alt: 'семь загадок слева и семь картинок справа', t: 'Соедини с картинкой: простые, с ответами', listy: soediniZ(1) },
    { id: 'zagadki-soedini-2', r: 'zadaniya', n: 'Соедини загадку с отгадкой, посложнее', alt: 'семь загадок потруднее и картинки', t: 'Соедини с картинкой: посложнее, с ответами', listy: soediniZ(2) },
    { id: 'zagadki-narisuy', r: 'zadaniya', n: 'Нарисуй отгадку', alt: 'шесть загадок и рамки для рисунков', t: 'Нарисуй отгадку: 12 загадок', listy: narisuyZ },
    { id: 'zagadki-zapishi', r: 'zadaniya', n: 'Отгадай загадку и запиши ответ', alt: 'двенадцать загадок и строки для ответа', t: 'Школьникам: впиши отгадку, с ответами', listy: zapishiZ },
  ],
  poslovicy: [
    { id: 'poslovicy-kartinki', r: 'listy', n: 'Пословицы в картинках', alt: 'рыбак у пруда, кузнец, муравей, каравай', t: `${POSL.filter((q) => q.r).length} карточек с картинками и смыслом`, listy: kartochki(POSL.filter((q) => q.r), (q) => q.p, (q) => q.o) },
    ...TEMY_POSL.map(([k, , o], i) => ({ id: `poslovicy-${k}`, r: 'listy', n: `Пословицы и поговорки ${o}`, alt: `список с объяснением: ${temaP(i)[0].p.replace(/[.!]$/, '').toLowerCase()}`, t: `${bol(o)}: ${temaP(i).length} ${[8, 10, 15, 20, 25].includes(temaP(i).length) ? 'пословиц' : 'пословиц'}`, listy: plakatP(i) })),
    { id: 'poslovicy-soberi', r: 'zadaniya', n: 'Собери пословицу из двух половинок', alt: 'начала и концы пословиц, чтобы разрезать', t: 'Вырежи и собери: 24 пословицы, с ответами', listy: soberiP },
    ...[[1, '1–2 класс'], [3, '3 класс'], [4, '4 класс']].map(([k, n]) => ({ id: `poslovicy-zakonchi-${k}`, r: 'zadaniya', n: `Закончи пословицу, ${n}`, alt: 'начала пословиц и строки для ответа', t: `${n}: закончи пословицу, с ответами`, listy: zakonchiP(k, n) })),
    { id: 'poslovicy-obyasni', r: 'zadaniya', n: 'Объясни пословицу своими словами', alt: 'восемь пословиц и строки', t: 'Объясни смысл и вспомни случай', listy: obyasniP },
    { id: 'poslovicy-rasskaz', r: 'zadaniya', n: 'Рассказ по пословице: план и образцы', alt: 'план со строками и четыре готовых рассказа', t: 'Рассказ по пословице: план и 4 образца', listy: rasskazP },
    { id: 'poslovicy-test', r: 'zadaniya', n: 'Тест «Пословицы»', alt: 'вопросы о смысле пословиц, три варианта ответа', t: 'Тест: что значит пословица, с ответами', listy: testP },
  ],
  skorogovorki: [
    { id: 'skorogovorki-kartinki', r: 'listy', n: 'Скороговорки в картинках', alt: 'кораллы и кларнет, рак в реке, кукушка в капюшоне, корабли', t: `${SKOR.filter((q) => q.r).length} карточек с картинками`, listy: kartochki(SKOR.filter((q) => q.r), () => '', (q) => q.s) },
    { id: 'skorogovorki-izvestnye', r: 'listy', n: 'Известные и народные скороговорки', alt: 'Карл у Клары, Шла Саша по шоссе, От топота копыт и другие', t: `Известные и народные: ${poZvuku(0).length}`, listy: spisokS(poZvuku(0), 'Известные и народные скороговорки') },
    { id: 'skorogovorki-dikciya', r: 'listy', n: 'Скороговорки для дикции', alt: 'трудные фразы для взрослых и старших школьников', t: 'Взрослым: для дикции', listy: spisokS(SKOR.filter((q) => q.k === 5 || (q.k === 4 && !q.t)), 'Скороговорки для дикции') },
    { id: 'skorogovorki-stupeni', r: 'listy', n: 'Плакат «Как говорить скороговорку»', alt: 'шесть ступенек: от чтения молча до быстрой речи', t: 'Плакат: шесть ступенек', listy: stupeni },
    ...TEMY_SKOR.slice(1).map(([k, n], i) => ({ id: `skorogovorki-${k}`, r: 'zvuki', n: `Скороговорки на ${n.includes(' и ') ? 'звуки' : 'звук'} ${n}`, alt: `список от простых к трудным: ${poZvuku(i + 1)[0].s.replace(/\.$/, '')}`, t: `${n.includes(' и ') ? 'Звуки' : 'Звук'} ${n}: ${poZvuku(i + 1).length}`, listy: spisokS(poZvuku(i + 1), `Скороговорки на ${n.includes(' и ') ? 'звуки' : 'звук'} ${n}`) })),
    { id: 'skorogovorki-nayti-zvuk', r: 'zadaniya', n: 'Найди звук в скороговорке', alt: 'шестнадцать скороговорок, где нужно подчеркнуть буквы', t: 'Найди и подчеркни: какой звук повторяется', listy: zvukS },
    { id: 'skorogovorki-sochini', r: 'zadaniya', n: 'Сочини скороговорку', alt: 'план со строками: звук, кто, какой, что делает', t: 'Сочини свою: план по шагам', listy: svoyaS },
  ],
};
for (const [papka, vse] of Object.entries(LISTY)) if (new Set(vse.map((q) => q.id)).size !== vse.length) throw new Error(`повтор в ${papka}`);

/* ---------- Главные картинки и карточки ---------- */
const naKarte = (r, podpis, nazvanie) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(r, 31, 13, 58)}${vpisat(podpis, 60, 80, 8, 92, 'l').replace('<text ', '<text style="text-anchor:middle" ')}${vpisat(nazvanie, 60, 100, 13, 92)}</svg>`;
const VIT = {
  frazeologizmy: ['frazeologizmy-soedini-3', 'frazeologizmy-2-klass', 'frazeologizmy-kartinki', naKarte('belaya-vorona', 'белая ворона', 'Фразеологизмы')],
  zagadki: ['zagadki-narisuy', 'zagadki-lesnye-zveri', 'zagadki-soedini', naKarte('sova', 'два круглых глаза – два окна', 'Загадки')],
  poslovicy: ['poslovicy-soberi', 'poslovicy-druzhba', 'poslovicy-kartinki', naKarte('p1', 'без труда не вынешь…', 'Пословицы')],
  skorogovorki: ['skorogovorki-stupeni', 'skorogovorki-izvestnye', 'skorogovorki-kartinki', naKarte('korally', 'Карл у Клары украл…', 'Скороговорки')],
};
export const NABORY_LISTOV = Object.fromEntries(Object.entries(LISTY).map(([papka, vse]) => {
  const [sleva, sprava, seredina, svgKarty] = VIT[papka]; const p1 = (id) => vse.find((q) => q.id === id).listy()[0];
  return [papka, { LISTY: vse, svgKarty, svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, p1(sprava))}${naStole(104, 192, 188, -6, p1(sleva))}${naStole(272, 186, 222, 1, p1(seredina))}${karandash(18, 330, -14, '#2f7d4f')}`) }];
}));
export { TEMY_FRAZ, VOZRAST };
