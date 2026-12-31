// Движок расчёта обоев, краски, плитки, ламината и плинтуса + SVG развёртка стен.
import { chislo, chislom, esc, okrugl } from './schet.js';

const fmt = (n, k = 2) => okrugl(n, k);

/** Разбор положительного числа (или 0, если razreshitNol). */
export function razobrat(val, razreshitNol = false) {
  const s = String(val ?? '').trim();
  if (!s) return null;
  const q = chislo(s);
  if (!q) return null;
  const n = chislom(q);
  if (!Number.isFinite(n)) return null;
  if (razreshitNol ? n < 0 : n <= 0) return null;
  return n;
}

/** Разбор списка длин стен через пробел, точку с запятой или запятую с пробелом. */
export function razobratSteny(text) {
  const raw = String(text ?? '').trim().replace(/;/g, ' ').replace(/,(?=\s|$)/g, ' ');
  if (!raw) return { steny: [], oshibka: 'Впишите длины стен через пробел, например: 4 3 4 3.' };
  const parts = raw.split(/\s+/).filter(Boolean);
  const steny = [];
  for (const p of parts) {
    const n = razobrat(p, false);
    if (n === null || n > 100) {
      return { steny: [], oshibka: `Непонятная длина стены «${p}». Впишите положительное число в метрах (до 100).` };
    }
    steny.push(n);
  }
  if (steny.length < 1) return { steny: [], oshibka: 'Нужна хотя бы одна стена.' };
  return { steny, oshibka: '' };
}

