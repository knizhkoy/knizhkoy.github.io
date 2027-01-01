// Фонетический разбор: слово и ударение → слоги, буквы и звуки. Школьная запись: безударные О и А как [а], Е и Я после мягких как [и], й’, ч’, щ’ всегда мягкие, двоеточие — долгий звук.
export const GLASNYE = 'аеёиоуыэюя';
const YOT = { е: 'э', ё: 'о', ю: 'у', я: 'а' };
const [ZVON, GLUH] = ['бвгджз', 'пфктшс'];
const gl = (b) => !!b && GLASNYE.includes(b);
const PARA = new Map([...ZVON].flatMap((z, i) => [[z, GLUH[i]], [GLUH[i], z]]));
const SHUMNYE = 'бвгджзпфктшсхцчщ';

/* Слова, которые читаются не по общему правилу */
const CHN_SHN = /^(конечно|скучн|наскучн|нарочн|яичниц|скворечник|прачечн|пустячн|девичник|горчичник|булочн|двоечник|троечник|очечник|подсвечник|копеечн|перечниц)/;
const CHTO = /^(что|чтоб|чтобы|ничто|кое-что|что-то|что-нибудь|что-либо|потому что)$/;
const TVERDO = [ // твёрдый согласный перед Е: слово и буква перед Е
  [/^тест/, 0], [/^темп/, 0], [/^теннис/, 0], [/^кафе$/, 2], [/^кафетери/, 2], [/^купе$/, 2], [/^кашне$/, 3], [/^шоссе$/, 3], [/^свитер/, 3], [/^модел/, 2], [/^отел/, 1], [/^антенн/, 2], [/^бутерброд/, 2], [/^компьютер/, 6], [/^интернет/, 2], [/^интернет/, 5], [/^фонетик/, 2], [/^тоннел/, 3], [/^туннел/, 3], [/^стенд/, 1], [/^тендер/, 0], [/^сосиск/, -1],
  [/^пюре$/, 2], [/^резюме$/, 4], [/^сервис/, 0], [/^синтетик/, 3], [/^партер/, 3], [/^котлет/, -1], [/^хризантем/, 6], [/^лотере/, 3], [/^майонез/, -1], [/^диспетчер/, -1], [/^экстрасенс/, -1], [/^турне$/, 3], [/^кашпе$/, 3], [/^детектив/, 0], [/^детектив/, 2], [/^продюсер/, -1], [/^менеджер/, 0], [/^принтер/, 4], [/^сканер/, 3], [/^плеер/, -1], [/^фен$/, -1], [/^шедевр/, 2], [/^тезис/, 0], [/^карате$/, 4], [/^фортепиано/, 3], [/^синтез/, 3], [/^протез/, 3], [/^стейк/, 1], [/^термос/, 0], [/^ателье$/, 1],
].filter(([, i]) => i >= 0);
const TOL_KO_O = /^(радио|какао|видео|аудио|трио|стереорадио|радиостанци|видеокамер)/; // безударное О не меняется
const NE_VO = /^(много|немного|намного|ненамного|строго|нестрого|дорого|недорого|полого|отлого|убого|лого|того-сего|лего|надолго|долго|недолго|эго|иго|дурного)$/;
const G_V_H = /(мягк|мягч|легк|лёгк|легч|лёгч)/;
// удвоенные согласные: долгий звук слышен после ударной гласной и на стыке приставки с корнем
const STYK = /^(бе[зс]|ра[зс]|и[зс]|во[зс]|от|под|над)$/;
const DOLGIE = /^(бассейн|шоссе)/;
const KRATKIE = /^(суффикс|одиннадц|россия|россий)/;
const NEMAYA = [ // буквосочетание, номер немой буквы, где не действует
  [/стн/g, 1, /^(постн[ыоа]|хвостн)/], [/здн/g, 1, /^(бездн|без?здн)/], [/стл/g, 1, /(костляв|постла|разостла|застла|посла)/], [/лнц/g, 0, /^$/], [/рдц/g, 1, /^$/], [/нтск/g, 1, /^$/], [/ндск/g, 1, /^$/], [/стск/g, 1, /^$/], [/ндц/g, 1, /^$/], [/рдч/g, 1, /^$/], [/стц/g, 1, /^$/], [/здц/g, 1, /^$/],
];

