// Открытка картинкой: рисунок 3 × 4, сверху свободное место под надпись и пожелание. Здесь — где и каким размером встанут слова, и само рисование на холсте.
export const W = 1080;
export const H = 1440;
const POLE = 84;
const SHIR = W - POLE * 2;
export const MAKS = { zagolovok: 34, tekst: 220, ot: 40 };

/** Строки не шире w. merit(строка) — ширина строки; слово длиннее строки режем по буквам. */
export function razbit(tekst, w, merit) {
  const vse = [];
  for (const abzac of String(tekst).split('\n')) {
    let s = '';
    for (let slovo of abzac.trim().split(/\s+/).filter(Boolean)) {
      while (merit(slovo) > w && [...slovo].length > 1) {
        const b = [...slovo];
        let n = b.length;
        while (n > 1 && merit(b.slice(0, n).join('')) > w) n--;
        if (s) vse.push(s);
        s = '';
        vse.push(b.slice(0, n).join(''));
        slovo = b.slice(n).join('');
      }
      const novaya = s ? `${s} ${slovo}` : slovo;
      if (merit(novaya) > w) { vse.push(s); s = slovo; } else s = novaya;
    }
    if (s) vse.push(s);
  }
  return vse;
}

/**
 * Где стоят слова. o: { nadpis — готовая надпись контуром { w, h }, zagolovok — своя надпись словами, tekst, ot, svobodno — доля высоты без рисунка }.
 * merit(строка, кегль, рукой) — ширина строки книжным или рукописным шрифтом. vlezlo: false — слова заходят на рисунок.
 */
export function razmetka(o, merit) {
  const niz = H * (o.svobodno ?? 0.36);
  const est = !!(o.tekst?.trim() || o.ot?.trim());
  const r = { zag: null, svoi: null, stroki: [], ot: null, vlezlo: true };
  const vys = est ? 118 : 150;
  let y = est ? 62 : Math.max(62, (niz - vys) / 2);
  if (o.nadpis) {
    const k = Math.min(SHIR / o.nadpis.w, vys / o.nadpis.h);
    r.zag = { x: (W - o.nadpis.w * k) / 2, y: y + (vys - o.nadpis.h * k) / 2, k };
    y += vys;
  } else if (o.zagolovok?.trim()) {
    const t = o.zagolovok.trim().replace(/\s+/g, ' ');
    let kegl = est ? 108 : 132;
    while (kegl > 56 && merit(t, kegl, true) > SHIR) kegl -= 2;
    const st = razbit(t, SHIR, (s) => merit(s, kegl, true)).slice(0, 2);
    r.svoi = st.map((s, i) => ({ t: s, y: y + kegl * (0.84 + i * 1.05) }));
    r.svoi.kegl = kegl;
    y += kegl * (0.2 + st.length * 1.05);
  }
  if (!est) return r;
  const ot = o.ot?.trim() ?? '';
  y += 26;
  for (let kegl = 46; ; kegl -= 2) {
    const st = razbit(o.tekst ?? '', SHIR, (s) => merit(s, kegl, false));
    const vysota = st.length * kegl * 1.26 + (ot ? kegl * 1.3 : 0);
    if (y + vysota <= niz || kegl <= 30) {
      r.kegl = kegl;
      r.stroki = st.map((t, i) => ({ t, y: y + kegl * (0.86 + i * 1.26) }));
      if (ot) r.ot = { t: ot, y: y + kegl * (0.98 + st.length * 1.26) };
      r.vlezlo = y + vysota <= niz + 24;
      return r;
    }
  }
}

const SHRIFT = '"Otkrytka", "Liberation Serif", Georgia, "Times New Roman", serif';
const RUKA = '"OtkrytkaRuka", "Segoe Script", "Snell Roundhand", cursive';
/** Поставить шрифт: книжный для пожелания, рукописный для своей надписи и подписи. У рукописного пробелы широкие, сужаем. */
const shrift = (c, n, rukoy) => { c.font = `${n}px ${rukoy ? RUKA : SHRIFT}`; c.wordSpacing = rukoy ? `${-0.12 * n}px` : '0px'; };

/** Нарисовать на холсте. kart — картинка, o — как в razmetka, ещё cvet и ten — цвета слов и мягкой подсветки под ними. */
export function narisovat(c, kart, o) {
  c.canvas.width = W;
  c.canvas.height = H;
  c.drawImage(kart, 0, 0, W, H);
  const merit = (s, n, rukoy) => { shrift(c, n, rukoy); return c.measureText(s).width; };
  const r = razmetka(o, merit);
  c.fillStyle = o.cvet;
  c.shadowColor = o.ten;
  c.shadowBlur = 18;
  c.textAlign = 'center';
  // Подсветку кладём дважды: один слой слишком слабый на пёстром небе.
  for (let raz = 0; raz < 2; raz++) {
    if (r.zag) {
      c.save();
      c.translate(r.zag.x, r.zag.y);
      c.scale(r.zag.k, r.zag.k);
      const p = new Path2D(o.nadpis.d);
      c.fill(p);
      c.lineWidth = 5.4;
      c.lineJoin = 'round';
      c.strokeStyle = o.cvet;
      c.stroke(p);
      c.restore();
    }
    if (r.svoi) { shrift(c, r.svoi.kegl, true); for (const s of r.svoi) c.fillText(s.t, W / 2, s.y); }
    shrift(c, r.kegl, false);
    for (const s of r.stroki) c.fillText(s.t, W / 2, s.y);
    if (r.ot) { shrift(c, r.kegl * 1.2, true); c.textAlign = 'right'; c.fillText(r.ot.t, W - POLE, r.ot.y); c.textAlign = 'center'; }
  }
  c.shadowBlur = 0;
  shrift(c, 28, false);
  c.globalAlpha = 0.9;
  c.fillStyle = '#fff';
  c.shadowColor = 'rgba(0,0,0,.6)';
  c.shadowBlur = 6;
  c.fillText('книжкой.рф', W / 2, H - 18);
  c.globalAlpha = 1;
  c.shadowBlur = 0;
  return r;
}

/** Лист А4 для печати, 200 точек на дюйм: сложить пополам два раза рисунком наружу. Справа внизу обложка, верхний ряд вверх ногами — разворот. */
export function listA4(c, otkrytka) {
  const [w, h] = [1654, 2339];
  const mm = w / 210;
  c.canvas.width = w;
  c.canvas.height = h;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  c.imageSmoothingQuality = 'high';
  c.drawImage(otkrytka, 111 * mm, 160.75 * mm, 93 * mm, 124 * mm); // белое поле 6 мм: принтер не срежет край
  c.strokeStyle = '#999';
  c.lineWidth = 2;
  const cherta = (x1, x2, y) => { c.beginPath(); c.moveTo(x1 * mm, y * mm); c.lineTo(x2 * mm, y * mm); c.stroke(); };
  c.save();
  c.translate(w, h / 2);
  c.rotate(Math.PI);
  for (let i = 0; i < 9; i++) cherta(119, 197, 28 + i * 12); // правая страница разворота
  c.restore();
  c.setLineDash([12, 10]);
  c.strokeStyle = '#ccc';
  cherta(0, 210, 148.5);
  c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#777';
  c.textAlign = 'center';
  shrift(c, 3.4 * mm, false);
  c.fillText('книжкой.рф', 52.5 * mm, 286 * mm);
}
