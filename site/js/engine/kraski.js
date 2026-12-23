// Краски для листа на экране: залить область, провести кистью, отменить. Работает с точками холста, а не с самим холстом.

const BELYJ = 0xffffffff;
const PAMYAT = 200; // столько шагов можно отменить

/** «#rrggbb» → точка холста: младший байт красный, старший — непрозрачность. */
export const tochka = (hex) => { const v = parseInt(hex.slice(1), 16); return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0; };

/** Смешать две точки: dolya второй — от 0 до 255. */
function smes(a, b, dolya) {
  let itog = 0xff000000;
  for (const s of [0, 8, 16]) { const q = (a >>> s) & 255; itog |= Math.round(q + ((((b >>> s) & 255) - q) * dolya) / 255) << s; }
  return itog >>> 0;
}

/** px — точки листа (Uint32Array), nomer и ramki — из oblasti(). Рисующие действия возвращают задетый прямоугольник [x1, y1, x2, y2]. */
export function kraski(px, w, h, { nomer, ramki }) {
  const bylo = px.slice(); // лист до начатого действия
  const sled = new Uint8Array(px.length); // насколько плотно прошла кисть за этот мазок
  const istoriya = [];
  let zona = null; // что задело начатое действие
  const zadel = (z) => { zona = zona ? [Math.min(zona[0], z[0]), Math.min(zona[1], z[1]), Math.max(zona[2], z[2]), Math.max(zona[3], z[3])] : z; return z; };
  const poZone = ([x1, y1, x2, y2], fn) => { for (let y = y1; y <= y2; y++) for (let i = y * w + x1; i <= y * w + x2; i++) fn(i); };
  const ves = [0, 0, w - 1, h - 1];

  return {
    /** Номер области под точкой листа. */
    oblast: (x, y) => nomer[Math.max(0, Math.min(h - 1, Math.floor(y))) * w + Math.max(0, Math.min(w - 1, Math.floor(x)))],
    zalit(k, c) {
      const z = ramki.slice(k * 4, k * 4 + 4);
      poZone(z, (i) => { if (nomer[i] === k) px[i] = c; });
      return zadel(z);
    },
    /** Отрезок мазка. k — не выходить из этой области, 0 — красить везде. */
    mazok([ax, ay], [bx, by], r, c, k = 0) {
      const z = [Math.max(0, Math.floor(Math.min(ax, bx) - r - 1)), Math.max(0, Math.floor(Math.min(ay, by) - r - 1)), Math.min(w - 1, Math.ceil(Math.max(ax, bx) + r + 1)), Math.min(h - 1, Math.ceil(Math.max(ay, by) + r + 1))];
      if (z[0] > z[2] || z[1] > z[3]) return null; // мимо листа
      const [dx, dy] = [bx - ax, by - ay];
      const dlina = dx * dx + dy * dy || 1;
      poZone(z, (i) => {
        if (k && nomer[i] !== k) return;
        const [x, y] = [(i % w) + 0.5 - ax, Math.floor(i / w) + 0.5 - ay];
        const t = Math.max(0, Math.min(1, (x * dx + y * dy) / dlina));
        const plotno = Math.round(255 * Math.max(0, Math.min(1, r + 0.5 - Math.hypot(x - t * dx, y - t * dy))));
        if (plotno <= sled[i]) return;
        sled[i] = plotno;
        px[i] = smes(bylo[i], c, plotno);
      });
      return zadel(z);
    },
    ochistit() { px.fill(BELYJ); return zadel(ves); },
    /** Действие закончено: запомнить, что было под ним. Вернёт, изменилось ли что-нибудь. */
    gotovo() {
      if (!zona) return false;
      const ryady = []; // подряд одинаковые точки: цвет, сколько
      let drugoe = false;
      poZone(zona, (i) => {
        if (ryady.at(-2) === bylo[i]) ryady[ryady.length - 1]++; else ryady.push(bylo[i], 1);
        if (bylo[i] !== px[i]) { drugoe = true; bylo[i] = px[i]; }
        sled[i] = 0;
      });
      if (drugoe) istoriya.push([zona, ryady]);
      if (istoriya.length > PAMYAT) istoriya.shift();
      zona = null;
      return drugoe;
    },
    /** Начатое действие не нужно: например, лёг второй палец. */
    brosit() {
      const z = zona;
      if (z) poZone(z, (i) => { px[i] = bylo[i]; sled[i] = 0; });
      zona = null;
      return z;
    },
    otmenit() {
      const shag = istoriya.pop();
      if (!shag) return null;
      const [z, ryady] = shag;
      let [n, ostalos] = [0, ryady[1]];
      poZone(z, (i) => { if (!ostalos) { n += 2; ostalos = ryady[n + 1]; } px[i] = bylo[i] = ryady[n]; ostalos--; });
      return z;
    },
    get shagov() { return istoriya.length; },
    get chisto() { return px.every((c) => c === BELYJ); },
  };
}
