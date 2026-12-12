// siege.js — 수성전(디펜스) 모드 시안 v2: 합비 수성전. 스토리와 별도 저장(jjg-siege), 공훈·병사 강화는 공유.
// 맵(논리 480x300): 위=성 안(본진), 성벽(남문·서문), 해자(다리 2), 들판(길 3갈래·개울·숲·언덕). 적은 길을 따라 진군.
// 핵심: 매복(숲 은신 → 기습 2배·혼란), 요격(출격해 사다리·충차를 성벽 전에 차단, 돌격 보너스), 부대 명령(이동·매복·돌격·수비·후퇴).
'use strict';
const SG={FW:480,FH:300,E:14,WY0:110,WY1:122,IY:94,GC:240,MY0:132,MY1:144,SY0:228,SY1:238,STR:[170,370],K:{x0:198,x1:282,y0:6,y1:40},KF:[240,48],KEY:'jjg-siege',
 GATES:[{x:240,hw:12,n:'남문',hp:1800},{x:100,hw:8,n:'서문',hp:900}],MC:[[240,12],[100,6]],SC:[[240,10],[70,14]],
 FOR:[[38,196,30],[360,212,26],[168,186,20],[318,262,20]],HILL:[392,150,24],
 ROUTE:{S:{n:'남쪽 길',sp:[240,312],w:[[240,250],[240,214],[240,152]]},E:{n:'동쪽 길',sp:[496,182],w:[[430,178],[320,166],[256,152]]},W:{n:'서쪽 숲길',sp:[132,312],w:[[118,276],[70,246],[70,220],[62,190],[100,152]]}}};
const SGHK={S:4,A:2.5,B:2};
// 웨이브: [병종(0=충차), 역할, 지연(초), 장수, 길] — ladder=사다리 운반, shoot=사격, gate=성문 돌격, ram=충차
const SGW=[
 {em:.8,l:[[3,'ladder',0,0,'S'],[6,'shoot',1,0,'E'],[5,'gate',3,0,'W'],[3,'ladder',5,0,'E'],[6,'shoot',7,0,'S']]},
 {em:.95,l:[[0,'ram',0,0,'S'],[5,'gate',.5,0,'S'],[2,'ladder',2,0,'W'],[4,'shoot',3,0,'E'],[3,'ladder',5,0,'E'],[1,'gate',8,0,'W']]},
 {em:1.08,l:[[0,'ram',0,0,'E'],[2,'ladder',1,0,'W'],[6,'shoot',2,0,'S'],[3,'ladder',3,'능통','E'],[1,'gate',5,0,'W'],[0,'ram',8,0,'S'],[5,'ladder',9,0,'S'],[6,'shoot',10,0,'E'],[1,'gate',12,0,'W']]},
 {em:1.2,boss:1,l:[[0,'ram',0,0,'S'],[3,'ladder',1,0,'W'],[4,'shoot',2,0,'E'],[2,'ladder',3,'감녕','E'],[6,'shoot',4,0,'S'],[2,'gate',6,'여몽','W'],[0,'ram',8,0,'E'],[5,'ladder',9,0,'S'],[1,'gate',11,'손권','S'],[1,'gate',12,0,'S']]}];
