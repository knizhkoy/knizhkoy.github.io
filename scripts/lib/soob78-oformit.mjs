// Общая чистка текстов сообщений: абзацы через пустую строку, неразрывные пробелы у чисел, веков, инициалов и тире.
const NB = '\u00a0';

export const nb = (s) => String(s)
  .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NB}`)
  .replace(/(\d) (?=[а-яё°%])/gi, `$1${NB}`)
  .replace(/([IVX]) (?=век|столети)/g, `$1${NB}`)
  .replace(/(?<![А-Яа-яЁё])([А-ЯЁ]\.) (?=[А-ЯЁ])/g, `$1${NB}`)
  .replace(/ – /g, `${NB}– `);

/** Текст в абзацы: пустая строка в исходнике делит абзацы, остальные переносы – обычные пробелы. */
export const abzacy = (s) => String(s).trim().split(/\n\s*\n/).map((a) => a.replace(/[ \t\r\n]+/g, ' ').trim());

export const oformit = (t) => ({
  ...t,
  plan: t.plan.map(nb),
  korotkiy: nb(abzacy(t.korotkiy).join('\n\n')),
  podrobnyy: nb(abzacy(t.podrobnyy).join('\n\n')),
  fakt: nb(t.fakt),
  slova: t.slova.map(([w, o]) => [w, nb(o)]),
  voprosy: t.voprosy.map(([v, o]) => [nb(v), nb(o)])
});
