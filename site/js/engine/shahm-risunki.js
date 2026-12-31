// Авторские простые контуры фигур, общие для экрана, памяток и вырезания.
// У каждой фигуры основание и силуэт различимы даже в маленькой клетке.
const SHAPES={
 P:[['M7 27L25 27L24 23L20 21L19 15L21 13L21 10L19 7L16 6L13 7L11 10L11 13L13 15L12 21L8 23Z'],['M8 23H24','line']],
 R:[['M6 6H11V10H14V6H18V10H21V6H26V14L22 17L23 22L26 24V28H6V24L9 22L10 17L6 14Z'],['M10 17H22M8 24H24','line']],
 N:[['M5 27H27L25 23L23 13L20 8L15 5L14 10L10 12L5 19L8 22L14 19L13 24L6 24Z'],['M15 13L17 13M10 18L13 17M20 9L19 7','line']],
 B:[['M7 27H25L23 23L20 20L19 17Q26 12 16 4Q6 12 13 17L12 20L9 23Z'],['M16 8L20 13M12 20H20M9 23H23','line']],
 Q:[['M6 9L10 20L8 23L6 27H26L24 23L22 20L26 9L20 14L16 7L12 14Z'],['M4 6A2 2 0 1 0 8 6A2 2 0 1 0 4 6M14 4A2 2 0 1 0 18 4A2 2 0 1 0 14 4M24 6A2 2 0 1 0 28 6A2 2 0 1 0 24 6'],['M10 20H22M8 23H24','line']],
 K:[['M16 11Q8 5 7 13L11 20L9 23L7 27H25L23 23L21 20L25 13Q24 5 16 11Z'],['M16 3V11M12 6H20','kontur'],['M11 20H21M9 23H23','line']]
};
export function pieceParts(v,x=0,y=0,size=32){if(!v)return [];const white=v===v.toUpperCase(),fill=white?'#ffffff':'#253042',stroke='#18212c',accent=white?'#18212c':'#ffffff';return SHAPES[v.toUpperCase()].map(([d,k])=>({d,m:[x,y,size/32],fill:k?'none':fill,stroke:k==='line'?accent:stroke,lw:1.35*size/32}));}
export function pieceSVG(v){if(!v)return '';return '<svg viewBox="0 0 32 32" aria-hidden="true">'+pieceParts(v).map(q=>'<path d="'+q.d+'" fill="'+q.fill+'" stroke="'+q.stroke+'" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/>').join('')+'</svg>';}
