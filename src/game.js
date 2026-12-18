const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const mm=q=>{try{return !!(window.matchMedia&&matchMedia(q).matches)}catch(e){return false}};
const FORCE_TWEEN=/[?&]tween=1/.test(location.search);
const reduce=()=>mm('(prefers-reduced-motion:reduce)');
/* Lite mode: slow or old devices (and ?lite=1) skip the heavy effects. ?lite=0 forces the full show. */
const LITE=(()=>{try{const q=/[?&]lite=(\d)/.exec(location.search);if(q)return q[1]==='1'}catch(e){}
  const n=navigator;return !!((n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.deviceMemory&&n.deviceMemory<=2)||(n.connection&&n.connection.saveData)||!window.requestAnimationFrame||!Element.prototype.animate)})();
if(LITE)document.documentElement.className+=' lite';
/* ResizeObserver with a resize-event fallback for old browsers */
const watch=(el,fn)=>{if(window.ResizeObserver){new ResizeObserver(fn).observe(el)}else{addEventListener('resize',fn);addEventListener('orientationchange',fn);setTimeout(fn,0)}};
/* Web Animations replacement (rAF) for browsers without Element.animate */
const BEZ=(x1,y1,x2,y2)=>{const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  return t=>{let u=t;for(let i=0;i<8;i++){const x=((ax*u+bx)*u+cx)*u-t,d=(3*ax*u+2*bx)*u+cx;if(Math.abs(x)<1e-5||!d)break;u-=x/d}u=Math.min(1,Math.max(0,u));return((ay*u+by)*u+cy)*u}};
const EASE={'linear':t=>t,'ease-in':BEZ(.42,0,1,1),'ease-out':BEZ(0,0,.58,1),'ease-in-out':BEZ(.42,0,.58,1)};
function tween(el,frames,dur){
  const px=f=>parseFloat(/translateY\((-?[\d.]+(?:e[-+]?\d+)?)(?:px)?\)/.exec(f.transform)[1]);
  const n=frames.length,F=frames.map((f,i)=>({o:f.offset!=null?f.offset:i/(n-1),y:px(f),e:EASE[f.easing]||EASE.linear}));F[0].o=0;F[n-1].o=1;
  let rate=1,t0=0,prog=0,raf=0,res,fn;const a={playState:'running',finished:new Promise(r=>{res=r})};
  const at=p=>{for(let i=0;i<n-1;i++){if(p<=F[i+1].o||i===n-2){const k=(p-F[i].o)/((F[i+1].o-F[i].o)||1);return F[i].y+(F[i+1].y-F[i].y)*F[i].e(Math.min(1,Math.max(0,k)))}}return F[n-1].y};
  const set=y=>{el.style.transform='translate3d(0,'+y+'px,0)'};
  const end=()=>{a.playState='finished';set(F[n-1].y);res()};
  fn=now=>{if(a.playState!=='running')return;if(!t0)t0=now;prog+=(now-t0)*rate/dur;t0=now;if(prog>=1){end();return}set(at(prog));raf=requestAnimationFrame(fn)};
  a.updatePlaybackRate=r=>{rate=r};a.finish=()=>{cancelAnimationFrame(raf);end()};a.cancel=()=>{cancelAnimationFrame(raf);a.playState='idle'};
  set(F[0].y);raf=requestAnimationFrame(fn);return a}

const KEY='shipit-slots-v3';
const SY={
  rocket:'<img src="assets/symbols/slot-rocket-alpha.png" alt="Rocket deploy">',
  check:'<img src="assets/symbols/slot-check-alpha.png" alt="Tests passing">',
  coffee:'<img src="assets/symbols/slot-coffee-alpha.png" alt="Coffee mug">',
  braces:'<img src="assets/symbols/slot-braces-alpha.png" alt="Curly braces">',
  branch:'<img src="assets/symbols/slot-branch-alpha.png" alt="Git branch">',
  tag:'<img src="assets/symbols/slot-code-brackets-alpha.png" alt="Code brackets">',
  semi:'<img src="assets/symbols/slot-terminal-alpha.png" alt="Terminal">',
  duck:'<img src="assets/symbols/slot-duck-alpha.png" alt="Wild rubber duck">',
  bug:'<img src="assets/symbols/slot-bug-alpha.png" alt="Scatter ladybug">'
};
const NAME={rocket:'Rocket deploy',check:'Tests passing',coffee:'Coffee',braces:'Curly braces',branch:'Git branch',tag:'Markup tag',semi:'Terminal',duck:'Rubber duck · WILD',bug:'Bug · SCATTER'};
const PAY={duck:[50,200,1000,3000],rocket:[40,120,400,1200],check:[25,70,250,750],coffee:[18,45,150,450],braces:[12,30,100,300],branch:[10,25,75,225],tag:[4,10,35,100],semi:[3,8,25,75]};
const SCAT=[2,5,20],FREE=[7,10,15],JP_SEED=5000;
const WEIGHT={semi:9,tag:8,branch:7,braces:6,coffee:5,check:4,rocket:3,duck:2,bug:2};
const BAG=Object.entries(WEIGHT).flatMap(([k,w])=>Array(w).fill(k));
const rnd=()=>BAG[Math.floor(Math.random()*BAG.length)];
const REELS=6,ROWS=5;
const LINES=[[2,2,2,2,2,2],[0,0,0,0,0,0],[4,4,4,4,4,4],[1,1,1,1,1,1],[3,3,3,3,3,3],[0,1,2,3,4,3],[4,3,2,1,0,1],[0,1,2,2,1,0],[4,3,2,2,3,4],[1,2,3,3,2,1]];
const LCOL=['#ffd23f','#2ee6ff','#ff2fb3','#2fe06b','#ff9f1c','#7aa2ff','#ff5a5a','#d08bff','#9dff6a','#ffb3e6'];
const BETS=[10,20,50,100,200,500];

