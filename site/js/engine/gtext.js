// Движок «Генератора текста». Работает в браузере и в Node, без сети и без внешнего ИИ.
import {
  IMENA,
  RAZBOR_SHABLONY,
  RAZBOR_TIPY,
  SHABLONY,
  SLOVA,
  TAB_GLAG,
  TAB_PRIL,
  TAB_SUSHCH,
  VIDY,
  ZAGOLOVKI,
  ZAVYAZKA,
} from './gtext-slova.js';

export { IMENA, RAZBOR_TIPY, VIDY };

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function forma(n, odin, dva, pyat) {
  const k = Math.abs(Math.trunc(n)) % 100;
  const m = k % 10;
  if (k >= 11 && k <= 19) return pyat;
  if (m === 1) return odin;
  if (m >= 2 && m <= 4) return dva;
  return pyat;
}

export function chisloProbel(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

/** Простой повторяемый генератор чисел по номеру партии (Mulberry32). */
export function sozdatGen(nomer = 1) {
  let a = (Math.trunc(Number(nomer)) || 1) >>> 0;
  if (a === 0) a = 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function peremeshat(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function vybrat(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function zaglavnaya(s) {
  if (!s) return s;
  return s[0].toUpperCase() + s.slice(1);
}

/** Собирает одно предложение по шаблону и таблицам форм слов. */
export function sostavitPredlozhenie(vid, shablon, rng) {
  if (vid === 'lat') {
    return { tekst: shablon, sushch: null, pril: null, glag: null, rod: null };
  }
  const sTab = TAB_SUSHCH[vid] || TAB_SUSHCH.delovoy;
  const pTab = TAB_PRIL[vid] || TAB_PRIL.delovoy;
  const gTab = TAB_GLAG[vid] || TAB_GLAG.delovoy;
  const sushch = vybrat(sTab, rng);
  const pril = vybrat(pTab, rng);
  const glag = vybrat(gTab, rng);
  const imya = vybrat(IMENA.filter((x) => /^(Игорь|Коля|Миша|Петя)$/.test(x)), rng); // глаголы в шаблонах мужского рода
  const rod = sushch.rod;
  const pForm = pril[rod];

  const tekst = shablon
    .replace(/\{Ai\}/g, pForm.i)
    .replace(/\{Ar\}/g, pForm.r)
    .replace(/\{Av\}/g, pForm.v)
    .replace(/\{At\}/g, pForm.t)
    .replace(/\{Ap\}/g, pForm.p)
    .replace(/\{Ni\}/g, sushch.i)
    .replace(/\{Nr\}/g, sushch.r)
    .replace(/\{Nv\}/g, sushch.v)
    .replace(/\{Nt\}/g, sushch.t)
    .replace(/\{Np\}/g, sushch.p)
    .replace(/\{Vp\}/g, glag[rod])
    .replace(/\{Im\}/g, imya);

  return { tekst: zaglavnaya(tekst), sushch, pril, glag, rod };
}

export function podschitat(tekst) {
  const chist = String(tekst || '').trim();
  const znaki = tekst.length;
  const znakiBez = tekst.replace(/\s+/g, '').length;
  const slova = chist ? chist.split(/\s+/).filter(Boolean).length : 0;
  const abzacy = chist ? chist.split(/\n{2,}/).filter((x) => x.trim()).length : 0;
  const predlozheniya = chist ? (chist.match(/[.!?]+(?=\s|$)/g) || []).length : 0;
  return { abzacy, predlozheniya, slova, znaki, znakiBez };
}

function korotkoeSlovo(len, vid, rng) {
  if (vid === 'lat') {
    const lat = {
      1: ['a', 'e', 'i'],
      2: ['ut', 'ad', 'in', 'et', 'ex'],
      3: ['sed', 'non', 'qui', 'est', 'sit', 'nec'],
      4: ['enim', 'amet', 'elit', 'quis', 'duis'],
      5: ['lorem', 'ipsum', 'dolor', 'culpa', 'velit', 'magna'],
      6: ['tempor', 'labore', 'noster', 'dolore'],
      7: ['aliquip', 'commodo', 'nostrud'],
      8: ['adipisci', 'voluptat', 'excepteu'],
    };
    if (lat[len]) return vybrat(lat[len], rng);
    return 'lorem'.padEnd(len, 'a').slice(0, len);
  }
  const vse = [...SLOVA.sushch, ...SLOVA.pril, ...SLOVA.glag];
  const podh = vse.filter((w) => w.length === len);
  if (podh.length) return vybrat(podh, rng);
  if (len === 1) return vybrat(['и', 'в', 'с', 'к', 'о'], rng);
  if (len === 2) return vybrat(['на', 'по', 'из', 'от', 'до', 'мы'], rng);
  return 'текст'.slice(0, len).padEnd(len, 'а');
}

function podobratHvost(ost, vid, rng) {
  if (ost <= 0) return '';
  if (ost === 1) return '.';
  if (ost === 2) return ' .';
  // Нужно ровно ost знаков, начиная с пробела и заканчивая точкой: длина слов + пробелы + точка = ost
  let slovaLen = ost - 2; // убираем ведущий пробел и завершающую точку
  const kuski = [];
  while (slovaLen > 0) {
    if (slovaLen <= 8) {
      kuski.push(korotkoeSlovo(slovaLen, vid, rng));
      slovaLen = 0;
    } else {
      const k = 3 + Math.floor(rng() * 5); // 3..7
      if (slovaLen - k - 1 <= 0) {
        kuski.push(korotkoeSlovo(slovaLen, vid, rng));
        slovaLen = 0;
      } else {
        kuski.push(korotkoeSlovo(k, vid, rng));
        slovaLen -= k + 1;
      }
    }
  }
  return ` ${kuski.join(' ')}.`;
}

function sobratPredlozheniya(vid, n, rng) {
  const shabl = SHABLONY[vid] || SHABLONY.delovoy;
  const out = [];
  let ochered = peremeshat(shabl, rng);
  let idx = 0;
  while (out.length < n) {
    if (idx >= ochered.length) {
      ochered = peremeshat(shabl, rng);
      idx = 0;
    }
    const s = sostavitPredlozhenie(vid, ochered[idx], rng).tekst;
    // Избегаем точного повтора подряд в пределах одного прохода
    if (out.length > 0 && out[out.length - 1] === s) {
      idx += 1;
      continue;
    }
    out.push(s);
    idx += 1;
  }
  return out;
}

function normalizovatNomer(n) {
  const v = Number(String(n ?? '1').trim().replace(/[\s\u00a0]/g, ''));
  if (!Number.isFinite(v) || v < 1) return 1;
  return Math.min(999999, Math.trunc(v));
}

export function ryba(opts = {}) {
  const vid = SHABLONY[opts.vid] ? opts.vid : 'delovoy';
  const rezhim = ['abzacy', 'predlozheniya', 'slova', 'znaki', 'znaki_bez'].includes(opts.rezhim) ? opts.rezhim : 'abzacy';
  const vidPodachi = ['tekst', 'zagolovok', 'spisok', 'html'].includes(opts.vidPodachi) ? opts.vidPodachi : 'tekst';
  const nomer = normalizovatNomer(opts.nomer);

  const rawSk = Number(String(opts.skolko ?? '3').trim().replace(/[\s\u00a0]/g, ''));
  if (!Number.isFinite(rawSk) || rawSk <= 0 || Math.trunc(rawSk) !== rawSk) {
    return { oshibka: 'Укажите целое положительное число.' };
  }
  const limity = { abzacy: 20, predlozheniya: 120, slova: 1000, znaki: 10000, znaki_bez: 10000 };
  if (rawSk > limity[rezhim]) {
    return { oshibka: `Слишком много. Укажите число не больше ${chisloProbel(limity[rezhim])}.` };
  }
  const skolko = rawSk;
  const rng = sozdatGen(nomer * 7919 + vid.length * 131 + rezhim.length * 17 + skolko);
  const zagolovok = vybrat(ZAGOLOVKI[vid] || ZAGOLOVKI.delovoy, rng);

  let abzacyArr = [];
  let tekst = '';

  if (rezhim === 'abzacy') {
    const shabl = SHABLONY[vid];
    let ochered = peremeshat(shabl, rng);
    let idx = 0;
    for (let i = 0; i < skolko; i += 1) {
      const razmer = 3 + (rng() > 0.5 ? 1 : 0);
      const ab = [];
      const uzhe = new Set();
      while (ab.length < razmer) {
        if (idx >= ochered.length) {
          ochered = peremeshat(shabl, rng);
          idx = 0;
        }
        const raw = ochered[idx];
        idx += 1;
        if (uzhe.has(raw)) continue;
        uzhe.add(raw);
        ab.push(sostavitPredlozhenie(vid, raw, rng).tekst);
      }
      abzacyArr.push(ab.join(' '));
    }
    tekst = abzacyArr.join('\n\n');
  } else if (rezhim === 'predlozheniya') {
    const preds = sobratPredlozheniya(vid, skolko, rng);
    for (let i = 0; i < preds.length; i += 4) {
      abzacyArr.push(preds.slice(i, i + 4).join(' '));
    }
    tekst = abzacyArr.join('\n\n');
  } else if (rezhim === 'slova') {
    const preds = sobratPredlozheniya(vid, Math.max(4, Math.ceil(skolko / 5) + 2), rng);
    const vseSlova = preds.join(' ').split(/\s+/).filter(Boolean);
    const vzyato = vseSlova.slice(0, skolko);
    if (vzyato.length > 0) {
      vzyato[0] = zaglavnaya(vzyato[0]);
      const posl = vzyato[vzyato.length - 1].replace(/[,:;]+$/, '');
      vzyato[vzyato.length - 1] = /[.!?]$/.test(posl) ? posl : `${posl}.`;
    }
    tekst = vzyato.join(' ');
    abzacyArr = [tekst];
  } else if (rezhim === 'znaki') {
    if (skolko <= 2) {
      tekst = skolko === 1 ? 'А' : 'Да';
    } else {
      const preds = sobratPredlozheniya(vid, Math.max(8, Math.ceil(skolko / 35) + 4), rng);
      let s = '';
      for (const p of preds) {
        const kand = s ? `${s} ${p}` : p;
        if (kand.length <= skolko) {
          s = kand;
        } else {
          break;
        }
      }
      const ost = skolko - s.length;
      if (ost > 0) {
        s += s ? podobratHvost(ost, vid, rng) : zaglavnaya(podobratHvost(ost + 1, vid, rng).trim());
      }
      if (s.length > skolko) s = s.slice(0, skolko);
      tekst = s;
    }
    abzacyArr = [tekst];
  } else {
    // znaki_bez: ровно skolko знаков без пробелов
    const preds = sobratPredlozheniya(vid, Math.max(8, Math.ceil(skolko / 30) + 4), rng);
    let s = '';
    let bezLen = 0;
    for (const p of preds) {
      const pBez = p.replace(/\s+/g, '').length;
      if (bezLen + pBez <= skolko) {
        s = s ? `${s} ${p}` : p;
        bezLen += pBez;
      } else {
        break;
      }
    }
    const ost = skolko - bezLen;
    if (ost > 0) {
      if (ost === 1) {
        s += s ? '.' : 'А';
      } else {
        let slovaLen = ost - 1;
        const kuski = [];
        while (slovaLen > 0) {
          if (slovaLen <= 8) {
            kuski.push(korotkoeSlovo(slovaLen, vid, rng));
            slovaLen = 0;
          } else {
            const k = 3 + Math.floor(rng() * 5);
            if (slovaLen - k <= 0) {
              kuski.push(korotkoeSlovo(slovaLen, vid, rng));
              slovaLen = 0;
            } else {
              kuski.push(korotkoeSlovo(k, vid, rng));
              slovaLen -= k;
            }
          }
        }
        const hvost = `${kuski.join(' ')}.`;
        s = s ? `${s} ${hvost}` : zaglavnaya(hvost);
      }
    }
    tekst = s;
    abzacyArr = [tekst];
  }

  let itogTekst = tekst;
  let itogHtml = '';
  if (vidPodachi === 'zagolovok') {
    itogTekst = `${zagolovok}\n\n${tekst}`;
    itogHtml = `<h2>${esc(zagolovok)}</h2>\n${abzacyArr.map((a) => `<p>${esc(a)}</p>`).join('\n')}`;
  } else if (vidPodachi === 'spisok') {
    const punkty = tekst.split(/\s*\n\n\s*/).filter(Boolean);
    itogTekst = punkty.map((x) => `• ${x}`).join('\n');
    itogHtml = `<ul>\n${punkty.map((x) => `  <li>${esc(x)}</li>`).join('\n')}\n</ul>`;
  } else if (vidPodachi === 'html') {
    const body = abzacyArr.map((a) => `<p>${esc(a)}</p>`).join('\n');
    itogTekst = `<h2>${zagolovok}</h2>\n${body}`;
    itogHtml = itogTekst;
  } else {
    itogHtml = abzacyArr.map((a) => `<p>${esc(a)}</p>`).join('\n');
  }

  return {
    oshibka: '',
    tekst: itogTekst,
    chistyyTekst: tekst,
    html: itogHtml,
    zagolovok,
    nomer,
    podschet: podschitat(tekst),
  };
}

/** Случайные слова с фильтрами по части речи, количеству, длине и первой букве. */
export function sluchaynyeSlova(opts = {}) {
  const chast = ['vse', 'sushch', 'pril', 'glag'].includes(opts.chast) ? opts.chast : 'vse';
  const nomer = normalizovatNomer(opts.nomer);
  const rawSk = Number(String(opts.skolko ?? '10').trim().replace(/[\s\u00a0]/g, ''));
  if (!Number.isFinite(rawSk) || rawSk < 1 || rawSk > 50 || Math.trunc(rawSk) !== rawSk) {
    return { oshibka: 'Укажите количество слов от 1 до 50.', slova: [] };
  }
  const minLen = opts.minLen ? Math.max(1, Math.trunc(Number(opts.minLen))) : 1;
  const maxLen = opts.maxLen ? Math.max(minLen, Math.trunc(Number(opts.maxLen))) : 40;
  const bukva = String(opts.bukva || '').trim().toLowerCase().slice(0, 1);

  let baza = [];
  if (chast === 'vse') baza = [...SLOVA.sushch, ...SLOVA.pril, ...SLOVA.glag];
  else baza = SLOVA[chast].slice();

  // Убираем дубли на случай пересечений
  const unik = [];
  const seen = new Set();
  for (const w of baza) {
    if (seen.has(w)) continue;
    if (w.length < minLen || w.length > maxLen) continue;
    if (bukva && w[0] !== bukva) continue;
    seen.add(w);
    unik.push(w);
  }

  if (!unik.length) {
    return { oshibka: 'По таким условиям слов не нашлось. Поменяйте длину или букву.', slova: [] };
  }
  const rng = sozdatGen(nomer * 65537 + rawSk * 37 + chast.length * 11);
  const vibor = peremeshat(unik, rng).slice(0, rawSk);
  return {
    oshibka: '',
    slova: vibor,
    vsegoPodhodit: unik.length,
    neHvatilo: vibor.length < rawSk,
    nomer,
  };
}

/** Завязка истории из 4 списков по 40 пунктов. */
export function zavyazka(opts = {}) {
  const nomer = normalizovatNomer(opts.nomer);
  const rng = sozdatGen(nomer * 4099 + 17);
  const pickIdx = (v, arr) => {
    const n = Number(v);
    if (v !== '' && v !== undefined && v !== null && Number.isInteger(n) && n >= 0 && n < arr.length) return n;
    return Math.floor(rng() * arr.length);
  };
  const ig = pickIdx(opts.geroy, ZAVYAZKA.geroy);
  const im = pickIdx(opts.mesto, ZAVYAZKA.mesto);
  const ip = pickIdx(opts.predmet, ZAVYAZKA.predmet);
  const io = pickIdx(opts.pomeha, ZAVYAZKA.pomeha);

  const geroy = ZAVYAZKA.geroy[ig];
  const mesto = ZAVYAZKA.mesto[im];
  const predmet = ZAVYAZKA.predmet[ip];
  const pomeha = ZAVYAZKA.pomeha[io];

  const tekst = `${zaglavnaya(geroy)} ${mesto}. Находка: ${predmet}. Но тут ${pomeha}.`;
  return {
    indeksy: { geroy: ig, mesto: im, predmet: ip, pomeha: io },
    geroy,
    mesto,
    predmet,
    pomeha,
    tekst,
    nomer,
  };
}

/** Предложение для разбора по членам: текст собирается из тех же частей, что и разбор. */
export function razborPredlozheniya(opts = {}) {
  const tip = ['vse', 'prostoe', 'odnorodnye', 'obrashchenie', 'slozhnoe'].includes(opts.tip) ? opts.tip : 'vse';
  const nomer = normalizovatNomer(opts.nomer);
  const rng = sozdatGen(nomer * 3571 + tip.length * 29);

  const baza = tip === 'vse' ? RAZBOR_SHABLONY : RAZBOR_SHABLONY.filter((x) => x.tip === tip);
  const element = vybrat(baza, rng);

  let predlozhenie = '';
  for (let i = 0; i < element.chasti.length; i += 1) {
    const c = element.chasti[i];
    predlozhenie += (i > 0 ? ' ' : '') + c.t + (c.punc || '');
  }

  const osnova = element.chasti
    .filter((c) => c.rol === 'podl' || c.rol === 'skaz')
    .map((c) => `${c.t} (${c.ch})`);

  const tipMap = Object.fromEntries(RAZBOR_TIPY);
  return {
    predlozhenie,
    tip: element.tip,
    tipNazv: tipMap[element.tip] || element.tip,
    chasti: element.chasti.map((c) => ({ ...c })),
    osnova,
    shema: element.shema,
    nomer,
  };
}

export function vseZavyazki() {
  return ZAVYAZKA;
}
