// 畫面切換、回合流程、貼紙、給大人
const app=document.getElementById('app'),fx=document.getElementById('fx');
const KEY='sunny-island-1';let st={lv:{},n:{},stick:[],tr:{},pos:[]};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)st={...st,...o}}catch(e){}
const save=()=>{st.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}cloud.push()};
// 紀錄也存在使用者自己的 Claude 帳號（data/users/<id>/save）：App 重開後，瀏覽器裡的紀錄可能被清空
const cloud={on:0,doc:null,dirty:0,busy:0,t:0,tries:0,
 // 合併兩份紀錄：貼紙取聯集、回數取大的，其他用比較新的；清除過的那份（z 比較大）整份為準
 merge(a,b){if((a.z||0)!==(b.z||0))return(a.z||0)>(b.z||0)?a:b;const[o,w]=(a.at||0)>(b.at||0)?[b,a]:[a,b],n={...o.n};for(const g in w.n)n[g]=Math.max(n[g]||0,w.n[g]);
  // 這次開啟第一次合併時，難度取高的，免得剛開就玩的那一回把舊進度壓低；之後以比較新的為準
  const lv={...o.lv,...w.lv};if(!this.met)for(const g in lv)lv[g]=Math.max(o.lv[g]||0,w.lv[g]||0);
  return{...o,...w,lv,tr:{...o.tr,...w.tr},cal:{...o.cal,...w.cal},n,stick:[...new Set([...(o.stick||[]),...(w.stick||[])])],...((a.pa||0)>=(b.pa||0)||$('.pl.up')?{pos:a.pos||[],pa:a.pa}:{pos:b.pos||[],pa:b.pa})}},
 async pull(){const s=await this.doc.get();if(!s.exists){if(s.metadata&&s.metadata.fromCache)throw Error('offline');return}const d=JSON.parse(JSON.stringify(s.data())),b=JSON.stringify([st.stick,st.pos]);
  st={...st,...this.merge(st,d)};st.stick=st.stick.filter(x=>STICK.includes(x));st.pos=st.pos.filter(x=>Array.isArray(x)&&STICK.includes(x[0]));
  try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}this.met=1;if(JSON.stringify([st.stick,st.pos])!==b)this.show();if(s.metadata&&s.metadata.fromCache)throw Error('offline')},
 // 雲端的貼紙晚到時，直接補到眼前的畫面上
 show(){if($('.home')){const v=$('#pr');v.outerHTML=parade();$('#pr').onclick=()=>{SFX.pop();book()};$$('.sea .pl').forEach(x=>x.remove());$('.sea').insertAdjacentHTML('beforeend',placed());$('#bk').innerHTML=pic('sticker-book')+(st.stick.length?`<em>${st.stick.length}</em>`:'')}else if($('.scr.book'))book();else if($('.mine')&&!$('.pl.up'))island()},
 push(){this.dirty=1;clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),500)},
 async flush(){clearTimeout(this.t);if(!this.doc||this.busy||!this.dirty)return;this.busy=1;try{await this.pull();this.dirty=0;await this.doc.set(JSON.parse(JSON.stringify(st)));this.on=1;this.tries=0}catch(e){this.dirty=1;this.on=0;if(e&&e.code==='invalid_argument'){this.no=1;this.doc=null}} // 用分享連結來的人不能寫入，就只存在瀏覽器
  this.busy=0;if(this.dirty&&this.doc)this.t=setTimeout(()=>this.flush(),this.on?500:Math.min(6e4,3000*2**this.tries++))},
 async start(){if(!window.claude||!claude.use)return;try{const[u,db]=await Promise.all([claude.use('user'),claude.use('db')]),id=u&&await u.id();if(!db||!id)return;this.doc=db.doc('data/users/'+id+'/save');this.dirty=1;await this.flush()}catch(e){}}};
document.addEventListener('visibilitychange',()=>{cloud.tries=0;cloud.flush()});addEventListener('online',()=>{cloud.tries=0;cloud.flush()});
const ZHU=g=>HOUSES.zhu.g.includes(g),MAX=g=>ZHU(g)?3:5,lvl=g=>Math.min(MAX(g),st.lv[g]||(ZHU(g)||EASY.includes(g)?1:2));
// 2026-12-31 改版：難度從 3 級變 5 級，已經玩過的遊戲至少從第 2 級開始
if(!st.v){for(const g in st.lv)if(!HOUSES.zhu.g.includes(g))st.lv[g]=Math.max(2,st.lv[g]);st.v=2}
const load=k=>{(HOUSES[k].pk||[]).forEach(p=>A.load(p));(HOUSES[k].later||[]).forEach(p=>A.fetch(p).catch(()=>{}))};
let tt;function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),5000)}
let view=0;const screen=(cls,html)=>{view++;A.stop();app.innerHTML=`<main class="scr ${cls}">${html}</main>`;return app.firstChild};
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
// 花瓣：只在完成一回合時飄下來
const petals=()=>{for(let i=0;i<14;i++){const s=document.createElement('i');s.innerHTML=pic('cherry-blossom');s.style.cssText=`left:${Math.random()*100}%;--x:${Math.random()*160-80}px;--d:${Math.random()*1.2}s;--z:${18+Math.random()*20}px`;fx.append(s);setTimeout(()=>s.remove(),4600)}};