let SGK=.9; // 적 전체 배율
const SGST={hold:'수비',charge:'돌격',amb:'매복'};
function sgLoad(){try{return JSON.parse(localStorage.getItem(SG.KEY))||{}}catch(_){return{}}}
function sgSave(o){try{if(!window.WIPE)localStorage.setItem(SG.KEY,JSON.stringify(o))}catch(_){}}
const sgR=(x,y,l)=>l?'wall':y<=SG.IY+2?'in':y>=SG.WY1?'out':'gate';
const sgD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sgInF=(x,y)=>SG.FOR.some(([cx,cy,r])=>(x-cx)**2+((y-cy)/.8)**2<r*r);
const sgOnHill=(x,y)=>{const[cx,cy,r]=SG.HILL;return(x-cx)**2+((y-cy)/.7)**2<r*r};
const sgGateAt=x=>SG.GATES.find(g=>Math.abs(x-g.x)<g.hw);
const sgCross=(C,x)=>C.some(([cx,hw])=>Math.abs(x-cx)<hw);
// ---------- 배경(정적) ----------
function sgHash(x,y){let h=(x*374761393+y*668265263)^0x5bd1e995;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295}
function sgSegD(px,py,w){let b=1e9;for(let i=0;i<w.length-1;i++){const[a0,a1]=w[i],[b0,b1]=w[i+1],dx=b0-a0,dy=b1-a1,L=dx*dx+dy*dy;let t=L?((px-a0)*dx+(py-a1)*dy)/L:0;t=Math.max(0,Math.min(1,t));b=Math.min(b,Math.hypot(px-a0-dx*t,py-a1-dy*t))}return b}
function sgBg(){const{FW,FH,E,WY0,WY1,IY,MY0,MY1,SY0,SY1,K}=SG,c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');
 const px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)},R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const GR=['#4f7a34','#5d8a3c','#6a9744','#78a24c'];
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const n=sgHash(x>>2,y>>2)*.6+sgHash(x,y)*.4;px(x,y,GR[Math.min(3,Math.floor(n*3.2+.4))])}
 // 언덕
 {const[cx,cy,r]=SG.HILL;for(let y=cy-r;y<cy+r;y++)for(let x=cx-r-2;x<cx+r+2;x++){const d=Math.hypot(x-cx,(y-cy)/.7);if(d>r)continue;const sh=(y-cy)/(r*.7),n=sgHash(x,y);px(x,y,d>r-2?'#466c2e':sh>.45?(n<.5?'#56823a':'#4e7834'):sh<-.3?(n<.5?'#8ab25a':'#82aa52'):(n<.5?'#78a24c':'#6e9a46'))}
  for(let i=0;i<5;i++)R(cx-12+i*6,cy-4+(i&1)*3,2,1,'#a8c870')}
 // 길 3갈래
 const RT=SG.ROUTE;for(const k in RT){const w=[RT[k].sp,...RT[k].w,k=='W'?[100,122]:[240,122]];for(let y=124;y<FH;y++)for(let x=0;x<FW;x++){const d=sgSegD(x,y,w),hw=k=='S'?11:8;if(d<hw+1){const n=sgHash(x,y);px(x,y,d>hw-1?(n<.5?'#7a6a40':'#6a8a3c'):n<.15?'#8a6c44':n<.6?'#a08058':'#ae8e64')}}}
 // 개울(여울·다리)
 for(let y=SY0-2;y<SY1+2;y++)for(let x=0;x<FW;x++){const e=y<SY0||y>=SY1,n=sgHash(x,y>>1);const ford=Math.abs(x-70)<14;if(ford&&!e){px(x,y,n<.25?'#9aa898':n<.5?'#5a8aa0':'#4a7a94');continue}px(x,y,e?'#3e5a30':((x*3+y)%13==0&&n<.5)?'#8ac0d8':n<.3?'#3a6a8a':'#4a7a98')}
 R(229,SY0-3,22,SY1-SY0+6,'#7a5230');for(let x=229;x<251;x+=3)R(x,SY0-3,1,SY1-SY0+6,'#5a3a20');R(229,SY0-4,22,1,'#3e2614');R(229,SY1+3,22,1,'#3e2614');
 // 성 안 바닥
 for(let y=0;y<=IY+8;y++)for(let x=0;x<FW;x++){const n=sgHash(x,y),b=((x>>3)+(y>>3))&1;px(x,y,n<.08?'#8a7656':b?'#a89070':'#b09a78')}
 for(let y=4;y<IY;y+=8)R(0,y,FW,1,'rgba(120,98,70,.35)');
 // 해자·다리
 for(let y=MY0-2;y<MY1+2;y++)for(let x=0;x<FW;x++){const e=y<MY0||y>=MY1;const n=sgHash(x,y>>1);px(x,y,e?'#3e5a30':((x+y*3)%17==0&&n<.5)?'#7ab0cc':n<.3?'#2c5470':'#386682')}
 R(SG.GC-12,MY0-3,24,MY1-MY0+6,'#7a5230');for(let y=MY0-3;y<MY1+3;y+=3)R(SG.GC-12,y,24,1,'#5a3a20');R(SG.GC-13,MY0-3,1,MY1-MY0+6,'#3e2614');R(SG.GC+12,MY0-3,1,MY1-MY0+6,'#3e2614');
 R(94,MY0-3,12,MY1-MY0+6,'#8a6236');for(let y=MY0-3;y<MY1+3;y+=2)R(94,y,12,1,'#5a3a20');
 // 숲
 for(const[cx,cy,r]of SG.FOR){for(let i=0;i<r*1.25;i++){const a=sgHash(i,cx)*6.28,d=Math.sqrt(sgHash(cx,i))*r*.85,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d*.8);
  g.fillStyle='rgba(20,40,16,.35)';g.beginPath();g.ellipse(x+2,y+3,7,3,0,0,7);g.fill();
  for(let k=0;k<3;k++){const rr=6-k*1.6;g.fillStyle=['#2a4a22','#3a6a2c','#5a8a3a'][k];g.beginPath();g.arc(x-k*.6,y-6-k*.8,rr,0,7);g.fill()}R(x,y-1,1,2,'#4a3018')}}
 R(0,WY1,FW,3,'rgba(20,30,10,.35)');
 const top=WY0-E,face=WY1-E;
 for(let y=top;y<face;y++)for(let x=8;x<FW-8;x++){const n=sgHash(x,y);px(x,y,n<.1?'#8e8676':n<.55?'#aaa190':'#b6ad9c')}
 R(8,top,FW-16,1,'#6e665a');for(let x=8;x<FW-8;x+=6)R(x,top-2,4,2,'#9a9282');
 for(let y=face;y<WY1;y++)for(let x=8;x<FW-8;x++){const row=(y-face)>>2,off=(row&1)*4,mort=((y-face)&3)==3||((x+off)&7)==7;const n=sgHash(x,y);px(x,y,mort?'#5e574c':n<.2?'#7a7264':'#8a8274')}
 for(let x=8;x<FW-8;x+=8){R(x,face-4,5,4,'#a49a8a');R(x,face-4,5,1,'#c4bcac');R(x+5,face-4,3,4,'#6e665a')}
 R(8,WY1-1,FW-16,1,'#4a443a');
 for(const x of[4,FW-24]){R(x,top-10,20,WY1-top+10,'#8a8274');R(x,top-10,20,12,'#a8a090');R(x,top-12,20,2,'#6e665a');for(let i=0;i<20;i+=5)R(x+i,top-14,3,2,'#9a9282');R(x+7,top+6,6,8,'#2a2420')}
 for(const sx of SG.STR){for(let i=0;i<8;i++)R(sx-7,top-8+i*2-8,14,2,i&1?'#9a9282':'#b6ad9c');R(sx-8,top-16,1,16,'#6e665a');R(sx+7,top-16,1,16,'#6e665a')}
 {const x0=SG.GC-26,x1=SG.GC+26;R(x0,top-6,x1-x0,WY1-top+6,'#8a8274');for(let y=face;y<WY1;y+=4)R(x0,y,x1-x0,1,'#6e665a');
  R(x0+3,top-20,3,16,'#8a2a20');R(x1-6,top-20,3,16,'#8a2a20');R(SG.GC-2,top-20,3,16,'#8a2a20');
  for(let i=0;i<8;i++){const w=x1-x0+12-i*2;R(SG.GC-w/2,top-30+i,w,1,i<2?'#1e2c44':i<6?'#2e4466':'#3e5a80')}R(x0-6,top-23,x1-x0+12,1,'#1a2234');R(SG.GC-9,top-31,18,2,'#c8a040')}
 {const x0=86,x1=114;R(x0,top-4,x1-x0,WY1-top+4,'#8a8274');for(let i=0;i<5;i++){const w=x1-x0+6-i*2;R(100-w/2,top-12+i,w,1,i<2?'#1e2c44':'#2e4466')}}
 {const{x0,x1,y0,y1}=K;R(x0,y0+12,x1-x0,y1-y0-10,'#c8b898');for(let y=y0+14;y<y1+2;y+=4)R(x0,y,x1-x0,1,'#a89878');R(x0,y1,x1-x0,3,'#7a6a52');
  for(let i=0;i<14;i++){const w=x1-x0+16-i*2;R((x0+x1)/2-w/2,y0+i,w,1,i<2?'#1e2c44':i<10?'#2e4466':'#3e5a80')}R(x0-8,y0+13,x1-x0+16,1,'#1a2234');
  R((x0+x1)/2-7,y1-12,14,14,'#5a3418');R((x0+x1)/2,y1-12,1,14,'#3a2010');for(const xx of[x0+6,x1-9])R(xx,y0+16,3,y1-y0-14,'#8a2a20')}
 for(const x of[14,FW-14,SG.GC-36,SG.GC+36])R(x,top-34,1,22,'#3a2a1a'),R(x+1,top-34,8,6,'#2a5aa8'),R(x+1,top-34,8,1,'#5a8ad8');
 return(window.lookBg||(x=>x))(c)}
// ---------- 상태 ----------
function sgOpen(){const d=Math.max(2,Math.min(3,save.dice|0||1)),s={t:0,phase:'prep',w:0,throws:RBASE+2+(save.rnd||0),dice:d,sq:[],fig:[],pj:[],fx:[],fl:[],
 gates:SG.GATES.map(g=>({...g,max:g.hp,hit:0,down:0})),keep:{hp:1000,max:1000,hit:0},spd:1,sel:null,drag:null,roll:null,pend:[],btns:[],bg:null,id:0,used:new Set(),rec:sgLoad()};
 sgAddSq(s,'p',2,window.heroByName&&heroByName('장료')?{name:'장료',tier:'S'}:null,SG.GC,70,0);s.msg='특별 출전: 장료 · 숲에 두면 매복, 성 밖으로 보내면 요격';s.msgT=5;return s}
function sgOpenUI(){ui.lobby=null;ui.siege=sgOpen();sfx('horn')}
function sgStat(f,side,hero,em,ev){const t=TYPES[f],u=save.up,n=hero?1:f;
 const hk=hero?SGHK[hero.tier]||2:1;let hp=HPB/n*hk,dmg=DPB*t.iv*t.m/n*hk;
 if(side=='p'){hp*=1+.1*(u.hp[f]|0);dmg*=1+.1*(u.atk[f]|0);if(!hero){const m=[1,1.1,1.2,1.3][ev||0];dmg*=m;hp*=m}}
 else{hp*=em*(hero?EHK*1.6:1);dmg*=em*(hero?EHK*1.4:1)}return{hp,dmg}}
function sgFigNew(q,x,y,lvl,st){return{q,x,y,lvl,hp:st.hp,max:st.hp,dmg:st.dmg,cd:Math.random()*.6,face:q.side=='p'?1:-1,ph:Math.random()*4,path:[],atkA:0,fl:0,mvD:0}}
function sgAddSq(s,side,f,hero,x,y,lvl){const q={id:++s.id,side,f,hero,figs:[],px:x,py:y,pl:lvl,ev:side=='p'?evoOf(f):0,st:'hold'};
 if(hero)s.used.add(hero.name);const n=hero?1:f,st=sgStat(f,side,hero,1,q.ev);
 for(let i=0;i<n;i++){const o=sgOff(n,i,lvl),g=sgFigNew(q,x+o[0],y+o[1],lvl,st);g.hx=o[0];g.hy=o[1];q.figs.push(g)}
 s.sq.push(q);s.fig.push(...q.figs);return q}
