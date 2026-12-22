// Контуры считаются несколько секунд — в отдельном потоке, чтобы страница не замирала.
// Рисует нейросеть; она один раз скачивается (8 МБ), и пока её нет, показываем рисунок попроще, без неё.
// Не загрузилась или не запустилась (нет интернета, старый телефон) — остаётся простой.
import { prepare } from './engine/kontur.js';
import { input, fromNet } from './engine/kontur-net.js';

const HOME = new URL('../vendor/onnx/', import.meta.url).href;
const FILES = { 'ort-wasm-simd-threaded.wasm': 14848852, 'kontury.onnx': 4339618 }; // размеры — для процентов

let net; // обещание функции «снимок → ответ»
let ready = false;
const load = () => (net ??= start().catch((e) => { net = undefined; throw e; })); // не вышло — попробуем со следующим фото
async function start() {
  // Самая короткая программа с быстрыми командами процессора: не принимается — незачем и скачивать
  if (!WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]))) throw new Error('старый браузер');
  const got = {};
  const all = Object.values(FILES).reduce((a, b) => a + b);
  const get = async (name) => {
    const res = await fetch(HOME + name);
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    const parts = [];
    got[name] = 0;
    for (const reader = res.body.getReader(); ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      got[name] += value.length;
      postMessage({ share: Math.min(0.99, Object.values(got).reduce((a, b) => a + b) / all) });
    }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  };
  const [wasm, model] = await Promise.all(Object.keys(FILES).map(get));
  const ort = await import(`${HOME}ort.wasm.min.mjs`); // после них: неудачный import браузер запоминает и второй раз не пробует
  Object.assign(ort.env.wasm, { numThreads: 1, wasmPaths: HOME, wasmBinary: wasm.buffer });
  const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
  ready = true;
  return async ({ px, w, h }) => (await session.run({ input: new ort.Tensor('float32', input(px, w, h), [1, 3, h, w]) })).output.data;
}

let job; // последнее фото
let draw; // его рисунок
let set; // последние положения ползунков
function post(stage) {
  const mask = draw(set.detail, set.thick);
  postMessage({ mask, w: job.w, h: job.h, turn: job.turn, stage }, [mask.buffer]);
}

let stage;
onmessage = async ({ data }) => {
  if (data.warm) return load().catch(() => {});
  set = data;
  if (!data.px) return post(stage); // только ползунки
  const mine = (job = data);
  const simple = () => (mine.simple ??= prepare(mine.px, mine.w, mine.h));
  if (!ready) {
    draw = simple();
    post((stage = 'rough'));
  }
  try {
    const run = await load();
    if (mine !== job) return;
    postMessage({ stage: 'draw' });
    const { small } = mine;
    const paper = await run(small);
    if (mine !== job) return;
    draw = fromNet(paper, small.w, small.h, mine.w, mine.h);
    stage = 'done';
  } catch {
    if (mine !== job) return;
    draw = simple();
    stage = 'simple';
  }
  post(stage);
};
