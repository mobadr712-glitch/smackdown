import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
const CLIPS={idle:'boxing_idle',walk:'walk',run:'run',jab:'jab_cross',round:'roundhouse',upper:'uppercut',head:'headbutt',knee:'flying_knee_punch',hook:'hook',block:'block',hitr:'hit_reaction',down:'knocked_down',ko:'knocked_out',victory:'victory',taunt:'taunt',slam:'slam',defeat:'defeat',flex:'flex_taunt',blockr:'blockreact'};
const LOOP={idle:1,walk:1,run:1,block:1,taunt:0};
const MAP={idle:'idle',punch:'jab',kick:'round',upper:'upper',hb:'head',fly:'knee',slam:'hook',cline:'hook',grab:'hook',block:'block',hit:'hitr',down:'down',held:'down',pinned:'down',ko:'ko',win:'victory',taunt:'taunt',lock:'idle',locked:'idle',gm:'slam',gd:'hitr',gh:'idle',pin:'taunt'};
const FQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,0));
const R={ready:false,on:false,err:null};window.R3D=R;
let renderer,scene,cam,base,clips={},fm=new Map(),box,bg,sparks=[],canvas,spot,sparkTex,lastArena=-1,baseUrl='assets3d/';
function mkCanvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function buildRing(){
 const mat=new THREE.MeshStandardMaterial({map:mkCanvasTex(1024,512,(x,w,h)=>{x.fillStyle='#b9bcc2';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=i%2?'#ffffff10':'#00000010';x.fillRect(0,i*9,w,9)}x.strokeStyle='#c1121f';x.lineWidth=10;x.strokeRect(70,40,w-140,h-80);x.beginPath();x.arc(w/2,h/2,120,0,7);x.lineWidth=8;x.strokeStyle='#c1121f';x.stroke();x.fillStyle='#8a1020';x.font='800 70px system-ui,Tahoma,sans-serif';x.textAlign='center';x.fillText('العتاولة البرجاوية',w/2,h/2+24)}),roughness:.85});
 const floor=new THREE.Mesh(new THREE.BoxGeometry(11,.35,4.6),[new THREE.MeshStandardMaterial({color:0x111111}),new THREE.MeshStandardMaterial({color:0x111111}),mat,new THREE.MeshStandardMaterial({color:0x111111}),new THREE.MeshStandardMaterial({color:0x8a1020,roughness:.8}),new THREE.MeshStandardMaterial({color:0x8a1020,roughness:.8})]);
 floor.position.y=-.175;floor.receiveShadow=true;scene.add(floor);
 const skirt=new THREE.Mesh(new THREE.BoxGeometry(11.1,1.2,4.7),new THREE.MeshStandardMaterial({color:0x14141a,roughness:.9}));skirt.position.y=-.95;scene.add(skirt);
 const rc=[0xffffff,0xffffff,0xffffff],pm=new THREE.MeshStandardMaterial({color:0x888c94,metalness:.6,roughness:.4});
 for(const sx of[-1,1])for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1.9,16),pm);p.position.set(sx*5.2,.95,sz*2.15);p.castShadow=true;scene.add(p);
  for(let i=0;i<3;i++){const pad=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.22,16),new THREE.MeshStandardMaterial({color:0xc1121f}));pad.position.set(sx*5.2,.55+i*.45,sz*2.15);scene.add(pad)}}
 for(let i=0;i<3;i++){const m=new THREE.MeshStandardMaterial({color:rc[i],roughness:.5}),y=.55+i*.45;
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,10.4,10),m);b.rotation.z=Math.PI/2;b.position.set(0,y,-2.15);scene.add(b);
  for(const sx of[-1,1]){const s=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,4.3,10),m);s.rotation.x=Math.PI/2;s.position.set(sx*5.2,y,0);scene.add(s)}}
}
function buildCrowd(){
 const t=mkCanvasTex(2048,256,(x,w,h)=>{x.fillStyle='#1a1a20';x.fillRect(0,0,w,h);const sk=['#f1c8a0','#d9a07a','#a8714f','#7a4a2e','#e8b890'],sh=['#6b2a30','#2c3e70','#8a8d94','#8a7440','#2d5f58','#1c1c20','#7a4a3c','#4a3a63','#35527a','#566b30'];
  for(let r=0;r<12;r++){const yb=h-r*21-6;for(let i=0;i<230;i++){const cx=Math.random()*w,s=.6+Math.random()*.4;x.globalAlpha=.35+Math.random()*.3;x.fillStyle=sh[Math.random()*sh.length|0];x.fillRect(cx-9*s,yb+(Math.random()*5|0),18*s,22);x.fillStyle=sk[Math.random()*sk.length|0];x.beginPath();x.arc(cx,yb-5*s,7*s,0,7);x.fill()}}x.globalAlpha=1;});
 {const c=t.image,c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;const x2=c2.getContext('2d');x2.filter='blur(1.6px)';x2.drawImage(c,0,0);t.image=c2;t.needsUpdate=true}t.wrapS=THREE.RepeatWrapping;t.repeat.set(5,1);t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;
 for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(40,2.9),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color().setScalar(.42-k*.07)}));m.position.set(0,1.5+k*1.5,-7.2-k*1.7);scene.add(m);
  const st=new THREE.Mesh(new THREE.BoxGeometry(36,.15,1.5),new THREE.MeshStandardMaterial({color:0x2b2b33}));st.position.set(0,.05+k*1.5,-6.4-k*1.7);scene.add(st)}
 const bar=new THREE.Mesh(new THREE.BoxGeometry(11.6,1.1,.12),new THREE.MeshStandardMaterial({color:0xa9adb5,metalness:.7,roughness:.35}));bar.position.set(0,.55,-3.6);scene.add(bar);
 const flr=new THREE.Mesh(new THREE.PlaneGeometry(60,30),new THREE.MeshStandardMaterial({color:0x555660,roughness:1}));flr.rotation.x=-Math.PI/2;flr.position.y=-.4;scene.add(flr)}
