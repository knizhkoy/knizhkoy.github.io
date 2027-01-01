// Диктант: предложения и части для диктовки, проверка написанного по словам, отметка по обычным нормам начальной школы.
const chisto = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[‐‑]/g, '-');
const ZNAKI = /[.,!?;:…«»"()—–]+|\s-\s/g;

/** Предложения текста: по точке, вопросу, восклицанию. */
export const predlozheniya = (t) => (t.replace(/\s+/g, ' ').trim().match(/[^.!?…]+(?:[.!?…]+[»")]*|$)/g) ?? []).map((s) => s.trim()).filter(Boolean);

/** Части предложения для диктовки: по знакам и не длиннее пяти слов, предлог не остаётся в конце. */
export function chasti(p, naibolshe = 5) {
  const out = [];
  for (const kusok of p.replace(/([,;:—–])\s+/g, '$1\u0000').split('\u0000')) {
    let teper = [];
    for (const s of kusok.split(/\s+/).filter(Boolean)) {
      if (teper.length >= naibolshe - 1 && !/^[а-яё]{1,3}$/i.test(teper.at(-1))) { out.push(teper.join(' ')); teper = []; }
      teper.push(s);
    }
    if (teper.length === 1 && out.length && !/[,;:—–]$/.test(out.at(-1))) out.push(`${out.pop()} ${teper[0]}`); else if (teper.length) out.push(teper.join(' '));
  }
  return out;
}

/** Слова со знаками после них: { s: слово, z: знаки }. */
export function slova(t) {
  const out = [];
  for (const kusok of t.replace(/\s+[-—–]+\s+/g, ' — ').split(/\s+/).filter(Boolean)) {
    const s = kusok.replace(ZNAKI, '').replace(/^-+|-+$/g, '');
    const z = (kusok.match(ZNAKI) ?? []).join('').replace(/–/g, '—').replace(/[«»"()]/g, '').replace(/\.{2,}/g, '…');
    if (s) out.push({ s, z }); else if (out.length) out.at(-1).z += z;
  }
  return out;
}
const rasstoyanie = (a, b) => {
  let ryad = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const novyy = [i]; for (let j = 1; j <= b.length; j++) novyy[j] = Math.min(ryad[j] + 1, novyy[j - 1] + 1, ryad[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); ryad = novyy; }
  return ryad[b.length];
};
const cena = (a, b) => { if (a === b) return 0; const d = rasstoyanie(a, b) / Math.max(a.length, b.length); return d <= 0.5 ? 0.3 + d : 2.1; };

/**
 * Сравнивает написанное с текстом. Возвращает { ryad, bukvy, znaki }: ryad — слова текста по порядку,
 * vid: 'ok' | 'bukva' (только большая или маленькая) | 'oshibka' | 'propusk' | 'lishnee'; znak — верен ли знак после слова.
 */
export function sverit(tekst, vvod) {
  const [a, b] = [slova(tekst), slova(vvod)];
  const D = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) for (let j = 0; j <= b.length; j++) {
    if (!i || !j) { D[i][j] = i + j; continue; }
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + cena(chisto(a[i - 1].s), chisto(b[j - 1].s)));
  }
  const ryad = [];
  let [i, j] = [a.length, b.length];
  while (i || j) {
    if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cena(chisto(a[i - 1].s), chisto(b[j - 1].s))) < 1e-9) {
      const [p, q] = [a[--i], b[--j]];
      const vid = chisto(p.s) !== chisto(q.s) ? 'oshibka' : p.s[0].toLowerCase() !== p.s[0] !== (q.s[0].toLowerCase() !== q.s[0]) ? 'bukva' : 'ok';
      ryad.unshift({ nado: p.s, est: q.s, z: p.z, vid, znak: p.z === q.z, znakEst: q.z });
    } else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-9) { i--; ryad.unshift({ nado: a[i].s, est: '', z: a[i].z, vid: 'propusk', znak: true, znakEst: '' }); } else { j--; ryad.unshift({ nado: '', est: b[j].s, z: '', vid: 'lishnee', znak: true, znakEst: b[j].z }); }
  }
  // Одно и то же слово с одной и той же ошибкой считается за одну
  const bukvy = new Set(ryad.filter((q) => q.vid !== 'ok').map((q, n) => (q.vid === 'oshibka' ? `${chisto(q.nado)}|${chisto(q.est)}` : `${q.vid}${n}`))).size;
  return { ryad, bukvy, znaki: ryad.filter((q) => !q.znak).length };
}
/** Отметка за диктант: 5 без ошибок, 4 — одна-две, 3 — от трёх до пяти, дальше 2. */
export const otmetka = (oshibok) => (oshibok ? (oshibok <= 2 ? 4 : oshibok <= 5 ? 3 : 2) : 5);
