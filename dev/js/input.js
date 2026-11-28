// ---- input
let pvp=false,arenaSel=-1;const nk={},np={};
const keys={left:0,right:0,punch:0,kick:0,slam:0,block:0,upper:0,hb:0,fly:0,grab:0,taunt:0,pin:0};
const KM={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',j:'punch',z:'punch',k:'kick',x:'kick',l:'slam',c:'slam',s:'block',ArrowDown:'block',u:'upper',h:'hb',f:'fly',g:'grab',t:'taunt',p:'pin',' ':'punch'};
addEventListener('keydown',e=>{const k=KM[e.key];if(k){if(!keys[k]){press[k]=1;dbTap(k)}keys[k]=1;e.preventDefault()}if(e.key==='Enter')tap()});
addEventListener('keyup',e=>{const k=KM[e.key];if(k)keys[k]=0});
const press={};
document.querySelectorAll('.b').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(!keys[k]){press[k]=1;dbTap(k)}keys[k]=1;b.classList.add('on')});
 const up=e=>{keys[k]=0;b.classList.remove('on')};['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,up))});