function sgOff(n,i,lvl){if(lvl)return[(i-(n-1)/2)*9,(i&1)?3:-3];const c=Math.ceil(Math.sqrt(n)),r=Math.floor(i/c),k=i%c;return[(k-(c-1)/2)*9,(r-(Math.ceil(n/c)-1)/2)*8]}
function sgSpot(s,f){const ranged=f==4||f==6;const taken=s.sq.filter(q=>q.side=='p'&&q.figs.some(g=>!g.dead));
 const C=ranged?[...Array(13)].map((_,i)=>[60+i*30,116,1]):[...Array(12)].map((_,i)=>[SG.GC+((i%6)-2.5)*44,i<6?82:62,0]);
 C.sort((a,b)=>Math.abs(a[0]-SG.GC)-Math.abs(b[0]-SG.GC));
 for(const c of C)if(!taken.some(q=>Math.hypot(q.px-c[0],q.py-c[1])<26&&q.pl==c[2]))return c;return C[0]}
// ---------- 경로 ----------
const sgP=(x,y,l)=>({x,y,lvl:l||0});
function sgOutPath(a,b){const pts=[],bands=[[SG.MY0,SG.MY1,SG.MC],[SG.SY0,SG.SY1,SG.SC]];let cur=a;const down=b.y>a.y;if(!down)bands.reverse();
 for(const[y0,y1,C]of bands){const cross=down?(cur.y<y0&&b.y>y1):(cur.y>y1&&b.y<y0);if(!cross)continue;const mx=(cur.x+b.x)/2,c=C.reduce((p,q)=>Math.abs(q[0]-mx)<Math.abs(p[0]-mx)?q:p)[0];
  const n=sgP(c,down?y0-5:y1+5),f=sgP(c,down?y1+5:y0-5);pts.push(n,f);cur=f}pts.push(b);return pts}
function sgRoute(p,t){const{IY,WY1}=SG;const rp=sgR(p.x,p.y,p.lvl),rt=sgR(t.x,t.y,t.lvl);
 const st=x=>SG.STR.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
 const R0=rp=='gate'?(p.y<(IY+WY1)/2?'in':'out'):rp,R1=rt=='gate'?'in':rt;
 const gate=x=>SG.GATES.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a),gI=g=>sgP(g.x,IY-2),gO=g=>sgP(g.x,WY1+4);
 if(R0==R1)return R0=='out'?sgOutPath(p,t):[t];
 const toIn=[];if(R0=='wall'){const x=st(p.x);toIn.push(sgP(x,116,1),sgP(x,IY-4))}else if(R0=='out'){const g=gate(p.x);toIn.push(...sgOutPath(p,gO(g)),gI(g))}
 if(R1=='in')return[...toIn,t];
 if(R1=='wall'){const x=st(t.x);return[...toIn,sgP(x,IY-4),sgP(x,116,1),t]}
 const g=gate(t.x);return[...toIn,gI(g),gO(g),...sgOutPath(gO(g),t)]}
function sgOrder(s,q,x,y,l,instant){q.px=x;q.py=y;q.pl=l;const al=q.figs.filter(g=>!g.dead);al.forEach((g,i)=>{const o=sgOff(al.length,i,l),t={x:x+o[0],y:y+o[1],lvl:l};g.hx=o[0];g.hy=o[1];
 if(instant){g.x=t.x;g.y=t.y;g.lvl=l;g.path=[]}else g.path=sgRoute(g,t)});q.mk={x,y,l,t:1.6};if(q.st=='amb'&&!sgInF(x,y))q.st='hold'}
function sgPick(fx,fy){const{E,WY0,WY1,IY,FW,FH,K,SY0,SY1}=SG;
 if(fy>=WY0-E-2&&fy<WY1-2&&fx>14&&fx<FW-14)return[Math.max(16,Math.min(FW-16,fx)),116,1];
 if(fy<WY0-E-2){let y=Math.min(IY-3,Math.max(10,fy));if(fx>K.x0-6&&fx<K.x1+6&&y<K.y1+6)y=K.y1+6;return[Math.max(8,Math.min(FW-8,fx)),y,0]}
 let x=Math.max(8,Math.min(FW-8,fx)),y=Math.max(WY1+3,Math.min(FH-8,fy));if(y>SY0-3&&y<SY1+3&&!sgCross(SG.SC,x))y=y<(SY0+SY1)/2?SY0-4:SY1+4;return[x,y,0]}
// ---------- 주사위 ----------
function sgThrow(s){if(s.roll||s.throws<=0||s.phase=='battle'||s.phase=='end')return;s.throws--;s.roll={t:0,res:[...Array(s.dice)].map(()=>1+Math.floor(Math.random()*6))};sfx('rattle')}
function sgRollDone(s){const r=s.roll.res;s.roll=null;s.last=r;const cnt={};r.forEach(v=>cnt[v]=(cnt[v]||0)+1);
 for(const k in cnt){const f=+k,c=cnt[k];if(c>=2){const h=sgHero(s,f,c>=3?'S':Math.random()<.55?'B':'A');if(h){const p=sgSpot(s,f);sgAddSq(s,'p',f,h,p[0],p[1],p[2]);s.msg=(c>=3?'트리플! ':'페어! ')+h.name+' 합류';s.msgT=2.4;sfx('reveal');continue}}
  for(let i=0;i<c;i++){const p=sgSpot(s,f);sgAddSq(s,'p',f,null,p[0],p[1],p[2])}}sfx('pop')}
function sgHero(s,f,tier){const L=window.HLIST||[];const ok=h=>h.f==f&&!s.used.has(h.name),yr=h=>h.y0<=215&&h.y1>=215;
 let c=L.filter(h=>ok(h)&&/W/.test(h.tags)&&yr(h)&&h.tier==tier);if(!c.length)c=L.filter(h=>ok(h)&&/W/.test(h.tags)&&yr(h));
 if(!c.length)c=L.filter(h=>ok(h)&&/W/.test(h.tags));if(!c.length)c=L.filter(ok);if(!c.length)return null;const h=c[Math.floor(Math.random()*c.length)];return{name:h.name,tier:h.tier}}
// ---------- 웨이브 ----------
function sgStart(s){if(s.phase=='battle'||s.phase=='end')return;if(!s.sq.some(q=>q.side=='p'&&q.figs.some(g=>!g.dead)))return;
 const W=SGW[s.w];s.phase='battle';s.wt=0;s.sel=null;s.pend=W.l.map(([f,role,dl,hn,rt])=>({f,role,dl:dl*1.4,hn,rt,em:W.em*SGK}));s.banner={t:0,s:W.boss?'최종 웨이브 · 손권 본대':'웨이브 '+(s.w+1)+' / '+SGW.length};sfx(W.boss?'charge':'drum');sfx('horn')}
function sgSpawn(s,o){const RT=SG.ROUTE[o.rt||'S'],x=RT.sp[0]+(Math.random()-.5)*16,y=RT.sp[1]+(Math.random()-.5)*10;
 const q={id:++s.id,side:'e',f:o.f,hero:null,role:o.role,rt:o.rt,figs:[],lad:0,ladT:0,carry:o.role=='ladder',st:'hold',pan:0};
 if(o.role=='ram'){const hp=900*o.em,g=sgFigNew(q,x,y,0,{hp,dmg:110*o.em});g.ram=1;g.cd=2;q.figs.push(g);s.fig.push(g);s.sq.push(q);g.route=RT.w.map(w=>sgP(w[0],w[1]));return}
 const hero=o.hn&&!s.used.has(o.hn)?{name:o.hn,tier:((window.HLIST||[]).find(h=>h.name==o.hn)||{}).tier||'A'}:null;q.hero=hero;q.boss=o.hn=='손권';
 if(q.carry){const lo=o.rt=='W'?[24,80]:o.rt=='E'?[290,456]:[150,210];q.lx=Math.round(lo[0]+Math.random()*(lo[1]-lo[0]))}
 if(hero){s.used.add(hero.name);s.fl.push({x:Math.max(40,Math.min(440,x)),y:SG.FH-24,s:hero.name+' 출진!',c:'#ff8a6a',t:0})}
 const n=hero?1:o.f,st=sgStat(o.f,'e',hero,o.em*(q.boss?1.5:1));
 for(let i=0;i<n;i++){const of=sgOff(n,i,0),g=sgFigNew(q,x+of[0],y+of[1],0,st);g.route=RT.w.map(w=>sgP(w[0]+of[0]*.4,w[1]+of[1]*.4));q.figs.push(g)}
 s.sq.push(q);s.fig.push(...q.figs)}
