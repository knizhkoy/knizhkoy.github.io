// Поиск по каталогу листов: без окончаний, «ё» равно «е», сначала листы, где есть все слова запроса, а если таких нет — где есть хотя бы половина.
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
const SKIP = new Set(['для', 'на', 'в', 'и', 'с', 'из', 'по', 'к', 'распечатать', 'скачать', 'бесплатно', 'шаблон', 'шаблоны', 'детей', 'а4']);
/** Основа слова: длинным словам отрезаем окончание. */
export const stem = (w) => (w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w);
export function find(list, query) {
  const all = norm(query).split(/[^a-zа-я0-9]+/).filter(Boolean);
  const words = all.filter((w) => !SKIP.has(w)).map(stem);
  if (!words.length) return all.length ? list : [];
  const hits = list
    .map((x, i) => {
      const t = norm(x.t).split(/[^a-zа-я0-9]+/);
      const rest = norm(`${x.w} ${x.g}`).split(/[^a-zа-я0-9]+/);
      let score = x.p ? 0.5 : 0;
      let miss = 0;
      for (const w of words) {
        if (t.some((v) => v.startsWith(w))) score += 3;
        else if (rest.some((v) => v.startsWith(w))) score += 1;
        else miss++;
      }
      return { x, score, miss, i };
    })
    .filter((r) => r.miss <= words.length / 2 && r.miss < words.length);
  const best = Math.min(...hits.map((r) => r.miss));
  return hits
    .filter((r) => r.miss === best)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((r) => r.x);
}
