// ---- online 1v1 (PeerJS / WebRTC). Host runs the real fight; guest also simulates locally (so it feels instant)
// and is corrected by host snapshots ~15x/sec. Inputs of both players are sent as small key masks.
let net=null;const rkeys={},rpress={};
const NK=['left','right','punch','kick','slam','block','upper','hb','fly','grab','taunt','pin','tag'];
const NSKIP={ch:1,img:1,pose:1,goal:1,g:1,wp:1};
const NSOFT={x:1};            // blended, never snapped (when close)
const NSTATE=['st','t','did','vx','rot','air','cd','run','talk','oy','rt','fd','toss','face','gasp'];
const NCODE='ABCDEFGHJKLMNPQRSTUVWXYZ',NPREF='smkdn-';
function nrand(){let s='';for(let i=0;i<4;i++)s+=NCODE[Math.floor(Math.random()*NCODE.length)];return s}
function nfighter(f){const o={};for(const k in f){if(NSKIP[k])continue;const v=f[k];if(v===null||typeof v==='number'||typeof v==='string'||typeof v==='boolean')o[k]=v}
 if(f.g){const g={};for(const k in f.g){if(k==='d'||k==='D')continue;const v=f.g[k];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')g[k]=v}o.g=g}else o.g=null;
 o.wp=f.wp?JSON.parse(JSON.stringify(f.wp)):null;return o}
function napply(f,o,s,local,dt){if(!s)return;let mism=false;
 if(local){mism=s.st!==f.st;f._mm=mism?(f._mm||0)+dt:0}
 const takeState=!local||f._mm>.4||['hit','down','ko','gd','locked','held','pinned','win'].includes(s.st);
 for(const k in s){if(k==='g'||k==='wp')continue;
  if(NSOFT[k]){const d=s[k]-f[k];if(Math.abs(d)>60)f[k]=s[k];else f[k]+=d*.5;continue}
  if(NSTATE.includes(k)&&!takeState)continue;f[k]=s[k]}
 if(takeState){f.g=s.g?Object.assign({},s.g,{d:o}):null;if(f.g&&typeof MOVES!=='undefined'&&MOVES[f.g.k])f.g.D=MOVES[f.g.k];f.wp=s.wp;if(local)f._mm=0}}
function nSnap(){return{t:'s',P:nfighter(P),E:nfighter(E),pg:pg?{a:pg.a===P?0:1,t:pg.t,cnt:pg.cnt,ri:pg.ri}:null,pw:pinWin,ft:fightT,sc:scene,it:items}}
function nGetSnap(m){if(!net||net.host||!P||!E||!(scene==='fight'||scene==='end'))return;const dt=.066;
 napply(P,E,m.P,false,dt);napply(E,P,m.E,true,dt);
 pg=m.pg?{a:m.pg.a?E:P,d:m.pg.a?P:E,t:m.pg.t,cnt:m.pg.cnt,ri:m.pg.ri}:null;pinWin=m.pw;items=m.it;fightT=m.ft}
function netPre(){if(!net||!net.conn||!net.conn.open)return;let km=0,pm=0;
 NK.forEach((k,i)=>{if(keys[k])km|=1<<i;if(press[k])pm|=1<<i});
 const d=(dbl.left||dbl.right)?1:0;
 if(km!==net.lk||pm||d){net.lk=km;try{net.conn.send({t:'i',k:km,p:pm,d})}catch(e){}}}
function nGetIn(m){NK.forEach((k,i)=>{rkeys[k]=(m.k>>i)&1;if((m.p>>i)&1)rpress[k]=1});if(m.d)rkeys.dbl=1}
function netTick(dt){if(!net)return;
 if(net.started&&scene==='menu'){netLeave('خرجت من الأونلاين');return}
 if(!net.host||!net.conn||!net.conn.open)return;
 net.sn-=dt;if(net.sn<=0&&(scene==='fight'||scene==='end')){net.sn=1/15;try{net.conn.send(nSnap())}catch(e){}}}
function netBegin(){if(!net||!net.host||!net.conn||!net.conn.open)return;const ar=Math.floor(Math.random()*3);
 try{net.conn.send({t:'go',h:net.hPick,g:net.gPick,a:ar})}catch(e){return}netGo(net.hPick,net.gPick,ar)}
function netGo(h,g,ar){pvp=true;tagSel=false;rumSel=false;rumOn=false;sel=h;sel2=g;arenaSel=ar;net.started=true;net.sn=0;net.lk=0;
 for(const k of NK){rkeys[k]=0;rpress[k]=0}rkeys.dbl=0;
 start(0);document.body.classList.remove('pvp');banner=net.host?'انت الشمال ◀ ضد صاحبك':'انت اليمين ▶ ضد صاحبك';nHide()}
function netMsg(m){if(!m||!net)return;
 if(m.t==='i')nGetIn(m);else if(m.t==='s')nGetSnap(m);
 else if(m.t==='hello'||m.t==='pick'){if(net.host){net.gPick=m.i|0;nUI()}}
 else if(m.t==='hp'){if(!net.host){net.hPick=m.i|0;nUI()}}
 else if(m.t==='go'&&!net.host)netGo(m.h,m.g,m.a)}
function netLeave(msg){const n=net;net=null;try{if(n&&n.conn)n.conn.close()}catch(e){}try{if(n&&n.peer)n.peer.destroy()}catch(e){}
 document.body.classList.remove('pvp');if(msg)nShow(msg);else nHide()}
function nWire(conn){net.conn=conn;
 conn.on('open',()=>{if(!net)return;net.status=net.host?'صاحبك دخل الغرفة. اختار مصارعك واضغط ابدأ':'اتوصلت! استنى صاحب الغرفة يبدأ';
  if(!net.host)conn.send({t:'hello',i:net.gPick});else conn.send({t:'hp',i:net.hPick});nUI()});
 conn.on('data',netMsg);
 conn.on('close',()=>{if(net&&net.conn===conn)netLeave('صاحبك فصل')});
 conn.on('error',()=>{if(net&&net.conn===conn)netLeave('حصلت مشكلة في الاتصال')})}
function netHost(tries){if(typeof Peer==='undefined'){nStatus('مكتبة الأونلاين مش شغالة');return}
 netLeave();net={host:true,code:nrand(),hPick:nPick,gPick:(nPick+1)%CHARS.length,sn:0,lk:0,status:'بنعمل الغرفة...'};nUI();
 const n=net,p=new Peer(NPREF+n.code);n.peer=p;
 p.on('open',()=>{if(net===n){n.status='الكود: '+n.code+'  ابعته لصاحبك واستنى';nUI()}});
 p.on('connection',c=>{if(net!==n)return;if(n.conn&&n.conn.open){c.close();return}nWire(c)});
 p.on('error',e=>{if(net!==n)return;if(e.type==='unavailable-id'&&(tries||0)<4){netHost((tries||0)+1);return}
  netLeave(e.type==='network'||e.type==='server-error'||e.type==='socket-error'?'سيرفر الأونلاين مش متاح دلوقتي، جرب بعد شوية':'مش قادر يعمل الغرفة ('+e.type+')')})}
function netJoin(code){code=(code||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4){nStatus('اكتب الكود (4 حروف)');return}
 if(typeof Peer==='undefined'){nStatus('مكتبة الأونلاين مش شغالة');return}
 netLeave();net={host:false,code,hPick:0,gPick:nPick,sn:0,lk:0,status:'بنوصل بالغرفة '+code+'...'};nUI();
 const n=net,p=new Peer();n.peer=p;
 p.on('open',()=>{if(net!==n)return;const c=p.connect(NPREF+code,{reliable:true,serialization:'json'});nWire(c);
  setTimeout(()=>{if(net===n&&!(n.conn&&n.conn.open))netLeave('مش قادر يوصل. اتأكد من الكود أو جرب تاني')},15000)});
 p.on('error',e=>{if(net!==n)return;netLeave(e.type==='peer-unavailable'?'الكود غلط أو الغرفة اتقفلت':e.type==='network'||e.type==='server-error'||e.type==='socket-error'?'سيرفر الأونلاين مش متاح دلوقتي':'مش قادر يوصل ('+e.type+')')})}
// ---- tiny DOM UI
let nPick=0,nEl=null;
function nStatus(s){if(net)net.status=s;else if(nEl)nEl.querySelector('#nstat').textContent=s}
function nShow(msg){nBuild();nEl.style.display='flex';nEl.querySelector('#nstat').textContent=msg||''}
function nHide(){if(nEl)nEl.style.display='none'}
function nBuild(){if(nEl)return;nEl=document.createElement('div');nEl.id='netui';
 nEl.innerHTML='<div class="nbox"><h3>أونلاين 1×1</h3><div id="ngrid"></div><div class="nrow"><button id="nhost">اعمل غرفة</button><input id="ncode" maxlength="4" placeholder="الكود" autocomplete="off" autocapitalize="characters"><button id="njoin">ادخل</button></div><div id="nstat"></div><div class="nrow"><button id="ngo" style="display:none">ابدأ اللعب</button><button id="nclose">اقفل</button></div><div id="nnote">الاتنين لازم يفتحوا نفس اللينك. التحكم زي اللعب العادي.</div></div>';
 document.body.appendChild(nEl);const gr=nEl.querySelector('#ngrid');
 CHARS.forEach((c,i)=>{const d=document.createElement('div');d.className='nc';d.innerHTML='<img src="'+c.head+'" alt=""><span>'+c.name+'</span>';d.onclick=()=>{nPick=i;if(net){if(net.host){net.hPick=i;try{net.conn&&net.conn.open&&net.conn.send({t:'hp',i})}catch(e){}}else{net.gPick=i;try{net.conn&&net.conn.open&&net.conn.send({t:'pick',i})}catch(e){}}}nUI()};gr.appendChild(d)});
 nEl.querySelector('#nhost').onclick=()=>netHost(0);
 nEl.querySelector('#njoin').onclick=()=>netJoin(nEl.querySelector('#ncode').value);
 nEl.querySelector('#ngo').onclick=()=>netBegin();
 nEl.querySelector('#nclose').onclick=()=>{netLeave();nHide()}}
function nUI(){nBuild();nEl.style.display='flex';const me=net?(net.host?net.hPick:net.gPick):nPick,foe=net&&net.conn&&net.conn.open?(net.host?net.gPick:net.hPick):-1;
 nEl.querySelectorAll('.nc').forEach((d,i)=>{d.classList.toggle('on',i===me);d.classList.toggle('on2',i===foe)});
 if(net)nEl.querySelector('#nstat').textContent=net.status||'';
 nEl.querySelector('#ngo').style.display=net&&net.host&&net.conn&&net.conn.open?'':'none'}
(function(){const b=document.createElement('button');b.className='t';b.id='t_net';b.textContent='أونلاين';b.onclick=()=>{nUI();if(!net)nEl.querySelector('#nstat').textContent='اعمل غرفة وابعت الكود، أو اكتب كود صاحبك'};document.getElementById('tb').appendChild(b)})();