// ---------- 전투 ----------
function sgHurt(s,a,v,mult){if(v.dead)return 0;let d=a.dmg*mult*(.88+Math.random()*.24)*(a.q.pan>0?.7:1);
 if(!v.ram&&a.q.f&&v.q.f){if(BEATS[a.q.f]==v.q.f)d*=1.5;else if(BEATS[v.q.f]==a.q.f)d*=.7;d*=(1-(DEFB[v.q.f]||0))/(v.q.side=='p'?1+.1*(save.up.def[v.q.f]|0):1)}
 if(v.q.pan>0)d*=1.2;v.hp-=d;v.fl=.14;v.hitBy=a;
 if(v.hp<=0){v.dead=1;v.hp=0;if(v.ram){s.fx.push({k:'boom',x:v.x,y:v.y,t:0});sfx('boom');s.fl.push({x:v.x,y:v.y-20,s:'충차 격파!',c:'#ffe070',t:0})}else if(Math.random()<.3)sfx('die')}return d}
const sgRanged=f=>f==4||f==6;
function sgNear(s,g,pred,max){let b=null,bd=max;for(const v of s.fig){if(v.dead||v.q.side==g.q.side||v.hid||!pred(v))continue;const d=sgD(g,v);if(d<bd){bd=d;b=v}}return b}
function sgMove(s,g,tx,ty,dt){const dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy);if(d<1.2){g.mv=0;return true}
 let sp=(g.ram?9:TYPES[g.q.f].sp*.62)*(g.q.hero?1.05:1)*(g.q.carry&&g.q.side=='e'?.8:1)*(g.q.pan>0?.5:1);
 if(g.lvl==0&&g.y>SG.MY0-1&&g.y<SG.MY1+1&&!sgCross(SG.MC,g.x))sp*=.35;if(g.lvl==0&&sgInF(g.x,g.y))sp*=.75;if(g.lvl==0&&g.y>SG.SY0-1&&g.y<SG.SY1+1&&Math.abs(g.x-70)<14)sp*=.6;
 const st=Math.min(d,sp*dt);g.x+=dx/d*st;g.y+=dy/d*st;g.mvD+=st;if(Math.abs(dx)>.3)g.face=dx>0?1:-1;g.mv=1;return d<=sp*dt+1.2}
function sgFollow(s,g,dt){if(!g.path.length)return false;const w=g.path[0];if(sgMove(s,g,w.x,w.y,dt)){g.lvl=w.lvl;g.path.shift()}return true}
function sgShoot(s,a,v,mult){const E=SG.E,y0=a.y-(a.lvl?E:0)-10,y1=v.y-(v.lvl?E:0)-8;s.pj.push({x0:a.x,y0,x1:v.x,y1,t:0,T:Math.max(.18,sgD(a,v)/260),a,v,mult,f:a.q.f});sfx('arrow')}
// 매복 발동: 기습 2배 + 주변 적 혼란
function sgSpring(s,q){if(q.st!='amb')return;q.st=sgRanged(q.f)?'hold':'charge';for(const g of q.figs)if(!g.dead){g.amb=1;g.hid=0}
 const al=q.figs.filter(g=>!g.dead);const cx=al.reduce((a,g)=>a+g.x,0)/al.length,cy=al.reduce((a,g)=>a+g.y,0)/al.length;
 for(const e of s.sq)if(e.side=='e'&&e.figs.some(g=>!g.dead&&Math.hypot(g.x-cx,g.y-cy)<70))e.pan=3.5;
 s.fl.push({x:cx,y:cy-26,s:'매복!',c:'#9aff8a',t:0});sfx('charge')}
