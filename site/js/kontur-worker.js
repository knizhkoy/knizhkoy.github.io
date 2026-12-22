// Контуры считаются несколько секунд — в отдельном потоке, чтобы страница не замирала.
import { prepare } from './engine/kontur.js';

let draw;
onmessage = ({ data: { px, w, h, detail, thick } }) => {
  if (px) draw = prepare(px, w, h); // новое фото или другой кадр
  const mask = draw(detail, thick);
  postMessage({ mask, w, h }, [mask.buffer]);
};
