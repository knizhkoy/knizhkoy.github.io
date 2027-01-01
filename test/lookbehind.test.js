// Safari до 16.4 не понимает просмотр назад и не загружает весь файл.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOREN = fileURLToPath(new URL('../site/js/', import.meta.url));
const faily = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? (e.name === 'vendor' ? [] : faily(join(d, e.name)))
  : /\.m?js$/.test(e.name) ? [join(d, e.name)] : []));

// Строки и регулярные выражения захватываем целиком, чтобы «//» внутри них не считать комментарием.
const KUSKI = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g;
const bezKommentariev = (t) => t.replace(KUSKI, (m, kom) => (kom ? '' : m));
// Python-код внутри данных (egeinf) браузер не разбирает.
const bezPython = (t) => t.replace(/"python":"(?:\\.|[^"\\])*"/g, '');

test('в site/js нет просмотра назад (?<= и (?<! вне комментариев', () => {
  const plohie = faily(KOREN).filter((f) => /\(\?<[=!]/.test(bezPython(bezKommentariev(readFileSync(f, 'utf8')))));
  assert.deepEqual(plohie, []);
});
