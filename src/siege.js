// siege.js — 수성전(디펜스) 모드 1단계 시안: 합비 수성전. 스토리와 별도 저장(jjg-siege), 공훈·병사 강화는 공유.
// 맵(논리 480x300): 위=성 안(본진), 가운데=가로 성벽(성문·계단), 아래=해자·다리·들판(적이 아래에서 올라옴).
'use strict';
const SG={FW:480,FH:300,E:14,WY0:110,WY1:122,IY:94,GX0:228,GX1:252,GC:240,MY0:132,MY1:144,STR:[110,370],K:{x0:198,x1:282,y0:6,y1:40},KF:[240,48],
 FOR:[[66,238,40],[418,214,32]],KEY:'jjg-siege'};
const SGHK={S:4,A:2.5,B:2};
// 웨이브: [병종, 역할, 지연(초), 적 장수 이름?] — 역할 ladder=사다리, shoot=사격, gate=성문 돌격, ram=충차
const SGW=[
 {em:.8,l:[[3,'ladder',0],[6,'shoot',1],[3,'ladder',3],[5,'gate',5],[6,'shoot',7]]},
 {em:.95,l:[[0,'ram',0],[5,'gate',.5],[2,'ladder',2],[4,'shoot',3],[3,'ladder',5],[4,'shoot',7],[1,'gate',9]]},
 {em:1.08,l:[[0,'ram',0],[2,'ladder',1],[6,'shoot',2],[3,'ladder',3,'능통'],[1,'gate',5],[0,'ram',8],[5,'ladder',9],[6,'shoot',10],[1,'gate',12]]},
 {em:1.2,boss:1,l:[[0,'ram',0],[3,'ladder',1],[4,'shoot',2],[2,'ladder',3,'감녕'],[6,'shoot',4],[2,'gate',6,'여몽'],[0,'ram',8],[5,'ladder',9],[1,'gate',11,'손권'],[1,'gate',12]]}];
let SGK=.7; // 적 전체 배율(밸런스용)
function sgLoad(){try{return JSON.parse(localStorage.getItem(SG.KEY))||{}}catch(_){return{}}}
function sgSave(o){try{if(!window.WIPE)localStorage.setItem(SG.KEY,JSON.stringify(o))}catch(_){}}
const sgR=(x,y,l)=>l?'wall':y<=SG.IY+2?'in':y>=SG.WY1?'out':'gate';
const sgD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sgInF=(x,y)=>SG.FOR.some(([cx,cy,r])=>(x-cx)**2+(y-cy)**2<r*r);
// ---------- 배경(정적) ----------
function sgHash(x,y){let h=(x*374761393+y*668265263)^0x5bd1e995;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295}
function sgBg(){const{FW,FH,E,WY0,WY1,IY,GX0,GX1,MY0,MY1,K}=SG,c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');
 const px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)},R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 // 들판
 const GR=['#4f7a34','#5d8a3c','#6a9744','#78a24c'];
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const n=sgHash(x>>2,y>>2)*.6+sgHash(x,y)*.4;px(x,y,GR[Math.min(3,Math.floor(n*3.2+.4))])}
 // 성 안 바닥(다진 흙+포석)
 for(let y=0;y<=IY+8;y++)for(let x=0;x<FW;x++){const n=sgHash(x,y),b=((x>>3)+(y>>3))&1;px(x,y,n<.08?'#8a7656':b?'#a89070':'#b09a78')}
 for(let y=4;y<IY;y+=8)R(0,y,FW,1,'rgba(120,98,70,.35)');
 // 길: 다리에서 아래로
 for(let y=MY1;y<FH;y++){const w=12+(y-MY1)*.12;for(let x=Math.round(SG.GC-w);x<SG.GC+w;x++){const n=sgHash(x,y);px(x,y,n<.15?'#8a6c44':n<.6?'#a08058':'#ae8e64')}}
 // 해자
 for(let y=MY0-2;y<MY1+2;y++)for(let x=0;x<FW;x++){const e=y<MY0||y>=MY1;const n=sgHash(x,y>>1);px(x,y,e?'#3e5a30':((x+y*3)%17==0&&n<.5)?'#7ab0cc':n<.3?'#2c5470':'#386682')}
 // 다리
 R(SG.GC-12,MY0-3,24,MY1-MY0+6,'#7a5230');for(let y=MY0-3;y<MY1+3;y+=3)R(SG.GC-12,y,24,1,'#5a3a20');R(SG.GC-13,MY0-3,1,MY1-MY0+6,'#3e2614');R(SG.GC+12,MY0-3,1,MY1-MY0+6,'#3e2614');
 // 숲
 for(const[cx,cy,r]of SG.FOR){for(let i=0;i<r*1.1;i++){const a=sgHash(i,cx)*6.28,d=Math.sqrt(sgHash(cx,i))*r*.85,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d*.8);
  g.fillStyle='rgba(20,40,16,.35)';g.beginPath();g.ellipse(x+2,y+3,7,3,0,0,7);g.fill();
  for(let k=0;k<3;k++){const rr=6-k*1.6;g.fillStyle=['#2a4a22','#3a6a2c','#5a8a3a'][k];g.beginPath();g.arc(x-k*.6,y-6-k*.8,rr,0,7);g.fill()}R(x,y-1,1,2,'#4a3018')}}
 // 성벽 그림자(남동)
 R(0,WY1,FW,3,'rgba(20,30,10,.35)');
 // 성벽 윗면
 const top=WY0-E,face=WY1-E;
 for(let y=top;y<face;y++)for(let x=8;x<FW-8;x++){const n=sgHash(x,y);px(x,y,n<.1?'#8e8676':n<.55?'#aaa190':'#b6ad9c')}
 R(8,top,FW-16,1,'#6e665a');for(let x=8;x<FW-8;x+=6)R(x,top-2,4,2,'#9a9282');
 // 남쪽 벽면(벽돌)
 for(let y=face;y<WY1;y++)for(let x=8;x<FW-8;x++){const row=(y-face)>>2,off=(row&1)*4,mort=((y-face)&3)==3||((x+off)&7)==7;const n=sgHash(x,y);px(x,y,mort?'#5e574c':n<.2?'#7a7264':'#8a8274')}
 for(let x=8;x<FW-8;x+=8){R(x,face-4,5,4,'#a49a8a');R(x,face-4,5,1,'#c4bcac');R(x+5,face-4,3,4,'#6e665a')}
 R(8,WY1-1,FW-16,1,'#4a443a');
 // 모서리 망루
 for(const x of[4,FW-24]){R(x,top-10,20,WY1-top+10,'#8a8274');R(x,top-10,20,12,'#a8a090');R(x,top-12,20,2,'#6e665a');for(let i=0;i<20;i+=5)R(x+i,top-14,3,2,'#9a9282');R(x+7,top+6,6,8,'#2a2420')}
 // 계단(성 안쪽)
 for(const sx of SG.STR){for(let i=0;i<8;i++)R(sx-7,top-8+i*2-8,14,2,i&1?'#9a9282':'#b6ad9c');R(sx-8,top-16,1,16,'#6e665a');R(sx+7,top-16,1,16,'#6e665a')}
 // 성문 누각
 {const x0=GX0-14,x1=GX1+14;R(x0,top-6,x1-x0,WY1-top+6,'#8a8274');for(let y=face;y<WY1;y+=4)R(x0,y,x1-x0,1,'#6e665a');
  R(x0+3,top-20,3,16,'#8a2a20');R(x1-6,top-20,3,16,'#8a2a20');R(SG.GC-2,top-20,3,16,'#8a2a20');
  for(let i=0;i<8;i++){const w=x1-x0+12-i*2;R(SG.GC-w/2,top-30+i,w,1,i<2?'#1e2c44':i<6?'#2e4466':'#3e5a80')}R(x0-6,top-23,x1-x0+12,1,'#1a2234');
  R(SG.GC-9,top-31,18,2,'#c8a040')}
 // 본진
 {const{x0,x1,y0,y1}=K;R(x0,y0+12,x1-x0,y1-y0-10,'#c8b898');for(let y=y0+14;y<y1+2;y+=4)R(x0,y,x1-x0,1,'#a89878');R(x0,y1,x1-x0,3,'#7a6a52');
  for(let i=0;i<14;i++){const w=x1-x0+16-i*2;R((x0+x1)/2-w/2,y0+i,w,1,i<2?'#1e2c44':i<10?'#2e4466':'#3e5a80')}R(x0-8,y0+13,x1-x0+16,1,'#1a2234');
  R((x0+x1)/2-7,y1-12,14,14,'#5a3418');R((x0+x1)/2,y1-12,1,14,'#3a2010');for(const xx of[x0+6,x1-9])R(xx,y0+16,3,y1-y0-14,'#8a2a20')}
 // 깃발
 for(const x of[14,FW-14,GX0-10,GX1+10])R(x,top-34,1,22,'#3a2a1a'),R(x+1,top-34,8,6,'#2a5aa8'),R(x+1,top-34,8,1,'#5a8ad8');
 return(window.lookBg||(x=>x))(c)}