/** Где в слове гласные: по ним ставят ударение. */
export const mestaGlasnyh = (s) => [...s.toLowerCase()].flatMap((b, i) => (gl(b) ? [i] : []));
/** Ударение, которое видно сразу: Ё или единственная гласная. */
export function samoUdarenie(s) { const m = mestaGlasnyh(s); const yo = s.toLowerCase().lastIndexOf('ё'); return m.length === 1 ? m[0] : yo >= 0 ? yo : -1; }

/** Слоги: согласные уходят к следующей гласной, но Й и звучные Л, М, Н, Р перед шумным остаются в своём слоге. */
export function slogi(s) {
  const t = s.toLowerCase(); const m = mestaGlasnyh(t);
  const granicy = [];
  for (let k = 0; k + 1 < m.length; k++) {
    let i = m[k] + 1; const konec = m[k + 1];
    const dal = (j) => { let x = j + 1; while (x < konec && 'ьъ'.includes(t[x])) x++; return x; };
    while (i < konec) {
      const sled = dal(i);
      if (t.slice(i, konec).includes('ъ')) { i = t.lastIndexOf('ъ', konec) + 1; break; }
      if (sled >= konec) break;
      if (t[i] === 'й') { i = sled; continue; }
      if ('лмнр'.includes(t[i]) && t[sled] !== t[i]) {
        // «солн-це», «мор-ковь»: дальше должен быть шумный
        let y = sled; while (y < konec && 'лмнрйьъ'.includes(t[y])) y++;
        if (y < konec) { i = sled; continue; }
      }
      break;
    }
    granicy.push(i);
  }
  return [0, ...granicy].map((a, i, r) => s.slice(a, r[i + 1] ?? s.length));
}

/**
 * Разбор: s — слово, u — номер ударной буквы.
 * → { bukvy: [{ b, zv: [«с’»…] }], nemye — буквы без своего звука, slito — из них те, что дают звук вместе с соседней (1 со следующей, -1 с предыдущей), zvuki: [{ z, i, gl, ud, zvonkiy, para, myagkiy, paraM, dolgiy }], slogi }
 */