/** Расчёт обоев по полосам (основной способ) и для сравнения по площади. */
export function calcOboi(opts = {}) {
  const rezhim = opts.rezhim === 'steny' ? 'steny' : 'komnata';
  let steny = [];
  if (rezhim === 'steny') {
    const r = razobratSteny(opts.stenyText ?? '');
    if (r.oshibka) return { oshibka: r.oshibka };
    steny = r.steny;
  } else {
    const dlina = razobrat(opts.dlina);
    const shirina = razobrat(opts.shirina);
    if (dlina === null || shirina === null) {
      return { oshibka: 'Впишите длину и ширину комнаты больше нуля (дробную часть – через запятую).' };
    }
    if (dlina > 100 || shirina > 100) {
      return { oshibka: 'Размер комнаты больше 100 м выглядит нереальным. Проверьте единицы – нужны метры.' };
    }
    steny = [dlina, shirina, dlina, shirina];
  }

  const vysota = razobrat(opts.vysota);
  if (vysota === null) return { oshibka: 'Впишите высоту потолка в метрах (например, 2,7).' };
  if (vysota > 12) return { oshibka: 'Высота больше 12 м – проверьте, что ввели метры, а не сантиметры.' };

  const shirinaRul = razobrat(opts.shirinaRul);
  const dlinaRul = razobrat(opts.dlinaRul);
  if (shirinaRul === null || dlinaRul === null) {
    return { oshibka: 'Впишите ширину и длину рулона больше нуля.' };
  }
  if (shirinaRul > 5 || dlinaRul > 200) {
    return { oshibka: 'Проверьте размеры рулона: ширину и длину указывают в метрах (например, 0,53 и 10).' };
  }

  const zapasCm = opts.zapasCm === '' || opts.zapasCm == null ? 0 : razobrat(opts.zapasCm, true);
  if (zapasCm === null || zapasCm > 100) {
    return { oshibka: 'Запас на подрезку укажите в сантиметрах от 0 до 100.' };
  }

  const rapportCm = opts.rapportCm === '' || opts.rapportCm == null ? 0 : razobrat(opts.rapportCm, true);
  if (rapportCm === null || rapportCm > 200) {
    return { oshibka: 'Повтор рисунка (раппорт) укажите в сантиметрах от 0 до 200.' };
  }

  const sovm = opts.sovm === 'pryamoy' || opts.sovm === 'sdvig' ? opts.sovm : 'bez';
  const oknaSht = razobrat(opts.oknaSht ?? 0, true);
  const oknoW = razobrat(opts.oknoW ?? 0, true);
  const oknoH = razobrat(opts.oknoH ?? 0, true);
  const dveriSht = razobrat(opts.dveriSht ?? 0, true);
  const dverW = razobrat(opts.dverW ?? 0, true);
  const dverH = razobrat(opts.dverH ?? 0, true);
  if ([oknaSht, oknoW, oknoH, dveriSht, dverW, dverH].some((x) => x === null)) {
    return { oshibka: 'Размеры окон и дверей должны быть числами от нуля.' };
  }
  if ((oknaSht > 0 && oknoH > vysota) || (dveriSht > 0 && dverH > vysota)) {
    return { oshibka: 'Высота окна или двери не может быть больше высоты стены.' };
  }

  const perimetr = steny.reduce((a, b) => a + b, 0);
  const shirinaProemov = oknaSht * oknoW + dveriSht * dverW;
  if (shirinaProemov >= perimetr) {
    return { oshibka: 'Суммарная ширина окон и дверей не может быть больше или равна периметру комнаты.' };
  }

  const ploshchadSten = perimetr * vysota;
  const ploshchadOkon = oknaSht * oknoW * oknoH;
  const ploshchadDverey = dveriSht * dverW * dverH;
  const ploshchadProemov = ploshchadOkon + ploshchadDverey;
  const chistayaPloshchad = Math.max(0, ploshchadSten - ploshchadProemov);

  const vychet = Boolean(opts.vychet);
  const celyhProemOkon = oknaSht > 0 && oknoW >= shirinaRul ? Math.floor(oknoW / shirinaRul) * oknaSht : 0;
  const celyhProemDver = dveriSht > 0 && dverW >= shirinaRul ? Math.floor(dverW / shirinaRul) * dveriSht : 0;
  const shirinaDlaRascheta = vychet ? Math.max(shirinaRul, perimetr - shirinaProemov) : perimetr;

  const zapasM = zapasCm / 100;
  const rM = sovm === 'bez' ? 0 : rapportCm / 100;
  // При прямом совмещении добавляем полный раппорт; при сдвиге (наполовину) — половину раппорта.
  const dobavkaRapport = sovm === 'pryamoy' ? rM : sovm === 'sdvig' ? rM / 2 : 0;
  const dlinaPolosy = vysota + zapasM + dobavkaRapport;

  if (dlinaPolosy > dlinaRul) {
    return {
      oshibka: `Длина одной полосы (${fmt(dlinaPolosy)} м) больше длины рулона (${fmt(dlinaRul)} м). Из такого рулона не выйдет ни одной целой полосы.`,
    };
  }

  const polosIzRulona = Math.floor((dlinaRul + 1e-9) / dlinaPolosy);
  const vsegoPolosBezVycheta = Math.ceil((perimetr - 1e-9) / shirinaRul);
  const vsegoPolos = vychet
    ? Math.max(1, vsegoPolosBezVycheta - celyhProemOkon - celyhProemDver)
    : vsegoPolosBezVycheta;

  const rulonov = Math.ceil(vsegoPolos / polosIzRulona);
  const sZapasom = rulonov + 1;
  const ostatokIzRulona = dlinaRul - polosIzRulona * dlinaPolosy;

  // Сравнение со счётом по площади (без учёта обрезков и подгонки)
  const ploshchadRulona = shirinaRul * dlinaRul;
  const poPloshchadi = Math.max(1, Math.ceil((chistayaPloshchad - 1e-9) / ploshchadRulona));

  // Оценка количества упаковок клея (ориентир: 1 пачка ~ 25 м² ≈ 5 узких или 3 широких рулона)
  const rulonovNaPachku = shirinaRul >= 0.9 ? (dlinaRul >= 20 ? 1 : 3) : 5;
  const kleyaPachek = Math.max(1, Math.ceil(rulonov / rulonovNaPachku));

  const shagi = [
    `Периметр стен: ${steny.map((x) => fmt(x)).join(' + ')} = ${fmt(perimetr)} м.`,
    `Длина одной полосы: ${fmt(vysota)} + ${fmt(zapasM)}${dobavkaRapport > 0 ? ` + ${fmt(dobavkaRapport)}` : ''} = ${fmt(dlinaPolosy)} м.`,
    `Целых полос из одного рулона: ${fmt(dlinaRul)} : ${fmt(dlinaPolosy)} ${rav(dlinaRul / dlinaPolosy)} ${fmt(dlinaRul / dlinaPolosy)} → вниз = ${polosIzRulona} шт. (остаток ${fmt(ostatokIzRulona)} м).`,
    vychet
      ? `Всего полос: ${vsegoPolosBezVycheta} по периметру, минус ${celyhProemOkon + celyhProemDver} целых в проёмах = ${vsegoPolos} шт.`
      : `Полос на комнату: ${fmt(perimetr)} : ${fmt(shirinaRul)} ${rav(perimetr / shirinaRul)} ${fmt(perimetr / shirinaRul)} → вверх = ${vsegoPolos} шт.`,
    `Нужно рулонов: ${vsegoPolos} : ${polosIzRulona} ${rav(vsegoPolos / polosIzRulona)} ${fmt(vsegoPolos / polosIzRulona)} → вверх = ${rulonov} шт. (+1 запасной = ${sZapasom} шт.).`,
  ];

  const data = {
    steny,
    perimetr,
    vysota,
    shirinaRul,
    dlinaRul,
    zapasCm,
    rapportCm,
    sovm,
    oknaSht,
    oknoW,
    oknoH,
    dveriSht,
    dverW,
    dverH,
    vychet,
    ploshchadSten,
    ploshchadProemov,
    chistayaPloshchad,
    shirinaDlaRascheta,
    dlinaPolosy,
    polosIzRulona,
    vsegoPolosBezVycheta,
    vsegoPolos,
    rulonov,
    sZapasom,
    ostatokIzRulona,
    ploshchadRulona,
    poPloshchadi,
    kleyaPachek,
    shagi,
    oshibka: '',
  };
  data.svg = razvertkaSvg(data);
  return data;
}