// ---------- 상태 ----------
function sgOpen(){const d=Math.max(2,Math.min(3,save.dice|0||1)),s={t:0,phase:'prep',w:0,throws:RBASE+2+(save.rnd||0),dice:d,sq:[],fig:[],pj:[],fx:[],fl:[],
 gate:{hp:1800,max:1800,hit:0},keep:{hp:1000,max:1000,hit:0},spd:1,sel:null,drag:null,roll:null,hb:new Set(),pend:[],btns:[],bg:null,id:0,used:new Set(),rec:sgLoad()};
 sgAddSq(s,'p',2,heroByName&&heroByName('장료')?{name:'장료',tier:'S'}:null,SG.GC,70,0,1);s.msg='특별 출전: 장료 (합비의 수호자)';s.msgT=3;return s}
function sgOpenUI(){ui.lobby=null;ui.siege=sgOpen();sfx('horn')}
function sgStat(f,side,hero,em,ev){const t=TYPES[f],u=save.up,n=hero?1:f;
 const hk=hero?SGHK[hero.tier]||2:1;let hp=HPB/n*hk,dmg=DPB*t.iv*t.m/n*hk;
 if(side=='p'){hp*=1+.1*(u.hp[f]|0);dmg*=1+.1*(u.atk[f]|0);if(!hero)dmg*=[1,1.1,1.2,1.3][ev||0],hp*=[1,1.1,1.2,1.3][ev||0]}
 else{hp*=em*(hero?EHK*1.6:1);dmg*=em*(hero?EHK*1.4:1)}return{hp,dmg}}
function sgAddSq(s,side,f,hero,x,y,lvl,special){const q={id:++s.id,side,f,hero,figs:[],px:x,py:y,pl:lvl,ev:side=='p'?evoOf(f):0,special};
 if(hero)s.used.add(hero.name);const n=hero?1:f,st=sgStat(f,side,hero,1,q.ev);
 for(let i=0;i<n;i++){const o=sgOff(n,i,lvl);q.figs.push({q,x:x+o[0],y:y+o[1],lvl,hp:st.hp,max:st.hp,dmg:st.dmg,cd:Math.random()*.6,face:side=='p'?1:-1,ph:Math.random()*4,path:[],atkA:0,fl:0})}
 s.sq.push(q);s.fig.push(...q.figs);return q}
function sgOff(n,i,lvl){if(lvl)return[(i-(n-1)/2)*9,(i&1)?3:-3];const c=Math.ceil(Math.sqrt(n)),r=Math.floor(i/c),k=i%c;return[(k-(c-1)/2)*9,(r-(Math.ceil(n/c)-1)/2)*8]}
// 자리 찾기(새 부대 자동 배치): 원거리=성벽 위, 근접=성 안 성문 근처
function sgSpot(s,f){const ranged=f==4||f==6;const taken=s.sq.filter(q=>q.side=='p'&&q.figs.some(g=>!g.dead));
 const C=ranged?[...Array(13)].map((_,i)=>[60+i*30,116,1]):[...Array(12)].map((_,i)=>[SG.GC+((i%6)-2.5)*44,i<6?82:62,0]);
 C.sort((a,b)=>Math.abs(a[0]-SG.GC)-Math.abs(b[0]-SG.GC));
 for(const c of C)if(!taken.some(q=>Math.hypot(q.px-c[0],q.py-c[1])<26&&q.pl==c[2]))return c;return C[0]}