function sgStep(s,dt){if(s.phase!='battle')return;const{WY1,IY,KF}=SG;s.wt+=dt;
 for(let i=s.pend.length-1;i>=0;i--)if(s.wt>=s.pend[i].dl){sgSpawn(s,s.pend[i]);s.pend.splice(i,1)}
 for(const q of s.sq){if(q.pan>0)q.pan-=dt;
  if(q.side=='p'){const al=q.figs.filter(g=>!g.dead);const hid=q.st=='amb'&&al.length&&al.every(g=>sgInF(g.x,g.y)&&!g.path.length&&g.lvl==0);for(const g of al)g.hid=hid?1:0;
   if(hid&&s.fig.some(e=>!e.dead&&e.q.side=='e'&&al.some(g=>sgD(g,e)<(sgRanged(q.f)?60:34))))sgSpring(s,q)}
  else if(q.carry&&!q.lad&&q.figs.filter(g=>!g.dead).length<Math.min(2,q.f)){q.carry=false;q.role='gate';const g=q.figs.find(g=>!g.dead);if(g)s.fl.push({x:g.x,y:g.y-20,s:'사다리 저지!',c:'#ffe070',t:0})}}
 for(const g of s.fig){if(g.dead)continue;g.fl=Math.max(0,g.fl-dt);g.atkA=Math.max(0,g.atkA-dt);g.cd-=dt;g.mv=0;g.ox_=g.x;g.oy_=g.y;const q=g.q,f=q.f;
  if(g.climb>0){g.climb-=dt;if(g.climb<=0){g.lvl=1;g.y=116}continue}
  if(g.ram){if(g.route&&g.route.length){if(sgMove(s,g,g.route[0].x,g.route[0].y,dt))g.route.shift();continue}const G=s.gates[0];if(G.hp>0){if(sgMove(s,g,G.x,WY1+9,dt)&&g.cd<=0){g.cd=2.2;G.hp-=g.dmg;G.hit=.3;g.atkA=.4;s.fx.push({k:'dust',x:G.x,y:WY1,t:0});sfx('thud')}}continue}
  const t=TYPES[f],rg=sgRanged(f),reach=(t.reach||8)*.7+5,iv=t.iv;
  if(q.side=='p'){
   if(g.hid)continue;
   const amb=g.amb?2:1;
   if(rg){const hb=g.lvl||sgOnHill(g.x,g.y),R=t.range*.72*(hb?1.3:1);const v=sgNear(s,g,()=>true,R);if(v&&!g.path.length){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.5;sgShoot(s,g,v,(hb?1.15:1)*amb);g.amb=0}continue}sgFollow(s,g,dt);continue}
   const v=sgNear(s,g,v=>v.lvl==g.lvl&&!v.climb,reach);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.42;let m=amb;if(g.mvD>28){m*=f==1?2:1.5;if(!g.amb&&Math.random()<.5)s.fl.push({x:g.x,y:g.y-22,s:'돌격!',c:'#ffd070',t:0})}g.mvD=0;g.amb=0;sgHurt(s,g,v,m);if(Math.random()<.25)sfx('clash')}continue}
   if(g.path.length){sgFollow(s,g,dt);continue}
   const home={x:q.px+(g.hx||0),y:q.py+(g.hy||0)},rad=q.st=='charge'?110:40,lea=q.st=='charge'?1e9:48;
   const hb=g.hitBy&&!g.hitBy.dead&&g.hitBy.lvl==g.lvl&&sgR(g.hitBy.x,g.hitBy.y,0)==sgR(g.x,g.y,g.lvl)&&sgD(g,g.hitBy)<100?g.hitBy:null;const c=hb||sgNear(s,g,v=>v.lvl==g.lvl&&!v.climb&&sgR(v.x,v.y,v.lvl)==sgR(g.x,g.y,g.lvl)&&Math.hypot(v.x-home.x,v.y-home.y)<lea,rad);
   if(c){sgMove(s,g,c.x,c.y,dt);if(q.st=='charge'&&g===q.figs.find(x=>!x.dead)){q.px=g.x-(g.hx||0);q.py=g.y-(g.hy||0)}}else if(Math.hypot(g.x-home.x,g.y-home.y)>2)sgMove(s,g,home.x,home.y,dt);else g.mvD=0;continue}
  // 적
  if(rg){const v=sgNear(s,g,()=>true,t.range*.72);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv*1.1;g.atkA=.5;sgShoot(s,g,v,v.lvl?.55:sgInF(v.x,v.y)?.7:1)}continue}}
  else{const v=sgNear(s,g,v=>v.lvl==g.lvl,reach);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.42;sgHurt(s,g,v,1);if(Math.random()<.2)sfx('clash')}continue}}
  if(g.path.length){sgFollow(s,g,dt);continue}
  const reg=sgR(g.x,g.y,g.lvl);
  if(reg=='wall'){const c=sgNear(s,g,v=>v.lvl==1,90);if(c){sgMove(s,g,c.x,c.y,dt);continue}const x=SG.STR.reduce((a,b)=>Math.abs(b-g.x)<Math.abs(a-g.x)?b:a);g.path=[sgP(x,116,1),sgP(x,IY-4)];continue}
  if(reg=='in'||reg=='gate'&&g.y<WY1-6){const c=sgNear(s,g,v=>v.lvl==0&&sgR(v.x,v.y,0)=='in',50);if(c&&!rg){sgMove(s,g,c.x,c.y,dt);continue}
   const kx=KF[0]+((g.ph*13)%40-20);if(sgMove(s,g,kx,KF[1],dt)&&g.cd<=0){g.cd=iv;g.atkA=.42;s.keep.hp-=g.dmg*.6;s.keep.hit=.25}continue}
  // 성 밖: 길 따라 진군, 가까운(보이는) 아군과 교전
  const ag=q.carry?24:44,c=!rg&&sgNear(s,g,v=>v.lvl==0&&v.y>WY1,g.hitBy&&!g.hitBy.dead?60:ag);if(c){sgMove(s,g,c.x,c.y,dt);continue}
  if(g.route&&g.route.length){if(sgMove(s,g,g.route[0].x,g.route[0].y,dt))g.route.shift();continue}
  if(rg){sgMove(s,g,g.x,WY1+(s.wt>120?26:58)+(g.ph*7)%30,dt);continue}
  const down=s.gates.find(G=>G.hp<=0);if(down){g.path=[...sgOutPath(g,sgP(down.x,WY1+4)),sgP(down.x,IY-6)];continue}
  if(q.role=='ladder'){const lx=q.lx+((g.ph*5)%10-5);if(sgMove(s,g,lx,WY1+3,dt)){if(!q.lad){q.ladT+=dt;if(q.ladT>2.6){q.lad=1;q.carry=false;sfx('thud')}}else if(!s.fig.some(o=>!o.dead&&o.climb>0&&o.q===q)){g.climb=1.4;g.x=q.lx}}continue}
  const G=q.rt=='W'?s.gates[1]:s.gates[0],gx=G.x+((g.ph*9)%(G.hw*2)-G.hw);if(sgMove(s,g,gx,WY1+5,dt)&&g.cd<=0){g.cd=iv*1.3;g.atkA=.42;G.hp-=g.dmg;G.hit=.2}}
 // 겹침·지형 제한
 const A=s.fig.filter(g=>!g.dead&&!g.climb);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.lvl!=b.lvl)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R=a.ram||b.ram?12:6;if(d2>0&&d2<R*R){const d=Math.sqrt(d2),p=(R-d)/2/d;if(!a.ram){a.x-=dx*p;a.y-=dy*p}if(!b.ram){b.x+=dx*p;b.y+=dy*p}}}
 for(const g of A){if(g.lvl==1){g.y=Math.max(112,Math.min(120,g.y));g.x=Math.max(16,Math.min(SG.FW-16,g.x));continue}g.x=Math.max(4,Math.min(SG.FW-4,g.x));
  if(g.y<SG.IY&&g.x>SG.K.x0-4&&g.x<SG.K.x1+4&&g.y<SG.K.y1+4)g.y=SG.K.y1+4;
  const gi=SG.GATES.findIndex(G=>Math.abs(g.x-G.x)<G.hw),open=gi>=0&&(g.q.side=='p'||s.gates[gi].hp<=0);
  if(g.y>SG.IY&&g.y<SG.WY1+2){if(!open)g.y=g.y<(SG.IY+SG.WY1)/2?SG.IY:SG.WY1+2;else{const G=SG.GATES[gi];g.x=G.x+Math.max(-G.hw+2,Math.min(G.hw-2,g.x-G.x))}}
  if(g.y>SG.SY0-1&&g.y<SG.SY1+1&&!sgCross(SG.SC,g.x)){const c=SG.SC.reduce((a,b)=>Math.abs(b[0]-g.x)<Math.abs(a[0]-g.x)?b:a);if(Math.abs(g.x-c[0])<c[1]+12)g.x=c[0]+Math.sign(g.x-c[0])*(c[1]-2);else if(!(g.oy_>SG.SY0-1&&g.oy_<SG.SY1+1)){g.x=g.ox_;g.y=g.oy_}else g.y=g.y<(SG.SY0+SG.SY1)/2?SG.SY0-1:SG.SY1+1}}
 for(let i=s.pj.length-1;i>=0;i--){const p=s.pj[i];p.t+=dt;if(p.t>=p.T){if(!p.v.dead)sgHurt(s,p.a,p.v,p.mult);s.pj.splice(i,1)}}
 for(const G of s.gates)if(G.hp<=0&&!G.down){G.down=1;G.hp=0;s.fx.push({k:'boom',x:G.x,y:WY1-4,t:0});sfx('boom');s.fl.push({x:G.x,y:WY1-30,s:G.n+' 돌파!',c:'#ff6a4a',t:0})}
 const pa=s.fig.some(g=>!g.dead&&g.q.side=='p'),ea=s.fig.some(g=>!g.dead&&g.q.side=='e')||s.pend.length;
 if(s.keep.hp<=0||!pa)sgEnd(s,0);else if(!ea){s.w++;if(s.w>=SGW.length)sgEnd(s,1);else{s.phase='inter';s.throws+=1;for(const g of s.fig)if(!g.dead&&g.q.side=='p')g.hp=Math.min(g.max,g.hp+g.max*.3);
  s.fig=s.fig.filter(g=>!g.dead);s.sq=s.sq.filter(q=>q.figs.some(g=>!g.dead));for(const q of s.sq){q.figs=q.figs.filter(g=>!g.dead);q.figs.forEach((g,i)=>{const o=sgOff(q.figs.length,i,q.pl);g.hx=o[0];g.hy=o[1]})}s.pj=[];s.msg='방어 성공! 체력 30% 회복 · 던지기 +1 · 다음 적 진로를 보고 재배치';s.msgT=4;sfx('win')}}}
function sgEnd(s,win){if(s.phase=='end')return;s.phase='end';s.win=win;s.sel=null;const r=s.rec,h=r.hefei=r.hefei||{clr:0,best:0};h.best=Math.max(h.best,win?SGW.length:s.w);
 let m=0;if(win){m=h.clr?1:3;h.clr++;save.merit=(save.merit|0)+m;persist()}sgSave(r);s.reward=m;sfx(win?'win':'die')}