function setArena(a){if(a===lastArena)return;lastArena=a;const im=window.DATA&&DATA.a[a<0?2:a];if(!im)return;new THREE.TextureLoader().load(im,t=>{t.colorSpace=THREE.SRGBColorSpace;bg.material.map=t;bg.material.color.set(0xb0b0b0);bg.material.needsUpdate=true})}
let Q=(()=>{try{return localStorage.getItem('sdq')||'auto'}catch(e){return 'auto'}})(),lowAuto=false,fa=0,fn=0;
function applyQ(){if(!renderer)return;const lo=Q==='lo'||(Q==='auto'&&lowAuto);renderer.shadowMap.enabled=!lo;renderer.setPixelRatio(lo?1:Math.min(devicePixelRatio||1,2));spot.castShadow=!lo;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});canvas._w=0}
R.qlab=()=>Q==='auto'?'جودة: تلقائي':Q==='hi'?'جودة: عالية':'جودة: خفيفة';
R.togQ=()=>{Q=Q==='auto'?'hi':Q==='hi'?'lo':'auto';lowAuto=false;fa=fn=0;try{localStorage.setItem('sdq',Q)}catch(e){}applyQ()};
R.init=function(cv){canvas=cv;try{
 renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0a10);scene.fog=new THREE.Fog(0x15151b,24,48);
 const fov=35,D=2.7/Math.tan(fov*Math.PI/360);cam=new THREE.PerspectiveCamera(fov,16/9,.1,80);cam.position.set(0,2.08,D);cam.userData.D=D;cam.lookAt(0,2.08,0);
 scene.add(new THREE.HemisphereLight(0xcfd8ff,0x30241c,.75));
 spot=new THREE.SpotLight(0xfff1d6,420,40,.75,.5,1.5);spot.position.set(0,12,5);spot.target.position.set(0,0,0);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0004;spot.shadow.radius=4;scene.add(spot,spot.target);
 const rim=new THREE.DirectionalLight(0xff9a6a,.8);rim.position.set(-6,4,-6);scene.add(rim);
 bg=new THREE.Mesh(new THREE.PlaneGeometry(40,22.5),new THREE.MeshBasicMaterial({color:0x222233}));bg.position.set(0,6,-16);scene.add(bg);
 buildRing();buildCrowd();applyQ();
 sparkTex=mkCanvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffd166');g.addColorStop(1,'#ff6b0000');x.fillStyle=g;x.fillRect(0,0,w,w);x.strokeStyle='#fff';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(32,32);x.lineTo(32+Math.cos(i*.785)*31,32+Math.sin(i*.785)*31);x.stroke()}});
 const L=new GLTFLoader(),load=u=>new Promise((ok,no)=>L.load(u,ok,undefined,no));
 const names=Object.keys(CLIPS);
 Promise.all([load(baseUrl+'brute.glb'),...names.map(n=>load(baseUrl+CLIPS[n]+'.glb'))]).then(r=>{base=r[0];names.forEach((n,i)=>{const a=r[i+1].animations[0];if(a){a.name=n;clips[n]=a}});R.ready=true}).catch(e=>{R.err=String(e&&e.message||e)})
}catch(e){R.err=String(e&&e.message||e)}};
const fmc=new Map();
function faceMask(im){if(!im||!im.width)return im;if(fmc.has(im))return fmc.get(im);const w=256,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
 x.globalCompositeOperation='multiply';x.fillStyle='#e6dccf';x.fillRect(0,0,w,h);
 x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(w/2,h*.52,h*.22,w/2,h*.52,h*.5);g.addColorStop(0,'#000f');g.addColorStop(.62,'#000e');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,w,h);fmc.set(im,c);return c}
