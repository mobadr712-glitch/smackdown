// ======== PORTRAIT MODE: square camera zoomed on the fighters, HUD in screen space, thumb-zone controls, DOM menu ========
// Active when the window is taller than wide. Desktop/landscape keep the wide layout untouched.
let camX=480,camW=560;
function fitLayout(){const vv=window.visualViewport,vh=Math.round(vv?vv.height:innerHeight),vw=Math.round(vv?vv.width:innerWidth);const p=vh>vw*1.15;if(p!==PT){PT=p;document.body.classList.toggle('pt',p)}
 const wrap=document.getElementById('wrap'),pad=document.getElementById('pad');
 if(p){wrap.style.height=vh+'px';wrap.style.bottom='auto';
  const padB=parseFloat(getComputedStyle(pad).paddingBottom)||50,gw=Math.min(0.5*vw,270),bsw=(gw-14)/3,minCtl=3*bsw+14+6+padB;
  const ch=Math.min(1.8*vw,Math.max(0.8*vw,vh-minCtl)),ctl=vh-ch,bs=Math.max(40,Math.min(bsw,(ctl-6-padB-14)/3));
  PA=ch/vw;cv.style.aspectRatio='1/'+PA.toFixed(4);document.documentElement.style.setProperty('--bs',bs.toFixed(1)+'px');
  const sk=Math.min(0.3*vw,3*bs+14,170);document.documentElement.style.setProperty('--sk',sk.toFixed(1)+'px')}
 else{wrap.style.height=vh+'px';wrap.style.bottom='auto';cv.style.aspectRatio=''}
 {const pm=document.getElementById('pmenu');if(pm){pm._s=undefined;if(!p)pm.style.display='none'}}
 fitCanvas()}
window.addEventListener('resize',fitLayout);if(window.visualViewport)visualViewport.addEventListener('resize',fitLayout);window.addEventListener('orientationchange',()=>setTimeout(fitLayout,250));
function ptCam(dt){if(!P||!E)return;const mid=(P.x+E.x)/2,d=Math.abs(P.x-E.x),tw=Math.max(Math.min(540,540/PA),Math.min(860,d+330)),k=Math.min(1,dt*5);
 camX+=(mid-camX)*k;camW+=(tw-camW)*k;const z=W/camW,x0=Math.max(-40,Math.min(W+40-camW,camX-camW/2)),y0=560-camW*PA;
 g.setTransform(CS*z,0,0,CS*z,-x0*CS*z,-y0*CS*z)}
function ptBegin(dt){g.setTransform(CS,0,0,CS,0,0);g.fillStyle='#0a0c14';g.fillRect(0,0,W,W*PA);
 if(scene==='fight'||scene==='intro'||scene==='end'||scene==='result')ptCam(dt);
 const pm=document.getElementById('pmenu');if(pm){const show=scene==='menu';if(pm._s!==show){pm._s=show;pm.style.display=show?'flex':'none';if(show)ptMenuRefresh()}}
 if(P&&scene==='fight'){const s=document.querySelector('#pt [data-k=slam]'),pn=document.querySelector('#pt [data-k=pin]');if(s)s.classList.toggle('hot',P.meter>=50);
  if(pn)pn.classList.toggle('hot',P.st==='gh'||(E.st==='down'&&Math.abs(P.x-cxOf(E))<160))}}