/* ---------- static UI ---------- */
const mk=side=>Array.from({length:ROWS},(_,row)=>`<div>${LINES.map((ln,li)=>(side==='l'?ln[0]:ln[REELS-1])===row?`<i data-l="${li}" style="--lc:${LCOL[li]}">${li+1}</i>`:'').join('')}</div>`).join('');
$('mk-l').innerHTML=mk('l');$('mk-r').innerHTML=mk('r');
$('paytable').innerHTML=Object.entries(PAY).map(([k,p])=>{const[n,tag]=NAME[k].split(' · ');return`<li><span class="ic">${SY[k]}</span><div class="nm">${n}${tag?`<small>${tag}</small><em>Substitutes for every symbol except the bug</em>`:''}</div><div class="pays"><span><i>5×</i>${k==='duck'?'JACKPOT':fmt(p[2])}</span><span><i>4×</i>${fmt(p[1])}</span><span><i>3×</i>${fmt(p[0])}</span></div></li>`}).join('')+`<li><span class="ic">${SY.bug}</span><div class="nm">Bug<small class="sc">SCATTER</small><em>Anywhere · pays total bet + ${FREE.join(' / ')} free spins</em></div><div class="pays"><span><i>5×</i>${SCAT[2]}× bet</span><span><i>4×</i>${SCAT[1]}× bet</span><span><i>3×</i>${SCAT[0]}× bet</span></div></li>`;
$('linegrid').innerHTML=LINES.map((ln,li)=>`<figure><div class="g" style="--lc:${LCOL[li]}">${Array.from({length:ROWS},(_,r)=>Array.from({length:REELS},(_,c)=>`<i class="${ln[c]===r?'on':''}"></i>`).join('')).join('')}</div>Line ${li+1}</figure>`).join('');
function placeBulbs(){const el=$('bulbs'),w=el.clientWidth,h=el.clientHeight;if(!w)return;const r=parseFloat(getComputedStyle($('cab')).getPropertyValue('--fr'))||30;
  const segs=[['l',r,0,w-r,0],['a',w-r,r,-90],['l',w,r,w,h-r],['a',w-r,h-r,0],['l',w-r,h,r,h],['a',r,h-r,90],['l',0,h-r,0,r],['a',r,r,180]];
  const len=s=>s[0]==='l'?Math.hypot(s[3]-s[1],s[4]-s[2]):Math.PI*r/2,P=segs.reduce((a,s)=>a+len(s),0),n=Math.max(12,Math.round(P/(LITE?60:innerWidth<600?26:34))),step=P/n,pts=[];
  for(let k=0;k<n;k++){let d=k*step+step/2;for(const s of segs){const L=len(s);if(d<=L){if(s[0]==='l'){const f=d/L;pts.push([s[1]+(s[3]-s[1])*f,s[2]+(s[4]-s[2])*f])}else{const a=(s[3]+90*d/L)*Math.PI/180;pts.push([s[1]+r*Math.cos(a),s[2]+r*Math.sin(a)])}break}d-=L}}
  el.innerHTML=pts.map(([x,y])=>`<i class="bulb" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"></i>`).join('')}
watch($('cab'),placeBulbs);

/* ---------- state ---------- */
let S={bal:1000,bi:1,free:0,freeBet:20,jp:JP_SEED,hist:[]};
const sess={t0:Date.now(),spins:0,net:0,nextRC:30*60e3};
let holdBal=null,grid=Array.from({length:REELS},()=>[]),phase='idle',autoLeft=0,autoFloor=0,turbo=false;
let A={n:10,loss:10,win:'off',feat:true};
function load(d){if(d&&typeof d.bal==='number'){Object.assign(S,d);return}try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&typeof x.bal==='number')Object.assign(S,x)}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const curBet=()=>S.free>0?S.freeBet:BETS[S.bi];
function render(){
  $('bal').textContent=fmt(holdBal??S.bal);$('bet').textContent=fmt(curBet());$('jp').textContent=fmt(S.jp);
  document.body.classList.toggle('hot',S.free>0);$('spin').classList.toggle('hot',S.free>0);
  $('spin-l').innerHTML=phase==='spin'?'STOP':S.free?`FREE<small>${S.free} LEFT</small>`:'SPIN';
  $('spin').classList.toggle('busy',phase==='spin');$('spin').disabled=phase==='present';
  $('spin').setAttribute('aria-label',phase==='spin'?'Stop reels':'Spin');
  const lock=phase!=='idle'||S.free>0;$('bet-dn').disabled=lock||S.bi===0;$('bet-up').disabled=lock||S.bi===BETS.length-1;
  $('auto').innerHTML=autoLeft?`STOP<small>${autoLeft} LEFT</small>`:'AUTO<small>SETTINGS</small>';$('auto').setAttribute('aria-pressed',autoLeft>0);
  save();
}
function tickFoot(){
  const s=Math.floor((Date.now()-sess.t0)/1000),hh=Math.floor(s/3600),mm=Math.floor(s/60)%60,ss=s%60,p=n=>String(n).padStart(2,'0');
  $('f-sess').textContent=(hh?hh+':':'')+p(mm)+':'+p(ss);$('f-spins').textContent=fmt(sess.spins);
  const n=$('f-net');n.textContent=(sess.net>0?'+':'')+fmt(sess.net);n.className=sess.net<0?'neg':sess.net>0?'pos':'';
  const d=new Date();$('f-clock').textContent=p(d.getHours())+':'+p(d.getMinutes());
}
setInterval(tickFoot,1000);

