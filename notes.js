const alphabet=['D','Es','C','H'];
const names={D:'Ре',Es:'Ми♭',C:'До',H:'Си'};
const y={C:100,D:94,Es:88,H:64};
function score(code,labels=false){
 const w=68+code.length*55;
 const lines=[40,52,64,76,88].map(v=>`<line x1="7" x2="${w-5}" y1="${v}" y2="${v}" stroke="currentColor" stroke-width="1.1" opacity=".65"/>`).join('');
 const clef=`<g transform="translate(10,18)" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 63 C5 65 1 48 11 37 C21 26 34 21 28 7 C24 -4 14 10 16 25 L24 69 C27 84 12 86 9 77 M23 62 C36 61 36 43 23 42 C14 41 10 50 18 56"/><ellipse cx="10" cy="77" rx="3" ry="3.5" fill="currentColor"/></g>`;
 const parts=code.map((n,i)=>{const x=68+i*55,c=y[n],d=n==='H';return `<g>${n==='C'?`<line x1="${x-12}" x2="${x+12}" y1="100" y2="100" stroke="currentColor" stroke-width="1.4"/>`:''}${n==='Es'?`<path d="M${x-17} ${c-23}v27c13-9 10-16 0-8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`:''}<ellipse cx="${x}" cy="${c}" rx="8.2" ry="5.7" transform="rotate(-17 ${x} ${c})" fill="currentColor"/><line x1="${x+(d?-7:7)}" x2="${x+(d?-7:7)}" y1="${c}" y2="${c+(d?35:-34)}" stroke="currentColor" stroke-width="1.8"/>${labels?`<text x="${x}" y="122" text-anchor="middle" fill="currentColor" font-size="13" font-family="Georgia,serif">${n}</text>`:''}</g>`}).join('');
 return `<svg class="score" viewBox="0 0 ${w} ${labels?127:110}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${lines}${clef}${parts}</svg>`;
}