/** SVG-развёртка стен с вертикальными полосами обоев, окнами и дверью. */
export function razvertkaSvg(d) {
  const W = 560;
  const H = 190;
  const padL = 18;
  const padR = 18;
  const topY = 34;
  const maxWallH = 112;
  const maxWallW = W - padL - padR;

  const scale = Math.min(maxWallW / d.perimetr, maxWallH / d.vysota);
  const drawW = d.perimetr * scale;
  const drawH = d.vysota * scale;
  const startX = (W - drawW) / 2;
  const baseY = topY + drawH;

  let out = `<svg class="ob-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Развёртка стен с полосами обоев">`;
  out += `<rect x="0" y="0" width="${W}" height="${H}" rx="4" fill="#fffdf3"/>`;
  out += `<rect x="${startX.toFixed(1)}" y="${topY.toFixed(1)}" width="${drawW.toFixed(1)}" height="${drawH.toFixed(1)}" fill="#fff" stroke="#121212" stroke-width="1.6"/>`;

  // Полосы обоев
  let px = 0;
  let idx = 0;
  while (px < d.perimetr - 1e-6) {
    const sw = Math.min(d.shirinaRul, d.perimetr - px);
    const x1 = startX + px * scale;
    const w1 = sw * scale;
    if (idx % 2 === 1) {
      out += `<rect x="${x1.toFixed(1)}" y="${topY.toFixed(1)}" width="${w1.toFixed(1)}" height="${drawH.toFixed(1)}" fill="#fff3c9" opacity="0.65"/>`;
    }
    if (px > 0) {
      out += `<line x1="${x1.toFixed(1)}" y1="${topY.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="#b89f3a" stroke-width="0.7" stroke-dasharray="3,2"/>`;
    }
    px += d.shirinaRul;
    idx++;
  }

  // Границы стен и подписи длин стен снизу
  let wx = startX;
  const wallStarts = [];
  d.steny.forEach((len, i) => {
    wallStarts.push({ x: wx, w: len * scale, len });
    if (i > 0) {
      out += `<line x1="${wx.toFixed(1)}" y1="${topY.toFixed(1)}" x2="${wx.toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="#121212" stroke-width="1.4"/>`;
    }
    const cx = wx + (len * scale) / 2;
    if (len * scale >= 34) {
      out += `<text x="${cx.toFixed(1)}" y="${(baseY + 18).toFixed(1)}" font-size="11" text-anchor="middle" fill="#121212" font-weight="700">${esc(fmt(len))} м</text>`;
    }
    wx += len * scale;
  });

  // Окна (размещаем на первой стене/стенах равномерно, если влезают)
  let oknoLeft = Math.min(d.oknaSht, 6);
  for (let i = 0; i < wallStarts.length && oknoLeft > 0; i++) {
    const ws = wallStarts[i];
    if (ws.len >= d.oknoW + 0.4 && d.oknoW > 0 && d.oknoH > 0) {
      const ow = d.oknoW * scale;
      const oh = d.oknoH * scale;
      const ox = ws.x + (ws.w - ow) / 2;
      const oy = topY + Math.max(4, (drawH - oh) * 0.35);
      out += `<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${ow.toFixed(1)}" height="${oh.toFixed(1)}" fill="#cfe3ff" stroke="#222" stroke-width="1.1"/>`;
      out += `<line x1="${(ox + ow / 2).toFixed(1)}" y1="${oy.toFixed(1)}" x2="${(ox + ow / 2).toFixed(1)}" y2="${(oy + oh).toFixed(1)}" stroke="#222" stroke-width="0.7"/>`;
      oknoLeft--;
    }
  }

  // Дверь (на последней подходящей стене)
  let dverLeft = Math.min(d.dveriSht, 3);
  for (let i = wallStarts.length - 1; i >= 0 && dverLeft > 0; i--) {
    const ws = wallStarts[i];
    if (ws.len >= d.dverW + 0.3 && d.dverW > 0 && d.dverH > 0) {
      const dw = d.dverW * scale;
      const dh = d.dverH * scale;
      const dx = ws.x + ws.w - dw - Math.min(ws.w * 0.12, 8);
      const dy = baseY - dh;
      out += `<rect x="${dx.toFixed(1)}" y="${dy.toFixed(1)}" width="${dw.toFixed(1)}" height="${dh.toFixed(1)}" fill="#e9d8be" stroke="#222" stroke-width="1.1"/>`;
      dverLeft--;
    }
  }

  // Общая подпись сверху
  out += `<text x="${(W / 2).toFixed(1)}" y="18" font-size="12" text-anchor="middle" fill="#121212" font-weight="700">Периметр ${esc(fmt(d.perimetr))} м · высота ${esc(fmt(d.vysota))} м · полос: ${d.vsegoPolosBezVycheta}</text>`;
  out += `<text x="${(W / 2).toFixed(1)}" y="${(H - 12).toFixed(1)}" font-size="11" text-anchor="middle" fill="#595959">Ширина одной полосы на схеме: ${esc(fmt(d.shirinaRul))} м · рулонов: ${d.rulonov} шт.</text>`;
  out += '</svg>';
  return out;
}