// 全螢幕：在 App 裡玩時蓋掉上下的對話框和按鈕。進不去也沒關係，畫面底部會留安全區
const INC=!!window.claude||self!==top; // 在 Claude 裡面開；自己架的網站不需要全螢幕和底部安全區
const TOUCH=matchMedia('(pointer:coarse)').matches,isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const full=()=>{if(!INC||!TOUCH||st.fs===0||isFull())return;const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f)return;try{const p=f.call(d,{navigationUI:'hide'});p&&p.catch&&p.catch(()=>{})}catch(e){}};
const safe=()=>{document.body.classList.toggle('safe',INC&&TOUCH&&!isFull());requestAnimationFrame(()=>measure())};
document.addEventListener('fullscreenchange',safe);document.addEventListener('webkitfullscreenchange',safe);
let t0=0; // 連續玩的起點，用來提醒休息
function start(){document.body.classList.toggle('inc',INC);screen('start',`${SEA}<h1>晴天小島</h1>${CAT()}<button class="go" id="go">${UI.play}出發</button>${SIG}`);A.fetch('main').catch(()=>{});
 $('#go').onclick=()=>{A.boot();full();SFX.pop();t0=Date.now();A.load('main');home('p_hello');A.fetch('zhu').catch(()=>{});A.fetch('eng').catch(()=>{});A.fetch('piano').catch(()=>{})}}