// ---------- 명령 ----------
function sgCmd(s,k){const q=s.sel;if(!q)return;const al=q.figs.filter(g=>!g.dead);if(!al.length)return;
 if(k=='amb'){if(!sgInF(q.px,q.py)||q.pl){s.msg='매복은 숲에서만 · 먼저 숲으로 이동';s.msgT=2.5;sfx('tick',2);return}q.st='amb';s.msg='매복: 적이 가까이 오면 기습 (첫 공격 2배 · 주변 적 혼란)';s.msgT=2.5}
 else if(k=='charge'){q.st='charge';s.msg='돌격: 넓은 범위의 적을 쫓아가 싸움';s.msgT=2}
 else if(k=='hold'){q.st='hold';s.msg='수비: 제자리를 지키며 가까운 적만 상대';s.msgT=2}
 else if(k=='back'){const p=sgSpot(s,q.f);q.st='hold';sgOrder(s,q,p[0],p[1],p[2],s.phase!='battle');s.msg='후퇴: 성 안으로';s.msgT=2}
 sfx('pop')}
// ---------- 입력 ----------
function sgLay(){const top=PORT?44:28,bot=PORT?92:44,av=VH-top-bot,s=Math.min(VW/SG.FW,av/SG.FH);return{s,ox:Math.round((VW-SG.FW*s)/2),oy:Math.round(top+(av-SG.FH*s)/2),top,bot}}
function sgSqAt(s,fx,fy){let b=null,bd=16;for(const q of s.sq){if(q.side!='p')continue;for(const g of q.figs){if(g.dead)continue;const d=Math.hypot(g.x-fx,g.y-(g.lvl?SG.E:0)-7-fy);if(d<bd){bd=d;b=q}}}return b}
function sgPtr(k,x,y){const s=ui.siege;if(!s)return;ac();const L=s.L||sgLay();
 if(k=='d'){for(const b of s.btns)if(x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3]){if(b[5]!==false)b[4]();return}
  if(s.phase=='end')return;const fx=(x-L.ox)/L.s,fy=(y-L.oy)/L.s;if(fx<0||fy<0||fx>SG.FW||fy>SG.FH)return;const q=sgSqAt(s,fx,fy);
  if(q){s.drag={q,x0:fx,y0:fy,x:fx,y:fy,mv:0,was:s.sel===q};s.sel=q;sfx('tick',4);return}
  if(s.sel){const p=sgPick(fx,fy);sgOrder(s,s.sel,p[0],p[1],p[2],s.phase!='battle');sfx('pop')}return}
 const fx=(x-L.ox)/L.s,fy=(y-L.oy)/L.s;
 if(k=='m'&&s.drag){s.drag.x=fx;s.drag.y=fy;if(Math.hypot(fx-s.drag.x0,fy-s.drag.y0)>6)s.drag.mv=1;return}
 if(k=='u'&&s.drag){const d=s.drag;s.drag=null;if(!d.mv){if(d.was)s.sel=null;return}const p=sgPick(fx,fy);sgOrder(s,d.q,p[0],p[1],p[2],s.phase!='battle');sfx('pop')}}
// ---------- 그리기 ----------
function sgFig(s,g,L,t){const sc=L.s,q=g.q,E=SG.E;let el=g.lvl?E:0;if(g.climb>0)el=E*(1-g.climb/1.4);
 const X=Math.round(L.ox+g.x*sc),Y=Math.round(L.oy+(g.y-el)*sc);
 if(g.ram){ctx.save();ctx.translate(X,Y);const w=Math.round(22*sc),h=Math.round(16*sc);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-w/2,-2,w,4);
  ctx.fillStyle=g.fl>0?'#fff':'#6a4424';ctx.fillRect(-w/2,-h,w,h-2);ctx.fillStyle='#4a2c14';for(let i=0;i<3;i++)ctx.fillRect(Math.round(-w/2+i*w/3),-h,1,h-2);
  ctx.fillStyle='#8a3a24';ctx.beginPath();ctx.moveTo(-w/2-3,-h);ctx.lineTo(0,-h-8*sc);ctx.lineTo(w/2+3,-h);ctx.fill();ctx.fillStyle='#2a1a0e';ctx.fillRect(-w/2,-3,4,4);ctx.fillRect(w/2-4,-3,4,4);ctx.restore();
  sgBar(X-10,Y-h-12*sc,20,g.hp/g.max,'#e05030');return}
 const S=q.hero?heroSprite(q.f,q.hero.name):spTier(q.side=='p'?q.ev||0:0)[q.f];if(window.lookSprite)for(const kk in S.v)if(kk!='w')lookSprite(S.v[kk]);
 const A=S.a;let nm='idle';if(g.atkA>0)nm='atk';else if(g.mv||g.climb>0)nm=(q.f==1&&A.gal&&q.hero)?'gal':'walk';
 const fl=A[nm]&&A[nm].length?A[nm]:A.idle,n=fl.length,i=nm=='atk'?Math.min(n-1,Math.floor((1-Math.min(1,g.atkA/(sgRanged(q.f)?.5:.42)))*n)):Math.floor(t*(nm=='idle'?3:8)+g.ph)%n;
 const fr=fl[i],v=g.fl>0?'w':q.hero?'h':q.side,k=PORT?1.1:1;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(X,Y,(q.hero?8:5)*k,2*k,0,0,7);ctx.fill();
 if(q.hero){ctx.strokeStyle=q.side=='p'?'rgba(90,170,255,.8)':'rgba(255,80,60,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,9*k,3*k,0,0,7);ctx.stroke()}
 if(s.sel===q){ctx.strokeStyle='#ffe070';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X,Y,7*k,2.6*k,0,0,7);ctx.stroke()}
 ctx.save();if(g.hid)ctx.globalAlpha=.45;else if(q.pan>0&&Math.floor(t*8)%2)ctx.globalAlpha=.8;ctx.translate(X+(g.atkA>0&&!sgRanged(q.f)?g.face*2:0),Y);if(g.face<0)ctx.scale(-1,1);
 ctx.drawImage(S.v[v]||S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*k,-fr[5]*k,fr[2]*k,fr[3]*k);ctx.restore();
 if(q.side=='e'&&q.carry&&g===q.figs.find(x=>!x.dead)){ctx.fillStyle='#8a6230';ctx.fillRect(X-9,Y-24,18,2);ctx.fillRect(X-9,Y-20,18,2);for(let j=-8;j<9;j+=4)ctx.fillRect(X+j,Y-24,1,6)}}