/* ---------- sound ---------- */
const SND={ctx:null,on:true};
function ac(){if(!SND.on)return null;if(!SND.ctx){try{const AC=window.AudioContext||window.webkitAudioContext;const c=new AC();SND.ctx=c;SND.m=c.createGain();SND.m.gain.value=.7;SND.m.connect(c.destination);const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SND.noise=b}catch(e){return null}}if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx}
function env(g,t,a,pk,dc){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dc)}
function osc(type,f,t,a,pk,dc,f2){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+dc);o.connect(g);g.connect(SND.m);env(g,t,a,pk,dc);o.start(t);o.stop(t+a+dc+.05)}
function hiss(t,fq,q,pk,dc){const c=SND.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;f.type='bandpass';f.frequency.value=fq;f.Q.value=q;s.connect(f);f.connect(g);g.connect(SND.m);env(g,t,.002,pk,dc);s.start(t,Math.random()*.5);s.stop(t+dc+.05)}
const fx={
  click(){const c=ac();if(!c)return;osc('triangle',1100,c.currentTime,.002,.05,.04)},
  stop(i){const c=ac();if(!c)return;const t=c.currentTime;osc('sine',130-i*6,t,.003,.55,.16,52);hiss(t,2600,1.4,.16,.045)},
  scatter(){const c=ac();if(!c)return;const t=c.currentTime;[1319,1976,2637].forEach((f,k)=>osc('sine',f,t+k*.03,.004,.12,.7))},
  tick(k){const c=ac();if(!c)return;osc('square',1400+k*700,c.currentTime,.002,.025,.03)},
  win(l){const c=ac();if(!c)return;const t=c.currentTime,seq=l>=2?[523,659,784,1047,1319,1568]:l===1?[523,659,784,1047]:[784,1047];seq.forEach((f,k)=>{osc('triangle',f,t+k*.08,.008,.15,.3);osc('sine',f*2,t+k*.08,.008,.04,.22)})},
  fanfare(){const c=ac();if(!c)return;const t=c.currentTime;[[523,659,784],[587,740,880],[659,831,988],[784,988,1175,1568]].forEach((ch,k)=>ch.forEach(f=>{osc('sawtooth',f,t+k*.2,.02,.035,.45);osc('triangle',f,t+k*.2,.02,.09,.55)}))},
  feature(){const c=ac();if(!c)return;const t=c.currentTime;[392,523,659,784,1047,1319].forEach((f,k)=>osc('square',f,t+k*.065,.004,.05,.22))},
  lose(){const c=ac();if(!c)return;osc('sine',220,c.currentTime,.01,.04,.18,180)}
};
/* ---------- theme music (assets/audio/theme.mp3, composed by tools/compose-theme.mjs) ----------
   Loops for the whole session. Web Audio gives a sample-accurate gapless loop (MP3 padding is trimmed);
   browsers without it fall back to a looping <audio> element. */
