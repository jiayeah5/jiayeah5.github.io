// 聲音：語音從三個 mp3 切段播放，音效和音符即時合成
const A={ctx:null,buf:{},wait:{},run:0,src:null,gain:null};
A.boot=()=>{ // 必須在點擊時呼叫
  if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;A.ctx=new C();const c=A.ctx.createDynamicsCompressor();c.connect(A.ctx.destination);A.gain=c}
  if(A.ctx.state!=='running')A.ctx.resume();
};
const raw={};
// 語音用 24 kHz 解碼，省一半記憶體；不支援時退回一般解碼
A.dec=()=>{try{return new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000)}catch(e){return A.ctx}};
A.fetch=g=>raw[g]||(raw[g]=fetch(`voice/${g}.mp3`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).catch(e=>{delete raw[g];throw e}));
A.load=g=>A.wait[g]||(A.wait[g]=A.fetch(g).then(b=>new Promise((y,n)=>(g==='piano'?A.ctx:A.dec()).decodeAudioData(b.slice(0),y,n))).then(b=>A.buf[g]=b).catch(()=>{delete A.wait[g];toast('聲音還沒載入好，請確認網路後再點一次貓咪。')}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
A.stop=()=>{A.run++;if(A.src){try{A.src.stop()}catch(e){}A.src=null}document.body.classList.remove('talk')};
// say('p_ok1','n_3')：依序說完；中途有新的話就停。回傳是否完整說完
A.say=async(...ks)=>{
  A.stop();const id=A.run;
  for(const k of ks){const v=D.V[k];if(!v)continue;
    if(!A.buf[v[0]])await A.load(v[0]);
    if(id!==A.run)return false;if(!A.buf[v[0]])continue;
    const s=A.ctx.createBufferSource();s.buffer=A.buf[v[0]];s.connect(A.gain);A.src=s;document.body.classList.add('talk');
    s.start(0,v[1]-.04,v[2]+.12);A.last=k;(A.log=A.log||[]).push(k);
    await sleep((v[2]+(k[0]==='n'&&ks[ks.indexOf(k)+1]?.[0]==='n'?-.02:.14))*1000);if(id!==A.run)return false;
    document.body.classList.remove('talk')}
  return true;
};
A.note=(f,d=.5,type='triangle',v=.3,at=0)=>{if(!A.ctx)return;const t=A.ctx.currentTime+at,o=A.ctx.createOscillator(),g=A.ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(A.gain);o.start(t);o.stop(t+d+.05)};
// 木琴音色：基音加四倍泛音
A.bell=(f,d=.9)=>{A.note(f,d,'sine',.42);A.note(f*4,d*.35,'sine',.08);A.note(f*2,d*.6,'sine',.07)};
// 真的鋼琴錄音（Salamander Grand Piano），每隔三個半音一個取樣
const PS={45:0,48:2.9,51:5.8,54:8.7,57:11.6,60:14.5,63:17.4,66:20.3,69:23.2,72:26.1,75:29,78:31.9,81:34.8};
A.piano=(m,d=1.6)=>{if(!A.ctx)return;const b=A.buf.piano;if(!b){A.load('piano');return A.bell(440*2**((m-69)/12),d)}const n=Object.keys(PS).map(Number).reduce((a,x)=>Math.abs(x-m)<Math.abs(a-m)?x:a),s=A.ctx.createBufferSource(),g=A.ctx.createGain(),t=A.ctx.currentTime;s.buffer=b;s.playbackRate.value=2**((m-n)/12);g.gain.setValueAtTime(1,t);g.gain.setValueAtTime(1,t+d*.6);g.gain.exponentialRampToValueAtTime(.001,t+d+.5);s.connect(g).connect(A.gain);s.start(t,PS[n],2.8);s.stop(t+d+.55)};
A.thump=v=>{if(!A.ctx)return;const t=A.ctx.currentTime,o=A.ctx.createOscillator(),g=A.ctx.createGain();o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(85,t+.12);g.gain.setValueAtTime(.75*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(A.gain);o.start(t);o.stop(t+.32);A.note(900,.04,'triangle',.12)};
const SFX={
  step:()=>A.note(520,.06,'sine',.12),
  coin:()=>{A.note(1320,.12,'sine',.16);A.note(1760,.3,'sine',.14,.06)},
  tap:()=>{A.note(620,.09,'sine',.22)},
  pop:()=>{A.note(420,.07,'sine',.25);A.note(780,.1,'sine',.2,.05)},
  yes:()=>[523,659,784,1047].forEach((f,i)=>A.note(f,.32,'triangle',.24,i*.075)),
  no:()=>{A.note(300,.16,'sine',.25);A.note(240,.24,'sine',.25,.13)},
  flip:()=>A.note(500,.06,'triangle',.16),
  win:()=>[523,523,523,659,784,659,784,1047].forEach((f,i)=>A.note(f,.4,'triangle',.24,[0,.12,.24,.36,.52,.68,.8,.92][i])),
};