// 收集到的貼紙在小島上排隊（最多排 14 張，最新的在最後面）；虛線圈是下一張的位置
const parade=(nw,tagName='button')=>{const n=st.stick.length,a=st.stick.slice(-14);return`<${tagName} class="parade" ${tagName==='button'?'id="pr"':''} style="--n:${a.length+1}" aria-label="收集到 ${n} 張貼紙，打開貼紙簿">${a.map((s,i)=>`<span class="${nw&&i===a.length-1?'new':''}" style="--i:${i}">${stk(s)}</span>`).join('')}${n<STICK.length?'<span class="nx"></span>':''}</${tagName}>`};
const placed=()=>st.pos.map(p=>`<span class="pl" style="left:${p[1]}%;top:${p[2]}%">${stk(p[0])}</span>`).join('');
function home(say='p_home'){
 screen('home',`${SEA}<div class="top"><h1>晴天小島</h1><button class="bkb" id="bk" aria-label="貼紙簿">${pic('sticker-book')}${st.stick.length?`<em>${st.stick.length}</em>`:''}</button><button class="adult" id="ad"><span>給大人<small>　按住</small></span></button></div>
 <div class="isle">${Object.entries(HOUSES).map(([k,h])=>`<button class="house" data-h="${k}">${HOUSE(k)}<b><span class="sgn">${SIGN[k]}</span><small>${h.t}</small></b></button>`).join('')}<button class="house" id="kit" aria-label="貓咪，再說一次">${CAT()}</button></div>${parade()}`);
 A.say(say).then(ok=>ok&&say==='p_hello'&&tourHome());$('#pr').onclick=()=>{SFX.pop();book()};
 $$('[data-h]').forEach(b=>b.onclick=()=>{full();SFX.pop();house(b.dataset.h)});
 $('#kit').onclick=()=>{SFX.tap();tourHome()};
 $('.sea').insertAdjacentHTML('beforeend',placed());$('#bk').onclick=()=>{SFX.pop();book()};
 const ad=$('#ad');let h;const dn=()=>{clearTimeout(h);ad.classList.add('hold');h=setTimeout(parent,1500)},up=()=>{clearTimeout(h);ad.classList.remove('hold')};
 ad.onpointerdown=dn;ad.onpointerup=ad.onpointerleave=ad.onpointercancel=()=>{if(ad.classList.contains('hold'))toast('請大人按住「給大人」約兩秒。');up()};ad.oncontextmenu=e=>e.preventDefault();
 ad.onkeydown=e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))dn()};ad.onkeyup=up;
}
// 貓咪一個一個唸名字，唸到誰誰就跳起來；孩子一按就停
async function tour(bs,key){const me=view;for(const b of bs){if(me!==view)return;b.classList.add('dn');const ok=await A.say(key(b));b.classList.toggle('dn',false);if(!ok)return}}
const tourHome=()=>tour($$('[data-h]'),b=>'p_n_h'+b.dataset.h),tourRoom=()=>tour($$('.gm'),b=>'p_n_'+b.dataset.g),toured={};
function house(k){const h=HOUSES[k];load(k);h.g.length&&warm(k);
 screen('room '+k,`<div class="top"><button class="rnd" id="b" aria-label="回小島">${ISLE}</button><h2><span class="sgn">${SIGN[k]}</span><small>${h.t}</small></h2></div><button class="say" id="s" aria-label="唸每個遊戲的名字">${CAT()}<span class="spk">${UI.spk}</span></button><div class="menu g${h.g.length}">${h.g.map((g,i)=>`<button class="gm" data-g="${g}" style="--i:${i}"><span class="pic">${G[g].pic()}</span><b>${G[g].t}</b></button>`).join('')}</div>`);
 A.say('p_h_'+k).then(ok=>{if(ok&&!toured[k]){toured[k]=1;tourRoom()}});$('#s').onclick=()=>{SFX.tap();tourRoom()};$('#b').onclick=()=>{SFX.tap();home()};$$('.gm').forEach(b=>b.onclick=()=>{full();SFX.pop();play(k,b.dataset.g)});
}
function frame(k,g,total,quiz){
 screen('room '+k+(quiz?' qz':''),`<div class="top bar"><button class="rnd" id="b" aria-label="回上一頁">${UI.left}</button><div class="dots" aria-hidden="true">${Array(total).fill(`<i>${pic('star')}</i>`).join('')}</div></div><button class="say" id="s" aria-label="再聽一次">${CAT()}<span class="spk">${UI.spk}</span></button><div class="stage"></div>`);
 $('#b').onclick=()=>{SFX.tap();house(k)};const el=$('.stage');measure();return el;
}
function measure(){const el=$('.stage');if(!el)return;const c=getComputedStyle(el),w=el.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),h=el.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom);ST.w=w;ST.h=h;el.style.setProperty('--w',w/100+'px');el.style.setProperty('--h',h/100+'px')}
addEventListener('resize',measure);
const warm=k=>{const W=innerWidth>innerHeight?'w':'t';[`room-${k}-${W}`,'t-card-y','star'].forEach(n=>{new Image().src=`img/${n}.webp`})};
const PRAISE=['p_ok1','p_ok2','p_ok4','p_ok5'];let lastP;
function play(k,g){
 const d=G[g];if(d.cards)return cards(k,g);if(d.trace)return trace(k,g);
 const total=d.free?0:d.total||5,lv0=lvl(g),el=frame(k,g,total,!!d.q),me=view;cue.g=g;let n=0,first=0,missed=0,rep=()=>{};
 const live=()=>me===view;$('#s').onclick=()=>rep();
 const api={lv:lv0,live,done:0,get n(){return n},ask:(...s)=>{rep=()=>A.say(...s);rep()},replay:f=>rep=f,miss:()=>missed++,
  finish:()=>live()&&finish(k,g),
  wrong(b,pre){missed++;SFX.no();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);A.say(...pre,one(['p_no1','p_no2','p_no3']))},
  async right(after,at,hear){if(api.done||!live())return;api.done=1;if(!missed)first++;SFX.yes();at&&at.classList&&at.classList.add('yes');const dot=$$('.dots i')[n];dot&&dot.classList.add('on');
   let p;const P=hear&&!missed?[...PRAISE,'p_ok3']:PRAISE;do p=one(P);while(p===lastP);lastP=p;
   await sleep(450);if(!live())return;await A.say(...after,p);if(!live())return;await sleep(300);if(!live())return;
   n++;if(n>=total){let up=0;if(first>=total-(total>3?1:0)){up=lv0<MAX(g);st.lv[g]=Math.min(MAX(g),lv0+1)}else if(total>1&&first<=1)st.lv[g]=Math.max(1,lv0-1);finish(k,g,up)}else{el.classList.add('out');await sleep(180);if(!live())return;next()}}};
 // 前三題都一次答對，最後兩題先試難一級的
 const next=()=>{el.classList.remove('out');measure();api.done=0;missed=0;api.lv=total===5&&n>2&&first===n?Math.min(MAX(g),lv0+1):lv0;if(d.play)return d.play(el,api);const q=d.q(api.lv,n);q.play?q.play(el,api):quiz(el,q,api)};next();
}
function quiz(el,q,api){
 const N=q.opts.length,f=q.show?(q.f||(q.pic?.4:.29)):.94;
 el.innerHTML=q.two?`<div class="two">${q.opts.map(o=>`<button class="opt grp">${o[1]}</button>`).join('')}</div>`:`${q.show?`<div class="show">${q.show}</div>`:''}<div class="opts ${q.pic?'pic':''} ${q.show?'':'solo'}" ${fit(N,f)}>${q.opts.map((o,i)=>`<button class="opt" style="--i:${i}">${o[1]}</button>`).join('')}</div>`;
 if(q.hide){const s=$('.show',el),peek=()=>{s.classList.remove('hid');clearTimeout(s._t);s._t=setTimeout(()=>!api.done&&s.classList.add('hid'),q.hide+(q.say?900:0))};peek();$('#s').addEventListener('click',()=>s.isConnected&&peek())}
 q.wire&&q.wire(el,api);let miss=0,busy=0;const box=$('.opts,.two',el),born=Date.now();
 // 要用聽的才能答的題：題目聲音放完一次，選項才打開；其他題隨時可以按
 if(q.lock){let turn=0;const open=()=>{busy=0;box.classList.remove('wait')},go=async()=>{const t=++turn;const ok=await A.say(...q.say.slice(0,q.lock));if(t!==turn||!api.live())return;open();if(ok&&q.say.length>q.lock)A.say(...q.say.slice(q.lock))};
  busy=1;box.classList.add('wait');setTimeout(()=>{if(busy&&api.live()){turn++;open()}},9000);api.replay(()=>busy?go():A.say(...q.say));go()}else{api.ask(...q.say);if(q.saynow)api.replay(()=>A.say(...q.saynow))}
 const bs=$$('.opt',el),good=bs[q.opts.findIndex(o=>o[0]===q.ans)];good.dataset.ans=1;
 bs.forEach(b=>b.onclick=()=>{if(api.done||b.dataset.x||Date.now()-born<350)return;if(busy){const s=$('#s');s.classList.remove('nod');void s.offsetWidth;s.classList.add('nod');return}
  if(b===good){b.classList.remove('hint');b.classList.add('yes');box.classList.add('fin1');const s=$('.show',el);s&&s.classList.remove('hid');
   if(q.reveal)s.innerHTML=`<div class="pict">${pic(q.reveal)}</div>`;if(q.word)(s||b).insertAdjacentHTML('beforeend',`<div class="wd">${q.word}</div>`);if(q.fill!==undefined){const f=$('.q',el);if(f){f.innerHTML=q.fill;f.classList.add('ok')}}
   api.right(q.after,b,q.hear)}
  else{b.dataset.x=1;miss++;api.miss();SFX.no();b.classList.add('no');if(miss>1){good.classList.add('hint');A.say('p_hint')}else A.say(one(['p_no1','p_no2','p_no3'])).then(ok=>ok&&!api.done&&api.live()&&A.say(...q.say))}});
}
function cards(k,g){
 const cs=G[g].cards(),el=frame(k,g,0);cue.g=g;el.outerHTML=`<div class="cards"><button class="card" id="c"></button><div class="wall">${cs.map(c=>`<button class="k${c.k}" aria-label="${typeof c.w==='string'&&c.w[0]!=='<'?c.w:c.g}">${c.b||c.g}</button>`).join('')}</div></div>`;let at=0;
 const show=(i,s)=>{at=i;const c=cs[i];$('#c').innerHTML=`${c.g?`<span class="g">${c.g}</span>`:''}<span class="m">${pic(c.m)}</span><span class="w">${c.w}</span>`;$$('.wall button').forEach((b,j)=>b.classList.toggle('on',j===i));s&&A.say(...c.say)};
 show(0);A.say('p_cards');$('#c').onclick=$('#s').onclick=()=>A.say(...cs[at].say);$$('.wall button').forEach((b,i)=>b.onclick=()=>{SFX.tap();show(i,1)});
}
async function trace(k,g){
 const L=G[g].trace,total=3,el=frame(k,g,total),me=view;cue.g=g;el.classList.add('trace');let n=0,at=(st.tr[g]||0)%L.length;
 try{await document.fonts.load('200px Ian',L[0][0])}catch(e){}if(me!==view)return;
 const go=()=>{const[ch,snd]=L[at];el.innerHTML='<canvas aria-label="用手指描字"></canvas>';const c=$('canvas',el),r=el.getBoundingClientRect(),s=Math.floor(Math.min(r.width-48,r.height-56,640)),dp=Math.min(2,devicePixelRatio||1),P=s*dp;c.width=c.height=P;c.style.width=c.style.height=s+'px';
  const x=c.getContext('2d'),css=getComputedStyle(el),mk=()=>{const m=document.createElement('canvas');m.width=m.height=P;return m};
  // 字形遮罩：置中，加粗一點方便手指描
  const M=mk(),mx=M.getContext('2d');let fs=P*.8;mx.font=`${fs}px Ian`;const b=mx.measureText(ch),w=b.actualBoundingBoxLeft+b.actualBoundingBoxRight,h=b.actualBoundingBoxAscent+b.actualBoundingBoxDescent,sc=Math.min(P*.7/w,P*.7/h,1.500);fs*=sc;mx.font=`${fs}px Ian`;mx.lineJoin=mx.lineCap='round';mx.lineWidth=P*.035;const X=P/2-(b.actualBoundingBoxRight-b.actualBoundingBoxLeft)*sc/2,Y=P/2+(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)*sc/2;mx.fillText(ch,X,Y);mx.strokeText(ch,X,Y);
  const Q=64,sm=document.createElement('canvas');sm.width=sm.height=Q;const sx=sm.getContext('2d',{willReadFrequently:true});sx.drawImage(M,0,0,Q,Q);const px=sx.getImageData(0,0,Q,Q).data,cell=[];for(let i=0;i<Q*Q;i++)if(px[i*4+3]>130)cell.push([(i%Q+.5)/Q*P,(Math.floor(i/Q)+.5)/Q*P,0]);
  const ink=mk(),ix=ink.getContext('2d'),R=P*.062;ix.lineCap=ix.lineJoin='round';ix.lineWidth=R*2;ix.strokeStyle=css.getPropertyValue('--c');
  const paint=full=>{x.clearRect(0,0,P,P);const t=mk(),q=t.getContext('2d');q.drawImage(M,0,0);q.globalCompositeOperation='source-in';q.fillStyle=css.getPropertyValue('--a');q.fillRect(0,0,P,P);q.globalCompositeOperation='source-atop';if(full){q.fillStyle=css.getPropertyValue('--c');q.fillRect(0,0,P,P)}else q.drawImage(ink,0,0);x.globalAlpha=.12;if(!full)x.drawImage(ink,0,0);x.globalAlpha=1;x.drawImage(t,0,0)};paint();
  const ask=()=>A.say('p_trace',snd);$('#s').onclick=ask;n?A.say(snd):ask();let lp=null,end=0;
  // 小手在字上來回擦幾下：只表示「在這裡描」，不表示筆順
  el._rub=()=>{const z=cell.filter(z=>!z[2]);if(end||!z.length)return null;const q=c.getBoundingClientRect(),D2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),o=[P/2,P/2],m=z.reduce((a,b)=>D2(b,o)<D2(a,o)?b:a),far=z.filter(b=>D2(b,m)<P*.14).reduce((a,b)=>D2(b,m)>D2(a,m)?b:a,m),f=p=>[q.left+18+p[0]/P*(q.width-36),q.top+18+p[1]/P*(q.height-36)];return[f(m),f(far),f(m),f(far),f(m)]};
  const pos=e=>{const q=c.getBoundingClientRect();return[(e.clientX-q.left)*P/q.width,(e.clientY-q.top)*P/q.height]};
  const step=p=>{const f=lp||p,d=Math.hypot(p[0]-f[0],p[1]-f[1]),k2=Math.max(1,Math.ceil(d/(R*.5)));for(let i=0;i<=k2;i++){const a=f[0]+(p[0]-f[0])*i/k2,b2=f[1]+(p[1]-f[1])*i/k2;for(const z of cell)if(!z[2]&&Math.hypot(z[0]-a,z[1]-b2)<R*1.150)z[2]=1}ix.beginPath();ix.moveTo(...f);ix.lineTo(p[0]+.01,p[1]);ix.stroke();lp=p;paint();
   if(!end&&cell.filter(z=>z[2]).length>=cell.length*.92){end=1;paint(1);c.classList.add('ok');SFX.yes();$$('.dots i')[n].classList.add('on');at=(at+1)%L.length;st.tr[g]=at;save();sleep(400).then(()=>me===view&&A.say(snd,one(PRAISE))).then(async()=>{if(me!==view)return;await sleep(300);if(me!==view)return;++n>=total?finish(k,g):go()})}};
  c.onpointerdown=e=>{if(end)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}lp=null;step(pos(e))};c.onpointermove=e=>{if(lp&&!end)step(pos(e))};c.onpointerup=c.onpointercancel=()=>lp=null;
 };go();
}
function finish(k,g,up){
 st.n[g]=(st.n[g]||0)+1;const left=STICK.filter(x=>!st.stick.includes(x)),nw=left.length?one(left):one(STICK);if(left.length)st.stick.push(nw);save();
 screen('room fin '+k,`<div class="stk">${stk(nw)}</div><h2>${left.length?'得到一張新貼紙！':'全部完成！'}</h2><div class="row"><button class="go" id="r">${UI.again}再玩</button><button class="act" id="h">${ISLE}回小島</button></div>${left.length?parade(1,'div'):''}`);
 SFX.win();petals();const me=view;sleep(1300).then(()=>me===view&&A.say(...(up?['p_levelup']:[]),left.length?'p_sticker':'p_ok1'));
 const out=f=>()=>{SFX.pop();Date.now()-t0>15*6e4?rest(f):f()};$('#r').onclick=out(()=>play(k,g));$('#h').onclick=out(()=>home());
}
function rest(then){const e=document.createElement('div');e.className='rest';e.innerHTML=`${CAT(1)}<h2>讓眼睛休息一下吧</h2><button class="act">${UI.ok}休息好了</button>`;app.append(e);A.say('p_rest');$('button',e).onclick=()=>{t0=Date.now();e.remove();then()}}
function book(){
 const n=st.stick.length;
 screen('book',`<div class="top"><button class="rnd" id="b" aria-label="回小島">${ISLE}</button><h2>貼紙簿</h2><button class="act sm" id="i" aria-label="貼到小島上">${pic('star')}${UI.right}${ISLE}<small>貼到小島上</small></button></div><div class="bk">${STICK.map(s=>st.stick.includes(s)?`<button data-s="${s}" aria-label="貼紙">${stk(s)}</button>`:`<span class="shd">${pic(s)}</span>`).join('')}</div>`);
 A.say('p_book');$('#b').onclick=()=>{SFX.tap();home()};$('#i').onclick=()=>{SFX.pop();island()};$$('[data-s]').forEach(b=>b.onclick=()=>{SFX.pop();b.classList.remove('jig');void b.offsetWidth;b.classList.add('jig')});
}
// 自己佈置的小島：點貼紙放上去，拖著移動，拖回下面收起來
function island(){const keep=()=>{st.pa=Date.now();save()};
 const el=screen('mine',`<div class="field">${SEA}</div><div class="top"><button class="rnd" id="b" aria-label="回貼紙簿">${UI.left}</button><h2>我的小島</h2></div><div class="dock" aria-label="我的貼紙"></div>`),F=$('.field'),K=$('.dock');A.say(st.stick.length?'p_stickon':'p_island');$('#b').onclick=()=>{SFX.tap();book()};
 const draw=()=>{F.querySelectorAll('.pl').forEach(x=>x.remove());st.pos.forEach((p,i)=>{const b=document.createElement('button');b.className='pl';b.style.cssText=`left:${p[1]}%;top:${p[2]}%`;b.innerHTML=stk(p[0]);b.setAttribute('aria-label','拖著移動貼紙');F.append(b);let g=0;
   b.onpointerdown=e=>{e.preventDefault();g=1;b.classList.add('up');try{b.setPointerCapture(e.pointerId)}catch(_){}SFX.tap()};
   b.onpointermove=e=>{if(!g)return;const r=F.getBoundingClientRect();p[1]=+Math.max(4,Math.min(96,(e.clientX-r.left)/r.width*100)).toFixed(1);p[2]=+Math.max(8,Math.min(99,(e.clientY-r.top)/r.height*100)).toFixed(1);b.style.left=p[1]+'%';b.style.top=p[2]+'%'};
   b.onpointerup=b.onpointercancel=e=>{if(!g)return;g=0;b.classList.remove('up');const k=K.getBoundingClientRect();if(e.clientY>k.top+10){st.pos.splice(st.pos.indexOf(p),1);SFX.flip()}else{st.pos.splice(st.pos.indexOf(p),1);st.pos.push(p);SFX.pop()}keep();draw()};
   b.onkeydown=e=>{const m={ArrowLeft:[1,-2],ArrowRight:[1,2],ArrowUp:[2,-2],ArrowDown:[2,2]}[e.key];if(m){e.preventDefault();p[m[0]]=Math.max(5,Math.min(95,p[m[0]]+m[1]));keep();b.style.left=p[1]+'%';b.style.top=p[2]+'%'}else if(e.key==='Delete'){st.pos.splice(i,1);keep();draw()}}});
  const on=st.pos.map(p=>p[0]),rest=st.stick.filter(s=>!on.includes(s));K.innerHTML=rest.map(s=>`<button data-s="${s}" aria-label="貼上去">${stk(s)}</button>`).join('')||`<p>${st.stick.length?'貼紙都貼上去了！':'玩完一回，就會得到第一張貼紙。'}</p>`;
  K.querySelectorAll('button').forEach(b=>b.onclick=()=>{st.pos.push([b.dataset.s,rng(18,82),rng(35,78)]);keep();SFX.pop();const x=K.scrollLeft;draw();K.scrollLeft=x;F.lastChild.classList.add('jig')})};draw();
}
function parent(){
 const row=g=>{const d=G[g];return`<div class="gl"><div><b>${d.t}</b><small>${d.goal}</small>${d.lv?`<small>${Array.isArray(d.lv)?d.lv.map((x,i)=>`第 ${i+1} 級：${x}`).join('；'):'難度：'+d.lv}</small>`:''}<small>完成 ${st.n[g]||0} 回</small></div>${d.lv?`<div class="lv" role="group" aria-label="${d.t}的難度">${seqn(MAX(g)).map(i=>i+1).map(i=>`<button data-l="${g}" data-i="${i}" class="${lvl(g)===i?'on':''}" aria-pressed="${lvl(g)===i}">${i}</button>`).join('')}</div>`:''}</div>`};
 screen('par',`<div class="top"><button class="rnd" id="b" aria-label="回小島">${UI.back}</button><h1 style="font-size:36px">給大人</h1></div><div class="in">
 <h2>怎麼陪孩子玩</h2><ul><li>一次 10 到 15 分鐘就好。連續玩超過 15 分鐘，貓咪會請孩子休息。</li><li>題目全部用說的，不識字也能玩。點貓咪可以再聽一次；在首頁和屋子裡點貓咪，牠會把名字一個一個唸出來。第一次玩，或停下來一陣子沒動，會有一隻小手示範怎麼按。</li><li>答錯不扣分。錯兩次，正確答案會自己跳起來提示。</li><li>一回合 5 題，第一次就答對 4 題以上，下回自動變難；只對 1 題以下，自動變簡單。前三題都一次答對，最後兩題會先試難一級的。你也可以在下面直接改難度。</li></ul>
 ${Object.values(HOUSES).map(h=>`<h2>${h.t}</h2>${h.g.map(row).join('')}`).join('')}
 <h2>要留意的事</h2><ul><li>描字只看有沒有描滿，不檢查筆順。筆順請陪孩子在紙上練。</li><li>注音是家人親自錄的。中文句子、單字和數字是 VoAI 合成的臺灣口音（喬喬），英文也是 VoAI 合成的（樂晰）。讀音和聲調用儀器逐句核對過；如果聽到不對的字，記下來就能單獨重錄。</li><li>要用聽的題目，聲音放完一次才能按答案；看得出答案的題目，隨時可以按。</li><li>「拍拍節奏」用電腦的耳朵判斷，拍得大致像就算對。</li><li>${cloud.on?'貼紙和難度存在你的 Claude 帳號裡。關掉 App、隔天再開都還在，用同一個帳號換裝置也看得到。':cloud.doc&&!cloud.no?'現在沒有連上你的 Claude 帳號，貼紙和難度先存在這台裝置，連上後會自動存過去。':!INC?'貼紙和難度存在這台裝置的瀏覽器裡。在 iPad 用 Safari 按「分享」，再按「加入主畫面」，從主畫面開最不容易不見。清除瀏覽資料會一起清掉。':'貼紙和難度只存在這台裝置的瀏覽器裡。關掉再開有時會被清空，這時貼紙要重新收集。'}</li><li>圖畫由 Gemini 繪製，字型用芫荽，五線譜的譜號取自 Noto Music（都是 OFL 授權）。鋼琴聲是 Salamander Grand Piano 的錄音（Alexander Holm，CC BY 3.0）。</li></ul>
 ${INC&&TOUCH&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)?`<h2>全螢幕</h2><p>孩子玩的時候佔滿整個畫面，比較不會按到遊戲外面。要離開時，從螢幕邊緣滑出系統的返回鍵。</p><button class="txt" id="fs">${st.fs===0?'開啟全螢幕':'關閉全螢幕'}</button>`:''}
 ${REAL.can()?`<h2>鋼琴的真實大小</h2><p>小鋼琴右上角有「真實大小」的按鈕，平板橫放時，琴鍵和真的鋼琴一樣寬（每個白鍵 2.35 公分）。如果量起來不準，可以在這裡校正一次。</p><button class="txt" id="cal">用卡片校正大小</button>`:''}
 <h2>重新開始</h2><p>清除貼紙、難度和完成紀錄。</p><button class="txt" id="z">清除紀錄</button>${SIG}</div>`);
 $('#b').onclick=()=>home();$$('[data-l]').forEach(b=>b.onclick=()=>{st.lv[b.dataset.l]=+b.dataset.i;save();$$(`[data-l="${b.dataset.l}"]`).forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})});
 const fb=$('#fs');if(fb)fb.onclick=()=>{st.fs=st.fs===0?1:0;save();fb.textContent=st.fs===0?'開啟全螢幕':'關閉全螢幕';if(st.fs)full();else if(isFull())(document.exitFullscreen||document.webkitExitFullscreen).call(document)};
 const cb=$('#cal');if(cb)cb.onclick=()=>{SFX.pop();calib()};
 $('#z').onclick=e=>{const b=e.currentTarget;if(!b.dataset.c){b.dataset.c=1;b.classList.add('dan');b.textContent='真的要清除？再按一次就清除';return}st={lv:{},n:{},stick:[],tr:{},pos:[],v:2,cal:st.cal,z:Date.now()};save();parent();toast('紀錄已清除。')};
}
// 校正：把健保卡貼在螢幕上，框調到一樣寬，就知道這台螢幕 1 公釐是多少像素
function calib(){let v=REAL.mm();screen('par cal',`<div class="top"><button class="rnd" id="b" aria-label="回給大人">${UI.back}</button><h1 style="font-size:36px">校正琴鍵大小</h1></div><div class="in"><p>拿一張健保卡或信用卡，橫著貼在框上，左邊對齊。按加減，讓框和卡片一樣寬。</p><div class="crd"></div><div class="row"><button class="act" data-s="-.02" aria-label="窄一點">－</button><button class="act" data-s=".02" aria-label="寬一點">＋</button><button class="go" id="ok">${UI.ok}一樣寬了</button></div><button class="txt" id="df">改回預設</button></div>`);
 const d=()=>$('.crd').style.width=85.6*v+'px';d();$$('[data-s]').forEach(b=>b.onclick=()=>{SFX.tap();v=Math.max(3.5,Math.min(9,v+ +b.dataset.s));d()});
 $('#b').onclick=()=>parent();$('#df').onclick=()=>{v=REAL.def();d()};$('#ok').onclick=()=>{st.cal={...st.cal,[REAL.key()]:+v.toFixed(3)};save();SFX.pop();parent();toast('校正好了。')}}
