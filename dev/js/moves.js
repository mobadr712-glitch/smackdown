// ======== MOVES: one data table for strikes (frame data + stamina cost). Throws (with motion curves) live in grapple.js MOVES, their costs are in THROW_SC.
// d=total time, hit=time of the hit frame, reach, dmg, m=meter gain, kb=knockback, sc=stamina cost
const ATK={punch:{sc:8,d:.3,hit:.12,reach:78,dmg:6,m:8,kb:90},kick:{sc:12,d:.42,hit:.18,reach:98,dmg:9,m:12,kb:140},slam:{sc:24,d:.7,hit:.4,reach:80,dmg:20,m:0,kb:260},upper:{sc:14,d:.5,hit:.2,reach:72,dmg:12,m:10,kb:130},hb:{sc:16,d:.42,hit:.16,reach:66,dmg:9,m:14,kb:110},fly:{sc:24,d:.75,hit:.3,reach:105,dmg:15,m:12,kb:210},grab:{sc:22,d:.65,hit:.22,reach:64,dmg:17,m:14,kb:230},cline:{sc:20,d:.6,hit:.3,reach:105,dmg:17,m:14,kb:300},wpn:{sc:16,d:.45,hit:.2,reach:88,dmg:18,m:12,kb:200}};;
const THROW_SC={suplex:24,ddt:22,pslam:30,side:22,bomb:0};
// ---- stamina (0-100): regen when free, costs per move, damage and speed scale with it
const STA={max:100,regen:14,regenWalk:7,hi:70,lo:25,hiMul:1.1,loMul:.7,need:.4};
function staMul(f){return f.sta>STA.hi?STA.hiMul:f.sta<STA.lo?STA.loMul:1}
function canSpend(f,c){return c<=0||f.sta>=c*STA.need}
function spend(f,c){f.sta=Math.max(0,f.sta-c);f.staT=.9}
function staTick(f,dt){if(f.staT>0){f.staT-=dt;return}if(f.st==='idle'||f.st==='walk'||f.st==='block'){f.sta=Math.min(STA.max,f.sta+(f.st==='walk'?STA.regenWalk:STA.regen)*dt)}}
