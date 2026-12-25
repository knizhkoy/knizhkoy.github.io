// Семейные традиции на печать: список и карточки для банки. Листы рисует proekt.js.
import { NA_LISTE } from './proekt.js';

const porciyami = (vse, n) => Array.from({ length: Math.ceil(vse.length / n) }, (_, i) => vse.slice(i * n, i * n + n));

/** Отмеченные традиции списком: по 12 на лист, под последними строчки для своих. */
export const spiskom = (tradicii, zag = 'Традиции нашей семьи') => porciyami(tradicii, 12).map((punkty, i, vse) => ({ tip: 'spisok', zag, punkty, eshche: i === vse.length - 1 ? 'А ещё мы придумали:' : '' }));
/** Карточки на вырезание. karty — [группа, цвет, что сделать]; пустых столько, чтобы лист был полным. */
export const kartochkami = (karty) => porciyami(karty, NA_LISTE).map((k) => ({ tip: 'banka', karty: [...k, ...Array(NA_LISTE - k.length).fill(['Наша идея', '#ffffff', ''])] }));