// ---------- 경로 ----------
function sgRoute(p,t,side,s){const{GC,IY,WY1,MY0,MY1}=SG,out=[];const rp=sgR(p.x,p.y,p.lvl),rt=sgR(t.x,t.y,t.lvl);
 const st=x=>SG.STR.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),P=(x,y,l)=>({x,y,lvl:l});
 const moat=(a,b)=>{if((a.y<MY0-1&&b.y>MY1+1)||(a.y>MY1+1&&b.y<MY0-1)){const d=a.y<b.y?1:-1;return d>0?[P(GC,MY0-5,0),P(GC,MY1+5,0)]:[P(GC,MY1+5,0),P(GC,MY0-5,0)]}return[]};
 const gIn=P(GC,IY-2,0),gOut=P(GC,WY1+4,0);const R0=rp=='gate'?(p.y<(SG.IY+SG.WY1)/2?'in':'out'):rp,R1=rt=='gate'?'in':rt;
 if(R0==R1){if(R0=='out')out.push(...moat(p,t));out.push(t);return out}
 const toIn=[];if(R0=='wall'){const x=st(p.x);toIn.push(P(x,116,1),P(x,IY-4,0))}else if(R0=='out'){toIn.push(...moat(p,gOut),gOut,gIn)}
 if(R1=='in')return[...toIn,t];
 if(R1=='wall'){const x=st(t.x);return[...toIn,P(x,IY-4,0),P(x,116,1),t]}
 const from=R0=='in'||R0=='wall'?[...toIn,gIn,gOut]:toIn;return[...from,...moat(gOut,t),t]}
function sgOrder(s,q,x,y,l,instant){q.px=x;q.py=y;q.pl=l;const al=q.figs.filter(g=>!g.dead);al.forEach((g,i)=>{const o=sgOff(al.length,i,l),t={x:x+o[0],y:y+o[1],lvl:l};
 if(instant){g.x=t.x;g.y=t.y;g.lvl=l;g.path=[]}else g.path=sgRoute(g,t,'p',s)});q.mk={x,y,l,t:1.6}}
// 화면 좌표 → 땅 위치
function sgPick(fx,fy){const{E,WY0,WY1,IY,FW,FH,K}=SG;
 if(fy>=WY0-E-2&&fy<WY1-2&&fx>14&&fx<FW-14)return[Math.max(16,Math.min(FW-16,fx)),116,1];
 if(fy<WY0-E-2){let y=Math.min(IY-3,Math.max(10,fy));if(fx>K.x0-6&&fx<K.x1+6&&y<K.y1+6)y=K.y1+6;return[Math.max(8,Math.min(FW-8,fx)),y,0]}
 return[Math.max(8,Math.min(FW-8,fx)),Math.max(WY1+3,Math.min(FH-6,fy)),0]}
// ---------- 주사위 ----------
function sgThrow(s){if(s.roll||s.throws<=0||s.phase=='battle'||s.phase=='end')return;s.throws--;const r=[...Array(s.dice)].map(()=>1+Math.floor(Math.random()*6));s.roll={t:0,res:r};sfx('rattle')}
function sgRollDone(s){const r=s.roll.res;s.roll=null;s.last=r;const cnt={};r.forEach(v=>cnt[v]=(cnt[v]||0)+1);
 for(const k in cnt){const f=+k,c=cnt[k];if(c>=2){const h=sgHero(s,f,c>=3?'S':Math.random()<.55?'B':'A');if(h){const p=sgSpot(s,f);sgAddSq(s,'p',f,h,p[0],p[1],p[2]);s.msg=(c>=3?'트리플! ':'페어! ')+h.name+' 합류';s.msgT=2.4;sfx('reveal');continue}}
  for(let i=0;i<c;i++){const p=sgSpot(s,f);sgAddSq(s,'p',f,null,p[0],p[1],p[2])}}
 sfx('pop')}
function sgHero(s,f,tier){const L=window.HLIST||[];const ok=h=>h.f==f&&!s.used.has(h.name);
 let c=L.filter(h=>ok(h)&&/W/.test(h.tags)&&h.y0<=215&&h.y1>=215&&h.tier==tier);if(!c.length)c=L.filter(h=>ok(h)&&/W/.test(h.tags)&&h.y0<=215&&h.y1>=215);
 if(!c.length)c=L.filter(h=>ok(h)&&/W/.test(h.tags));if(!c.length)c=L.filter(ok);if(!c.length)return null;const h=c[Math.floor(Math.random()*c.length)];return{name:h.name,tier:h.tier}}
// ---------- 웨이브 ----------
function sgStart(s){if(s.phase=='battle'||s.phase=='end')return;if(!s.sq.some(q=>q.side=='p'&&q.figs.some(g=>!g.dead)))return;
 const W=SGW[s.w];s.phase='battle';s.wt=0;s.pend=W.l.map(([f,role,dl,hn])=>({f,role,dl:dl*1.4,hn,em:W.em*SGK}));s.banner={t:0,s:W.boss?'최종 웨이브 · 손권 본대':'웨이브 '+(s.w+1)+' / '+SGW.length};sfx(W.boss?'charge':'drum');sfx('horn')}
function sgSpawn(s,o){const x=30+Math.random()*(SG.FW-60),y=SG.FH+8;
 if(o.role=='ram'){const hp=900*o.em,g={q:{side:'e',f:0,role:'ram',figs:[]},ram:1,x:SG.GC+(Math.random()-.5)*60,y,lvl:0,hp,max:hp,dmg:110*o.em,cd:2,face:-1,ph:0,path:[],atkA:0,fl:0};g.q.figs.push(g);s.fig.push(g);s.sq.push(g.q);return}
 const hero=o.hn&&!s.used.has(o.hn)?{name:o.hn,tier:(window.HLIST||[]).find(h=>h.name==o.hn)?.tier||'A'}:null;
 const q={id:++s.id,side:'e',f:o.f,hero,role:o.role,figs:[],lx:o.role=='ladder'?40+Math.round(Math.random()*400):0,lad:0,ladT:0,boss:o.hn=='손권'};
 if(q.lx&&Math.abs(q.lx-SG.GC)<36)q.lx+=q.lx<SG.GC?-50:50;if(hero)s.used.add(hero.name);
 const n=hero?1:o.f,st=sgStat(o.f,'e',hero,o.em*(q.boss?1.5:1));
 for(let i=0;i<n;i++){const of=sgOff(n,i,0);q.figs.push({q,x:x+of[0],y:y+of[1]+6,lvl:0,hp:st.hp,max:st.hp,dmg:st.dmg,cd:Math.random(),face:-1,ph:Math.random()*4,path:[],atkA:0,fl:0})}
 s.sq.push(q);s.fig.push(...q.figs);if(hero){s.fl.push({x,y:SG.FH-30,s:hero.name+' 출진!',c:'#ff8a6a',t:0})}}
