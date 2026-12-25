// Фонетический разбор как в тетради: карточка слова, наборы слов по трудности и вопросы тренажёра.
import { GLASNYE, harakteristika, mestaGlasnyh, pochemu, razbor } from './fonetika.js';

const gl = (b) => GLASNYE.includes(b);
const ZNAK = '\u0301';
/** Слово со знаком ударения; над Ё и над единственной гласной он не нужен. */
export const sUdareniem = (s, u) => (u < 0 || s[u].toLowerCase() === 'ё' || mestaGlasnyh(s).length < 2 ? s : `${s.slice(0, u + 1)}${ZNAK}${s.slice(u + 1)}`);
export const skolko = (n, [odin, dva, pyat]) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? odin : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? dva : pyat}`;
const NET = '[–]';

/** Строки разбора: { b — буква (пусто у второго звука; «сч», «сс», если буквы дают звук вместе), z — «[с]», h — характеристика, dva — у буквы два звука }. */
export const stroki = (r, polno = false) => {
  const out = []; let pered = '';
  [...r.s].forEach((bukva, i) => {
    const kuda = r.slito.get(i);
    if (kuda === 1) { pered += bukva; return; }
    if (kuda === -1) { out.at(-1).b += bukva; return; }
    const b = pered + bukva; pered = '';
    const zv = r.zvuki.filter((q) => q.i === i);
    if (!zv.length) { out.push({ b, z: NET, h: 'ьъ'.includes(b.toLowerCase()) ? 'звука не обозначает' : 'звука нет' }); return; }
    out.push(...zv.map((q, j) => ({ b: j ? '' : b, z: `[${q.ud && r.slogi.length > 1 ? q.z[0] + ZNAK : q.z}]`, h: harakteristika(q, polno), dva: zv.length > 1 })));
  });
  return out;
};
export const itog = (r) => `${r.s.length} б., ${r.zvuki.length} зв.`;
export const transkripciya = (r) => `[${r.zvuki.map((q) => (q.ud && r.slogi.length > 1 ? q.z + ZNAK : q.z)).join('')}]`;

/** Карточка на страницу: polno — характеристика без сокращений. */
export function kartaHtml({ s, u }, polno = false) {
  const r = razbor(s, u);
  const p = pochemu(r);
  return `<p class="fon-slovo"><b>${sUdareniem(s, u)}</b> <span>${r.slogi.join('-')}, ${skolko(r.slogi.length, ['слог', 'слога', 'слогов'])}</span></p>
<p class="fon-tr">${transkripciya(r)}</p>
<table class="fon-zvuki"><tbody>${stroki(r, polno).map((q) => `<tr>${q.b ? `<td${q.dva ? ' rowspan="2"' : ''}>${q.b.toLowerCase()}</td>` : ''}<td>${q.z}</td><td>${q.h}</td></tr>`).join('')}</tbody></table>
<p class="fon-itog">${itog(r)}</p>${p.length ? `\n<ul class="fon-pochemu">${p.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}`;
}

const PARA = Object.fromEntries([...'бпвфгкдтжшзс'].map((b, i, a) => [b, a[i ^ 1]]));
/** Наборы слов: ключ → [название, подходит ли разбор]. */
export const NABORY = {
  korotkie: ['Короткие, 2 класс', (r) => r.s.length <= 5 && ![...r.nemye].length],
  myagkiy: ['С мягким и твёрдым знаком', (r) => /[ьъ]/.test(r.s)],
  yot: ['Е, Ё, Ю, Я дают два звука', (r) => r.bukvy.some((q) => q.zv.length > 1)],
  pary: ['Звонкие и глухие', (r) => r.bukvy.some((q, i) => !r.nemye.has(i) && PARA[q.b] && q.zv[0]?.[0] === PARA[q.b])],
  nemye: ['Звуков меньше, чем букв', (r) => r.nemye.size > 0],
  shipyashchie: ['С буквами Ж, Ш, Ч, Щ, Ц', (r) => /[жшчщц]/i.test(r.s)],
  vse: ['Все вперемешку', () => true],
};
/** Слова набора вместе с разбором. */
export const nabor = (slova, k) => slova.filter((q) => NABORY[k][1](razbor(q.s, q.u)));

