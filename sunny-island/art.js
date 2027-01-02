// 圖像：img/ 裡的圖都由 Gemini 繪製，介面箭頭是 SVG
const im=(n,x='')=>`<image href="img/${n}.webp" width="256" height="256" ${x}/>`;
const pic=n=>`<svg class="p" viewBox="0 0 256 256" aria-hidden="true">${im(n)}</svg>`;
const ln=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const UI={
 ok:ln('<path d="M4.500 12.500l5 5L19.500 7"/>'),right:ln('<path d="M4 12h15M13 6l6 6-6 6"/>'),undo:ln('<path d="M8 5L3.500 9.500 8 14M4 9.500h10a5 5 0 010 10h-4"/>'),
 back:ln('<path d="M3 11l9-8 9 8M5.5 9.5V20h13V9.5M10 20v-6h4v6"/>'),
 left:ln('<path d="M15 5l-7 7 7 7"/>'),
 play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5c0-1 1-1.600 1.900-1l11 7.400c.8.500.8 1.700 0 2.200l-11 7.400c-.900.600-1.900 0-1.900-1z" fill="currentColor"/></svg>',
 spk:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#fff"/><path d="M15.500 9a4.500 4.500 0 010 6M18.300 6.500a8 8 0 010 11"/></svg>',
 again:ln('<path d="M20 12a8 8 0 11-2.500-5.800M20 3.500V8h-4.500"/>'),
 star:pic('star'),
};
const CAT=(sleep,head)=>`<svg class="cat" viewBox="${head?'30 0 170 170':'0 0 256 256'}" aria-hidden="true">${sleep?im('cat-sleep'):im('cat-shut','class="sh"')+im('cat-open','class="op"')}</svg>`;
const HOUSE=k=>`<img src="img/h-${k}.webp" alt="" draggable="false">`;
const SEA='<div class="sea" aria-hidden="true"></div>';
const stk=n=>`<img class="p" src="img/st-${n}.webp" alt="" draggable="false">`;
// 小鼓：拍節奏用
const DRUM='<svg viewBox="0 0 200 150" class="p" aria-hidden="true"><path d="M22 48v58c0 20 35 36 78 36s78-16 78-36V48z" fill="#c9785a" stroke="#6e4e38" stroke-width="3"/><path d="M22 56l26 74 26-62 26 72 26-72 26 62 26-74" fill="none" stroke="#fbf1d8" stroke-width="4" stroke-linejoin="round"/><path d="M22 106c0 20 35 36 78 36s78-16 78-36" fill="none" stroke="#8a5f3e" stroke-width="9"/><ellipse cx="100" cy="46" rx="80" ry="32" fill="#8a5f3e" stroke="#6e4e38" stroke-width="3"/><ellipse cx="100" cy="43" rx="72" ry="26" fill="#fdf6e4" stroke="#6e4e38" stroke-width="2"/><ellipse cx="88" cy="38" rx="34" ry="10" fill="#fff" opacity=".7"/></svg>';
// 直式注音：['ㄇㄠ','ㄇㄧ'] → 直排，聲調在右、輕聲在上
const zy=a=>'<span class="zy">'+a.map(s=>{const t=s.match(/[ˊˇˋ]/),l=s[0]==='˙';return `<span><i>${l?'<b class="lt">˙</b>':''}${s.replace(/[ˊˇˋ˙]/g,'').split('').map(c=>`<b style="font-weight:400">${c}</b>`).join('')}</i><u>${t?t[0]:''}</u></span>`}).join('')+'</span>';

const CLEF='M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 288 1100Q295 1142 307 1177Q320 1217 341 1252Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 632 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -164Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -314Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -378Q231 -359 208 -324Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 192 675Q253 741 314 801ZM341 826Q364 838 390 870Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 398 1162Q376 1140 358 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383ZM398 379Q371 373 347 354Q323 334 308 306Q294 279 294 248Q294 223 307 196Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 302 442Q334 474 374 490L345 641Q229 547 174 456Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 420 35Q441 39 464 45Z';
// 給不識字的孩子看的圖示
const HAND='<svg viewBox="0 0 80 96" aria-hidden="true"><path d="M27 8c5 0 8 4 8 9v24l2-1c1-4 10-5 12 0l1 2c3-3 11-2 12 3v3c4-2 11 0 11 6v15c0 15-9 23-23 23-12 0-18-5-23-14L13 58c-3-6 4-11 9-6l-3 2V17c0-5 3-9 8-9z" fill="#fff6e6" stroke="#6e4e38" stroke-width="3.5" stroke-linejoin="round"/><path d="M37 41v11M50 42v11M62 48v8" stroke="#6e4e38" stroke-width="3" stroke-linecap="round"/></svg>';
const KBI='<svg viewBox="0 0 120 80" class="kbi" aria-hidden="true"><rect x="2" y="2" width="116" height="76" rx="5" fill="#8a5f3e"/>'+[0,1,2,3,4].map(i=>`<rect x="${7+i*21.4}" y="14" width="20.4" height="60" rx="2.5" fill="#fffdf5" stroke="#6e4e38"/>`).join('')+[0,1,3].map(i=>`<rect x="${20.9+i*21.4}" y="14" width="13" height="36" rx="2" fill="#332b26"/>`).join('')+'</svg>';
const PUZ='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 34h20c-7-17 21-17 14 0h20v20c17-7 17 21 0 14v20H14V68c14 6 14-20 0-14z" fill="#7ba368" stroke="#4f3a2a" stroke-width="4" stroke-linejoin="round"/></svg>';
const NTS='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M36 74V24l42-9v50" fill="none" stroke="#5a4377" stroke-width="7" stroke-linejoin="round"/><path d="M36 38l42-9" stroke="#5a4377" stroke-width="7"/><ellipse cx="25" cy="76" rx="14" ry="10.500" fill="#5a4377" transform="rotate(-18 25 76)"/><ellipse cx="67" cy="67" rx="14" ry="10.500" fill="#5a4377" transform="rotate(-18 67 67)"/></svg>';
const abc=a=>a.map((x,i)=>`<i style="color:${['#b04a38','#4a6a51','#3f6c94'][i]}">${x}</i>`).join('');
const SIGN={math:abc(['1','2','3']),zhu:abc(['ㄅ','ㄆ','ㄇ']),eng:abc(['A','B','C']),mus:NTS+KBI,brain:PUZ+'<i style="color:#b04a38">?</i>'};
const ISLE='<img src="img/i-isle.webp" alt="" draggable="false">';

// 鋼琴「真實大小」：手放在琴鍵上、左右箭頭；平板轉橫的圖示
const REALI='<svg viewBox="0 0 64 52" aria-hidden="true"><g fill="#fffdf5" stroke="#6e4e38" stroke-width="2"><rect x="3" y="20" width="19" height="29" rx="3"/><rect x="22.500" y="20" width="19" height="29" rx="3"/><rect x="42" y="20" width="19" height="29" rx="3"/></g><g fill="#332b26"><rect x="16.500" y="20" width="11" height="17" rx="1.500"/><rect x="36" y="20" width="11" height="17" rx="1.500"/></g><path d="M6 9h52M12 3L5 9l7 6M52 3l7 6-7 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TURNI='<svg viewBox="0 0 200 160" aria-hidden="true"><rect class="tb" x="65" y="25" width="70" height="104" rx="9" fill="#fffdf5" stroke="#6e4e38" stroke-width="5"/><path d="M158 40a72 72 0 0 1 8 62M172 92l-7 14-13-9" fill="none" stroke="#a8523d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