const MUSIC={src:'assets/audio/theme.mp3',vol:.3,duck:false,state:0,el:null,node:null,gain:null,off:!!(navigator.connection&&navigator.connection.saveData)};
function musicSync(){
  if(MUSIC.off||!MUSIC.state)return;
  const v=SND.on?(MUSIC.duck?MUSIC.vol*.35:MUSIC.vol):0,live=SND.on&&!document.hidden;
  if(MUSIC.el){MUSIC.el.volume=v;if(live){const p=MUSIC.el.play();if(p&&p.catch)p.catch(()=>{})}else MUSIC.el.pause();return}
  if(MUSIC.gain){const c=SND.ctx;MUSIC.gain.gain.value=v;try{if(live){c.resume&&c.resume()}else if(c.suspend)c.suspend()}catch(e){}}
}
function musicFallback(){try{const m=new Audio(MUSIC.src);m.loop=true;m.preload='auto';MUSIC.el=m;MUSIC.state=2;musicSync()}catch(e){MUSIC.off=true}}
function musicLoopBounds(buf){const d=buf.getChannelData(0),n=d.length;let a=0,b=n-1;while(a<n&&Math.abs(d[a])<1e-4)a++;while(b>a&&Math.abs(d[b])<1e-4)b--;return[a/buf.sampleRate,(b+1)/buf.sampleRate]}
function musicStart(){
  if(MUSIC.off||MUSIC.state)return;
  const c=ac();                       // creates the AudioContext (needs a user gesture) unless muted
  if(!SND.on)return;                  // retried when sound is switched back on
  MUSIC.state=1;
  if(!c||!window.fetch){musicFallback();return}
  fetch(MUSIC.src).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>new Promise((ok,no)=>{const p=c.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)})).then(buf=>{
    const[a,b]=musicLoopBounds(buf),s=c.createBufferSource(),g=c.createGain();
    s.buffer=buf;s.loop=true;s.loopStart=a;s.loopEnd=b;s.connect(g);g.connect(c.destination);s.start(0,a);
    MUSIC.node=s;MUSIC.gain=g;MUSIC.state=2;musicSync();
  }).catch(()=>musicFallback());
}
document.addEventListener('visibilitychange',musicSync);
let whir=null,tens=null;
function whirOn(){const c=ac();if(!c||whir)return;const s=c.createBufferSource();s.buffer=SND.noise;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.8;const g=c.createGain();g.gain.value=.0001;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=21;lg.gain.value=.035;lfo.connect(lg);lg.connect(g.gain);s.connect(f);f.connect(g);g.connect(SND.m);g.gain.setTargetAtTime(.07,c.currentTime,.06);s.start();lfo.start();whir={c,s,g,lfo,lg}}
function whirLevel(k){if(whir)whir.g.gain.setTargetAtTime(.07*k+.0001,whir.c.currentTime,.05)}
function whirOff(){if(!whir)return;const w=whir;whir=null;w.lg.disconnect();w.g.gain.setTargetAtTime(.0001,w.c.currentTime,.04);setTimeout(()=>{try{w.s.stop();w.lfo.stop()}catch(e){}},400)}
function tenseOn(d){const c=ac();if(!c||tens)return;const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(98,t);o.frequency.exponentialRampToValueAtTime(392,t+d);f.type='lowpass';f.frequency.value=1100;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.25);o.connect(f);f.connect(g);g.connect(SND.m);o.start();tens={c,o,g}}
function tenseOff(){if(!tens)return;const x=tens;tens=null;x.g.gain.setTargetAtTime(.0001,x.c.currentTime,.05);setTimeout(()=>{try{x.o.stop()}catch(e){}},400)}

/* ---------- particles (confetti + coins) ---------- */
const cv=$('fx'),g2=cv.getContext('2d');let P=[],raf=0,DPR=1,last=0;
function fit(){DPR=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR}
fit();addEventListener('resize',fit);
const CONF=['#ff2fb3','#ffd23f','#2ee6ff','#2fe06b','#ff7a1a','#a371f7','#ffffff','#ff5a5a'];
const dark=h=>{const n=parseInt(h.slice(1),16);return`rgb(${(n>>16)*.55|0},${(n>>8&255)*.55|0},${(n&255)*.55|0})`};
function confetti(x,y,n,ang,spread,speed){if(reduce()||LITE)return;for(let i=0;i<n;i++){const a=ang+(Math.random()-.5)*spread,v=speed*(.5+Math.random()*.7),col=CONF[Math.random()*CONF.length|0];P.push({k:Math.random()<.15?'s':'c',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:6+Math.random()*6,h:10+Math.random()*8,r:Math.random()*6.28,vr:(Math.random()-.5)*.25,fl:Math.random()*6.28,vf:.07+Math.random()*.2,sw:Math.random()*6.28,col,dk:dark(col),life:0,max:480+Math.random()*200})}kick()}
function coins(x,y,n,pw=1){if(reduce()||LITE)return;for(let i=0;i<n;i++)P.push({k:'o',x:x+(Math.random()-.5)*80,y,vx:(Math.random()-.5)*8*pw,vy:-(8+Math.random()*10)*pw,r:9+Math.random()*8,sp:Math.random()*6.28,vs:.12+Math.random()*.25,life:0,max:420,b:0});kick()}
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
function step(t){const dt=Math.min(3,(t-last)/16.67);last=t;const W=innerWidth,H=innerHeight;g2.setTransform(DPR,0,0,DPR,0,0);g2.clearRect(0,0,W,H);
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt;
    if(p.k==='o'){p.vy+=.45*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.sp+=p.vs*dt;
      if(p.y>H-p.r&&p.vy>0&&p.b<2){p.y=H-p.r;p.vy*=-.42;p.vx*=.7;p.vs*=.6;p.b++}
      if(p.y>H+50||p.life>p.max){P.splice(i,1);continue}coin(p)}
    else{const drag=Math.pow(.972,dt);p.vx*=drag;p.vy=p.vy*drag+.18*dt;const term=2.6+Math.sin(p.fl)*.8;if(p.vy>term)p.vy+=(term-p.vy)*.1*dt;
      p.sw+=.045*dt;p.x+=(p.vx+Math.sin(p.sw)*1.1)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.fl+=p.vf*dt;
      if(p.y>H+30||p.life>p.max){P.splice(i,1);continue}paper(p)}}
  raf=P.length?requestAnimationFrame(step):0;if(!raf)g2.clearRect(0,0,W,H)}