function sgBar(x,y,w,f,c){x=Math.round(x);y=Math.round(y);ctx.fillStyle='#14100c';ctx.fillRect(x-1,y-1,w+2,5);ctx.fillStyle='#3a2a20';ctx.fillRect(x,y,w,3);ctx.fillStyle=c;ctx.fillRect(x,y,Math.round(w*Math.max(0,Math.min(1,f))),3)}
function sgBtn(s,x,y,w,h,lab,on,fn,pri,act){rbox(x,y,w,h,8,act?'#4a3a18':on?(pri?'#40301a':'#2a1f17'):'#221a14',act?'#ffe070':on?(pri?'#ecb840':'#8a6a48'):'#4a3c2c',(pri||act)&&on?2:1.5);tx(lab,x+w/2,y+h/2-5,on?'#fff4d8':'#7a6a58','center',1,0);s.btns.push([x,y,w,h,fn,on])}
function sgDash(pts,col){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.lineDashOffset=-performance.now()/60;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.restore()}
function drawSiege(dt){const s=ui.siege;if(!s)return;bigOff=1;try{drawSiege0(s,dt)}finally{bigOff=0}}
function drawSiege0(s,dt){const t=s.t+=dt,L=s.L=sgLay(),{E,WY1}=SG,sc=L.s;s.btns=[];
 if(s.roll){s.roll.t+=dt;if(s.roll.t>.75)sgRollDone(s)}
 if(s.phase=='battle'){let n=Math.min(60,Math.round(dt*60*s.spd));for(let i=0;i<n&&s.phase=='battle';i++)sgStep(s,1/60)}
 if(s.sel&&!s.sel.figs.some(g=>!g.dead))s.sel=null;
 ctx.fillStyle='#0e1518';ctx.fillRect(0,0,VW,VH);if(!s.bg){const o=THM.on;THM.on=false;s.bg=sgBg();THM.on=o}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(s.bg,L.ox,L.oy,SG.FW*sc,SG.FH*sc);
 const FX_=x=>L.ox+x*sc,FY_=y=>L.oy+y*sc;
 for(const G of s.gates){const gx=FX_(G.x-G.hw),gy=FY_(WY1-E),gw=G.hw*2*sc,gh=E*sc,f=G.hp/G.max;
  if(G.hp>0){ctx.fillStyle=G.hit>0?'#c88a50':'#6a3c1c';ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle='#3a200c';ctx.fillRect(gx+gw/2-1,gy,2,gh);ctx.fillStyle='#c8a040';for(let i=0;i<3;i++)for(let j=0;j<2;j++)ctx.fillRect(gx+gw*(.2+.3*i)-1,gy+gh*(.3+.4*j),2,2);
   if(f<.6){ctx.strokeStyle='#1a0c04';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx+gw*.3,gy);ctx.lineTo(gx+gw*.45,gy+gh*.5);ctx.lineTo(gx+gw*.35,gy+gh);if(f<.3){ctx.moveTo(gx+gw*.7,gy+2);ctx.lineTo(gx+gw*.6,gy+gh*.6)}ctx.stroke()}}
  else{ctx.fillStyle='#1a1410';ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle='#5a3a1c';for(let i=0;i<5;i++)ctx.fillRect(gx+((i*37)%gw),gy+gh-3-(i%3)*2,5,2)}
  G.hit=Math.max(0,G.hit-dt);if(s.phase!='prep')sgBar(FX_(G.x)-18,FY_(WY1-E-(G.x==SG.GC?38:20)),36,f,'#e0a040')}
 s.keep.hit=Math.max(0,s.keep.hit-dt);
 // 적 진로 미리 보기(배치·정비 중)
 if(s.phase=='prep'||s.phase=='inter'){const W=SGW[s.w],by={};for(const[f,role,,hn,rt]of W.l)(by[rt]=by[rt]||[]).push(f==0?'충차':hn?hn:role=='ladder'?TYPES[f].n+'(사다리)':TYPES[f].n);
  for(const rt in by){const R=SG.ROUTE[rt],pts=[R.sp,...R.w,rt=='W'?[100,124]:[240,124]].map(p=>[FX_(p[0]),FY_(Math.min(p[1],SG.FH-4))]);sgDash(pts,'rgba(255,90,60,.75)');
   const lab=R.n+': '+by[rt].join(' · '),w=PIX.width(lab,1),lx=Math.max(L.ox+4,Math.min(L.ox+SG.FW*sc-w-8,FX_(R.sp[0])-w/2)),ly=rt=='E'?FY_(R.sp[1])+14:FY_(SG.FH)-18;
   rbox(lx-4,ly-3,w+8,15,5,'rgba(40,12,8,.8)','#c05040',1);tx(lab,lx,ly,'#ffc8b8','left',1,0)}}
 for(const q of s.sq)if(q.side=='e'&&q.role=='ladder'&&q.ladT>0&&q.figs.some(g=>!g.dead)){const x=FX_(q.lx),y0=FY_(WY1+2),y1=FY_(WY1-E-4),p=q.lad?1:q.ladT/2.6;
  ctx.fillStyle='#8a6230';ctx.fillRect(x-4,y0-(y0-y1)*p,2,(y0-y1)*p);ctx.fillRect(x+3,y0-(y0-y1)*p,2,(y0-y1)*p);for(let yy=y0-3;yy>y0-(y0-y1)*p;yy-=4)ctx.fillRect(x-3,yy,7,1)}
 for(const q of s.sq){if(q.side!='p'||!q.mk)continue;q.mk.t-=dt;if(q.mk.t<=0){q.mk=null;continue}const X=FX_(q.mk.x),Y=FY_(q.mk.y-(q.mk.l?E:0));ctx.globalAlpha=Math.min(1,q.mk.t);ctx.strokeStyle='#ffe070';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X,Y,8,3,0,0,7);ctx.stroke();ctx.fillStyle='#ffe070';ctx.fillRect(X,Y-14,1,14);ctx.fillRect(X+1,Y-14,6,4);ctx.globalAlpha=1}
 if(s.sel){const g=s.sel.figs.find(g=>!g.dead&&g.path.length);if(g)sgDash([[FX_(g.x),FY_(g.y-(g.lvl?E:0))],...g.path.map(p=>[FX_(p.x),FY_(p.y-(p.lvl?E:0))])],'rgba(255,224,112,.6)')}
 const D=s.fig.filter(g=>!g.dead).sort((a,b)=>(a.y-(a.lvl?E:0))-(b.y-(b.lvl?E:0)));for(const g of D)sgFig(s,g,L,t);
 for(const q of s.sq){const al=q.figs.filter(g=>!g.dead);if(!al.length||q.role=='ram')continue;let hp=0,mx=0,x=0,y=1e9;for(const g of q.figs){hp+=Math.max(0,g.hp);mx+=g.max}for(const g of al){x+=g.x;y=Math.min(y,g.y-(g.lvl?E:0))}x/=al.length;
  const X=Math.round(FX_(x)),Y=Math.round(FY_(y))-(q.hero?34:24);
  if(q.side=='p'){sgBar(X-10,Y,20,hp/mx,'#58c868');if(q.st!='hold'){ctx.fillStyle=q.st=='amb'?'#7ad86a':'#ff9a5a';ctx.fillRect(X+12,Y-2,6,6);ctx.fillStyle='#14100c';ctx.fillRect(X+14,Y,2,2)}
   if(q.hero)tx(q.hero.name,X,Y-12,'#cfe8ff','center',1,1)}
  else{if(hp<mx*.999||q.hero)sgBar(X-10,Y,20,hp/mx,'#e05030');if(q.hero)tx(q.hero.name,X,Y-12,'#ffb0a0','center',1,1);if(q.pan>0)tx('혼란',X,Y-(q.hero?24:12),'#ffe070','center',1,1)}}
 for(const p of s.pj){const k=p.t/p.T,arc=p.f==6?18:5,x=p.x0+(p.x1-p.x0)*k,y=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*arc,ang=Math.atan2(p.y1-p.y0-Math.cos(k*Math.PI)*arc*Math.PI,p.x1-p.x0);
  ctx.save();ctx.translate(FX_(x),FY_(y));ctx.rotate(ang);ctx.fillStyle=p.a.q.side=='p'?'#f0e0b0':'#3a2a1a';ctx.fillRect(-4,0,7,1);ctx.fillStyle='#c8c8c8';ctx.fillRect(3,0,1,1);ctx.restore()}
 for(let i=s.fx.length-1;i>=0;i--){const e=s.fx[i];e.t+=dt;const T=e.k=='boom'?.7:.45;if(e.t>T){s.fx.splice(i,1);continue}const X=FX_(e.x),Y=FY_(e.y),k=e.t/T;
  ctx.globalAlpha=1-k;ctx.fillStyle=e.k=='boom'?'#ffb040':'#c8b898';for(let j=0;j<8;j++){const a=j*.785+e.x,r=(e.k=='boom'?18:10)*k*sc;ctx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.6-6*k),3,3)}ctx.globalAlpha=1}
 if(s.drag&&s.drag.mv){const q=s.drag.q,al=q.figs.filter(g=>!g.dead);if(al.length){let x=0,y=0;for(const g of al){x+=g.x;y+=g.y-(g.lvl?E:0)}x/=al.length;y/=al.length;const p=sgPick(s.drag.x,s.drag.y),X0=FX_(x),Y0=FY_(y),X1=FX_(p[0]),Y1=FY_(p[1]-(p[2]?E:0));
  sgDash([[X0,Y0],[X1,Y1]],'rgba(255,224,112,.95)');const a=Math.atan2(Y1-Y0,X1-X0);ctx.fillStyle='#ffe070';ctx.beginPath();ctx.moveTo(X1,Y1);ctx.lineTo(X1-9*Math.cos(a-.5),Y1-9*Math.sin(a-.5));ctx.lineTo(X1-9*Math.cos(a+.5),Y1-9*Math.sin(a+.5));ctx.fill();
  tx(p[2]?'성벽 위':p[1]<SG.IY?'성 안':sgInF(p[0],p[1])?'숲 (매복 가능)':sgOnHill(p[0],p[1])?'언덕 (사거리↑)':'성 밖',X1,Y1+6,'#ffe070','center',1,1)}}
 for(let i=s.fl.length-1;i>=0;i--){const f=s.fl[i];f.t+=dt;if(f.t>2){s.fl.splice(i,1);continue}tx(f.s,FX_(f.x),FY_(f.y)-f.t*10,f.c,'center',1,1)}
 // 상단
 ctx.fillStyle='rgba(14,21,24,.92)';ctx.fillRect(0,0,VW,L.top);
 sgBtn(s,6,4,58,L.top-8,'나가기',true,()=>{ui.siege=null;ui.lobby={t:0};sfx('pop')});
 const wl=s.phase=='prep'?'배치':s.phase=='end'?(s.win?'승리':'패배'):s.phase=='inter'?'정비 (다음 '+(s.w+1)+'/'+SGW.length+')':'웨이브 '+(s.w+1)+'/'+SGW.length;
 tx('합비 수성전 · '+wl+(PORT?' (가로 화면 권장)':''),72,PORT?6:9,'#ffd040','left',1,1);
 {let bx=PORT?72:VW-330;const by=PORT?26:9;for(const G of s.gates){tx(G.n,bx,by,'#e8cf98','left',1,1);sgBar(bx+28,by+2,50,G.hp/G.max,'#e0a040');bx+=86}tx('본진',bx,by,'#e8cf98','left',1,1);sgBar(bx+28,by+2,50,s.keep.hp/s.keep.max,s.keep.hit>0?'#fff':'#e05030');tx('공훈 '+(save.merit|0),bx+88,by,'#ffe070','left',1,1)}
 // 하단
 const by=VH-L.bot;ctx.fillStyle='rgba(14,21,24,.92)';ctx.fillRect(0,by,VW,L.bot);
 const bh=PORT?36:30,row=PORT?[by+6,by+48]:[by+7,by+7];
 if(s.sel&&s.phase!='end'){const q=s.sel,al=q.figs.filter(g=>!g.dead),nm=(q.hero?q.hero.name+' · ':'')+tnm(q.f,q.ev)+' '+al.length+'기 · '+SGST[q.st];
  tx(nm,8,row[0]+bh/2-5,'#ffe070','left',1,1);const w=62,cmds=[['hold','수비'],['charge','돌격'],['amb','매복'],['back','후퇴']];let x=PORT?8:Math.max(8+PIX.width(nm,1)+12,VW-8-(cmds.length+1)*(w+6));const yy=PORT?row[1]:row[0];
  for(const[k,l]of cmds){sgBtn(s,x,yy,w,bh,l,true,()=>sgCmd(s,k),false,q.st==k);x+=w+6}sgBtn(s,x,yy,w,bh,'닫기',true,()=>{s.sel=null;sfx('tick',3)});
  rbox(VW/2-90,L.oy+SG.FH*sc-22,180,17,6,'rgba(20,14,10,.8)',null);tx('땅을 누르면 그쪽으로 이동',VW/2,L.oy+SG.FH*sc-18,'#ffe070','center',1,0)}
 else{
  {const ds=PORT?28:24,dx=8;for(let i=0;i<s.dice;i++){const v=s.roll?1+Math.floor((t*17+i*3)%6):s.last?s.last[i]:0,X=dx+i*(ds+5),Y=row[0]+(bh-ds)/2;rbox(X,Y,ds,ds,5,'#f4ead0','#8a6a48',1.5);
   if(v){const P={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]}[v];ctx.fillStyle=v==1?'#c02a20':'#2a1a10';for(const[a,b]of P)ctx.fillRect(Math.round(X+a*ds-2),Math.round(Y+b*ds-2),4,4)}}}
  const x0=8+s.dice*(PORT?33:29)+6;
  if(s.phase=='prep'||s.phase=='inter'){
   sgBtn(s,x0,row[0],120,bh,'던지기 ('+s.throws+')',s.throws>0&&!s.roll,()=>sgThrow(s),s.throws>0);
   const hasP=s.sq.some(q=>q.side=='p'&&q.figs.some(g=>!g.dead));sgBtn(s,VW-138,row[1],130,bh,s.phase=='prep'?'전투 시작':'다음 웨이브',hasP&&!s.roll,()=>sgStart(s),true);
   tx('부대 선택 → 땅을 눌러 배치 · 빨간 점선 = 적 진로',PORT?VW/2:x0+132,PORT?row[1]+bh/2-5:row[0]+bh/2-5,'#cdb98f',PORT?'center':'left',1,0)}
  else if(s.phase=='battle'){
   sgBtn(s,VW-74,row[0],66,bh,'x'+s.spd,true,()=>{s.spd=s.spd>=3?1:s.spd+1;sfx('tick',3)});
   tx('부대를 눌러 명령 · 땅을 누르면 걸어서 이동',PORT?VW/2:x0+4,PORT?row[1]+bh/2-5:row[0]+bh/2-5,'#cdb98f',PORT?'center':'left',1,0)}}
 if(s.msgT>0){s.msgT-=dt;const w=PIX.width(s.msg,1)+16;rbox(VW/2-w/2,L.oy+4,w,17,6,'rgba(20,14,10,.8)',null);tx(s.msg,VW/2,L.oy+8,'#ffe070','center',1,0)}
 if(s.banner){const b=s.banner;b.t+=dt;if(b.t>2)s.banner=null;else{const a=Math.min(1,b.t*4,(2-b.t)*3);ctx.globalAlpha=a;rbox(VW/2-130,L.oy+sc*60,260,34,10,'rgba(30,20,12,.88)','#ecb840',2);tx(b.s,VW/2,L.oy+sc*60+11,'#ffd040','center',1,0);ctx.globalAlpha=1}}
 if(s.phase=='end'){const w=Math.min(VW-20,300),h=150,x=VW/2-w/2,y=VH/2-h/2;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,VW,VH);rbox(x,y,w,h,12,'#2a1f17',s.win?'#ecb840':'#a05040',2);
  tx(s.win?'합비 사수 성공!':'합비 함락…',VW/2,y+16,s.win?'#ffd040':'#ff9a7a','center',2,1);
  tx(s.win?('손권의 대군을 막아냈습니다 · 공훈 +'+s.reward):('웨이브 '+(s.w+1)+'에서 무너졌습니다'),VW/2,y+50,'#e8cf98','center',1,0);
  tx('최고 기록: 웨이브 '+((s.rec.hefei&&s.rec.hefei.best)||0)+'/'+SGW.length,VW/2,y+68,'#a89878','center',1,0);
  sgBtn(s,x+16,y+h-46,(w-44)/2,32,'다시 하기',true,()=>{ui.siege=sgOpen();sfx('horn')},true);sgBtn(s,x+28+(w-44)/2,y+h-46,(w-44)/2,32,'로비로',true,()=>{ui.siege=null;ui.lobby={t:0};sfx('pop')})}}
window.sgOpenUI=sgOpenUI;window.drawSiege=drawSiege;window.sgPtr=sgPtr;