function pbar(x,y,w,h,v,c,right){g.fillStyle='#000b';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle='#333';g.fillRect(x,y,w,h);g.fillStyle=c;const ww=w*Math.max(0,Math.min(1,v));g.fillRect(right?x+w-ww:x,y,ww,h)}
function ptHUD(){g.setTransform(CS,0,0,CS,0,0);const S=W;
 g.fillStyle='#0008';g.fillRect(0,0,S,140);
 txt(P.ch.name,22,34,30,'#fff','left');txt(E.ch.name,S-22,34,30,'#fff','right');
 pbar(22,44,380,26,P.hp/P.max,'#06d6a0',false);pbar(S-402,44,380,26,E.hp/E.max,'#ef476f',true);
 pbar(22,82,260,16,P.sta/100,P.sta<STA.lo?'#ef476f':'#f4a261',false);pbar(S-282,82,260,16,E.sta/100,E.sta<STA.lo?'#ef476f':'#f4a261',true);
 pbar(22,108,260,10,P.meter/100,P.meter>=50?'#ffd166':'#118ab2',false);
 if(pvp)pbar(S-282,108,260,10,E.meter/100,E.meter>=50?'#ffd166':'#118ab2',true);
 txt(mmss(MATCH-fightT),S/2,50,50,fightT>MATCH-20?'#ef476f':'#fff');if(!pvp&&!rumOn)txt(hudRound(),S/2,100,22,'#8ecae6');
 txt(pvp?'لاعبين اثنين':rumOn?'رويال رامبل':LEVELS[lvl].ch.txt,S/2,170,26,'#ffd166');
 if(rumOn)txt('الرامبل: '+rumAlive().length+' جوّه | خرج '+rumOut+' | '+(rumQ.length?'الجاي '+Math.max(0,Math.ceil(rumT))+'ث':'الكل دخل'),S/2,142,22,'#ffd166');
 if(tagOn){if(benchP)txt('شريكك: '+benchP.ch.name+' '+Math.round(Math.max(0,benchP.hp)/benchP.max*100)+'%',22,142,20,benchP.hp>0?'#8ecae6':'#888','left');if(benchE)txt('شريكه: '+benchE.ch.name+' '+Math.round(Math.max(0,benchE.hp)/benchE.max*100)+'%',S-22,142,20,benchE.hp>0?'#f4a6a6':'#888','right')}
 {const h=hintTxt();if(h&&scene==='fight')txt(h,S/2,210,30,'#06d6a0')}
 if(sayT>0){g.globalAlpha=Math.min(1,sayT*2);txt(say,S/2,252,34,'#fff');g.globalAlpha=1}
 if(scene==='result'){g.fillStyle='#000b';g.fillRect(0,0,S,S*PA)}
 g.setTransform(CS,0,0,CS,0,(S*PA-H)/2*CS)}
