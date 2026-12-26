/** Original school diagram. The lines indicate parts, not edible identification. */
export function mushroomSvg({answer=true,bw=false}={}) {
  const cap=bw?'#fff':'#c38d61', stem=bw?'#fff':'#f1e2bd', soil=bw?'#fff':'#e7d2ab';
  const ink='#272727';
  const labels=[
    [122,51,245,36,'Шляпка'],[139,99,245,91,'Спороносный слой'],[122,134,245,145,'Ножка'],[126,185,245,200,'Грибница']
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 235" role="img" aria-label="Строение шляпочного гриба" font-family="sans-serif" font-size="14">
  <path d="M10 159 H410 V225 H10 Z" fill="${soil}" stroke="${ink}" stroke-width="1.3"/>
  <g fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round">
  <path d="M119 156 Q109 178 77 188 T29 214 M118 166 Q144 184 174 187 L218 211 M113 173 Q104 195 110 215 M132 177 L154 214 M77 188 L57 179 M73 190 L64 209 M169 188 L191 179 M178 194 L175 218 M106 192 L87 204 M145 201 L129 218"/>
  </g>
  <path d="M104 85 Q112 120 102 158 Q120 168 139 158 Q128 121 134 85 Z" fill="${stem}" stroke="${ink}" stroke-width="2"/>
  <ellipse cx="119" cy="87" rx="84" ry="15" fill="${stem}" stroke="${ink}" stroke-width="2"/>
  <g stroke="${ink}" stroke-width="1.4"><path d="M49 86 Q82 93 109 93 M63 81 L87 90 M78 80 L98 89 M94 79 L107 87 M137 94 Q162 92 187 85 M151 89 L173 80 M161 87 L185 81"/></g>
  <path d="M35 87 C34 32 78 14 119 14 S202 35 203 87 Q119 73 35 87 Z" fill="${cap}" stroke="${ink}" stroke-width="2.2"/>
  ${labels.map(([x,y,tx,ty,label])=>`<path d="M${x} ${y} L${tx-7} ${ty}" fill="none" stroke="${ink}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.2" fill="${ink}"/>${answer?`<text x="${tx}" y="${ty+4}" fill="${ink}">${label}</text>`:`<path d="M${tx} ${ty+5} h160" fill="none" stroke="${ink}" stroke-width="1.2"/>`}`).join('')}
  </svg>`;
}