function paper(p){const s=Math.cos(p.fl);g2.save();g2.globalAlpha=Math.min(1,(p.max-p.life)/60);g2.translate(p.x,p.y);g2.rotate(p.r);g2.scale(1,Math.abs(s)<.06?.06:s);g2.fillStyle=s>0?p.col:p.dk;
  if(p.k==='s'){g2.beginPath();g2.moveTo(-2,-16);g2.bezierCurveTo(6,-6,-6,6,2,16);g2.lineWidth=3.2;g2.strokeStyle=g2.fillStyle;g2.stroke()}else{g2.fillRect(-p.w/2,-p.h/2,p.w,p.h);if(s>.6){g2.fillStyle='rgba(255,255,255,.25)';g2.fillRect(-p.w/2,-p.h/2,p.w,p.h*.3)}}g2.restore()}
function coin(p){const sx=Math.cos(p.sp),w=Math.max(.1,Math.abs(sx))*p.r,r=p.r;g2.save();g2.translate(p.x,p.y);
  g2.fillStyle='#8a5600';g2.beginPath();g2.ellipse(sx>0?2:-2,0,w,r,0,0,6.283);g2.fill();
  const gr=g2.createLinearGradient(-w,-r,w,r);gr.addColorStop(0,'#fff7c8');gr.addColorStop(.42,'#ffd23f');gr.addColorStop(1,'#b87400');g2.fillStyle=gr;g2.beginPath();g2.ellipse(0,0,w,r,0,0,6.283);g2.fill();
  g2.strokeStyle='rgba(140,88,0,.85)';g2.lineWidth=1.4;g2.beginPath();g2.ellipse(0,0,w*.74,r*.74,0,0,6.283);g2.stroke();
  if(Math.abs(sx)>.45){g2.save();g2.scale(sx,1);g2.fillStyle='rgba(130,78,0,.9)';g2.font=`bold ${r*1.1}px Georgia,serif`;g2.textAlign='center';g2.textBaseline='middle';g2.fillText('λ',0,1);g2.restore()}
  g2.fillStyle='rgba(255,255,255,.6)';g2.beginPath();g2.ellipse(-w*.35,-r*.42,w*.28,r*.16,-.5,0,6.283);g2.fill();g2.restore()}
function reelOrigin(){const b=$('reels').getBoundingClientRect();return[b.left+b.width/2,b.bottom-20]}
function cannons(n){const W=innerWidth,H=innerHeight;confetti(0,H,n,-Math.PI/2.9,.55,24);confetti(W,H,n,-Math.PI+Math.PI/2.9,.55,24)}

/* ---------- reels ---------- */
const reelEls=[...document.querySelectorAll('.reel')],strips=reelEls.map(r=>r.querySelector('.strip'));
let C=140;const anims=[];
function size(){C=Math.round(reelEls[0].clientWidth);$('reels').style.setProperty('--c',C+'px')}
const symHTML=k=>`<div class="sym">${SY[k]}</div>`;
function paint(i){if(anims[i]&&anims[i].cancel)anims[i].cancel();strips[i].style.transform='translateY(0)';strips[i].classList.remove('blur');strips[i].innerHTML=grid[i].map(symHTML).join('')}
for(let i=0;i<REELS;i++)grid[i]=Array.from({length:ROWS},rnd);
function spinReel(i,res,dur){return new Promise(done=>{
  const s=strips[i],n=Math.max(8,Math.round(dur*26)),list=[...grid[i],...Array.from({length:n},rnd),...res];
  const fin=()=>{grid[i]=res;paint(i);const r=reelEls[i];r.classList.remove('land');r.offsetWidth;r.classList.add('land');done()};
  if(reduce()){fin();return}
  s.innerHTML=list.map(symHTML).join('');
  const E=-(list.length-ROWS)*C,O=C*.16,y1=C*.2,v=(y1-E+O)/.75,y2=y1-v*.05,y3=y2-v*.65;
  const frames=[{transform:'translateY(0)',easing:'ease-out'},{transform:`translateY(${y1}px)`,offset:.08,easing:'ease-in'},{transform:`translateY(${y2}px)`,offset:.18,easing:'linear'},{transform:`translateY(${y3}px)`,offset:.83,easing:'ease-out'},{transform:`translateY(${E-O}px)`,offset:.93,easing:'ease-in-out'},{transform:`translateY(${E}px)`}];
  const a=Element.prototype.animate&&!FORCE_TWEEN?s.animate(frames,{duration:dur*1000,fill:'forwards'}):tween(s,frames,dur*1000);
  anims[i]=a;
  setTimeout(()=>s.classList.add('blur'),dur*80);
  a.finished.then(fin,fin);
})}
function slam(){anims.forEach(a=>{if(a&&a.playState==='running'){try{a.updatePlaybackRate(7)}catch(e){a.finish()}}});strips.forEach(s=>s.classList.remove('blur'));tenseOff()}

