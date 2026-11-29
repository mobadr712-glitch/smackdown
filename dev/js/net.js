// ---- online 1v1 (PeerJS / WebRTC). Host runs the real fight; guest also simulates locally (so it feels instant)
// and is corrected by host snapshots ~15x/sec. Inputs of both players are sent as small key masks.
let net=null,nDG=[];function nd(x){nDG.push(x);if(nDG.length>9)nDG.shift();try{const e=document.getElementById('ndiag');if(e)e.textContent=nDG.join(' › ')}catch(e){}}
const rkeys={},rpress={};
const NK=['left','right','punch','kick','slam','block','upper','hb','fly','grab','taunt','pin','tag'];
const NSKIP={ch:1,img:1,pose:1,goal:1,g:1,wp:1};
const NSOFT={x:1};            // blended, never snapped (when close)
const NSTATE=['st','t','did','vx','rot','air','cd','run','talk','oy','rt','fd','toss','face','gasp'];
const NCODE='0123456789',NPREF='smkdn-',NLEN=5;
const NCFG={config:{iceCandidatePoolSize:4,iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},
 {urls:'turn:eu-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'},{urls:'turn:us-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'},
 {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]}};
function nNorm(c){return String(c||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06f0-\u06f9]/g,d=>d.charCodeAt(0)-0x6f0).replace(/[^0-9]/g,'')}
function nLink(code){return location.origin+location.pathname+'?room='+code}
function nrand(){let s='';for(let i=0;i<NLEN;i++)s+=NCODE[Math.floor(Math.random()*NCODE.length)];return s}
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
 net.sn-=dt;if(net.sn<=0&&(scene==='fight'||scene==='end')){net.sn=net.conn.mq?1/10:1/15;try{net.conn.send(nSnap())}catch(e){}}}
function netBegin(){if(!net||!net.host||!net.conn||!net.conn.open)return;const ar=Math.floor(Math.random()*3);
 const hp=window.getWrestlerProfile&&CHARS[net.hPick]?window.getWrestlerProfile(CHARS[net.hPick].id):null;
 const gp=window.getWrestlerProfile&&CHARS[net.gPick]?window.getWrestlerProfile(CHARS[net.gPick].id):null;
 try{net.conn.send({t:'go',h:net.hPick,g:net.gPick,hp,gp,a:ar})}catch(e){return}netGo(net.hPick,net.gPick,ar)}
function netGo(h,g,ar,hp,gp){
 if(hp&&window.ensureNetworkWrestler){const i=window.ensureNetworkWrestler(hp);if(i>=0)h=i}
 if(gp&&window.ensureNetworkWrestler){const i=window.ensureNetworkWrestler(gp);if(i>=0)g=i}
 pvp=true;tagSel=false;rumSel=false;rumOn=false;sel=h;sel2=g;arenaSel=ar;net.started=true;net.sn=0;net.lk=0;
 for(const k of NK){rkeys[k]=0;rpress[k]=0}rkeys.dbl=0;
 start(0);document.body.classList.remove('pvp');banner=net.host?'انت الشمال ◀ ضد صاحبك':'انت اليمين ▶ ضد صاحبك';nHide()}
function netMsg(m){if(!m||!net)return;
 if(m.t==='i')nGetIn(m);else if(m.t==='s')nGetSnap(m);
 else if(m.t==='hello'||m.t==='pick'){if(net.host){const imported=m.profile&&window.ensureNetworkWrestler?window.ensureNetworkWrestler(m.profile):-1;net.gPick=imported>=0?imported:(m.i|0);nUI()}}
 else if(m.t==='hp'){if(!net.host){const imported=m.profile&&window.ensureNetworkWrestler?window.ensureNetworkWrestler(m.profile):-1;net.hPick=imported>=0?imported:(m.i|0);nUI()}}
 else if(m.t==='go'&&!net.host)netGo(m.h,m.g,m.a,m.hp,m.gp)}
function netLeave(msg){const n=net;net=null;if(n){try{nMqClose(n)}catch(e){}if(n.gq)try{n.gq.close()}catch(e){}}try{if(n&&n.conn)n.conn.close()}catch(e){}try{if(n&&n.peer)n.peer.destroy()}catch(e){}
 document.body.classList.remove('pvp');if(msg)nShow(msg);else nHide()}