// ---------- 전투 ----------
function sgHurt(s,a,v,mult){if(v.dead)return;let d=a.dmg*mult*(.88+Math.random()*.24);
 if(!v.ram&&a.q.f&&v.q.f){if(BEATS[a.q.f]==v.q.f)d*=1.5;else if(BEATS[v.q.f]==a.q.f)d*=.7;d*=(1-(DEFB[v.q.f]||0))/(v.q.side=='p'?1+.1*(save.up.def[v.q.f]|0):1)}
 v.hp-=d;v.fl=.14;if(v.hp<=0){v.dead=1;v.hp=0;if(v.ram){s.fx.push({k:'boom',x:v.x,y:v.y,t:0});sfx('boom')}else if(Math.random()<.3)sfx('die')}}
const sgRanged=f=>f==4||f==6;
function sgNear(s,g,pred,max){let b=null,bd=max;for(const v of s.fig){if(v.dead||v.q.side==g.q.side||!pred(v))continue;const d=sgD(g,v);if(d<bd){bd=d;b=v}}return b}
function sgMove(s,g,tx,ty,dt){const dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy);if(d<1.2){g.mv=0;return true}
 let sp=(g.ram?9:TYPES[g.q.f].sp*.62)*(g.q.hero?1.05:1);if(g.lvl==0&&g.y>SG.MY0-1&&g.y<SG.MY1+1&&Math.abs(g.x-SG.GC)>12)sp*=.35;if(g.lvl==0&&sgInF(g.x,g.y))sp*=.7;
 const st=Math.min(d,sp*dt);g.x+=dx/d*st;g.y+=dy/d*st;if(Math.abs(dx)>.3)g.face=dx>0?1:-1;g.mv=1;return d<=sp*dt+1.2}