function mkFighter(f){const root=new THREE.Group(),piv=new THREE.Group();piv.position.y=0;root.add(piv);const m=SU.clone(base.scene);m.position.y=-.6;piv.add(m);
 let head=null;m.traverse(o=>{if(o.isBone&&/Head$/.test(o.name)&&!head)head=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(/Hair|Moustache|Lash|Eye|Axe/i.test(o.name+o.material.name))o.visible=false;
  if(/Bottom/i.test(o.material.name)){o.material=o.material.clone();o.material.color.set(f.ch.color||'#888')}}});
 let hs=0;for(const c of String(f.ch.id||f.ch.name))hs=(hs*31+c.charCodeAt(0))>>>0;const r1=(hs%97)/97,r2=((hs>>3)%89)/89;
 const H=.93+r1*.16,Wd=.9+r2*.24;m.scale.set(Wd,H,Wd);
 m.traverse(o=>{if(o.isMesh&&/Body/i.test(o.material.name)){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(f.ch.skin||'#d9a07a'),.35)}});
 const tx=new THREE.Texture(faceMask(f.ch.img));tx.colorSpace=THREE.SRGBColorSpace;tx.needsUpdate=true;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,alphaTest:.05}));sp.scale.set(.62,.62,1);scene.add(root,sp);
 const mixer=new THREE.AnimationMixer(m);return{root,piv,m,head,sp,mixer,act:{},cur:null,lastSt:'',_v:new THREE.Vector3()}}
function play(o,key,ts,loop){const clip=clips[key];if(!clip)return;let a=o.act[key];if(!a){a=o.act[key]=o.mixer.clipAction(clip);}
 a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=true;a.timeScale=ts;
 if(o.cur===a&&loop)return;a.reset();a.enabled=true;a.setEffectiveWeight(1);if(o.cur&&o.cur!==a)a.crossFadeFrom(o.cur,.12,false);a.play();o.cur=a;o.curKey=key}