// ---- controls (thumb zone)
function bindK(el,k){el.addEventListener('pointerdown',e=>{e.preventDefault();if(!keys[k]){press[k]=1;dbTap(k)}keys[k]=1;el.classList.add('on');if(navigator.vibrate&&k!=='block')navigator.vibrate(8)});
 const up=()=>{keys[k]=0;el.classList.remove('on')};['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,up))}
(function buildPad(){const pad=document.getElementById('pad');const pt=document.createElement('div');pt.id='pt';
 pt.innerHTML='<div id="stick"><div id="knob"></div></div><div id="acts">'+
 [['slam','سلام'],['pin','تثبيت'],['taunt','تريقة'],['fly','طيارة'],['hb','راس'],['upper','أبركت'],['block','دفاع'],['kick','رجل'],['punch','بوكس']].map(([k,t])=>'<div class="pb'+(k==='punch'?' main':k==='kick'?' sec':'')+'" data-k="'+k+'">'+t+'</div>').join('')+'</div>';
 pad.appendChild(pt);pt.querySelectorAll('.pb').forEach(b=>bindK(b,b.dataset.k));
 const st=document.getElementById('stick'),kn=document.getElementById('knob');let act=false;
 const set=(k,on)=>{if(on&&!keys[k]){press[k]=1;dbTap(k)}keys[k]=on?1:0};
 function mv(e){const r=st.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);const m=Math.hypot(dx,dy);if(m>R){dx*=R/m;dy*=R/m}
  kn.style.transform='translate('+dx+'px,'+dy+'px)';set('left',dx<-R*.3);set('right',dx>R*.3);set('block',dy>R*.5)}
 function rel(){act=false;kn.style.transform='';['left','right','block'].forEach(k=>keys[k]=0)}
 st.addEventListener('pointerdown',e=>{e.preventDefault();act=true;st.setPointerCapture(e.pointerId);mv(e)});
 st.addEventListener('pointermove',e=>{if(act)mv(e)});['pointerup','pointercancel'].forEach(n=>st.addEventListener(n,rel))})();
// ---- menu (DOM, big touch targets)
(function buildMenu(){const m=document.createElement('div');m.id='pmenu';m.style.display='none';
 m.innerHTML='<div class="pm-t">العتاولة البرجاوية</div><div class="pm-s">الوضع</div><div id="pm-m"></div><div class="pm-s">اختار مصارعك</div><div id="pm-c"></div><div class="pm-s">الحلبة</div><div id="pm-a"></div><div id="pm-go" class="pm-go"></div><div class="pm-hint" id="pm-hint"></div><div class="pm-h">جولة '+'<span id="pm-l"></span></div>';
 document.body.appendChild(m);
 const c=document.getElementById('pm-c');CHARS.forEach((ch,i)=>{const d=document.createElement('div');d.className='pm-card';const im=document.createElement('img');im.alt='';im.src=ch.head||'assets/f0.webp';const label=document.createElement('span');label.textContent=ch.name;d.append(im,label);d.addEventListener('pointerdown',e=>{e.preventDefault();if(pvp){if(pickTurn){sel2=i}else{sel=i}pickTurn=!pickTurn}else sel=i;ptMenuRefresh()});c.appendChild(d)});
 const mm=document.getElementById('pm-m');['ضد الكمبيوتر','لاعبين اثنين','تاج 2×2','رويال رامبل','3D','الصعوبة','النمط'].forEach((n,i)=>{const d=document.createElement('div');d.className='pm-chip';d.textContent=n;d.addEventListener('pointerdown',e=>{e.preventDefault();if(i===6){togGm();ptMenuRefresh();return}if(i===5){togDiff();ptMenuRefresh();return}if(i===4){tog3();ptMenuRefresh();return}if(i===2){tagSel=!tagSel;if(tagSel)rumSel=false;ptMenuRefresh();return}if(i===3){rumSel=!rumSel;if(rumSel){tagSel=false;pvp=false;document.body.classList.remove('pvp')}ptMenuRefresh();return}rumSel=false;pvp=!!i;pickTurn=0;document.body.classList.toggle('pvp',pvp);ptMenuRefresh()});mm.appendChild(d)});
 const a=document.getElementById('pm-a');['الدوّار','العمارات','رويال روك جيم','عشوائي'].forEach((n,i)=>{const d=document.createElement('div');d.className='pm-chip';d.textContent=n;d.addEventListener('pointerdown',e=>{e.preventDefault();arenaSel=i<3?i:-1;ptMenuRefresh()});a.appendChild(d)});
 document.getElementById('pm-go').addEventListener('pointerdown',e=>{e.preventDefault();
  if(pvp&&window.matchMedia&&matchMedia('(pointer:coarse)').matches&&PT){document.getElementById('pm-hint').textContent='دوّر الموبايل بالعرض عشان تلعبوا اتنين على نفس الشاشة';return}
  start(0>lvl?0:lvl)})})();
function ptMenuRefresh(){
 const grid=document.getElementById('pm-c');
 if(grid){
  if(grid.children.length!==CHARS.length){
   grid.replaceChildren();
   CHARS.forEach((ch,i)=>{
    const card=document.createElement('div');card.className='pm-card';
    const img=document.createElement('img');img.alt='';img.src=ch.head||'assets/f0.webp';
    const label=document.createElement('span');label.textContent=ch.name;
    card.append(img,label);
    card.addEventListener('pointerdown',e=>{e.preventDefault();if(pvp){if(pickTurn)sel2=i;else sel=i;pickTurn=!pickTurn}else sel=i;ptMenuRefresh()});
    grid.appendChild(card);
   });
  } else {
   CHARS.forEach((ch,i)=>{const card=grid.children[i];if(card){const img=card.querySelector('img'),label=card.querySelector('span');if(img)img.src=ch.head||'assets/f0.webp';if(label)label.textContent=ch.name;}});
  }
 }
 document.querySelectorAll('.pm-card').forEach((d,i)=>{d.classList.toggle('on',i===sel);d.classList.toggle('on2',pvp&&i===sel2)});
 document.querySelectorAll('#pm-a .pm-chip').forEach((d,i)=>d.classList.toggle('on',(arenaSel<0?3:arenaSel)===i));
 {const dc=document.querySelectorAll('#pm-m .pm-chip')[5];if(dc)dc.textContent='الصعوبة: '+DIFFN[diff];const gc=document.querySelectorAll('#pm-m .pm-chip')[6];if(gc)gc.textContent='النمط: '+GMN[gm]}
 document.querySelectorAll('#pm-m .pm-chip').forEach((d,i)=>d.classList.toggle('on',i===4?!!mode3:i===2?!!tagSel:i===3?!!rumSel:(pvp?1:0)===i));
 document.getElementById('pm-go').textContent=pvp?'يلا! لاعب 1 ضد لاعب 2':(modeAct()?startLabel():'يلا نبدأ: '+LEVELS[0>lvl?0:lvl].name);document.getElementById('pm-l').textContent=((0>lvl?0:lvl)+1)+' / '+LEVELS.length;
 const bg=DATA.a[arenaSel<0?2:arenaSel];document.getElementById('pmenu').style.backgroundImage='linear-gradient(#000b,#000d),url('+bg+')'}
fitLayout();