function nWire(conn){net.conn=conn;
 conn.on('open',()=>{if(!net)return;if(net.conn!==conn){try{conn.close()}catch(e){}return}net.status=net.host?'صاحبك دخل الغرفة. اختار مصارعك واضغط ابدأ':'اتوصلت! استنى صاحب الغرفة يبدأ';
  if(!net.host){const ch=CHARS[net.gPick],profile=ch&&window.getWrestlerProfile?window.getWrestlerProfile(ch.id):null;conn.send({t:'hello',i:net.gPick,profile})}
  else{const ch=CHARS[net.hPick],profile=ch&&window.getWrestlerProfile?window.getWrestlerProfile(ch.id):null;conn.send({t:'hp',i:net.hPick,profile})}nUI()});
 conn.on('data',netMsg);
 conn.on('close',()=>{if(net&&net.conn===conn)netLeave('صاحبك فصل')});
 conn.on('error',()=>{if(net&&net.conn===conn)netLeave('حصلت مشكلة في الاتصال')})}
function netHost(tries,keep){if(typeof Peer==='undefined'){nStatus('مكتبة الأونلاين مش شغالة');return}
 const code=keep||nrand();nDG=[];netLeave();nd('غرفة '+code);net={host:true,code,hPick:nPick,gPick:(nPick+1)%CHARS.length,sn:0,lk:0,status:'بنعمل الغرفة...',rc:0};nUI();
 const n=net,p=new Peer(NPREF+n.code,NCFG);n.peer=p;nMqHost(n);try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{n.wl=w}).catch(()=>{})}catch(e){}
 p.on('open',()=>{nd('سيرفر الإشارة تمام');if(net===n){n.rc=0;n.status='الكود: '+n.code+'  ابعت اللينك لصاحبك واستنى (خلي الصفحة مفتوحة)';nUI()}});
 p.on('disconnected',()=>{nd('الإشارة اتقطعت');if(net!==n||n.conn&&n.conn.open)return;n.status='الاتصال بالسيرفر اتقطع، بنرجعه...';nUI();setTimeout(()=>nHostBack(n),1500)});
 p.on('connection',c=>{if(net!==n)return;if(n.conn&&n.conn.open){c.close();return}nWire(c)});
 p.on('error',e=>{nd('خطأ إشارة: '+e.type);if(net!==n)return;if(e.type==='unavailable-id'&&(tries||0)<4){netHost((tries||0)+1,keep?null:null);return}
  if(e.type==='network'||e.type==='server-error'||e.type==='socket-error'||e.type==='socket-closed'){if(n.rc<30){n.status='السيرفر مش متاح، بنحاول تاني...';nUI();setTimeout(()=>nHostBack(n),2500);return}}
  netLeave(e.type==='network'||e.type==='server-error'||e.type==='socket-error'?'سيرفر الأونلاين مش متاح دلوقتي، جرب بعد شوية':'مش قادر يعمل الغرفة ('+e.type+')')})}
function nMqHost(n){if(typeof MQ==='undefined')return;n.mqs=MQB.map(u=>{const q=new MQ(u,(t,m)=>{if(net!==n)return;let o;try{o=JSON.parse(m)}catch(e){return}
  if(t!=='sdwr/'+n.code+'/host'||!o)return;
  if(o.m&&o.m.t==='join'||(o.t==='join')){const gid=o.g||o.m.g;if(!gid)return;if(n.conn&&n.conn.open&&n.conn.gid!==gid)return;if(n.conn&&n.conn.mq&&n.conn.gid===gid)return;
   if(n.conn&&n.conn.open&&!n.conn.mq)return;const c=new MqConn(q,'sdwr/'+n.code+'/g/'+gid,0);c.gid=gid;n.status='صاحبك دخل (عن طريق سيرفر وسيط)';nd('صاحبك دخل عبر الوسيط');nWire(c);c.recv({t:'hb'});return}
  if(n.conn&&n.conn.mq&&o.g===n.conn.gid&&o.m)n.conn.recv(o.m)},st=>{if(st==='up'){nd('سيرفر وسيط '+MQB.indexOf(q.url)+' جاهز');q.sub('sdwr/'+n.code+'/host')}else if(!q.dead&&net===n)setTimeout(()=>{if(net===n&&!q.dead)q.connect()},3000)});return q})}