function mkChair(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x6b7078,metalness:.7,roughness:.4}),b=(w,h,d,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=true;g.add(q)};
 b(.5,.05,.5,0,.45,0);b(.5,.5,.05,0,.75,-.22);for(const sx of[-1,1])for(const sz of[-1,1])b(.04,.45,.04,sx*.22,.22,sz*.22);return g}
function mkBelt(){const g=new THREE.Group(),lm=new THREE.MeshStandardMaterial({color:0x1a1210,roughness:.6}),gm=new THREE.MeshStandardMaterial({color:0xe8b92c,metalness:.9,roughness:.25});
 const st=new THREE.Mesh(new THREE.BoxGeometry(1.5,.03,.2),lm);st.position.y=.02;g.add(st);const pl=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.05,28),gm);pl.scale.set(1.3,1,1);pl.position.y=.05;pl.castShadow=true;g.add(pl);
 const j=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.06,20),new THREE.MeshStandardMaterial({color:0xc1121f,metalness:.4,roughness:.3}));j.position.y=.07;j.scale.set(1.3,1,1);g.add(j);return g}
let itemMesh=new Map(),heldMesh=new Map();
function syncItems(list){const its=(typeof items!=='undefined'?items:[]);const seen=new Set();
 for(const it of its){seen.add(it);let m=itemMesh.get(it);if(!m){m=it.t==='chair'?mkChair():mkBelt();m.rotation.y=it.t==='chair'?.5:0;scene.add(m);itemMesh.set(it,m)}m.position.x=(it.x-480)/100;m.position.z=it.t==='chair'?.3:.5;m.visible=true}
 itemMesh.forEach((m,k)=>{if(!seen.has(k)){scene.remove(m);itemMesh.delete(k)}})}
function mkRef(){const o=mkFighter({ch:{id:'ref',name:'ref',img:null,color:'#15151a',skin:'#e0b090'}});o.sp.visible=false;o.isRef=1;
 o.m.traverse(x=>{if(x.isSkinnedMesh&&/Body/i.test(x.material.name)){const g=x.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=si.count,col=new Float32Array(n*3),bn=x.skeleton.bones;const sk=new THREE.Color('#e2b48e'),sh=new THREE.Color('#9fd0f5');
  for(let i=0;i<n;i++){let best=0,bw=-1;for(let k=0;k<4;k++){const w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)][k];if(w>bw){bw=w;best=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)][k]}}const nm=bn[best]?bn[best].name:'';const c=/Head|Neck|Hand|Thumb|Index|Middle|Ring|Pinky/i.test(nm)&&!/Spine/i.test(nm)?sk:sh;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));x.material=x.material.clone();x.material.map=null;x.material.color.set(0xffffff);x.material.vertexColors=true;x.material.needsUpdate=true}});
 scene.remove(o.sp);o.sp.material.map=null;return o}
