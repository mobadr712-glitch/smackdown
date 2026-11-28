// ---- input
let pvp=false,arenaSel=-1;const nk={},np2={};
const keys={left:0,right:0,punch:0,kick:0,slam:0,block:0,upper:0,hb:0,fly:0,grab:0,taunt:0,pin:0,tag:0};
const SOLO_KM={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',j:'punch',z:'punch',k:'kick',x:'kick',l:'slam',c:'slam',s:'block',ArrowDown:'block',u:'upper',h:'hb',f:'fly',g:'grab',t:'taunt',p:'pin',r:'tag',' ':'punch'};
// same-device PvP: P1 = left-hand letters, P2 = arrows + right-hand letters
const P1_KM={a:'left',d:'right',s:'block',f:'punch',g:'kick',v:'slam',e:'upper',w:'hb',q:'fly',z:'grab',x:'taunt',c:'pin',r:'tag'};
const P2_KM={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'block',j:'punch',k:'kick',l:'slam',u:'upper',h:'hb',i:'fly',n:'grab',m:'taunt',o:'pin',p:'tag'};
addEventListener('keydown',e=>{if(pvp&&!net){const k2=P2_KM[e.key];if(k2){if(!nk[k2]){np2[k2]=1;dbTap(k2)}nk[k2]=1;e.preventDefault()}
 const k=P1_KM[e.key];if(k){if(!keys[k]){press[k]=1;dbTap(k)}keys[k]=1;e.preventDefault()}}
 else{const k=SOLO_KM[e.key];if(k){if(!keys[k]){press[k]=1;dbTap(k)}keys[k]=1;e.preventDefault()}}
 if(e.key==='Enter')tap()});
addEventListener('keyup',e=>{if(pvp&&!net){const k2=P2_KM[e.key];if(k2)nk[k2]=0;const k=P1_KM[e.key];if(k)keys[k]=0}
 else{const k=SOLO_KM[e.key];if(k)keys[k]=0}});
const press={};
document.querySelectorAll('.b').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(!keys[k]){press[k]=1;dbTap(k)}keys[k]=1;b.classList.add('on')});
 const up=e=>{keys[k]=0;b.classList.remove('on')};['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,up))});
// ---- P2 touch pad (same-device PvP, landscape touch): cloned from #pad, wired to nk/np2
(function buildPad2(){const row=document.getElementById('padsrow'),pad1=document.getElementById('pad');if(!row||!pad1)return;
 const pad2=document.createElement('div');pad2.id='pad2';pad2.innerHTML=pad1.innerHTML;row.appendChild(pad2);
 pad2.querySelectorAll('.b').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(!nk[k]){np2[k]=1;dbTap(k)}nk[k]=1;b.classList.add('on')});
  const up=e=>{nk[k]=0;b.classList.remove('on')};['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,up))})})();
// ---- block accidental browser zoom (double-tap, pinch, iOS gestures)
['gesturestart','gesturechange','gestureend'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
let _lt=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-_lt<350)e.preventDefault();_lt=n},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