/* ---------- evaluation ---------- */
function evaluate(g,b){
  const wins=[];let total=0,jackpot=false;const lb=b/10;
  LINES.forEach((ln,li)=>{const cells=ln.map((r,c)=>g[c][r]);let best=null;
    const lead=cells.find(x=>x!=='duck'),cands=['duck'];if(lead&&lead!=='bug')cands.push(lead);
    for(const s of cands){let n=0;for(const x of cells){if(x===s||(s!=='duck'&&x==='duck'))n++;else break}if(n>=3){const p=PAY[s][n-3]*lb;if(!best||p>best.pay)best={li,s,n,pay:p}}}
    if(best){if(best.s==='duck'&&best.n>=5)jackpot=true;wins.push(best);total+=best.pay}});
  const bugs=[];g.forEach((col,c)=>col.forEach((x,r)=>{if(x==='bug')bugs.push([c,r])}));
  let scat=0,free=0;if(bugs.length>=3){const k=Math.min(bugs.length,5)-3;scat=b*SCAT[k];free=FREE[k]}
  return{wins,total:total+scat,scat,bugs,free,jackpot};
}

/* ---------- win display ---------- */
let cyc=null;
function clearMarks(){clearInterval(cyc);cyc=null;$('lines').innerHTML='';document.querySelectorAll('.sym.win').forEach(e=>{e.classList.remove('win');e.style.removeProperty('--lc')});document.querySelectorAll('.marks i.on').forEach(e=>e.classList.remove('on'))}
function cells(w){LINES[w.li].slice(0,w.n).forEach((row,c)=>{const el=strips[c].children[row];if(el){el.classList.add('win');el.style.setProperty('--lc',LCOL[w.li])}})}
function marker(li){document.querySelectorAll(`.marks i[data-l="${li}"]`).forEach(e=>e.classList.add('on'))}
function mark(r){
    r.wins.forEach(w=>{cells(w);marker(w.li)});
  if(r.bugs.length>=3)r.bugs.forEach(([c,row])=>{const el=strips[c].children[row];if(el){el.classList.add('win');el.style.setProperty('--lc','#ff5a3c')}});
}
function cycle(r,mult){
  if(r.wins.length<2)return;let k=-1;
  cyc=setInterval(()=>{k=(k+1)%r.wins.length;const w=r.wins[k];
    document.querySelectorAll('.sym.win').forEach(e=>e.classList.remove('win'));document.querySelectorAll('.marks i.on').forEach(e=>e.classList.remove('on'));
    cells(w);marker(w.li);
    say(`LINE ${w.li+1} · ${w.n}× ${NAME[w.s].split(' ·')[0]} · +${fmt(w.pay*mult)}`,'win',true)},1400);
}
const LOSE=['fix: nothing (again)','works on my machine ¯\\_(ツ)_/¯','404: win not found','git blame says: you','undefined is not a jackpot','LGTM… it was not','// TODO: win next spin','refactor: same result, more lines','segfault in luck.c','merge conflict with fortune'];
const WIN=['feat: merged +{w}','tests: all green +{w}','PR approved +{w}','build passing +{w}','fix: actually fixed it +{w}','perf: +{w} chips'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function say(t,cls='',quiet){const m=$('msg');m.textContent=t;m.className='ticker '+cls+(cls&&!quiet?' flash':'')}
function countUp(el,to,ms,from=0){return new Promise(res=>{if(reduce()||ms<60){el.textContent=fmt(to);return res()}const t0=performance.now();let lt=0;const st=t=>{const k=Math.min(1,(t-t0)/ms),v=from+(to-from)*(1-Math.pow(1-k,3));el.textContent=fmt(v);if(t-lt>75){fx.tick(k);lt=t}k<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)})}

/* big win / feature overlay with escalating tiers, tap to skip */
function overlay(o){return new Promise(res=>{
  const ov=$('ov'),T=$('ov-t'),N=$('ov-n');$('ov-ico').innerHTML=SY[o.ico];ov.classList.add('on');$('cab').classList.add('party');MUSIC.duck=true;musicSync();
  let done=false,stopped=false,raf2=0,tier=-1;const tiers=[[10,'BIG WIN'],[25,'MEGA WIN'],[50,'EPIC WIN']];
  const setTitle=t=>{T.textContent=t;T.classList.remove('punch');T.offsetWidth;T.classList.add('punch')};
  const fire=()=>{if(stopped)return;cannons(o.jack?70:45);if(o.amount!=null){const[x,y]=[innerWidth/2,innerHeight];coins(x,y,o.jack?26:14,1.5)}};
  fire();const iv=setInterval(fire,900);
  if(o.amount==null){setTitle(o.title);N.textContent=o.sub||'';fx.feature();done=true}
  else{
    if(o.jack){setTitle('JACKPOT!');fx.fanfare()}
    const ms=o.jack?5200:Math.min(6500,2000+o.x*55),t0=performance.now();let lt=0;
    const st=t=>{const k=Math.min(1,(t-t0)/ms),v=o.amount*(1-Math.pow(1-k,2.2));N.textContent=fmt(v);
      if(!o.jack){let nt=-1;tiers.forEach(([m],i)=>{if(v/o.bet>=m)nt=i});if(nt>tier){tier=nt;setTitle(tiers[nt][1]);fx.fanfare()}}
      if(t-lt>70){fx.tick(k);lt=t}
      if(k<1)raf2=requestAnimationFrame(st);else finish()};
    raf2=requestAnimationFrame(st);
  }
  function finish(){cancelAnimationFrame(raf2);if(o.amount!=null){N.textContent='+'+fmt(o.amount);if(!o.jack){let nt=0;tiers.forEach(([m],i)=>{if(o.amount/o.bet>=m)nt=i});if(nt!==tier){tier=nt;setTitle(tiers[nt][1])}}}done=true;timer=setTimeout(close,(autoLeft||S.free)?2200:3800)}
  let timer=o.amount==null?setTimeout(close,2600):0;
  function close(){stopped=true;clearInterval(iv);clearTimeout(timer);ov.classList.remove('on');$('cab').classList.remove('party');MUSIC.duck=false;musicSync();ov.removeEventListener('click',tap);res()}
  function tap(){if(!done)finish();else close()}
  ov.addEventListener('click',tap);
})}

/* ---------- spin ---------- */
async function spin(){
  if(phase==='spin'){slam();return}
  if(phase!=='idle')return;
  const free=S.free>0,b=curBet();
  if(!free){if(S.bal<b){say('ERR: insufficient chips — lower the bet or Refill','hotm');stopAuto('Autoplay stopped: not enough chips');render();return}S.bal-=b;S.jp+=b*.05;sess.net-=b}
  else S.free--;
  sess.spins++;phase='spin';clearMarks();$('win').textContent='0';render();
  say(free?'⚡ hotfix deploying…':pick(['deploying to prod…','running tests…','compiling luck…','npm install fortune…','waiting for CI…']));
  const res=Array.from({length:REELS},()=>Array.from({length:ROWS},rnd));
  whirOn();
  let extra=0,bugsBefore=0;const durs=res.map((col,i)=>{const tense=bugsBefore>=2&&i>=2&&!turbo?1:0;bugsBefore+=col.filter(x=>x==='bug').length;extra+=tense?1.3:0;return{d:(turbo?.5+i*.12:1+i*.3)+extra,tense}});
  let landed=0,bugsLanded=0;
  await Promise.all(res.map((col,i)=>spinReel(i,col,durs[i].d).then(()=>{
    landed++;fx.stop(i);whirLevel((REELS-landed)/REELS);
    if(col.includes('bug')){bugsLanded+=col.filter(x=>x==='bug').length;fx.scatter()}
    reelEls[i].classList.remove('tense');
    const nx=i+1;if(nx<REELS&&durs[nx].tense&&(anims[nx]&&anims[nx].playState)==='running'){reelEls[nx].classList.add('tense');tenseOn(durs[nx].d-durs[i].d)}
    if(nx>=REELS||!durs[nx].tense)tenseOff();
  })));
  whirOff();tenseOff();reelEls.forEach(r=>r.classList.remove('tense'));
  phase='present';render();
  const r=evaluate(grid,b),mult=free?2:1;let won=r.total*mult,jpWon=0;
  if(r.jackpot){jpWon=Math.round(S.jp);won+=jpWon;S.jp=JP_SEED}
  const x=won/b;
  mark(r);
  if(r.free)say(`HOTFIX! ${r.bugs.length} bugs in prod → ${r.free} free spins, wins ×2`,'hotm');
  else if(won)say(pick(WIN).replace('{w}',fmt(won)),'win');
  else if(r.bugs.length===2)say('2 bugs found… one more and it’s a HOTFIX','hotm');
  else say(pick(LOSE));
  if(won){
    S.bal+=won;sess.net+=won;
    if(x<10&&!r.jackpot){fx.win(x>=4?1:0);const[ox,oy]=reelOrigin();coins(ox,oy,Math.min(40,6+Math.round(x*5)),x>=4?1.15:.85);if(x>=4)cannons(25);
      const bd=$('badge');bd.textContent='+'+fmt(won);bd.classList.remove('on');bd.offsetWidth;bd.classList.add('on')}
    const big=x>=10||r.jackpot;if(big)holdBal=S.bal-won;else countUp($('win'),won,Math.min(1800,350+x*120));
  }else if(!r.free)fx.lose();
  S.hist.unshift({t:Date.now(),b,w:won,n:r.jackpot?'Jackpot':r.free?`Hotfix +${r.free} spins`:free?'Free spin ×2':''});S.hist.length=Math.min(S.hist.length,50);
  render();
  if(r.jackpot)await overlay({jack:true,amount:won,bet:b,x,ico:'duck'});
  else if(x>=10)await overlay({amount:won,bet:b,x,ico:x>=25?'rocket':'check'});
  if(holdBal!=null){const from=holdBal;holdBal=null;$('win').textContent=fmt(won);countUp($('bal'),S.bal,900,from).then(render)}
  if(r.free){if(!free)S.freeBet=b;S.free+=r.free;render();await overlay({title:`${r.free} FREE SPINS`,sub:'every win ×2',ico:'bug'})}
  phase='idle';
  if(free&&S.free===0)say('✔ hotfix complete — back on main','win');
  // autoplay stop rules
  if(autoLeft>0&&!free){autoLeft--;
    if(S.bal<=autoFloor)stopAuto('Autoplay stopped: loss limit reached');
    else if(A.win==='any'&&won>0)stopAuto('Autoplay stopped: win');
    else if(A.win!=='off'&&A.win!=='any'&&won>=+A.win*b)stopAuto('Autoplay stopped: big win');
    else if(A.feat&&r.free)stopAuto('Autoplay stopped: free spins');}
  render();
  if(Date.now()-sess.t0>=sess.nextRC){sess.nextRC+=30*60e3;stopAuto();realityCheck();return}
  setTimeout(()=>{if(phase==='idle')cycle(r,mult)},1800);
  if(S.free>0||autoLeft>0)setTimeout(()=>{if(phase==='idle'&&!document.querySelector('.modal.on'))spin()},turbo?400:950);
}
function stopAuto(msg){if(autoLeft){autoLeft=0;if(msg)say(msg,'hotm');render()}}

/* ---------- modals ---------- */
let lastFocus=null;
function openM(id){lastFocus=document.activeElement;$(id).classList.add('on');$(id).querySelector('button')?.focus()}
function closeM(id){$(id).classList.remove('on');lastFocus?.focus?.()}
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeM(m.id)}));
function showTab(p){document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===p));document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id===p));if(p==='p-hist')histRows()}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fx.click();showTab(b.dataset.p)}});
function histRows(){const p=n=>String(n).padStart(2,'0');const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  $('histrows').innerHTML=S.hist.length?S.hist.map(h=>{const d=new Date(h.t);return`<tr><td>${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}</td><td>${fmt(h.b)}</td><td class="${h.w?'w':''}">${h.w?'+'+fmt(h.w):'0'}</td><td>${esc(h.n)}</td></tr>`}).join(''):'<tr><td colspan="4">No spins yet.</td></tr>'}
function opts(id,key,num){$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fx.click();$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));A[key]=num?+b.dataset.v:b.dataset.v})}
opts('o-n','n',1);opts('o-loss','loss',1);opts('o-win','win',0);
$('o-feat').addEventListener('change',e=>A.feat=e.target.checked);
function realityCheck(){const s=Math.floor((Date.now()-sess.t0)/60000);$('rc-t').textContent=s+' min';$('rc-s').textContent=fmt(sess.spins);$('rc-n').textContent=(sess.net>0?'+':'')+fmt(sess.net);$('rc-n').className=sess.net<0?'neg':sess.net>0?'pos':'';openM('m-rc')}