R.setRosterPreview=function(ch){R._pendingRosterPreview=ch||null;if(!R.ready||!base)return false;try{if(R._rosterPreview){scene.remove(R._rosterPreview.root);scene.remove(R._rosterPreview.sp)}const o=mkFighter({ch:{id:String(ch.id||'preview'),name:String(ch.name||'WRESTLER'),img:ch.img||null,color:ch.gearColor||ch.color||'#ef4444',skin:ch.skinColor||ch.skin||'#d99b72'}});scene.remove(o.sp);o.sp.visible=false;o.root.position.set(.15,.6,1.05);o.root.rotation.y=-.18;o.root.scale.setScalar(1.08);play(o,'idle',1,true);R._rosterPreview=o;R._pendingRosterPreview=null;return true}catch(err){R._rosterPreviewError=String(err&&err.message||err);return false}};R.clearRosterPreview=function(){R._pendingRosterPreview=null;if(R._rosterPreview){scene.remove(R._rosterPreview.root);scene.remove(R._rosterPreview.sp);R._rosterPreview=null}};R.attachRosterPreviewCanvas=function(canvas){R._rosterPreviewCanvas=canvas||null;if(canvas){canvas.width=360;canvas.height=360}return !!canvas};
R.renderRosterPreview=function(dt){if(!R.ready||!R._rosterPreview||!renderer||!scene||!cam)return false;const w=canvas.clientWidth||canvas.width||960,h=canvas.clientHeight||canvas.height||540;if(canvas._pw!==w||canvas._ph!==h){renderer.setSize(w,h,false);canvas._pw=w;canvas._ph=h}fm.forEach(o=>{o.root.visible=false;o.sp.visible=false});if(R._ref)R._ref.root.visible=false;const p=R._rosterPreview;p.mixer.update(Math.max(0,Math.min(.05,dt||0)));p.root.visible=true;p.root.position.set(.12,.6,1.05);p.root.rotation.y=-.18;cam.aspect=w/h;cam.position.set(.12,2.15,4.65);cam.lookAt(.12,1.05,0);cam.updateProjectionMatrix();renderer.render(scene,cam);const pc=R._rosterPreviewCanvas;if(pc&&pc.isConnected){const ctx=pc.getContext('2d');if(ctx){const sw=Math.max(1,Math.floor(canvas.width*.4)),sx=Math.floor((canvas.width-sw)/2);ctx.clearRect(0,0,pc.width,pc.height);try{ctx.drawImage(canvas,sx,0,sw,canvas.height,0,0,pc.width,pc.height)}catch(_){}}}return true};
R.draw=function(list,dt,arena,shake,time,cx,cy,vh,PTm){if(!R.ready)return false;
 if(Q==='auto'&&!lowAuto&&dt>0&&dt<.5){fa+=dt;fn++;if(fn>=120){if(fa/fn>.036){lowAuto=true;applyQ()}fa=0;fn=0}}
 const w=canvas.clientWidth||960,h=canvas.clientHeight||540;if(canvas._w!==w||canvas._h!==h){renderer.setSize(w,h,false);canvas._w=w;canvas._h=h}
 setArena(arena);
 const used=new Set();
 for(const f of list){used.add(f);let o=fm.get(f);if(!o){o=mkFighter(f);fm.set(f,o)}
  const st=f.st;let key=MAP[st]||'idle';if(st==='walk'&&f.run)key='run';
  if(st!==o.lastSt||(st==='walk'&&o.curKey!==key)){
   let ts=1;const A=window.ATK&&ATK[st];if(A&&clips[key])ts=Math.max(.5,clips[key].duration/Math.max(.15,A.d));if(st==='gm'&&f.g&&f.g.D&&clips[key])ts=clips[key].duration/f.g.D.dur;if(st==='hit')ts=1.4;
   play(o,key,ts,!!LOOP[key]);if(st==='hit'&&o.lastSt!=='hit'){sparks.push({x:(f.x-480)/100-f.face*.25,y:1.45,t:0,s:sparkTex})}o.lastSt=st}
  o.mixer.update(dt);
  const x=(f.x-480)/100;o.root.rotation.order='ZYX';o.root.position.set(x,.6-(f.oy||0)/100,0);o.root.rotation.y=f.face>0?Math.PI/2:-Math.PI/2;o.root.rotation.z=-(f.rt||0)*f.face;
  if(o.head){o.head.getWorldPosition(o._v);o.sp.position.set(o._v.x,o._v.y+.1*o.m.scale.y,o._v.z+.28);o.sp.scale.set(.62*o.m.scale.x,.62*o.m.scale.y,1)}
  if(f.wp){let h=heldMesh.get(f);if(!h||h.t!==f.wp.t){if(h)scene.remove(h.g);h={t:f.wp.t,g:f.wp.t==='chair'?mkChair():mkBelt()};scene.add(h.g);heldMesh.set(f,h)}
   if(!o.hand){o.m.traverse(q=>{if(q.isBone&&/RightHand$/.test(q.name))o.hand=q})}
   if(o.hand){o.hand.getWorldPosition(o._v);h.g.visible=true;h.g.position.copy(o._v);h.g.position.y+=f.wp.t==='chair'?.1:.15;h.g.rotation.set(0,o.root.rotation.y,f.wp.t==='chair'?-.5*f.face:0);if(f.wp.t==='belt')h.g.scale.setScalar(.8)}}
  else{const h=heldMesh.get(f);if(h)h.g.visible=false}
  o.sp.visible=true;
 }
 syncItems();
 if(!R._ref){R._ref=mkRef();R._ref.act={};play(R._ref,'idle',1,true)}{const r=R._ref,a=list[0],b=list[1];const mx=a&&b?(a.x+b.x)/2:480;r.mixer.update(dt);r.root.visible=true;r.root.position.set(Math.max(-4,Math.min(4,(mx-480)/100+1.9)),.6,-1.1);r.root.rotation.y=-.5;}
 fm.forEach((o,f)=>{if(!used.has(f)){o.root.visible=false;o.sp.visible=false}else o.root.visible=true});
 // sparks
 sparks=sparks.filter(s=>{s.t+=dt;if(!s.sp){s.sp=new THREE.Sprite(new THREE.SpriteMaterial({map:s.s,transparent:true,blending:THREE.AdditiveBlending,depthTest:false}));s.sp.position.set(s.x,s.y,.6);scene.add(s.sp)}
  const k=s.t/.25;s.sp.scale.setScalar(.5+k*1.1);s.sp.material.opacity=Math.max(0,1-k);if(k>=1){scene.remove(s.sp);return false}return true});
 if(!PTm){const a=list[0],b=list[1];if(a&&b){const d=Math.abs(a.x-b.x)/100;const gr=/^(lock|locked|gm|gh|pin|held|pinned)$/.test(a.st)||/^(lock|locked|gm|gh|pin|held|pinned)$/.test(b.st);R._g=(R._g||0)+((gr?1:0)-(R._g||0))*Math.min(1,dt*4);const tz=Math.max(0,1.6-d)*.55+R._g*.75;R._z=(R._z||0)+(tz-(R._z||0))*Math.min(1,dt*3);vh=vh-R._z;const mx=((a.x+b.x)/2-480)/100;cx=cx+mx*.22;cy=cy-R._z*.12}}
 vh*=1.0;const sh=shake*.012,fv=35,Dd=(vh/2)/Math.tan(fv*Math.PI/360);cam.aspect=w/h;cam.updateProjectionMatrix();const px=cx+(Math.random()-.5)*sh,py=cy+(Math.random()-.5)*sh;cam.position.set(px,py+1.1,Dd);cam.lookAt(px,py-.35,0);
 spot.intensity=420+Math.sin(time*3)*15;
 if(R._pendingRosterPreview&&R.ready&&!R._rosterPreview)R.setRosterPreview(R._pendingRosterPreview);if(R._rosterPreview){R._rosterPreview.mixer.update(dt);R._rosterPreview.root.visible=true;R._rosterPreview.root.position.set(.15,.6,1.05);R._rosterPreview.root.rotation.y=-.18}renderer.render(scene,cam);if(R._rosterPreviewCanvas&&R._rosterPreviewCanvas.isConnected&&R._rosterPreview){const pc=R._rosterPreviewCanvas,ctx=pc.getContext('2d');if(ctx){const sw=Math.max(1,Math.floor(canvas.width*.38)),sx=Math.floor((canvas.width-sw)/2);ctx.clearRect(0,0,pc.width,pc.height);try{ctx.drawImage(canvas,sx,0,sw,canvas.height,0,0,pc.width,pc.height)}catch(_){}}}return true};