/** Расчёт краски: площадь, число слоёв, расход (м²/л), объём банки (л), запас %. */
export function calcKraska(opts = {}) {
  const ploshchad = razobrat(opts.ploshchad);
  const sloi = razobrat(opts.sloi);
  const rashod = razobrat(opts.rashod);
  const obemBanki = razobrat(opts.obemBanki);
  const zapasPct = opts.zapasPct === '' || opts.zapasPct == null ? 0 : razobrat(opts.zapasPct, true);

  if (ploshchad === null || sloi === null || rashod === null || obemBanki === null || zapasPct === null) {
    return { oshibka: 'Впишите положительные числа (запас может быть 0).' };
  }
  if (sloi > 10 || zapasPct > 100) {
    return { oshibka: 'Проверьте число слоёв (до 10) и запас (до 100%).' };
  }

  const litrovBezZapasa = (ploshchad * sloi) / rashod;
  const litrov = litrovBezZapasa * (1 + zapasPct / 100);
  const banok = Math.ceil((litrov - 1e-9) / obemBanki);

  return {
    oshibka: '',
    litrovBezZapasa,
    litrov,
    banok,
    shagi: [
      `Без запаса: ${fmt(ploshchad)} · ${fmt(sloi)} : ${fmt(rashod)} = ${fmt(litrovBezZapasa)} л.`,
      `С запасом ${fmt(zapasPct)}%: ${fmt(litrovBezZapasa)} · ${fmt(1 + zapasPct / 100)} = ${fmt(litrov)} л.`,
      `Банок по ${fmt(obemBanki)} л: ${fmt(litrov)} : ${fmt(obemBanki)} ${rav(litrov / obemBanki)} ${fmt(litrov / obemBanki)} → вверх = ${banok} шт.`,
    ],
  };
}