function sgFollow(s,g,dt){if(!g.path.length)return false;const w=g.path[0];if(sgMove(s,g,w.x,w.y,dt)){g.lvl=w.lvl;g.path.shift()}return true}
function sgShoot(s,a,v,mult){const E=SG.E,y0=a.y-(a.lvl?E:0)-10,y1=v.y-(v.lvl?E:0)-8;s.pj.push({x0:a.x,y0,x1:v.x,y1,t:0,T:Math.max(.18,sgD(a,v)/260),a,v,mult,f:a.q.f});sfx('arrow')}
function sgStep(s,dt){const{E,WY1,GC,IY,KF}=SG;s.wt+=dt;
 for(let i=s.pend.length-1;i>=0;i--)if(s.wt>=s.pend[i].dl){sgSpawn(s,s.pend[i]);s.pend.splice(i,1)}
 for(const g of s.fig){if(g.dead)continue;g.fl=Math.max(0,g.fl-dt);g.atkA=Math.max(0,g.atkA-dt);g.cd-=dt;g.mv=0;const q=g.q,f=q.f;
  if(g.climb>0){g.climb-=dt;if(g.climb<=0){g.lvl=1;g.y=116}continue}
  if(g.ram){const tg=[GC,WY1+9];if(s.gate.hp>0){if(g.y>SG.MY1+6&&Math.abs(g.x-GC)>2)sgMove(s,g,GC,g.y-4,dt);else if(!sgMove(s,g,tg[0],tg[1],dt)||true){if(Math.hypot(g.x-tg[0],g.y-tg[1])<2&&g.cd<=0){g.cd=2.2;s.gate.hp-=g.dmg;s.gate.hit=.3;g.atkA=.4;s.fx.push({k:'dust',x:GC,y:WY1,t:0});sfx('thud')}}}continue}
  const t=TYPES[f],rg=sgRanged(f),reach=(t.reach||8)*.7+5,iv=t.iv;
  if(q.side=='p'){
   if(rg){const R=t.range*.72*(g.lvl?1.3:1);const v=sgNear(s,g,()=>true,R);if(v&&!g.path.length){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.5;sgShoot(s,g,v,g.lvl?1.15:1)}continue}sgFollow(s,g,dt);continue}
   const v=sgNear(s,g,v=>v.lvl==g.lvl&&!v.climb,reach);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.42;sgHurt(s,g,v,1);if(Math.random()<.25)sfx('clash')}continue}
   if(g.path.length){sgFollow(s,g,dt);continue}
   const home={x:q.px+(g.hx||0),y:q.py+(g.hy||0)};if(g.hx==null){const al=q.figs.filter(x=>!x.dead),o=sgOff(al.length,Math.max(0,al.indexOf(g)),q.pl);g.hx=o[0];g.hy=o[1];home.x=q.px+o[0];home.y=q.py+o[1]}
   const c=sgNear(s,g,v=>v.lvl==g.lvl&&!v.climb&&sgR(v.x,v.y,v.lvl)==sgR(g.x,g.y,g.lvl)&&Math.hypot(v.x-home.x,v.y-home.y)<48,40);
   if(c)sgMove(s,g,c.x,c.y,dt);else if(Math.hypot(g.x-home.x,g.y-home.y)>2)sgMove(s,g,home.x,home.y,dt);else g.face=1;continue}
  // 적
  if(rg){const R=t.range*.72;const v=sgNear(s,g,()=>true,R);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv*1.1;g.atkA=.5;sgShoot(s,g,v,v.lvl?.55:1)}continue}}
  else{const v=sgNear(s,g,v=>v.lvl==g.lvl,reach);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.42;sgHurt(s,g,v,1);if(Math.random()<.2)sfx('clash')}continue}}
  if(g.path.length){sgFollow(s,g,dt);continue}
  const reg=sgR(g.x,g.y,g.lvl);
  if(reg=='wall'){const c=sgNear(s,g,v=>v.lvl==1,90);if(c){sgMove(s,g,c.x,c.y,dt);continue}const x=SG.STR.reduce((a,b)=>Math.abs(b-g.x)<Math.abs(a-g.x)?b:a);g.path=[{x,y:116,lvl:1},{x,y:IY-4,lvl:0}];continue}
  if(reg=='in'||reg=='gate'&&s.gate.hp<=0&&g.y<WY1-6){const c=sgNear(s,g,v=>v.lvl==0&&sgR(v.x,v.y,0)=='in',50);if(c&&!rg){sgMove(s,g,c.x,c.y,dt);continue}
   const kx=KF[0]+((g.ph*13)%40-20);if(sgMove(s,g,kx,KF[1],dt)&&g.cd<=0){g.cd=iv;g.atkA=.42;s.keep.hp-=g.dmg*.6;s.keep.hit=.25}continue}
  if(rg){sgMove(s,g,g.x+(GC-g.x)*.05,WY1+58+(g.ph*7)%30,dt);continue}
  const c=sgNear(s,g,v=>v.lvl==0&&v.y>WY1,46);if(c){sgMove(s,g,c.x,c.y,dt);continue}
  if(s.gate.hp<=0){g.path=sgRoute(g,{x:GC+((g.ph*11)%30-15),y:IY-8,lvl:0},'e',s);continue}
  if(q.role=='ladder'){const lx=q.lx+((g.ph*5)%10-5),ly=WY1+3;if(sgMove(s,g,lx,ly,dt)){if(!q.lad){q.ladT+=dt;if(q.ladT>2.6){q.lad=1;sfx('thud')}}else if(!s.fig.some(o=>!o.dead&&o.climb>0&&o.q===q)){g.climb=1.4;g.cx=q.lx;g.x=q.lx}}continue}
  const gx=GC+((g.ph*9)%26-13);if(sgMove(s,g,gx,WY1+5,dt)&&g.cd<=0){g.cd=iv*1.3;g.atkA=.42;s.gate.hp-=g.dmg*.35;s.gate.hit=.2}}
 // 겹침 밀어내기
 const A=s.fig.filter(g=>!g.dead&&!g.climb);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.lvl!=b.lvl)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R=a.ram||b.ram?12:6;if(d2>0&&d2<R*R){const d=Math.sqrt(d2),p=(R-d)/2/d;if(!a.ram){a.x-=dx*p;a.y-=dy*p}if(!b.ram){b.x+=dx*p;b.y+=dy*p}}}
 for(const g of A){if(g.lvl==1){g.y=Math.max(112,Math.min(120,g.y));g.x=Math.max(16,Math.min(SG.FW-16,g.x))}else{g.x=Math.max(4,Math.min(SG.FW-4,g.x));const inGate=Math.abs(g.x-GC)<12;
  if(g.y<SG.IY&&g.y>SG.IY-60&&g.x>SG.K.x0-4&&g.x<SG.K.x1+4&&g.y<SG.K.y1+4)g.y=SG.K.y1+4;
  if(!inGate||(g.q.side=='e'&&s.gate.hp>0)){if(g.y>SG.IY&&g.y<SG.WY1+2){g.y=g.y<(SG.IY+SG.WY1)/2?SG.IY:SG.WY1+2}}
  else if(g.y>SG.IY&&g.y<SG.WY1+2)g.x=GC+Math.max(-10,Math.min(10,g.x-GC))}}
 // 투사체
 for(let i=s.pj.length-1;i>=0;i--){const p=s.pj[i];p.t+=dt;if(p.t>=p.T){if(!p.v.dead)sgHurt(s,p.a,p.v,p.mult*(sgInF(p.v.x,p.v.y)&&p.v.lvl==0?.7:1));s.pj.splice(i,1)}}
 if(s.gate.hp<=0&&!s.gateDown){s.gateDown=1;s.gate.hp=0;s.fx.push({k:'boom',x:GC,y:WY1-4,t:0});sfx('boom');s.fl.push({x:GC,y:WY1-30,s:'성문 돌파!',c:'#ff6a4a',t:0})}
 // 승패
 const pa=s.fig.some(g=>!g.dead&&g.q.side=='p'),ea=s.fig.some(g=>!g.dead&&g.q.side=='e')||s.pend.length;
 if(s.keep.hp<=0||!pa)sgEnd(s,0);else if(!ea){s.w++;if(s.w>=SGW.length)sgEnd(s,1);else{s.phase='inter';s.throws+=1;for(const g of s.fig)if(!g.dead&&g.q.side=='p')g.hp=Math.min(g.max,g.hp+g.max*.3);
  s.fig=s.fig.filter(g=>!g.dead);s.sq=s.sq.filter(q=>q.figs.some(g=>!g.dead));for(const q of s.sq){q.figs=q.figs.filter(g=>!g.dead);q.figs.forEach(g=>g.hx=null)}s.msg='웨이브 방어 성공! 체력 30% 회복 · 보충 던지기 +1';s.msgT=3.5;sfx('win')}}}
function sgEnd(s,win){if(s.phase=='end')return;s.phase='end';s.win=win;const r=s.rec,h=r.hefei=r.hefei||{clr:0,best:0};h.best=Math.max(h.best,win?SGW.length:s.w);
 let m=0;if(win){m=h.clr?1:3;h.clr++;save.merit=(save.merit|0)+m;persist()}sgSave(r);s.reward=m;sfx(win?'win':'die')}