const zapis = (z) => (z ? `[${z}]` : 'звука нет');
/** Вопросы про трудные буквы: { i, verno, v: [варианты], hint }. Там, где в школах пишут по-разному, не спрашиваем. */
export function trudnye(r, skolkoVoprosov = 3) {
  const s = r.s.toLowerCase(); const out = [];
  const bez = 'Гласная без ударения. Послушайте, какой звук слышен на самом деле.';
  const dva = 'Е, Ё, Ю, Я дают два звука в начале слова, после гласной, после Ь и Ъ. В остальных местах только один.';
  [...s].forEach((b, i) => {
    const z = r.bukvy[i].zv.join(''); const L = s[i - 1] ?? '-';
    const dobavit = (ves, v, hint) => out.push({ i, ves, verno: zapis(z), v: [...new Set([z, ...v])].map(zapis), hint });
    if ('ьъ'.includes(b) || (/ть?ся$/.test(s) && i >= s.search(/ть?ся$/))) return;
    if (gl(b)) {
      if (z.includes('ц') || 'жшцчщ'.includes(L)) { if (b === 'и' && z === 'ы') dobavit(2, ['и'], `${L.toUpperCase()} всегда твёрдый. Какой гласный слышен после него?`); if (b === 'ё') dobavit(2, ['й’о'], dva); return; }
      if (b === 'о' && i !== r.u && z === 'а') dobavit(2, ['о'], bez);
      if (b === 'и' && z === 'й’и') dobavit(3, ['и'], 'После мягкого знака буква И тоже даёт два звука.');
      const YOT = { е: ['э', 'й’э', 'и', 'й’и'], ё: ['о', 'й’о'], ю: ['у', 'й’у'], я: ['а', 'й’а', 'и', 'й’и'] }[b];
      if (!YOT) return;
      const ud = i === r.u; const yot = z.startsWith('й');
      dobavit(yot ? 3 : ud ? 1 : 2, ud || 'ёю'.includes(b) ? YOT.slice(0, 2) : YOT, yot ? dva : ud ? dva : `${bez} ${dva}`);
      return;
    }
    if (r.nemye.has(i)) { if (s[i + 1] !== b && !/^(сч|зч|жч|тч|дч|тц|дц|сш|зш|сж|зж|тс|дс|ть|тд|дт|сз|зс)/.test(s.slice(i, i + 2))) dobavit(3, [b], 'Произнесите слово вслух: слышен ли здесь этот звук?'); return; }
    const myag = z.includes('’') ? '’' : '';
    if (z.includes(':')) return;
    if (PARA[b] && z[0] === PARA[b]) { dobavit(3, [`${b}${myag}`], 'Звонкий согласный на конце слова и перед глухим оглушается, а глухой перед звонким озвончается.'); return; }
    if (z[0] !== b) { dobavit(3, [b === 'ч' ? 'ч’' : b], 'Здесь буква и звук не совпадают. Произнесите слово так, как обычно говорите.'); return; }
    if (!'жшцчщй'.includes(b) && 'еёюяиь'.includes(s[i + 1] ?? '-')) dobavit(1, [b, `${b}’`], 'Перед Е, Ё, Ю, Я, И и перед Ь согласный обычно мягкий.');
  });
  return out.sort((a, c) => c.ves - a.ves || a.i - c.i).slice(0, skolkoVoprosov).sort((a, c) => a.i - c.i);
}
/** Варианты ответа «сколько звуков»: четыре числа подряд, верное и число букв всегда среди них. */
export function chisla(r) { const [n, b] = [r.zvuki.length, r.s.length]; const ot = Math.max(1, Math.min(n, b) - 1); return Array.from({ length: Math.max(4, Math.max(n, b) - ot + 1) }, (_, i) => ot + i); }

/** Слово из поля: «замОк» или «зам'ок» → { s, u }; u = -1, если ударение не указано. */
export function izPolya(t, nayti) {
  const x = t.trim().replace(/[’`´]/g, "'").replace(/([аеёиоуыэюя])\u0301/gi, "'$1").replace(/[^А-ЯЁа-яё']/g, '');
  const s = x.replace(/'/g, '');
  if (s.length < 2 || s.length > 24 || !mestaGlasnyh(s).length) return null;
  const a = x.replace(/'(?=')/g, '').indexOf("'");
  if (a >= 0 && gl(s[a]?.toLowerCase() ?? '-')) return { s: s.toLowerCase(), u: a };
  const bolshie = [...s].flatMap((b, i) => (b !== b.toLowerCase() && gl(b.toLowerCase()) ? [i] : []));
  if (s !== s.toUpperCase() && bolshie.at(-1) > 0) return { s: s.toLowerCase(), u: bolshie.at(-1) };
  const q = nayti(s);
  if (q) return q;
  const m = mestaGlasnyh(s); const yo = s.toLowerCase().lastIndexOf('ё');
  return { s: s.toLowerCase(), u: m.length === 1 ? m[0] : yo };
}