// 小手示範：第一次玩馬上出現，之後停 9 秒沒動才出現；選擇題只輪流指每個選項，不洩漏答案
const cue={g:'',seen:{},t:Date.now(),v:0,n:0,run:0,on:0,hit:0};
const HD=document.createElement('div');HD.className='hand';HD.innerHTML=HAND;HD.hidden=true;fx.append(HD);
const off=()=>{cue.run++;cue.on=0;HD.hidden=true;HD.className='hand'};
const vis=a=>a.filter(e=>e&&e.isConnected&&e.style.visibility!=='hidden'&&e.offsetWidth);
function cueAt(){ // 回傳要指的目標（元素或 [x,y]）；drag 表示按著拖
 const e=$('.stage');if(!e){const w=$$('.wall button');if(w.length)return{t:[$('#c'),w[Math.min(3,w.length-1)]]};const d=$('.dock button');return d?{t:[d]}:null}
 if(e.classList.contains('out')||$('.wait,.off,.fin1',e))return null;const q=x=>vis($$(x,e));
 if(e._rub){const p=e._rub();return p&&{t:p,drag:1}}
 if($('.maze',e)){const s=e._sol&&e._sol();return s&&s.length?{t:s.slice(0,4).map(e._pt),drag:1}:null}
 if($('.rb',e))return{t:[$('[data-d='+e._sol[0]+']',e),$('[data-g]',e)]};
 if($('.sd',e))return{t:[$('.sd .cur',e),...q('.pal .opt')]};
 if($('.bowl',e))return{t:[$('.add',e),$('.chk',e)]};
 if($('.purse',e))return{t:[$('.cn',e),$('.chk',e)]};
 if($('.drum',e))return{t:[$('.drum',e),$('.drum',e)]};
 if($('.match',e)){const u=q('[data-s=u]').find(x=>!x.classList.contains('yes'));return u&&{t:[u,$(`[data-s=w][data-l="${u.dataset.l}"]`,e)]}}
 if($('.mem',e))return{t:q('.mc:not(.got):not(.up)').slice(0,2)};
 if($('.lit',e))return{t:[$('.lit',e)]};
 if($('.songs',e))return{t:q('.songs button').slice(0,3)};
 if($('.kb',e))return{t:q('.wk:not(.mute)').slice(0,3)};
 const it=q('button.it');if(it.length&&!$('.it.on',e))return{t:[...it.slice(0,3),...q('.opts .opt')]};
 const o=q('.tile,.opt:not(.no)');return o.length?{t:o.slice(0,6)}:null;
}
async function hand(c){off();const id=cue.run,W=innerWidth<600?66:84,go=()=>id===cue.run;cue.on=1;HD.style.width=W+'px';
 const put=t=>{let p=t;if(!Array.isArray(t)){const b=t.getBoundingClientRect();p=[b.left+b.width*.5,b.top+b.height*.6]}HD.style.transform=`translate(${p[0]-W*.34}px,${p[1]-W*.1}px)`};
 put(c.t[0]);HD.hidden=false;await sleep(260);if(!go())return;if(c.drag)HD.classList.add('dn');
 for(const t of c.t){if(!Array.isArray(t)&&!t.isConnected)break;put(t);await sleep(c.drag?330:430);if(!go())return;if(!c.drag){HD.classList.add('dn');await sleep(230);if(!go())return;HD.classList.toggle('dn',false);await sleep(150);if(!go())return}}
 await sleep(250);if(go())off()}
