// Контуры считаются пару секунд — в отдельном потоке, чтобы страница не замирала.
import { kontur } from './engine/kontur.js';

onmessage = ({ data: { px, w, h, detail, thick } }) => {
  const mask = kontur(px, w, h, detail, thick);
  postMessage({ mask, w, h }, [mask.buffer]);
};