export function razbor(slovo, u) {
  const s = slovo.toLowerCase(); const n = s.length;
  const z = [...s].map((b) => ({ b, zv: [] })); // звуки у каждой буквы
  const nemye = new Set(); const dolgie = new Set();
  const lv = (i) => s[i - 1]; const pr = (i) => s[i + 1];
  // немые согласные и слитные сочетания
  for (const [re, k, krome] of NEMAYA) if (!krome.test(s)) for (const m of s.matchAll(re)) nemye.add(m.index + k);
  if (/чувств|здравств|безмолвств/.test(s)) nemye.add(s.search(/вств/));
  if (s === 'пожалуйста') nemye.add(s.indexOf('й'));
  const [propali, slito] = [new Set(nemye), new Map()];
  const tsya = s.match(/(тся|ться)$/);
  const osobo = new Map(); // буква → готовый звук
  if (tsya) { const i = tsya.index; for (let j = i + 1; j < n - 1; j++) { nemye.add(j); slito.set(j, -1); } osobo.set(i, 'ц:'); osobo.set(n - 1, 'а'); }
  for (const m of s.matchAll(/(сч|зч|жч)/g)) { nemye.add(m.index); osobo.set(m.index + 1, 'щ’:'); }
  for (const m of s.matchAll(/(тч|дч)/g)) { nemye.add(m.index); osobo.set(m.index + 1, 'ч’:'); }
  for (const m of s.matchAll(/(тц|дц)/g)) if (/[аеёиоуыэюя]/.test(s[m.index - 1] ?? '')) { nemye.add(m.index); osobo.set(m.index + 1, 'ц:'); }
  for (const m of s.matchAll(/[тд]с(?=к|тв)/g)) if (!nemye.has(m.index)) { nemye.add(m.index); osobo.set(m.index + 1, 'ц'); }
  for (const m of s.matchAll(/(сш|зш)/g)) { nemye.add(m.index); osobo.set(m.index + 1, 'ш:'); }
  for (const m of s.matchAll(/(сж|зж)/g)) { nemye.add(m.index); osobo.set(m.index + 1, 'ж:'); }
  if (/^председа/.test(s)) osobo.set(3, 'ц');
  // удвоенные: между гласными долгий звук, иначе обычный
  for (let i = 0; i + 1 < n; i++) if (s[i] === pr(i) && !gl(s[i]) && !nemye.has(i)) { nemye.add(i); if (/^расс[вк]/.test(s) || (gl(s[i + 2]) && !KRATKIE.test(s) && (!i || i - 1 === u || STYK.test(s.slice(0, i + 1)) || DOLGIE.test(s)))) dolgie.add(i + 1); }
  // тройные «сс» + согласная уже учтены выше
  const govorit_v = /(^|[^-])[оеё]го$/.test(s) && !NE_VO.test(s) ? n - 2 : -1;
  const segodnya = s.search(/сегодня/); const itogo = s === 'итого' ? 3 : -1;

  const soglasnye = [];
  for (let i = 0; i < n; i++) {
    const b = s[i];
    if (gl(b) || 'ьъ'.includes(b) || nemye.has(i)) continue;
    let q = { i, z: b, m: false, d: dolgie.has(i) };
    if (osobo.has(i)) { const o = osobo.get(i); q = { i, z: o[0], m: o.includes('’'), d: o.includes(':'), gotov: true }; } else {
      const sled = pr(i);
      if (b === 'щ' ) { q.m = true; q.d = true; } else if (b === 'ч' || b === 'й') q.m = true;
      else if (!'жшц'.includes(b)) q.m = 'еёюяи'.includes(sled) || sled === 'ь';
      if (TVERDO.some(([re, k]) => k === i && re.test(s))) { q.m = false; q.tverdo = true; }
      if (b === 'ч' && ((sled === 'н' && CHN_SHN.test(s)) || (CHTO.test(s) && sled === 'т'))) { q.z = 'ш'; q.m = false; }
      if (b === 'щ' && /помощни/.test(s)) { q.z = 'ш'; q.m = false; q.d = false; }
      if (b === 'д' && i === segodnya + 4 && segodnya >= 0) q.m = true;
      if (b === 'г' && (i === govorit_v || i === itogo || (segodnya >= 0 && i === segodnya + 2))) q.z = 'в';
      if (b === 'г' && G_V_H.test(s) && /[кч]/.test(sled)) { q.z = 'х'; q.gotov = true; }
      if (s === 'бог') { if (b === 'г') { q.z = 'х'; q.gotov = true; } }
    }
    soglasnye.push(q);
  }
  // звонкость: справа налево
  const poDva = (q, i) => soglasnye.find((x) => x.i > q.i && [...s.slice(q.i + 1, x.i)].every((_, k) => !gl(s[q.i + 1 + k])));
  for (let k = soglasnye.length - 1; k >= 0; k--) {
    const q = soglasnye[k]; const d = poDva(q);
    const vKonce = !d && [...s.slice(q.i + 1)].every((b) => !gl(b));
    if (ZVON.includes(q.z) && (vKonce || (d && 'пфктшсхцчщ'.includes(d.z)))) q.z = PARA.get(q.z);
    else if (d && GLUH.includes(q.z) && 'бгджз'.includes(d.z)) q.z = PARA.get(q.z);
  }
  // смягчение перед мягким: з, с перед д’, т’, н’; н перед д’, т’, ч’, щ’
  for (let k = soglasnye.length - 2; k >= 0; k--) {
    const q = soglasnye[k]; const d = poDva(q);
    if (!d || !d.m || q.m || s.slice(q.i + 1, d.i).includes('ъ')) continue;
    if ('зс'.includes(q.z) && 'дтн'.includes(d.z)) q.m = true;
    if (q.z === 'н' && 'дтчщ'.includes(d.z)) q.m = true;
  }
  // «отдать»: два одинаковых звука подряд сливаются в долгий
  for (let k = soglasnye.length - 2; k >= 0; k--) {
    const q = soglasnye[k]; const d = soglasnye[k + 1];
    if (d.i === q.i + 1 && q.z === d.z && s[q.i] !== s[d.i] && !d.d && !d.gotov) { d.d = true; nemye.add(q.i); soglasnye.splice(k, 1); }
  }
  for (const i of nemye) if (!propali.has(i) && !slito.has(i)) slito.set(i, 1);
  for (const q of soglasnye) z[q.i].zv = [`${q.z}${q.m ? '’' : ''}${q.d ? ':' : ''}`];

  // гласные
  for (let i = 0; i < n; i++) {
    const b = s[i]; if (!gl(b)) continue;
    if (osobo.has(i)) { z[i].zv = [osobo.get(i)]; continue; }
    const ud = i === u; const L = lv(i);
    const yot = (YOT[b] && (!i || gl(L) || 'ьъ'.includes(L))) || (b === 'и' && L === 'ь') || (b === 'о' && L === 'ь');
    const sogl = soglasnye.find((q) => q.i === i - 1);
    const posleTv = !yot && 'жшц'.includes(L ?? '-'); // после Ж, Ш, Ц
    let v = YOT[b] ?? b;
    if (b === 'и' && posleTv) v = 'ы';
    if (!ud) {
      if (b === 'о') v = TOL_KO_O.test(s) ? 'о' : 'а';
      if (b === 'э') v = 'и';
      if (b === 'а' && 'чщ'.includes(L ?? '-') && i < u) v = 'и';
      if (b === 'е') v = posleTv ? (i === n - 1 ? 'э' : 'ы') : sogl?.tverdo ? 'э' : 'и';
      if (b === 'я') v = i > u && /^(ми?|х)?$/.test(s.slice(i + 1)) ? 'а' : 'и';
      if (b === 'ё') v = 'о';
    }
    z[i].zv = yot ? ['й’', v] : [v];
  }
  const zvuki = z.flatMap((q, i) => q.zv.map((t) => opisat(t, i, i === u && !t.startsWith('й'))));
  return { s: slovo, u, bukvy: z, nemye, slito, zvuki, slogi: slogi(slovo) };
}