// ---------- 입력 ----------
function sgLay(){const top=PORT?44:28,bot=PORT?92:44,av=VH-top-bot,s=Math.min(VW/SG.FW,av/SG.FH);return{s,ox:Math.round((VW-SG.FW*s)/2),oy:Math.round(top+(av-SG.FH*s)/2),top,bot}}
function sgSqAt(s,fx,fy){let b=null,bd=18;for(const q of s.sq){if(q.side!='p')continue;for(const g of q.figs){if(g.dead)continue;const d=Math.hypot(g.x-fx,g.y-(g.lvl?SG.E:0)-6-fy);if(d<bd){bd=d;b=q}}}return b}
function sgPtr(k,x,y){const s=ui.siege;if(!s)return;ac();
 if(k=='d'){for(const b of s.btns)if(x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3]){if(b[5]!==false){b[4]();}return}
  if(s.phase=='end')return;const L=sgLay(),fx=(x-L.ox)/L.s,fy=(y-L.oy)/L.s;const q=sgSqAt(s,fx,fy);
  if(q){s.drag={q,x0:fx,y0:fy,x:fx,y:fy,mv:0};s.sel=q;sfx('tick',4);return}
  if(s.sel){const p=sgPick(fx,fy);sgOrder(s,s.sel,p[0],p[1],p[2],s.phase!='battle');sfx('pop');s.sel=null}return}
 const L=sgLay(),fx=(x-L.ox)/L.s,fy=(y-L.oy)/L.s;
 if(k=='m'&&s.drag){s.drag.x=fx;s.drag.y=fy;if(Math.hypot(fx-s.drag.x0,fy-s.drag.y0)>6)s.drag.mv=1;return}
 if(k=='u'&&s.drag){const d=s.drag;s.drag=null;if(!d.mv)return;const p=sgPick(fx,fy);sgOrder(s,d.q,p[0],p[1],p[2],s.phase!='battle');s.sel=null;sfx('pop')}}
// ---------- 그리기 ----------
function sgFig(g,L,t){const s=L.s,q=g.q,E=SG.E;let el=g.lvl?E:0;if(g.climb>0)el=E*(1-g.climb/1.4);
 const X=Math.round(L.ox+g.x*s),Y=Math.round(L.oy+(g.y-el)*s);
 if(g.ram){ctx.save();ctx.translate(X,Y);const w=Math.round(22*s),h=Math.round(16*s);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-w/2,-2,w,4);
  ctx.fillStyle=g.fl>0?'#fff':'#6a4424';ctx.fillRect(-w/2,-h,w,h-2);ctx.fillStyle='#4a2c14';for(let i=0;i<3;i++)ctx.fillRect(-w/2+i*w/3,-h,1,h-2);
  ctx.fillStyle='#8a3a24';ctx.beginPath();ctx.moveTo(-w/2-3,-h);ctx.lineTo(0,-h-8*s);ctx.lineTo(w/2+3,-h);ctx.fill();ctx.fillStyle='#2a1a0e';ctx.fillRect(-w/2,-3,4,4);ctx.fillRect(w/2-4,-3,4,4);
  const lg=g.atkA>0?-3:0;ctx.fillStyle='#8a6a40';ctx.fillRect(-3,-h-1+lg*-1,6,h*.6);ctx.restore();
  const f=g.hp/g.max;ctx.fillStyle='#200';ctx.fillRect(X-10,Y-h-12*s,20,3);ctx.fillStyle='#e05030';ctx.fillRect(X-10,Y-h-12*s,Math.round(20*f),3);return}
 const S=q.hero?heroSprite(q.f,q.hero.name):spTier(q.side=='p'?q.ev||0:0)[q.f];if(window.lookSprite)for(const kk in S.v)if(kk!='w')lookSprite(S.v[kk]);
 const A=S.a;let nm='idle';if(g.atkA>0)nm='atk';else if(g.mv||g.climb>0)nm=(q.f==1&&A.gal&&q.hero)?'gal':'walk';
 const fl=A[nm]&&A[nm].length?A[nm]:A.idle,n=fl.length;let i=nm=='atk'?Math.min(n-1,Math.floor((1-Math.min(1,g.atkA/(sgRanged(q.f)?.5:.42)))*n)):Math.floor(t*(nm=='idle'?3:8)+g.ph)%n;
 const fr=fl[i],v=g.fl>0?'w':q.hero?'h':q.side,k=PORT?1.1:1;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(X,Y,(q.hero?8:5)*k,2*k,0,0,7);ctx.fill();
 if(q.hero){ctx.strokeStyle=q.side=='p'?'rgba(90,170,255,.8)':'rgba(255,80,60,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,9*k,3*k,0,0,7);ctx.stroke()}
 if(ui.siege.sel===q||ui.siege.drag&&ui.siege.drag.q===q){ctx.strokeStyle='#ffe070';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X,Y,7*k,2.6*k,0,0,7);ctx.stroke()}
 ctx.save();ctx.translate(X+(g.atkA>0&&!sgRanged(q.f)?g.face*2:0),Y);if(g.face<0)ctx.scale(-1,1);ctx.drawImage(S.v[v]||S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*k,-fr[5]*k,fr[2]*k,fr[3]*k);ctx.restore()}