/* ---------- controls ---------- */
['pointerdown','touchstart','keydown'].forEach(ev=>addEventListener(ev,function once(){removeEventListener(ev,once);musicStart()},{passive:true}));
$('spin').addEventListener('click',()=>{ac();spin()});
$('bet-dn').addEventListener('click',()=>{if(S.bi>0){S.bi--;fx.click();render()}});
$('bet-up').addEventListener('click',()=>{if(S.bi<BETS.length-1){S.bi++;fx.click();render()}});
$('maxbet').addEventListener('click',()=>{S.bi=BETS.length-1;fx.click();render()});
$('auto').addEventListener('click',()=>{fx.click();if(autoLeft){stopAuto('Autoplay stopped');return}openM('m-auto')});
$('a-cancel').addEventListener('click',()=>closeM('m-auto'));
$('a-go').addEventListener('click',()=>{ac();closeM('m-auto');autoLeft=A.n;autoFloor=S.bal-A.loss*BETS[S.bi];say(`$ ci run --spins ${A.n} --loss-limit ${fmt(A.loss*BETS[S.bi])}`,'win');render();if(phase==='idle')spin()});
$('turbo').addEventListener('click',e=>{turbo=!turbo;fx.click();e.currentTarget.setAttribute('aria-pressed',turbo)});
$('sound').addEventListener('click',e=>{SND.on=!SND.on;if(!SND.on){whirOff();tenseOff()}else fx.click();if(SND.on&&!MUSIC.state)musicStart();else musicSync();e.currentTarget.setAttribute('aria-pressed',SND.on);$('waves').style.opacity=SND.on?1:0});
$('refill').addEventListener('click',()=>{fx.click();if(S.bal<1000){S.bal=1000;say('$ npm run refill — balance reset to 1,000','win');render()}else say('Refill is available when your balance is under 1,000')});
$('info').addEventListener('click',()=>{fx.click();showTab('p-pay');openM('m-info')});
$('close').addEventListener('click',()=>closeM('m-info'));
$('rc-c').addEventListener('click',()=>closeM('m-rc'));
$('rc-h').addEventListener('click',()=>{closeM('m-rc');showTab('p-hist');openM('m-info')});
addEventListener('keydown',e=>{const open=document.querySelector('.modal.on');
  if(e.key==='Escape'&&open){closeM(open.id);return}
  if(e.code==='Space'&&!open&&!$('ov').classList.contains('on')&&!/INPUT|BUTTON/.test(e.target.tagName)){e.preventDefault();ac();spin()}});
watch($('reels'),()=>{size();if(phase==='idle')clearMarks()});

function start(d){load(d);if(!Array.isArray(S.hist))S.hist=[];size();for(let i=0;i<REELS;i++)paint(i);render();tickFoot();if(S.free>0)setTimeout(spin,900)}
start(null);
window.__shipit=1;