const NEPARNYE_ZV = 'лмнрй';
function opisat(t, i, ud) {
  const c = t[0];
  if ('аоуыиэ'.includes(c)) return { z: t, i, gl: true, ud };
  return { z: t, i, gl: false, ud: false, zvonkiy: (ZVON + NEPARNYE_ZV).includes(c), para: PARA.has(c) ? PARA.get(c) : '', myagkiy: t.includes('’'), paraM: !'жшцчщй'.includes(c), dolgiy: t.includes(':') };
}
/** «согл., зв. парн., тв. парн.» — как в тетради; polno — без сокращений. */
export function harakteristika(q, polno = false) {
  if (q.gl) return polno ? `гласный, ${q.ud ? 'ударный' : 'безударный'}` : `гл., ${q.ud ? 'уд.' : 'безуд.'}`;
  const p = (v) => (polno ? (v ? 'парный' : 'непарный') : v ? 'парн.' : 'непарн.');
  return polno ? `согласный, ${q.zvonkiy ? 'звонкий' : 'глухой'} ${p(q.para)}, ${q.myagkiy ? 'мягкий' : 'твёрдый'} ${p(q.paraM)}` : `согл., ${q.zvonkiy ? 'зв.' : 'гл.'} ${p(q.para)}, ${q.myagkiy ? 'мягк.' : 'тв.'} ${p(q.paraM)}`;
}