function nMqClose(n){(n.mqs||[]).forEach(q=>q.close());n.mqs=null}
function nHostBack(n){if(net!==n||!n.peer||n.conn&&n.conn.open)return;n.rc++;try{if(n.peer.destroyed){netHost(0,n.code)}else if(n.peer.disconnected){n.peer.reconnect()}}catch(e){}}
function nWake(){if(!net||!net.host||!net.peer)return;if(net.conn&&net.conn.open)return;if(net.peer.destroyed||net.peer.disconnected)nHostBack(net)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)nWake()});window.addEventListener('pageshow',nWake);window.addEventListener('online',nWake);
setInterval(nWake,4000);
function nMqJoin(n,i){if(net!==n||typeof MQ==='undefined'){return false}if(n.conn&&n.conn.open)return true;if(n.gq){n.gq.close();n.gq=null}
 if(i>=MQB.length){netLeave('مش قادر يوصل بأي طريقة. اتأكد إن الكود صح وإن صاحبك فاتح الصفحة (مش نايمة)، وجرب شبكة تانية');return true}
 const gid=n.gid||(n.gid=Math.random().toString(36).slice(2,9)),top='sdwr/'+n.code+'/g/'+gid;n.status='بنجرب مسار بديل عن طريق سيرفر وسيط...';nd('مسار الوسيط '+i);nUI();
 let conn=null,tm=0,tries=0;const q=new MQ(MQB[i],(t,m)=>{if(net!==n||t!==top)return;let o;try{o=JSON.parse(m)}catch(e){return}if(!conn){conn=new MqConn(q,'sdwr/'+n.code+'/host',gid);n.conn=null;nWire(conn)}conn.recv(o)},st=>{
  if(st==='up'){nd('الوسيط '+i+' شغال');q.sub(top);tm=setInterval(()=>{if(net!==n||(conn&&conn.open)){clearInterval(tm);return}tries++;nd('طلب دخول '+tries);q.pub('sdwr/'+n.code+'/host',JSON.stringify({g:gid,m:{t:'join',g:gid}}));if(tries>8){clearInterval(tm);q.close();nMqJoin(n,i+1)}},1500)}
  else if(!q.dead&&!(conn&&conn.open)){clearInterval(tm);q.close();nMqJoin(n,i+1)}});n.gq=q;setTimeout(()=>{if(net===n&&!q.ready&&!q.dead&&!(conn&&conn.open)){nd('الوسيط '+i+' مردش');clearInterval(tm);q.close();nMqJoin(n,i+1)}},5000);return true}
function netJoin(code,att){code=nNorm(code);if(code.length!==NLEN){nStatus('اكتب الكود ('+NLEN+' أرقام)');return}
 if(typeof Peer==='undefined'){nStatus('مكتبة الأونلاين مش شغالة');return}
 if(!att)nDG=[];att=att||1;nd('دخول '+code+(att>1?' #'+att:''));const old=att>1&&net&&!net.host?net:null;if(!old)netLeave();
 net={host:false,code,hPick:0,gPick:nPick,sn:0,lk:0,status:'بنوصل بالغرفة '+code+'...'+(att>1?' (محاولة '+att+')':'')};nUI();
 const n=net,p=new Peer(NCFG);n.peer=p;if(window.__mqonly){n.status='...';nMqJoin(n,0);return}
 const retry=(why)=>{if(net!==n)return;if(att>=5&&nMqJoin(n,0))return;if(att<5){try{p.destroy()}catch(e){}n.dead=1;net=null;setTimeout(()=>{netJoin(code,att+1)},1800);nShow('الغرفة لسه مش ظاهرة، بنحاول تاني... ('+att+'/5)')}else netLeave(why)};
 p.on('open',()=>{nd('إشارة تمام، بنكلم الغرفة');if(net!==n)return;const c=p.connect(NPREF+code,{reliable:true,serialization:'json'});nWire(c);
  c.on('iceStateChanged',st=>{nd('ICE: '+st);if(net===n&&!n.conn.open&&(st==='failed')){if(!n.fb){n.fb=1;nMqJoin(n,0)}}});
  setTimeout(()=>{if(net===n&&!(n.conn&&n.conn.open)&&!n.gq&&!n.fb){n.fb=1;nMqJoin(n,0)}},5000);setTimeout(()=>{if(net===n&&!(n.conn&&n.conn.open)&&!n.gq)netLeave('الاتصال اتأخر أوي. الغرفة مفتوحة عند صاحبك؟ لو آه، الشبكة ممكن تكون مانعة الاتصال، جرب داتا بدل الواي فاي أو العكس')},30000)});
 p.on('error',e=>{nd('خطأ إشارة: '+e.type);if(net!==n)return;if(e.type==='peer-unavailable'){if(!n.fb){n.fb=1;nMqJoin(n,0)}}
  else netLeave(e.type==='network'||e.type==='server-error'||e.type==='socket-error'?'سيرفر الأونلاين مش متاح دلوقتي':'مش قادر يوصل ('+e.type+')')})}