addEventListener('pointerdown',()=>{cue.t=Date.now();cue.n=0;cue.hit=1;off()},true);
setInterval(()=>{if(cue.v!==view){off();cue.v=view;cue.t=Date.now();cue.n=0;cue.hit=0}
 if(document.hidden||document.body.classList.contains('talk')||$('.stage .dn')){cue.t=Date.now();if(cue.on)off();return}
 if(cue.on||cue.n>3||!$('.stage,.cards,.dock'))return;
 const key=$('.dock')?'_isle':cue.g,first=!cue.seen[key]&&!st.n[key]&&!cue.hit;if(Date.now()-cue.t<(first?900:9000))return;
 const c=cueAt();if(!c||!c.t.length||!c.t.every(Boolean))return;cue.seen[key]=1;cue.n++;cue.t=Date.now()+2500;hand(c)},250);
document.addEventListener('contextmenu',e=>{if(!e.target.closest('.par'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)A.stop();else if(A.ctx)A.ctx.resume()});
addEventListener('pointerdown',()=>{if(A.ctx&&A.ctx.state!=='running')A.ctx.resume()},true);
start();safe();cloud.start();
// 先抓首頁會用到的圖，其他的進屋再抓
addEventListener('load',()=>[...Object.keys(HOUSES).map(k=>'h-'+k),'sticker-book','cat-open','t-card','t-tag','t-go'].forEach(n=>{new Image().src=`img/${n}.webp`}));