const B = (b) => b.toUpperCase();
/** Объяснения к разбору: только там, где буква и звук расходятся. */
export function pochemu({ s: slovo, u, bukvy }) {
  const s = slovo.toLowerCase(); const out = []; const est = new Set();
  const skazat = (k, t) => { if (!est.has(k)) { est.add(k); out.push(t); } };
  const zv = (i) => bukvy[i].zv.join('');
  const spisok = (usl) => [...new Set([...s].map((b, i) => (usl(b, i) ? B(b) : '')).filter(Boolean))];
  // безударные
  const aa = spisok((b, i) => i !== u && b === 'о' && zv(i) === 'а');
  if (aa.length) skazat('о', 'Без ударения О записываем как [а].');
  const ii = spisok((b, i) => i !== u && 'ея'.includes(b) && bukvy[i].zv.length === 1 && zv(i) === 'и');
  if (ii.length) skazat('и', `Без ударения ${ii.join(' и ')} после мягкого согласного записываем как [и].`);
  if ([...s].some((b, i) => i !== u && b === 'а' && zv(i) === 'и')) skazat('ча', 'Без ударения А после Ч и Щ ближе к [и]. В начальной школе часто пишут [а].');
  if (s[0] === 'э' && u !== 0) skazat('э', 'Без ударения Э в начале слова ближе к [и]. В начальной школе часто пишут [э].');
  // Е, Ё, Ю, Я и мягкий знак
  [...s].forEach((b, i) => {
    if (bukvy[i].zv[0] !== 'й’' || b === 'й') return;
    const L = s[i - 1];
    const gde = !i ? 'в начале слова' : L === 'ь' ? 'после мягкого знака' : L === 'ъ' ? 'после твёрдого знака' : 'после гласной';
    skazat(`йот${b}${gde}`, `${B(b)} ${gde} даёт два звука: [${bukvy[i].zv.join('')}]${i !== u && 'ея'.includes(b) && zv(i).endsWith('и') ? ', без ударения вместо гласной слышно [и]' : ''}.`);
  });
  // согласные
  [...s].forEach((b, i) => {
    if (GLASNYE.includes(b)) { if ('иеё'.includes(b) && 'жшц'.includes(s[i - 1] ?? '-') && bukvy[i].zv.length) { if (b === 'и') skazat('жи', `${B(s[i - 1])} всегда твёрдый, поэтому после него слышно [ы].`); if (b === 'ё') skazat('жё', `${B(s[i - 1])} всегда твёрдый, поэтому Ё после него обозначает только [о].`); if (b === 'е' && i !== u && zv(i) === 'ы') skazat('же', `После твёрдого ${B(s[i - 1])} безударная Е читается как [ы].`); } return; }
    if (b === 'ь') { const L = s[i - 1]; if (GLASNYE.includes(s[i + 1] ?? '-')) return; if (/ться$/.test(s) && i === s.length - 3) return; skazat(`ь${L}`, 'жш'.includes(L) ? `Мягкий знак звука не даёт, а ${B(L)} остаётся твёрдым.` : 'чщ'.includes(L) ? `Мягкий знак звука не даёт, ${B(L)} и без него мягкий.` : `Мягкий знак звука не даёт, он смягчает ${B(L)}.`); return; }
    if (b === 'ъ') { skazat('ъ', 'Твёрдый знак звука не даёт.'); return; }
    if (!bukvy[i].zv.length) {
      const n = s[i + 1];
      if (/т(ь)?ся$/.test(s) && i >= s.length - 4) { skazat('тся', `${s.endsWith('ться') ? 'ТЬСЯ' : 'ТСЯ'} на конце читается как [ц:а].`); return; }
      if (n === b) { const d = bukvy[i + 1].zv[0]?.includes(':'); skazat(`дв${b}`, `Две ${B(b)} дают один ${d ? 'долгий ' : ''}звук.`); return; }
      const p = bukvy[i + 1].zv[0];
      if (p && /^(сч|зч|жч|тч|дч|тц|дц|сш|зш|сж|зж|тс|дс|тд|дт|сз|зс)$/.test(b + n)) { skazat(b + n, `${B(b + n)} сливаются в один звук [${p}].`); return; }
      skazat(`нем${b}`, `${B(b)} не произносится.`); return;
    }
    const z = bukvy[i].zv[0]; const c = z[0];
    if (c === b) return;
    if (b === 'д' && c === 'ц') { skazat('дц', 'Д перед С читается как [ц].'); return; }
    if (b === 'ч' && c === 'ш') { skazat('чш', 'Ч здесь читается как [ш].'); return; }
    if (b === 'щ' && c === 'ш') { skazat('щш', 'Щ здесь читается как [ш].'); return; }
    if (b === 'г' && c === 'в') { skazat('гв', 'Г здесь читается как [в].'); return; }
    if (b === 'г' && c === 'х') { skazat('гх', 'Г здесь читается как [х].'); return; }
    if (PARA.get(b) === c) {
      const n = [...s.slice(i + 1)].find((x) => !'ьъ'.includes(x));
      skazat(`пара${b}`, !n ? `${B(b)} на конце слова оглушается: [${z}].` : GLUH.includes(c) ? `${B(b)} перед глухим согласным оглушается: [${z}].` : `${B(b)} перед звонким согласным озвончается: [${z}].`);
    }
  });
  // мягкость без мягкого знака
  [...s].forEach((b, i) => { const z = bukvy[i].zv[0]; if ('зснд'.includes(b) && z?.includes('’') && s[i + 1] && !'еёюяиь'.includes(s[i + 1])) skazat(`мяг${b}`, `${B(b)} смягчается перед мягким согласным.`); });
  if ([...s].some((b, i) => b === 'е' && i && TVERDO.some(([re, k]) => k === i - 1 && re.test(s)))) skazat('тв', 'Перед Е согласный здесь твёрдый: так читают многие заимствованные слова.');
  return out;
}