// ---- tiny DOM UI
let nPick=0,nEl=null;
function nStatus(s){if(net)net.status=s;else if(nEl)nEl.querySelector('#nstat').textContent=s}
function nShow(msg){nBuild();nEl.style.display='flex';nEl.querySelector('#nstat').textContent=msg||''}
function nHide(){if(nEl)nEl.style.display='none'}
function nBuild(){if(nEl)return;nEl=document.createElement('div');nEl.id='netui';
 nEl.innerHTML='<div class="nbox"><h3>أونلاين 1×1</h3><div id="ngrid"></div><div class="nrow"><button id="nhost">اعمل غرفة</button><input id="ncode" maxlength="8" inputmode="numeric" placeholder="الكود (5 أرقام)" autocomplete="off" ><button id="njoin">ادخل</button></div><div id="nwarn"></div><div id="nstat"></div><div id="ndiag"></div><div class="nrow"><button id="nshare" style="display:none">ابعت اللينك</button><button id="ngo" style="display:none">ابدأ اللعب</button><button id="nclose">اقفل</button></div><div id="nnote">ابعت اللينك لصاحبك وهو يدوس عليه ويدخل لوحده. صاحب الغرفة يسيب الصفحة مفتوحة. التحكم زي اللعب العادي.</div></div>';
 document.body.appendChild(nEl);nRefreshRoster();
 nEl.querySelector('#nhost').onclick=()=>netHost(0);
 nEl.querySelector('#njoin').onclick=()=>netJoin(nEl.querySelector('#ncode').value);
 nEl.querySelector('#ngo').onclick=()=>netBegin();
 nEl.querySelector('#nshare').onclick=()=>{if(!net||!net.host)return;const u=nLink(net.code),t='تعالى نلعب العتاولة البرجاوية! كود الغرفة: '+net.code;try{if(navigator.share){navigator.share({text:t,url:u}).catch(()=>{});return}}catch(e){}try{navigator.clipboard.writeText(t+' '+u);net.status='اللينك اتنسخ، ابعته لصاحبك';nUI()}catch(e){net.status=u;nUI()}};
 nEl.querySelector('#nclose').onclick=()=>{netLeave();nHide()}}
function nRefreshRoster(){
 if(!nEl)return;
 const gr=nEl.querySelector('#ngrid');
 if(!gr)return;
 if(gr.children.length!==CHARS.length){
  gr.replaceChildren();
  CHARS.forEach((c,i)=>{
   const d=document.createElement('div');d.className='nc';
   const img=document.createElement('img');img.alt='';img.src=c.head||'assets/f0.webp';
   const label=document.createElement('span');label.textContent=c.name;
   d.append(img,label);
   d.onclick=()=>{nPick=i;const profile=window.getWrestlerProfile?window.getWrestlerProfile(c.id):null;if(net){if(net.host){net.hPick=i;try{net.conn&&net.conn.open&&net.conn.send({t:'hp',i,profile})}catch(e){}}else{net.gPick=i;try{net.conn&&net.conn.open&&net.conn.send({t:'pick',i,profile})}catch(e){}}}nUI()};
   gr.appendChild(d);
  });
 } else {
  CHARS.forEach((c,i)=>{const d=gr.children[i];if(d){const img=d.querySelector('img'),label=d.querySelector('span');if(img)img.src=c.head||'assets/f0.webp';if(label)label.textContent=c.name;}});
 }
}
window.refreshNetRoster=nRefreshRoster;
function nUI(){nBuild();nRefreshRoster();nEl.style.display='flex';{const ua=navigator.userAgent||'',inapp=/FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|MicroMessenger|; wv\)|GSA\//i.test(ua),w=nEl.querySelector('#nwarn');w.textContent=inapp?'⚠ انت فاتح اللعبة جوه تطبيق (واتساب/انستا). افتح اللينك في كروم أو سفاري عشان الأونلاين يشتغل':'';w.style.cssText=inapp?'background:#b00020;color:#fff;font-size:12px;font-weight:700;padding:6px;border-radius:6px':'display:none'}const me=net?(net.host?net.hPick:net.gPick):nPick,foe=net&&net.conn&&net.conn.open?(net.host?net.gPick:net.hPick):-1;
 nEl.querySelectorAll('.nc').forEach((d,i)=>{d.classList.toggle('on',i===me);d.classList.toggle('on2',i===foe)});
 if(net)nEl.querySelector('#nstat').textContent=net.status||'';
 nEl.querySelector('#ngo').style.display=net&&net.host&&net.conn&&net.conn.open?'':'none';nEl.querySelector('#nshare').style.display=net&&net.host&&!(net.conn&&net.conn.open)?'':'none'}
(function(){const b=document.createElement('button');b.className='t';b.id='t_net';b.textContent='أونلاين';b.onclick=()=>{nUI();if(!net)nEl.querySelector('#nstat').textContent='اعمل غرفة وابعت الكود، أو اكتب كود صاحبك'};document.getElementById('tb').appendChild(b)})();

(function(){try{const m=/[?&]room=([^&]+)/.exec(location.search);if(!m)return;const code=nNorm(decodeURIComponent(m[1]));if(code.length!==NLEN)return;
 const go=()=>{if(typeof Peer==='undefined'){setTimeout(go,300);return}nUI();nEl.querySelector('#ncode').value=code;netJoin(code)};setTimeout(go,700)}catch(e){}})();