/** Расчёт плитки: размеры поверхности (м), размер плитки (см), шов (мм), раскладка, запас %, штук в упаковке. */
export function calcPlitka(opts = {}) {
  const dlina = razobrat(opts.dlina);
  const shirina = razobrat(opts.shirina);
  const plitkaA = razobrat(opts.plitkaA);
  const plitkaB = razobrat(opts.plitkaB);
  const shovMm = opts.shovMm === '' || opts.shovMm == null ? 0 : razobrat(opts.shovMm, true);
  const zapasPct = opts.zapasPct === '' || opts.zapasPct == null ? 0 : razobrat(opts.zapasPct, true);
  const shtukVUpak = razobrat(opts.shtukVUpak);
  const raskladka = opts.raskladka === 'diag' ? 'diag' : 'pryam';

  if ([dlina, shirina, plitkaA, plitkaB, shovMm, zapasPct, shtukVUpak].some((x) => x === null)) {
    return { oshibka: 'Впишите положительные числа (шов и запас могут быть 0).' };
  }
  if (shovMm > 30 || zapasPct > 100) {
    return { oshibka: 'Проверьте ширину шва (до 30 мм) и запас (до 100%).' };
  }

  const ploshchad = dlina * shirina;
  const sPlitki = ((plitkaA + shovMm / 10) / 100) * ((plitkaB + shovMm / 10) / 100);
  const bezZapasa = Math.ceil((ploshchad - 1e-9) / sPlitki);
  const shtuk = Math.ceil(bezZapasa * (1 + zapasPct / 100) - 1e-9);
  const upakovok = Math.ceil(shtuk / shtukVUpak);

  return {
    oshibka: '',
    ploshchad,
    sPlitki,
    bezZapasa,
    shtuk,
    upakovok,
    raskladka,
    shagi: [
      `Площадь участка: ${fmt(dlina)} · ${fmt(shirina)} = ${fmt(ploshchad)} м².`,
      `Одна плитка со швом ${fmt(shovMm)} мм: ${fmt(plitkaA + shovMm / 10)} × ${fmt(plitkaB + shovMm / 10)} см = ${fmt(sPlitki, 4)} м².`,
      `Без запаса: ${fmt(ploshchad)} : ${fmt(sPlitki, 4)} → вверх = ${bezZapasa} шт.`,
      `С запасом ${fmt(zapasPct)}% (${raskladka === 'diag' ? 'диагональ' : 'прямая'}): ${shtuk} шт. → ${upakovok} уп. по ${fmt(shtukVUpak, 0)} шт.`,
    ],
  };
}

/** Расчёт ламината и плинтуса. */
export function calcLaminat(opts = {}) {
  const dlina = razobrat(opts.dlina);
  const shirina = razobrat(opts.shirina);
  const doskaA = razobrat(opts.doskaA); // мм
  const doskaB = razobrat(opts.doskaB); // мм
  const shtukVUpak = razobrat(opts.shtukVUpak);
  const zapasPct = opts.zapasPct === '' || opts.zapasPct == null ? 0 : razobrat(opts.zapasPct, true);
  const proemDverM = opts.proemDverM === '' || opts.proemDverM == null ? 0 : razobrat(opts.proemDverM, true);
  const plintusDlina = razobrat(opts.plintusDlina); // м

  if ([dlina, shirina, doskaA, doskaB, shtukVUpak, zapasPct, proemDverM, plintusDlina].some((x) => x === null)) {
    return { oshibka: 'Впишите корректные размеры (запас и дверной проём могут быть 0).' };
  }
  const perimetr = 2 * (dlina + shirina);
  if (proemDverM >= perimetr) {
    return { oshibka: 'Ширина дверного проёма не может быть больше периметра комнаты.' };
  }

  const ploshchad = dlina * shirina;
  const sDoski = (doskaA / 1000) * (doskaB / 1000);
  const sUpak = sDoski * shtukVUpak;
  const sSZapasom = ploshchad * (1 + zapasPct / 100);
  const upakovok = Math.ceil((sSZapasom - 1e-9) / sUpak);
  const plintusM = perimetr - proemDverM;
  const plintusShtuk = Math.ceil((plintusM - 1e-9) / plintusDlina);

  return {
    oshibka: '',
    ploshchad,
    sUpak,
    sSZapasom,
    upakovok,
    perimetr,
    plintusM,
    plintusShtuk,
    shagi: [
      `Площадь пола: ${fmt(dlina)} · ${fmt(shirina)} = ${fmt(ploshchad)} м²; с запасом ${fmt(zapasPct)}% = ${fmt(sSZapasom)} м².`,
      `В одной упаковке: ${fmt(sDoski, 3)} м² · ${fmt(shtukVUpak, 0)} шт. = ${fmt(sUpak)} м².`,
      `Упаковок ламината: ${fmt(sSZapasom)} : ${fmt(sUpak)} → вверх = ${upakovok} шт.`,
      `Плинтус: периметр ${fmt(perimetr)} − дверь ${fmt(proemDverM)} = ${fmt(plintusM)} м → по ${fmt(plintusDlina)} м = ${plintusShtuk} шт.`,
    ],
  };
}

// Знак перед округлённым до сотых числом.
function rav(x) { return Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? '=' : '≈'; }