function sgBar(x,y,w,f,c){ctx.fillStyle='#14100c';ctx.fillRect(x-1,y-1,w+2,5);ctx.fillStyle='#3a2a20';ctx.fillRect(x,y,w,3);ctx.fillStyle=c;ctx.fillRect(x,y,Math.round(w*Math.max(0,f)),3)}
function sgBtn(s,x,y,w,h,lab,on,fn,pri){rbox(x,y,w,h,8,on?(pri?'#40301a':'#2a1f17'):'#221a14',on?(pri?'#ecb840':'#8a6a48'):'#4a3c2c',pri&&on?2:1.5);tx(lab,x+w/2,y+h/2-5,on?'#fff4d8':'#7a6a58','center',1,0);s.btns.push([x,y,w,h,fn,on])}
function drawSiege(dt){const s=ui.siege;if(!s)return;bigOff=1;try{drawSiege0(s,dt)}finally{bigOff=0}}
function drawSiege0(s,dt){const t=s.t+=dt,L=sgLay(),{E,WY1,GC}=SG,sc=L.s;s.btns=[];
 if(s.roll){s.roll.t+=dt;if(s.roll.t>.75)sgRollDone(s)}
 if(s.phase=='battle'){let n=Math.min(60,Math.round(dt*60*s.spd));for(let i=0;i<n&&s.phase=='battle';i++)sgStep(s,1/60)}
 ctx.fillStyle='#0e1518';ctx.fillRect(0,0,VW,VH);if(!s.bg){const o=THM.on;THM.on=false;s.bg=sgBg();THM.on=o}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(s.bg,L.ox,L.oy,SG.FW*sc,SG.FH*sc);
 const FX_=x=>L.ox+x*sc,FY_=y=>L.oy+y*sc;
 // 성문 상태
 {const gx=FX_(SG.GX0),gy=FY_(WY1-E),gw=(SG.GX1-SG.GX0)*sc,gh=E*sc,f=s.gate.hp/s.gate.max;
  if(s.gate.hp>0){ctx.fillStyle=s.gate.hit>0?'#c88a50':'#6a3c1c';ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle='#3a200c';ctx.fillRect(gx+gw/2-1,gy,2,gh);ctx.fillStyle='#c8a040';for(let i=0;i<3;i++)for(let j=0;j<2;j++)ctx.fillRect(gx+gw*(.2+.3*i)-1,gy+gh*(.3+.4*j),2,2);
   if(f<.6){ctx.strokeStyle='#1a0c04';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx+gw*.3,gy);ctx.lineTo(gx+gw*.45,gy+gh*.5);ctx.lineTo(gx+gw*.35,gy+gh);if(f<.3){ctx.moveTo(gx+gw*.7,gy+2);ctx.lineTo(gx+gw*.6,gy+gh*.6)}ctx.stroke()}}
  else{ctx.fillStyle='#1a1410';ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle='#5a3a1c';for(let i=0;i<6;i++)ctx.fillRect(gx+((i*37)%gw),gy+gh-3-(i%3)*2,5,2)}
  s.gate.hit=Math.max(0,s.gate.hit-dt);s.keep.hit=Math.max(0,s.keep.hit-dt);
  if(s.phase!='prep')sgBar(FX_(GC)-24,FY_(WY1-E-38),48,f,'#e0a040')}
 // 사다리
 for(const q of s.sq)if(q.side=='e'&&q.role=='ladder'&&(q.lad||q.ladT>0)&&q.figs.some(g=>!g.dead)){const x=FX_(q.lx),y0=FY_(WY1+2),y1=FY_(WY1-E-4-(q.lad?0:(1-q.ladT/2.6)*-10));const p=q.lad?1:q.ladT/2.6;
  ctx.fillStyle='#8a6230';ctx.fillRect(x-4,y0-(y0-y1)*p,2,(y0-y1)*p);ctx.fillRect(x+3,y0-(y0-y1)*p,2,(y0-y1)*p);for(let yy=y0-3;yy>y0-(y0-y1)*p;yy-=4)ctx.fillRect(x-3,yy,7,1)}
 // 이동 목표 표시
 for(const q of s.sq){if(q.side!='p'||!q.mk)continue;q.mk.t-=dt;if(q.mk.t<=0){q.mk=null;continue}const X=FX_(q.mk.x),Y=FY_(q.mk.y-(q.mk.l?E:0));ctx.globalAlpha=Math.min(1,q.mk.t);ctx.strokeStyle='#ffe070';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X,Y,8,3,0,0,7);ctx.stroke();ctx.fillStyle='#ffe070';ctx.fillRect(X,Y-14,1,14);ctx.fillRect(X+1,Y-14,6,4);ctx.globalAlpha=1}
 // 부대·적
 const D=s.fig.filter(g=>!g.dead).sort((a,b)=>(a.y-(a.lvl?E:0))-(b.y-(b.lvl?E:0)));for(const g of D)sgFig(g,L,t);
 // 부대 체력 막대
 for(const q of s.sq){const al=q.figs.filter(g=>!g.dead);if(!al.length||q.role=='ram')continue;let hp=0,mx=0,x=0,y=1e9;for(const g of q.figs){hp+=Math.max(0,g.hp);mx+=g.max}for(const g of al){x+=g.x;y=Math.min(y,g.y-(g.lvl?E:0))}x/=al.length;
  if(q.side=='e'&&hp>=mx*.999&&!q.hero)continue;sgBar(Math.round(FX_(x))-10,Math.round(FY_(y))-(q.hero?34:24),20,hp/mx,q.side=='p'?'#58c868':'#e05030');if(q.hero&&q.side=='p'||q.boss)tx(q.hero.name,FX_(x),FY_(y)-(q.hero?46:36),q.side=='p'?'#cfe8ff':'#ffb0a0','center',1,1)}
 // 투사체
 for(const p of s.pj){const k=p.t/p.T,x=p.x0+(p.x1-p.x0)*k,y=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*(p.f==6?18:5);const X=FX_(x),Y=FY_(y),ang=Math.atan2(p.y1-p.y0-Math.cos(k*Math.PI)*(p.f==6?18:5)*Math.PI,p.x1-p.x0);
  ctx.save();ctx.translate(X,Y);ctx.rotate(ang);ctx.fillStyle=p.a.q.side=='p'?'#f0e0b0':'#3a2a1a';ctx.fillRect(-4,0,7,1);ctx.fillStyle='#c8c8c8';ctx.fillRect(3,0,1,1);ctx.restore()}
 // 이펙트
 for(let i=s.fx.length-1;i>=0;i--){const e=s.fx[i];e.t+=dt;const T=e.k=='boom'?.7:.45;if(e.t>T){s.fx.splice(i,1);continue}const X=FX_(e.x),Y=FY_(e.y),k=e.t/T;
  ctx.globalAlpha=1-k;ctx.fillStyle=e.k=='boom'?'#ffb040':'#c8b898';for(let j=0;j<8;j++){const a=j*.785+e.x,r=(e.k=='boom'?18:10)*k*sc;ctx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.6-6*k),3,3)}ctx.globalAlpha=1}
 // 드래그 화살표
 if(s.drag&&s.drag.mv){const q=s.drag.q,al=q.figs.filter(g=>!g.dead);if(al.length){let x=0,y=0;for(const g of al){x+=g.x;y+=g.y-(g.lvl?E:0)}x/=al.length;y/=al.length;const p=sgPick(s.drag.x,s.drag.y),X0=FX_(x),Y0=FY_(y),X1=FX_(p[0]),Y1=FY_(p[1]-(p[2]?E:0));
  ctx.strokeStyle='rgba(255,224,112,.9)';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(X0,Y0);ctx.lineTo(X1,Y1);ctx.stroke();ctx.setLineDash([]);const a=Math.atan2(Y1-Y0,X1-X0);ctx.fillStyle='#ffe070';ctx.beginPath();ctx.moveTo(X1,Y1);ctx.lineTo(X1-9*Math.cos(a-.5),Y1-9*Math.sin(a-.5));ctx.lineTo(X1-9*Math.cos(a+.5),Y1-9*Math.sin(a+.5));ctx.fill();
  tx(p[2]?'성벽 위':p[1]<SG.IY?'성 안':'성 밖',X1,Y1+6,'#ffe070','center',1,1)}}
 // 떠오르는 글
 for(let i=s.fl.length-1;i>=0;i--){const f=s.fl[i];f.t+=dt;if(f.t>2){s.fl.splice(i,1);continue}tx(f.s,FX_(f.x),FY_(f.y)-f.t*10,f.c,'center',1,1)}
 // 상단
 ctx.fillStyle='rgba(14,21,24,.92)';ctx.fillRect(0,0,VW,L.top);
 sgBtn(s,6,4,58,L.top-8,'나가기',true,()=>{ui.siege=null;ui.lobby={t:0};sfx('pop')});
 const wl=s.phase=='prep'?'배치':s.phase=='end'?(s.win?'승리':'패배'):'웨이브 '+Math.min(SGW.length,s.w+1)+'/'+SGW.length;
 tx('합비 수성전 · '+wl+(PORT?' (가로 화면 권장)':''),72,PORT?6:9,'#ffd040','left',1,1);
 {const bx=PORT?72:VW-300,by=PORT?26:9;tx('성문',bx,by,'#e8cf98','left',1,1);sgBar(bx+30,by+2,70,s.gate.hp/s.gate.max,'#e0a040');tx('본진',bx+110,by,'#e8cf98','left',1,1);sgBar(bx+140,by+2,70,s.keep.hp/s.keep.max,s.keep.hit>0?'#fff':'#e05030');tx('공훈 '+(save.merit|0),bx+222,by,'#ffe070','left',1,1)}
 // 하단
 const by=VH-L.bot;ctx.fillStyle='rgba(14,21,24,.92)';ctx.fillRect(0,by,VW,L.bot);
 const bh=PORT?36:30,row=PORT?[by+6,by+48]:[by+7,by+7];
 // 주사위
 {const ds=PORT?28:24,dx=8;for(let i=0;i<s.dice;i++){const v=s.roll?1+Math.floor((t*17+i*3)%6):s.last?s.last[i]:0,X=dx+i*(ds+5),Y=row[0]+(bh-ds)/2;rbox(X,Y,ds,ds,5,'#f4ead0','#8a6a48',1.5);
  if(v){const P={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]}[v];ctx.fillStyle=v==1?'#c02a20':'#2a1a10';for(const[a,b]of P)ctx.fillRect(Math.round(X+a*ds-2),Math.round(Y+b*ds-2),4,4)}}}
 const x0=8+s.dice*(PORT?33:29)+6;
 if(s.phase=='prep'||s.phase=='inter'){
  sgBtn(s,x0,row[0],PORT?120:120,bh,'던지기 ('+s.throws+')',s.throws>0&&!s.roll,()=>sgThrow(s),s.throws>0);
  const hasP=s.sq.some(q=>q.side=='p'&&q.figs.some(g=>!g.dead));sgBtn(s,PORT?VW-138:VW-140,row[1],130,bh,s.phase=='prep'?'전투 시작':'다음 웨이브',hasP&&!s.roll,()=>sgStart(s),true);
  tx(s.phase=='prep'?'부대를 끌어 자리 배치 · 궁병·연노병은 성벽 위가 유리':'정비 시간 · 부대를 끌어 재배치',PORT?VW/2:x0+132,PORT?row[1]+bh/2-5:row[0]+bh/2-5,'#cdb98f',PORT?'center':'left',1,0)}
 else if(s.phase=='battle'){
  sgBtn(s,PORT?VW-80:VW-74,row[0],66,bh,'x'+s.spd,true,()=>{s.spd=s.spd>=3?1:s.spd+1;sfx('tick',3)});
  tx('부대를 끌면 그 방향으로 이동 명령 (순간이동 아님)',PORT?VW/2:x0+4,PORT?row[1]+bh/2-5:row[0]+bh/2-5,'#cdb98f',PORT?'center':'left',1,0)}
 // 메시지·배너
 if(s.msgT>0){s.msgT-=dt;tx(s.msg,VW/2,L.oy+8,'#ffe070','center',1,1)}
 if(s.banner){const b=s.banner;b.t+=dt;if(b.t>2)s.banner=null;else{const a=Math.min(1,b.t*4,(2-b.t)*3);ctx.globalAlpha=a;rbox(VW/2-130,L.oy+L.s*60,260,34,10,'rgba(30,20,12,.88)','#ecb840',2);tx(b.s,VW/2,L.oy+L.s*60+11,'#ffd040','center',1,0);ctx.globalAlpha=1}}
 if(s.phase=='end'){const w=Math.min(VW-20,300),h=150,x=VW/2-w/2,y=VH/2-h/2;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,VW,VH);rbox(x,y,w,h,12,'#2a1f17',s.win?'#ecb840':'#a05040',2);
  tx(s.win?'합비 사수 성공!':'합비 함락…',VW/2,y+16,s.win?'#ffd040':'#ff9a7a','center',2,1);
  tx(s.win?('손권의 대군을 막아냈습니다 · 공훈 +'+s.reward):('웨이브 '+(s.w+1)+'에서 무너졌습니다'),VW/2,y+50,'#e8cf98','center',1,0);
  tx('최고 기록: 웨이브 '+((s.rec.hefei&&s.rec.hefei.best)||0)+'/'+SGW.length,VW/2,y+68,'#a89878','center',1,0);
  sgBtn(s,x+16,y+h-46,(w-44)/2,32,'다시 하기',true,()=>{ui.siege=sgOpen();sfx('horn')},true);sgBtn(s,x+28+(w-44)/2,y+h-46,(w-44)/2,32,'로비로',true,()=>{ui.siege=null;ui.lobby={t:0};sfx('pop')})}}
window.sgOpenUI=sgOpenUI;window.drawSiege=drawSiege;window.sgPtr=sgPtr;
