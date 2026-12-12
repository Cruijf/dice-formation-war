// siege.js — 수성전(디펜스) 모드 시안 v4: 합비 수성전 · 대군 단일 전투. 스토리와 별도 저장(jjg-siege), 공훈·병사 강화는 공유.
// 넓은 맵(960x600) + 카메라·미니맵 + 시야(안개: 아군 시야 밖 적은 안 보임).
// 적: 아군 병종 상성을 노린 편성의 대군이 진형을 유지하며 진군 → 수비가 약한 성문을 본대가, 다른 성문을 별동대가 노림(양동). 병력 25% 이하면 퇴각.
// 아군: 주사위(모두 던지기) → 병종별 자동 배치(직접 옮기면 그 부대는 자동 배치에서 제외) · 매복(숲)·요격·명령(수비·돌격·매복·후퇴).
'use strict';
const SG={FW:960,FH:600,E:14,WY0:170,WY1:182,IY:154,WT:176,GC:480,MY0:192,MY1:204,SY0:380,SY1:390,STR:[120,330,630,840],K:{x0:438,x1:522,y0:40,y1:74},KF:[480,82],KEY:'jjg-siege',
 GATES:[{x:480,hw:12,n:'남문',hp:2400},{x:200,hw:8,n:'서문',hp:1600},{x:760,hw:8,n:'동문',hp:1600}],SC:[[480,10],[150,14],[820,14]],
 FOR:[[120,330,72],[340,290,54],[640,320,56],[850,420,70],[600,500,60],[230,520,62],[880,250,44],[410,545,42]],HILLS:[[628,236,30],[330,432,32],[770,560,34],[60,450,30]],
 ROUTE:{S:{n:'남쪽 큰길',gi:0,sp:[480,640],w:[[480,520],[480,420],[480,330],[480,214]]},
  W:{n:'서쪽 숲길',gi:1,sp:[-40,470],w:[[100,462],[150,410],[150,350],[190,280],[200,214]]},
  E:{n:'동쪽 여울길',gi:2,sp:[1000,500],w:[[880,484],[820,410],[820,350],[780,280],[760,214]]},
  NE:{n:'북동 샛길',gi:2,sp:[1000,250],w:[[880,252],[800,236],[770,214]]}}};
SG.MC=SG.GATES.map(g=>[g.x,g.hw]);
const SGHK={S:4,A:2.5,B:2};
let SGK=.5,SGN=.85; // 적 능력치 배율, 적 부대 수 배율(밸런스용)
const SGST={hold:'수비',charge:'돌격',amb:'매복'};
function sgLoad(){try{return JSON.parse(localStorage.getItem(SG.KEY))||{}}catch(_){return{}}}
function sgSave(o){try{if(!window.WIPE)localStorage.setItem(SG.KEY,JSON.stringify(o))}catch(_){}}
const sgR=(x,y,l)=>l?'wall':y<=SG.IY+2?'in':y>=SG.WY1?'out':'gate';
const sgD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sgInF=(x,y)=>SG.FOR.some(([cx,cy,r])=>(x-cx)**2+((y-cy)/.8)**2<r*r);
const sgOnHill=(x,y)=>SG.HILLS.some(([cx,cy,r])=>(x-cx)**2+((y-cy)/.7)**2<r*r);
const sgCross=(C,x)=>C.some(([cx,hw])=>Math.abs(x-cx)<hw);
// ---------- 배경(정적, 픽셀은 ImageData로) ----------
function sgHash(x,y){let h=(x*374761393+y*668265263)^0x5bd1e995;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295}
function sgSegD(px,py,w){let b=1e9;for(let i=0;i<w.length-1;i++){const[a0,a1]=w[i],[b0,b1]=w[i+1],dx=b0-a0,dy=b1-a1,L=dx*dx+dy*dy;let t=L?((px-a0)*dx+(py-a1)*dy)/L:0;t=Math.max(0,Math.min(1,t));b=Math.min(b,Math.hypot(px-a0-dx*t,py-a1-dy*t))}return b}
function sgBg(){const{FW,FH,E,WY0,WY1,IY,MY0,MY1,SY0,SY1,K}=SG,c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');
 const im=g.createImageData(FW,FH),D=im.data,HC={};const hx=h=>HC[h]||(HC[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
 const px=(x,y,col)=>{if(x<0||y<0||x>=FW||y>=FH)return;const o=(y*FW+x)*4,v=hx(col);D[o]=v[0];D[o+1]=v[1];D[o+2]=v[2];D[o+3]=255};
 const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const GR=['#4f7a34','#5d8a3c','#6a9744','#78a24c'];
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const n=sgHash(x>>2,y>>2)*.6+sgHash(x,y)*.4;px(x,y,GR[Math.min(3,Math.floor(n*3.2+.4))])}
 // 숲 바닥(짙은 풀)
 for(const[cx,cy,r]of SG.FOR)for(let y=Math.floor(cy-r*.8);y<cy+r*.8;y++)for(let x=cx-r;x<cx+r;x++){const d=Math.hypot(x-cx,(y-cy)/.8)/r;if(d<1&&sgHash(x>>1,y>>1)<1.15-d)px(x,y,sgHash(x,y)<.5?'#3e6a2c':'#466e30')}
 for(const[cx,cy,r]of SG.HILLS)for(let y=Math.floor(cy-r);y<cy+r;y++)for(let x=cx-r-2;x<cx+r+2;x++){const d=Math.hypot(x-cx,(y-cy)/.7);if(d>r)continue;const sh=(y-cy)/(r*.7),n=sgHash(x,y);px(x,y,d>r-2?'#466c2e':sh>.45?(n<.5?'#56823a':'#4e7834'):sh<-.3?(n<.5?'#8ab25a':'#82aa52'):(n<.5?'#78a24c':'#6e9a46'))}
 for(const k in SG.ROUTE){const RT=SG.ROUTE[k],w=[RT.sp,...RT.w,[SG.GATES[RT.gi].x,WY1]],hw=k=='S'?11:8;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of w){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  for(let y=Math.max(WY1,Math.floor(y0-hw-2));y<Math.min(FH,y1+hw+2);y++)for(let x=Math.max(0,Math.floor(x0-hw-2));x<Math.min(FW,x1+hw+2);x++){const d=sgSegD(x,y,w);if(d<hw+1){const n=sgHash(x,y);px(x,y,d>hw-1?(n<.5?'#7a6a40':'#6a8a3c'):n<.15?'#8a6c44':n<.6?'#a08058':'#ae8e64')}}}
 for(let y=SY0-2;y<SY1+2;y++)for(let x=0;x<FW;x++){const e=y<SY0||y>=SY1,n=sgHash(x,y>>1);if(!e&&SG.SC.slice(1).some(([cx,hw])=>Math.abs(x-cx)<hw)){px(x,y,n<.25?'#9aa898':n<.5?'#5a8aa0':'#4a7a94');continue}px(x,y,e?'#3e5a30':((x*3+y)%13==0&&n<.5)?'#8ac0d8':n<.3?'#3a6a8a':'#4a7a98')}
 for(let y=0;y<=IY+8;y++)for(let x=0;x<FW;x++){const n=sgHash(x,y),b=((x>>3)+(y>>3))&1;px(x,y,(y&7)==4&&n<.6?'#9a8462':n<.08?'#8a7656':b?'#a89070':'#b09a78')}
 for(let y=MY0-2;y<MY1+2;y++)for(let x=0;x<FW;x++){const e=y<MY0||y>=MY1;const n=sgHash(x,y>>1);px(x,y,e?'#3e5a30':((x+y*3)%17==0&&n<.5)?'#7ab0cc':n<.3?'#2c5470':'#386682')}
 const top=WY0-E,face=WY1-E;
 for(let y=top;y<face;y++)for(let x=8;x<FW-8;x++){const n=sgHash(x,y);px(x,y,n<.1?'#8e8676':n<.55?'#aaa190':'#b6ad9c')}
 for(let y=face;y<WY1;y++)for(let x=8;x<FW-8;x++){const row=(y-face)>>2,off=(row&1)*4,mort=((y-face)&3)==3||((x+off)&7)==7;const n=sgHash(x,y);px(x,y,mort?'#5e574c':n<.2?'#7a7264':'#8a8274')}
 g.putImageData(im,0,0);
 R(SG.SC[0][0]-11,SY0-3,22,SY1-SY0+6,'#7a5230');for(let x=SG.SC[0][0]-11;x<SG.SC[0][0]+11;x+=3)R(x,SY0-3,1,SY1-SY0+6,'#5a3a20');R(SG.SC[0][0]-11,SY0-4,22,1,'#3e2614');R(SG.SC[0][0]-11,SY1+3,22,1,'#3e2614');
 for(const G of SG.GATES){const w=G.hw*2;R(G.x-G.hw,MY0-3,w,MY1-MY0+6,'#7a5230');for(let y=MY0-3;y<MY1+3;y+=3)R(G.x-G.hw,y,w,1,'#5a3a20');R(G.x-G.hw-1,MY0-3,1,MY1-MY0+6,'#3e2614');R(G.x+G.hw,MY0-3,1,MY1-MY0+6,'#3e2614')}
 // 숲(나무 많이)
 for(const[cx,cy,r]of SG.FOR){const n=Math.round(r*r/38),T=[];for(let i=0;i<n;i++){const a=sgHash(i,cx)*6.28,d=Math.sqrt(sgHash(cx,i))*r*.92,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d*.8);if(SG.ROUTE&&Object.values(SG.ROUTE).some(R0=>sgSegD(x,y,[R0.sp,...R0.w])<9))continue;T.push([x,y,sgHash(x,y)])}T.sort((a,b)=>a[1]-b[1]);
  for(const[x,y,h]of T){const big=h<.3;g.fillStyle='rgba(20,40,16,.35)';g.beginPath();g.ellipse(x+2,y+3,big?9:7,3,0,0,7);g.fill();R(x,y-1,1,3,'#4a3018');
   for(let k=0;k<3;k++){const rr=(big?8:6)-k*1.7;g.fillStyle=(h<.5?['#22421c','#32602a','#4e8236']:['#2a4a22','#3a6a2c','#5a8a3a'])[k];g.beginPath();g.arc(x-k*.6,y-(big?8:6)-k*.8,rr,0,7);g.fill()}}}
 for(const[cx,cy]of SG.HILLS)for(let i=0;i<5;i++)R(cx-12+i*6,cy-4+(i&1)*3,2,1,'#a8c870');
 R(0,WY1,FW,3,'rgba(20,30,10,.35)');R(8,top,FW-16,1,'#6e665a');for(let x=8;x<FW-8;x+=6)R(x,top-2,4,2,'#9a9282');
 for(let x=8;x<FW-8;x+=8){R(x,face-4,5,4,'#a49a8a');R(x,face-4,5,1,'#c4bcac');R(x+5,face-4,3,4,'#6e665a')}R(8,WY1-1,FW-16,1,'#4a443a');
 for(const x of[4,FW-24,320,620]){R(x,top-10,20,WY1-top+10,'#8a8274');R(x,top-10,20,12,'#a8a090');R(x,top-12,20,2,'#6e665a');for(let i=0;i<20;i+=5)R(x+i,top-14,3,2,'#9a9282');R(x+7,top+6,6,8,'#2a2420')}
 for(const sx of SG.STR){for(let i=0;i<8;i++)R(sx-7,top-16+i*2,14,2,i&1?'#9a9282':'#b6ad9c');R(sx-8,top-16,1,16,'#6e665a');R(sx+7,top-16,1,16,'#6e665a')}
 for(const G of SG.GATES){const main=G.x==SG.GC,x0=G.x-G.hw-(main?14:6),x1=G.x+G.hw+(main?14:6);R(x0,top-6,x1-x0,WY1-top+6,'#8a8274');for(let y=face;y<WY1;y+=4)R(x0,y,x1-x0,1,'#6e665a');
  const rh=main?8:5;if(main){R(x0+3,top-20,3,16,'#8a2a20');R(x1-6,top-20,3,16,'#8a2a20');R(G.x-2,top-20,3,16,'#8a2a20')}
  for(let i=0;i<rh;i++){const w=x1-x0+12-i*2;R(G.x-w/2,top-(main?30:14)+i,w,1,i<2?'#1e2c44':i<rh-2?'#2e4466':'#3e5a80')}if(main)R(G.x-9,top-31,18,2,'#c8a040')}
 {const{x0,x1,y0,y1}=K;R(x0,y0+12,x1-x0,y1-y0-10,'#c8b898');for(let y=y0+14;y<y1+2;y+=4)R(x0,y,x1-x0,1,'#a89878');R(x0,y1,x1-x0,3,'#7a6a52');
  for(let i=0;i<14;i++){const w=x1-x0+16-i*2;R((x0+x1)/2-w/2,y0+i,w,1,i<2?'#1e2c44':i<10?'#2e4466':'#3e5a80')}R(x0-8,y0+13,x1-x0+16,1,'#1a2234');
  R((x0+x1)/2-7,y1-12,14,14,'#5a3418');R((x0+x1)/2,y1-12,1,14,'#3a2010');for(const xx of[x0+6,x1-9])R(xx,y0+16,3,y1-y0-14,'#8a2a20');
  for(const bx of[300,620]){R(bx,96,56,26,'#b8a888');for(let i=0;i<8;i++){const w=68-i*2;R(bx+28-w/2,86+i,w,1,i<2?'#3a2418':'#5a3a24')}}}
 for(const x of[14,FW-14,SG.GC-36,SG.GC+36,180,780])R(x,top-34,1,22,'#3a2a1a'),R(x+1,top-34,8,6,'#2a5aa8'),R(x+1,top-34,8,1,'#5a8ad8');
 return(window.lookBg||(x=>x))(c)}
// ---------- 상태 ----------
function sgOpen(){const d=Math.max(1,Math.min(3,save.dice|0||1)),s={t:0,phase:'prep',throws:RBASE+(save.rnd||0),dice:d,sq:[],fig:[],pj:[],fx:[],fl:[],corps:[],
 gates:SG.GATES.map(g=>({...g,max:g.hp,hit:0,down:0})),keep:{hp:1000,max:1000,hit:0},spd:1,sel:null,drag:null,pan:null,roll:null,btns:[],bg:null,mm:null,id:0,used:new Set(),rec:sgLoad(),cam:{x:SG.GC-320,y:60},spot:[]};
 const q=sgAddSq(s,'p',2,window.heroByName&&heroByName('장료')?{name:'장료',tier:'S'}:null,SG.GC,138,0);sgAuto(s,true);
 s.msg='정찰 보고: 손권의 대군이 접근 중 · 방향은 알 수 없음';s.msgT=5;return s}
function sgOpenUI(){ui.lobby=null;ui.siege=sgOpen();sfx('horn')}
function sgStat(f,side,hero,em,ev){const t=TYPES[f],u=save.up,n=hero?1:f;
 const hk=hero?SGHK[hero.tier]||2:1;let hp=HPB/n*hk,dmg=DPB*t.iv*t.m/n*hk;
 if(side=='p'){hp*=1+.1*(u.hp[f]|0);dmg*=1+.1*(u.atk[f]|0);if(!hero){const m=[1,1.1,1.2,1.3][ev||0];dmg*=m;hp*=m}}
 else{hp*=em*(hero?EHK*1.6:1);dmg*=em*(hero?EHK*1.4:1)}return{hp,dmg}}
function sgFigNew(q,x,y,lvl,st){return{q,x,y,lvl,hp:st.hp,max:st.hp,dmg:st.dmg,cd:Math.random()*.6,face:q.side=='p'?1:-1,ph:Math.random()*4,path:[],atkA:0,fl:0,mvD:0}}
function sgAddSq(s,side,f,hero,x,y,lvl){const q={id:++s.id,side,f,hero,figs:[],px:x,py:y,pl:lvl,ev:side=='p'?evoOf(f):0,st:'hold',auto:true};
 if(hero)s.used.add(hero.name);const n=hero?1:f,st=sgStat(f,side,hero,1,q.ev);
 for(let i=0;i<n;i++){const o=sgOff(n,i,lvl),g=sgFigNew(q,x+o[0],y+o[1],lvl,st);g.hx=o[0];g.hy=o[1];q.figs.push(g)}
 s.sq.push(q);s.fig.push(...q.figs);return q}
function sgOff(n,i,lvl){if(lvl)return[(i-(n-1)/2)*9,(i&1)?3:-3];const c=Math.ceil(Math.sqrt(n)),r=Math.floor(i/c),k=i%c;return[(k-(c-1)/2)*9,(r-(Math.ceil(n/c)-1)/2)*8]}
// ---------- 자동 배치: 병종별 판단 ----------
// 궁·연노=성문 양옆 성벽 위 · 창·극=성문 안쪽(충차·돌격 저지) · 검=계단 앞(사다리로 오른 적 처리) · 기병=적이 지날 만한 숲에 매복
function sgAuto(s,all){const taken=s.sq.filter(q=>q.side=='p'&&!(all||q.auto)&&q.figs.some(g=>!g.dead)).map(q=>[q.px,q.py,q.pl]);
 const free=(x,y,l,r)=>!taken.some(t=>t[2]==l&&Math.hypot(t[0]-x,t[1]-y)<(r||24));const cnt={},GO=[0,1,2,0,2,1];
 const routesOf=gi=>Object.values(SG.ROUTE).filter(R=>R.gi==gi);
 const list=s.sq.filter(q=>q.side=='p'&&(all||q.auto)&&q.figs.some(g=>!g.dead)).sort((a,b)=>(b.hero?1:0)-(a.hero?1:0));
 for(const q of list){const f=q.f,k=cnt[f]=(cnt[f]||0),gi=GO[k%GO.length],G=SG.GATES[gi];cnt[f]++;let p=null,st='hold';
  if(f==4||f==6){for(let j=0;j<20&&!p;j++){const x=G.x+(j&1?1:-1)*(26+(j>>1)*24);if(x>20&&x<SG.FW-20&&!SG.GATES.some(o=>Math.abs(o.x-x)<o.hw+4)&&free(x,SG.WT,1))p=[x,SG.WT,1]}}
  else if(f==5||f==2){for(const o of[0,-30,30,-60,60,-90,90])if(!p&&free(G.x+o,140,0))p=[G.x+o,140,0]}
  else if(f==3){const sx=SG.STR.reduce((a,b)=>Math.abs(b-G.x)<Math.abs(a-G.x)?b:a);for(const o of[0,-30,30,-60,60])if(!p&&free(sx+o,136,0))p=[sx+o,136,0]}
  else if(f==1){let best=null,bd=1e9;for(const R of routesOf(gi)){const w=[R.sp,...R.w];for(const[cx,cy,r]of SG.FOR){const d=sgSegD(cx,cy,w);if(d<r*1.1&&d<bd&&free(cx,cy,0,30)){bd=d;best=[cx,cy,r,w]}}}
   if(best){const[cx,cy,r,w]=best;let tx=cx,ty=cy;for(let a=0;a<16;a++){const ang=a/16*6.283,x=cx+Math.cos(ang)*r*.55,y=cy+Math.sin(ang)*r*.44;if(sgSegD(x,y,w)<sgSegD(tx,ty,w)&&sgSegD(x,y,w)>16)tx=x,ty=y}p=[Math.round(tx),Math.round(ty),0];st='amb'}}
  if(!p)for(const o of[0,-34,34,-68,68,-102,102,-136,136])if(!p&&free(G.x+o,118,0))p=[G.x+o,118,0];
  if(!p)p=[G.x,118,0];taken.push(p);sgOrder(s,q,p[0],p[1],p[2],s.phase!='battle');q.st=st;q.auto=true}}
// ---------- 경로 ----------
const sgP=(x,y,l)=>({x,y,lvl:l||0});
function sgOutPath(a,b){const pts=[],bands=[[SG.MY0,SG.MY1,SG.MC],[SG.SY0,SG.SY1,SG.SC]];let cur=a;const down=b.y>a.y;if(!down)bands.reverse();
 for(const[y0,y1,C]of bands){const cross=down?(cur.y<y0&&b.y>y1):(cur.y>y1&&b.y<y0);if(!cross)continue;const mx=(cur.x+b.x)/2,c=C.reduce((p,q)=>Math.abs(q[0]-mx)<Math.abs(p[0]-mx)?q:p)[0];
  const n=sgP(c,down?y0-5:y1+5),f=sgP(c,down?y1+5:y0-5);pts.push(n,f);cur=f}pts.push(b);return pts}
function sgRoute(p,t){const{IY,WY1,WT}=SG;const rp=sgR(p.x,p.y,p.lvl),rt=sgR(t.x,t.y,t.lvl);
 const st=x=>SG.STR.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
 const R0=rp=='gate'?(p.y<(IY+WY1)/2?'in':'out'):rp,R1=rt=='gate'?'in':rt;
 const gate=x=>SG.GATES.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a),gI=g=>sgP(g.x,IY-2),gO=g=>sgP(g.x,WY1+4);
 if(R0==R1)return R0=='out'?sgOutPath(p,t):[t];
 const toIn=[];if(R0=='wall'){const x=st(p.x);toIn.push(sgP(x,WT,1),sgP(x,IY-4))}else if(R0=='out'){const g=gate(p.x);toIn.push(...sgOutPath(p,gO(g)),gI(g))}
 if(R1=='in')return[...toIn,t];
 if(R1=='wall'){const x=st(t.x);return[...toIn,sgP(x,IY-4),sgP(x,WT,1),t]}
 const g=gate(t.x);return[...toIn,gI(g),gO(g),...sgOutPath(gO(g),t)]}
function sgOrder(s,q,x,y,l,instant){q.px=x;q.py=y;q.pl=l;const al=q.figs.filter(g=>!g.dead);al.forEach((g,i)=>{const o=sgOff(al.length,i,l),t={x:x+o[0],y:y+o[1],lvl:l};g.hx=o[0];g.hy=o[1];
 if(instant){g.x=t.x;g.y=t.y;g.lvl=l;g.path=[]}else g.path=sgRoute(g,t)});q.mk={x,y,l,t:1.6};if(q.st=='amb'&&!sgInF(x,y))q.st='hold'}
function sgPick(fx,fy){const{E,WY0,WY1,IY,FW,FH,K,SY0,SY1,WT}=SG;
 if(fy>=WY0-E-2&&fy<WY1-2&&fx>14&&fx<FW-14)return[Math.max(16,Math.min(FW-16,fx)),WT,1];
 if(fy<WY0-E-2){let y=Math.min(IY-3,Math.max(10,fy));if(fx>K.x0-6&&fx<K.x1+6&&y<K.y1+6)y=K.y1+6;return[Math.max(8,Math.min(FW-8,fx)),y,0]}
 let x=Math.max(8,Math.min(FW-8,fx)),y=Math.max(WY1+3,Math.min(FH-8,fy));if(y>SY0-3&&y<SY1+3&&!sgCross(SG.SC,x))y=y<(SY0+SY1)/2?SY0-4:SY1+4;return[x,y,0]}
// ---------- 주사위 ----------
function sgThrow(s){if(s.roll||s.throws<=0||s.phase!='prep')return;s.throws--;s.roll={t:0,res:[...Array(s.dice)].map(()=>1+Math.floor(Math.random()*6))};sfx('rattle')}
function sgThrowAll(s){if(s.roll||s.throws<=0||s.phase!='prep')return;const n=s.throws;for(let i=0;i<n;i++){sgThrow(s);sgRollDone(s,1)}s.allT=1;s.msg='모두 던지기: '+n+'회 · 병종별 자동 배치 완료 (직접 옮겨도 됨)';s.msgT=3;sfx('rattle');sfx('pop')}
function sgRollDone(s,quiet){const r=s.roll.res;s.roll=null;s.last=r;const cnt={};r.forEach(v=>cnt[v]=(cnt[v]||0)+1);
 for(const k in cnt){const f=+k,c=cnt[k];if(c>=2){const h=sgHero(s,f,c>=3?'S':Math.random()<.55?'B':'A');if(h){sgAddSq(s,'p',f,h,SG.GC,130,0);s.fl.push({x:SG.GC,y:120,s:(c>=3?'트리플! ':'페어! ')+h.name+' 합류',c:'#ffe070',t:0});if(!quiet)sfx('reveal');continue}}
  for(let i=0;i<c;i++)sgAddSq(s,'p',f,null,SG.GC,130,0)}sgAuto(s,false);if(!quiet)sfx('pop')}
function sgHero(s,f,tier){const L=window.HLIST||[];const ok=h=>h.f==f&&!s.used.has(h.name),yr=h=>h.y0<=215&&h.y1>=215;
 let c=L.filter(h=>ok(h)&&/W/.test(h.tags)&&yr(h)&&h.tier==tier);if(!c.length)c=L.filter(h=>ok(h)&&/W/.test(h.tags)&&yr(h));
 if(!c.length)c=L.filter(h=>ok(h)&&/W/.test(h.tags));if(!c.length)c=L.filter(ok);if(!c.length)return null;const h=c[Math.floor(Math.random()*c.length)];return{name:h.name,tier:h.tier}}
// ---------- 적 대군 편성: 아군 병종의 상성 역으로 ----------
const SGCTR={1:[5],2:[4],3:[2,6],4:[1,3],5:[3],6:[1]};
function sgArmy(s){const pc={};let tot=0;for(const q of s.sq)if(q.side=='p'){const n=q.figs.filter(g=>!g.dead).length*(q.hero?4:1);pc[q.f]=(pc[q.f]||0)+n;tot+=n}
 const pickP=()=>{let r=Math.random()*tot;for(const f in pc){r-=pc[f];if(r<=0)return+f}return 3};
 // 성문 수비 점수 → 가장 약한 곳에 본대, 두 번째로 약한 곳에 별동대
 const sc=SG.GATES.map(G=>{let v=0;for(const g of s.fig)if(!g.dead&&g.q.side=='p'&&Math.abs(g.x-G.x)<150&&g.y<SG.WY1+120)v+=g.max*g.dmg;return v});
 const ord=[0,1,2].sort((a,b)=>sc[a]-sc[b]),rtOf=gi=>gi==0?'S':gi==1?'W':(Math.random()<.5?'E':'NE');
 const dk=.6+.2*s.dice,N=k=>Math.max(1,Math.round(k*SGN*dk));
 const plan=[{gi:ord[0],rt:rtOf(ord[0]),t0:12,n:'본대',ctr:N(7),lad:N(3),sh:N(3),ram:2,her:['손권','여몽']},{gi:ord[1],rt:rtOf(ord[1]),t0:0,n:'별동대',ctr:N(4),lad:N(2),sh:N(2),ram:1,her:['감녕','능통']}];
 s.corps=[];s.ePow0=0;
 for(const P of plan){const c={...P,mem:[],idx:0,arr:0,seen:0,go:0};const R=SG.ROUTE[c.rt];c.pts=[R.sp,...R.w];
  const add=(f,role,hn,row)=>c.mem.push({f,role,hn,row});
  for(let i=0;i<c.ctr;i++){const f=SGCTR[pickP()];add(f[Math.floor(Math.random()*f.length)],'gate',0,0)}
  for(let i=0;i<c.lad;i++)add(Math.random()<.6?3:2,'ladder',0,1);
  for(let i=0;i<c.ram;i++)add(0,'ram',0,1);
  for(const h of c.her){const H=(window.HLIST||[]).find(x=>x.name==h);if(H)add(H.f,'gate',h,1)}
  for(let i=0;i<c.sh;i++)add(Math.random()<.6?6:4,'shoot',0,2);
  // 진형 슬롯: 앞줄(상성 부대, 기병은 양 날개) · 가운데(사다리·충차·장수) · 뒷줄(궁·노)
  for(const row of[0,1,2]){const m=c.mem.filter(x=>x.row==row);if(row==0)m.sort((a,b)=>(a.f==1?1:0)-(b.f==1?1:0));const n=m.length;
   const order=[];for(let i=0;i<n;i++)order.push(i);if(row==0){const cav=m.filter(x=>x.f==1).length,mid=n-cav;m.forEach((x,i)=>{x.sx=i<mid?(i-(mid-1)/2)*26:((i-mid)%2?1:-1)*((mid+1)/2*26+Math.floor((i-mid)/2)*26)})}
   else m.forEach((x,i)=>x.sx=(i-(n-1)/2)*26);m.forEach(x=>x.sy=-row*26)}
  s.corps.push(c)}}
function sgLaunch(s,c){const R=SG.ROUTE[c.rt],G=SG.GATES[c.gi];c.go=1;c.ax=R.sp[0];c.ay=R.sp[1];const d=sgCDir(c);c.dx=d[0];c.dy=d[1];c.idx=1;
 const em=SGK;for(const m of c.mem){const q={id:++s.id,side:'e',f:m.f,hero:null,role:m.role,gi:c.gi,figs:[],lad:0,ladT:0,carry:m.role=='ladder',st:'hold',pan:0,corps:c,sx:m.sx,sy:m.sy,march:1};
  const[x,y]=sgSlot(c,q);
  if(m.role=='ram'){const g=sgFigNew(q,x,y,0,{hp:900*em,dmg:110*em});g.ram=1;g.cd=2;q.figs.push(g);s.fig.push(g);s.sq.push(q);s.ePow0+=g.max;continue}
  if(m.hn&&!s.used.has(m.hn)){const H=(window.HLIST||[]).find(h=>h.name==m.hn);q.hero={name:m.hn,tier:H?H.tier:'A'};q.boss=m.hn=='손권';s.used.add(m.hn)}
  if(q.carry){let lx;for(let k=0;k<10;k++){lx=G.x+(Math.random()<.5?-1:1)*(30+Math.random()*150);if(lx>20&&lx<SG.FW-20&&!SG.GATES.some(o=>Math.abs(o.x-lx)<o.hw+10))break}q.lx=Math.round(Math.max(20,Math.min(SG.FW-20,lx)))}
  const n=q.hero?1:m.f,st=sgStat(m.f,'e',q.hero,em*(q.boss?1.5:1));
  for(let i=0;i<n;i++){const of=sgOff(n,i,0),g=sgFigNew(q,x+of[0],y+of[1],0,st);g.hx=of[0];g.hy=of[1];q.figs.push(g);s.ePow0+=g.max}
  s.sq.push(q);s.fig.push(...q.figs)}}
function sgCDir(c){const w=c.pts[Math.min(c.idx,c.pts.length-1)],dx=w[0]-c.ax,dy=w[1]-c.ay,d=Math.hypot(dx,dy)||1;return[dx/d,dy/d]}
function sgSlot(c,q){const px=-c.dy,py=c.dx;return[c.ax+px*q.sx+c.dx*q.sy,c.ay+py*q.sx+c.dy*q.sy]}
// ---------- 전투 ----------
function sgStart(s){if(s.phase!='prep')return;if(!s.sq.some(q=>q.side=='p'&&q.figs.some(g=>!g.dead)))return;
 s.phase='battle';s.wt=0;s.sel=null;sgArmy(s);let n=0;for(const c of s.corps)for(const m of c.mem)n+=m.role=='ram'?0:m.hn?1:m.f;s.eN=n;
 s.banner={t:0,s:'손권의 대군 '+n+'명 진군!'};sfx('charge');sfx('horn')}
function sgHurt(s,a,v,mult){if(v.dead)return 0;let d=a.dmg*mult*(.88+Math.random()*.24)*(a.q.pan>0?.7:1);
 if(!v.ram&&a.q.f&&v.q.f){if(BEATS[a.q.f]==v.q.f)d*=1.5;else if(BEATS[v.q.f]==a.q.f)d*=.7;d*=(1-(DEFB[v.q.f]||0))/(v.q.side=='p'?1+.1*(save.up.def[v.q.f]|0):1)}
 if(v.q.pan>0)d*=1.2;v.hp-=d;v.fl=.14;v.hitBy=a;if(v.q.side=='p')v.q.hitT=s.t;else{v.q.engT=s.t;v.vis=1}
 if(v.hp<=0){v.dead=1;v.hp=0;if(v.ram){s.fx.push({k:'boom',x:v.x,y:v.y,t:0});sfx('boom');s.fl.push({x:v.x,y:v.y-20,s:'충차 격파!',c:'#ffe070',t:0})}else if(Math.random()<.3)sfx('die')}return d}
const sgRanged=f=>f==4||f==6;
function sgNear(s,g,pred,max){let b=null,bd=max;const P=g.q.side=='p';for(const v of s.fig){if(v.dead||v.q.side==g.q.side||v.hid||(P&&!v.vis)||!pred(v))continue;const d=sgD(g,v);if(d<bd){bd=d;b=v}}return b}
function sgMove(s,g,tx,ty,dt){const dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy);if(d<1.2){g.mv=0;return true}
 let sp=(g.ram?13:TYPES[g.q.f].sp*.8)*(g.q.hero?1.05:1)*(g.q.carry&&g.q.side=='e'?.85:1)*(g.q.pan>0?.5:1)*(g.q.rout?1.3:1);
 if(g.lvl==0&&g.y>SG.MY0-1&&g.y<SG.MY1+1&&!sgCross(SG.MC,g.x))sp*=.35;if(g.lvl==0&&sgInF(g.x,g.y))sp*=.75;if(g.lvl==0&&g.y>SG.SY0-1&&g.y<SG.SY1+1&&!sgCross([SG.SC[0]],g.x))sp*=.6;
 const st=Math.min(d,sp*dt);g.x+=dx/d*st;g.y+=dy/d*st;g.mvD+=st;if(Math.abs(dx)>.3)g.face=dx>0?1:-1;g.mv=1;return d<=sp*dt+1.2}
// 개울을 건너야 하면 가까운 다리·여울로 돌아감
function sgSeek(s,g,tx,ty,dt){const{SY0,SY1}=SG;if((g.y<SY0-1&&ty>SY1+1)||(g.y>SY1+1&&ty<SY0-1)||(g.y>=SY0-1&&g.y<=SY1+1&&!sgCross(SG.SC,g.x))){const c=SG.SC.reduce((a,b)=>Math.abs(b[0]-(g.x+tx)/2)<Math.abs(a[0]-(g.x+tx)/2)?b:a),dn=ty>g.y;
  if(Math.abs(g.x-c[0])>c[1]-3)return sgMove(s,g,c[0],dn?SY0-4:SY1+4,dt),false;return sgMove(s,g,c[0],dn?SY1+5:SY0-5,dt),false}return sgMove(s,g,tx,ty,dt)}
function sgFollow(s,g,dt){if(!g.path.length)return false;const w=g.path[0],tol=(g.path.length>1||g.q.side=='e')?6:1.2;if(Math.hypot(w.x-g.x,w.y-g.y)<tol||sgMove(s,g,w.x,w.y,dt)){g.lvl=w.lvl;if(tol>2||Math.hypot(w.x-g.x,w.y-g.y)<1.5)g.path.shift()}return true}
function sgShoot(s,a,v,mult){const E=SG.E,y0=a.y-(a.lvl?E:0)-10,y1=v.y-(v.lvl?E:0)-8;s.pj.push({x0:a.x,y0,x1:v.x,y1,t:0,T:Math.max(.18,sgD(a,v)/260),a,v,mult,f:a.q.f});sfx('arrow')}
function sgSpring(s,q){if(q.st!='amb')return;q.st=sgRanged(q.f)?'hold':'charge';for(const g of q.figs)if(!g.dead){g.amb=1;g.hid=0}
 const al=q.figs.filter(g=>!g.dead);const cx=al.reduce((a,g)=>a+g.x,0)/al.length,cy=al.reduce((a,g)=>a+g.y,0)/al.length;
 for(const e of s.sq)if(e.side=='e'&&e.figs.some(g=>!g.dead&&Math.hypot(g.x-cx,g.y-cy)<80))e.pan=4;
 s.fl.push({x:cx,y:cy-26,s:'매복!',c:'#9aff8a',t:0});sfx('charge')}
function sgVision(s){const V=[];for(const q of s.sq){if(q.side!='p')continue;const al=q.figs.filter(g=>!g.dead);if(!al.length)continue;const g=al[0];V.push([g.x,g.y,g.lvl?175:sgOnHill(g.x,g.y)?160:g.hid?120:110])}s.vis=V;
 for(const g of s.fig){if(g.dead||g.q.side=='p')continue;let v=g.y<SG.WY1+40;if(!v)for(const[x,y,r]of V)if((g.x-x)**2+(g.y-y)**2<r*r){v=true;break}
  if(v&&!g.vis&&g.q.corps&&!g.q.corps.seen){g.q.corps.seen=1;s.fl.push({x:g.x,y:g.y-30,s:'적 '+g.q.corps.n+' 발견!',c:'#ff8a6a',t:0});s.spot.push({x:g.x,y:g.y,t:4,s:'적 '+g.q.corps.n+' 발견'});sfx('horn')}g.vis=v?1:0}}
function sgStep(s,dt){if(s.phase!='battle')return;const{WY1,IY,KF,WT}=SG;s.wt+=dt;s.tick=(s.tick||0)+1;
 for(const c of s.corps){if(!c.go){if(s.wt>=c.t0)sgLaunch(s,c);continue}if(c.arr)continue;
  const al=s.sq.filter(q=>q.corps===c&&q.march&&q.figs.some(g=>!g.dead));if(!al.length){c.arr=1;continue}
  const eng=al.filter(q=>s.t-(q.engT||-9)<2.5).length;
  // 진형 유지: 뒤처진 부대를 기다림
  let lag=0;for(const q of al){const g=q.figs.find(g=>!g.dead),[x,y]=sgSlot(c,q);if(Math.hypot(g.x-x,g.y-y)>40)lag++}
  if(eng<al.length*.3&&lag<al.length*.4){const w=c.pts[c.idx],dx=w[0]-c.ax,dy=w[1]-c.ay,d=Math.hypot(dx,dy),sp=11*dt;if(d<=sp){c.ax=w[0];c.ay=w[1];c.idx++;if(c.idx>=c.pts.length){c.arr=1;for(const q of al)q.march=0;continue}}else{c.ax+=dx/d*sp;c.ay+=dy/d*sp}
   const nd=sgCDir(c);c.dx+=(nd[0]-c.dx)*.05;c.dy+=(nd[1]-c.dy)*.05;const l=Math.hypot(c.dx,c.dy)||1;c.dx/=l;c.dy/=l}}
 if(s.tick%6==0)sgVision(s);
 for(const q of s.sq){if(q.pan>0)q.pan-=dt;
  if(q.side=='p'){const al=q.figs.filter(g=>!g.dead);const hid=q.st=='amb'&&al.length&&al.every(g=>sgInF(g.x,g.y)&&!g.path.length&&g.lvl==0);for(const g of al)g.hid=hid?1:0;
   if(hid&&s.fig.some(e=>!e.dead&&e.q.side=='e'&&al.some(g=>sgD(g,e)<(sgRanged(q.f)?60:38))))sgSpring(s,q)}
  else if(q.carry&&!q.lad&&q.figs.filter(g=>!g.dead).length<Math.min(2,q.f)){q.carry=false;q.role='gate';const g=q.figs.find(g=>!g.dead);if(g)s.fl.push({x:g.x,y:g.y-20,s:'사다리 저지!',c:'#ffe070',t:0})}}
 for(const g of s.fig){if(g.dead)continue;g.fl=Math.max(0,g.fl-dt);g.atkA=Math.max(0,g.atkA-dt);g.cd-=dt;g.mv=0;g.ox_=g.x;g.oy_=g.y;const q=g.q,f=q.f;
  if(g.climb>0){g.climb-=dt;if(g.climb<=0){g.lvl=1;g.y=WT}continue}
  if(q.rout){sgSeek(s,g,g.x+(g.x<SG.FW/2?-1:1)*40,SG.FH+30,dt);if(g.y>SG.FH+12){g.dead=1;g.gone=1}continue}
  if(g.ram){if(q.march){const[x,y]=sgSlot(q.corps,q);sgSeek(s,g,x,y,dt);continue}let G=s.gates[q.gi];if(G.hp<=0){const n=s.gates.filter(x=>x.hp>0).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0];if(!n){g.dead=1;continue}q.gi=s.gates.indexOf(n);G=n}
   if(g.y>WY1+28&&Math.abs(g.x-G.x)>6)sgSeek(s,g,G.x,WY1+26,dt);else{sgMove(s,g,G.x,WY1+9,dt);if(Math.abs(g.y-WY1-9)<5&&g.cd<=0){g.cd=2.2;G.hp-=g.dmg;G.hit=.3;g.atkA=.4;s.fx.push({k:'dust',x:G.x,y:WY1,t:0});sfx('thud')}}continue}
  const t=TYPES[f],rg=sgRanged(f),reach=(t.reach||8)*.7+5,iv=t.iv;
  if(q.side=='p'){
   if(g.hid)continue;
   const amb=g.amb?2:1;
   if(rg){const hb=g.lvl||sgOnHill(g.x,g.y),R=t.range*.72*(hb?1.3:1);const v=sgNear(s,g,v=>v.ram,R)||sgNear(s,g,()=>true,R);if(v&&!g.path.length){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.5;sgShoot(s,g,v,(hb?1.15:1)*amb);g.amb=0}continue}sgFollow(s,g,dt);continue}
   const v=sgNear(s,g,v=>v.lvl==g.lvl&&!v.climb,reach);if(v){g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.42;let m=amb;if(g.mvD>28){m*=f==1?2:1.5;if(!g.amb&&Math.random()<.5)s.fl.push({x:g.x,y:g.y-22,s:'돌격!',c:'#ffd070',t:0})}g.mvD=0;g.amb=0;sgHurt(s,g,v,m);if(Math.random()<.25)sfx('clash')}continue}
   if(g.path.length){sgFollow(s,g,dt);continue}
   const home={x:q.px+(g.hx||0),y:q.py+(g.hy||0)},rad=q.st=='charge'?110:40,lea=q.st=='charge'?1e9:48;
   const hb=g.hitBy&&!g.hitBy.dead&&g.hitBy.lvl==g.lvl&&sgR(g.hitBy.x,g.hitBy.y,0)==sgR(g.x,g.y,g.lvl)&&sgD(g,g.hitBy)<100?g.hitBy:null;const c=hb||sgNear(s,g,v=>v.lvl==g.lvl&&!v.climb&&sgR(v.x,v.y,v.lvl)==sgR(g.x,g.y,g.lvl)&&Math.hypot(v.x-home.x,v.y-home.y)<lea,rad);
   if(c){sgSeek(s,g,c.x,c.y,dt);if(q.st=='charge'&&g===q.figs.find(x=>!x.dead)){q.px=g.x-(g.hx||0);q.py=g.y-(g.hy||0)}}else if(Math.hypot(g.x-home.x,g.y-home.y)>2)sgSeek(s,g,home.x,home.y,dt);else g.mvD=0;continue}
  // 적
  if(rg){const v=sgNear(s,g,()=>true,t.range*.72);if(v){g.idle=0;q.engT=s.t;g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv*1.1;g.atkA=.5;sgShoot(s,g,v,v.lvl?.55:sgInF(v.x,v.y)?.7:1)}continue}}
  else{const v=sgNear(s,g,v=>v.lvl==g.lvl,reach);if(v){q.engT=s.t;g.face=v.x>g.x?1:-1;if(g.cd<=0){g.cd=iv;g.atkA=.42;sgHurt(s,g,v,1);if(Math.random()<.2)sfx('clash')}continue}}
  if(q.march){// 진군 중: 가까이 붙은 아군만 상대하고 진형 자리로
   const c=!rg&&sgNear(s,g,v=>v.lvl==0&&v.y>WY1,g.hitBy&&!g.hitBy.dead?55:36);if(c){q.engT=s.t;sgSeek(s,g,c.x,c.y,dt);continue}
   const[x,y]=sgSlot(q.corps,q);sgSeek(s,g,x+(g.hx||0),y+(g.hy||0),dt);continue}
  if(g.path.length){sgFollow(s,g,dt);continue}
  const reg=sgR(g.x,g.y,g.lvl);
  if(reg=='wall'){const c=sgNear(s,g,v=>v.lvl==1,90);if(c){sgMove(s,g,c.x,c.y,dt);continue}const x=SG.STR.reduce((a,b)=>Math.abs(b-g.x)<Math.abs(a-g.x)?b:a);g.path=[sgP(x,WT,1),sgP(x,IY-4)];continue}
  if(reg=='in'||reg=='gate'&&g.y<WY1-6){const c=sgNear(s,g,v=>v.lvl==0&&sgR(v.x,v.y,0)=='in',50);if(c&&!rg){sgMove(s,g,c.x,c.y,dt);continue}
   const kx=KF[0]+((g.ph*13)%40-20);sgMove(s,g,kx,KF[1],dt);if(Math.abs(g.y-KF[1])<10&&Math.abs(g.x-KF[0])<50&&g.cd<=0){g.cd=iv;g.atkA=.42;s.keep.hp-=g.dmg*.6;s.keep.hit=.25}continue}
  const ag=q.carry?24:44,c=!rg&&sgNear(s,g,v=>v.lvl==0&&v.y>WY1,g.hitBy&&!g.hitBy.dead?60:ag);if(c){sgSeek(s,g,c.x,c.y,dt);continue}
  if(rg&&(g.idle=(g.idle||0)+dt)<15&&!s.gates.some(G=>G.hp<=0)){sgSeek(s,g,g.x,WY1+(s.wt>150?26:58)+(g.ph*7)%30,dt);continue}
  const down=s.gates.filter(G=>G.hp<=0).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0];if(down){g.path=[...sgOutPath(g,sgP(down.x,WY1+4)),sgP(down.x,IY-6)];continue}
  if(q.role=='ladder'){const lx=q.lx+((g.ph*5)%10-5);sgSeek(s,g,lx,WY1+3,dt);if(Math.hypot(g.x-lx,g.y-WY1-3)<7){if(!q.lad){q.ladT+=dt;if(q.ladT>2.6){q.lad=1;q.carry=false;sfx('thud')}}else if(!s.fig.some(o=>!o.dead&&o.climb>0&&o.q===q)){g.climb=1.4;g.x=q.lx}}continue}
  const G=s.gates[q.gi],gx=G.x+((g.ph*9)%(G.hw*2)-G.hw);sgSeek(s,g,gx,WY1+5,dt);if(Math.abs(g.y-WY1-5)<7&&Math.abs(g.x-G.x)<G.hw+8&&g.cd<=0){g.cd=iv*1.3;g.atkA=.42;G.hp-=g.dmg*.15;G.hit=.2}}
 // 겹침·지형 제한
 const A=s.fig.filter(g=>!g.dead&&!g.climb);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.lvl!=b.lvl)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R=a.ram||b.ram?12:6;if(d2>0&&d2<R*R){const d=Math.sqrt(d2),p=(R-d)/2/d;if(!a.ram){a.x-=dx*p;a.y-=dy*p}if(!b.ram){b.x+=dx*p;b.y+=dy*p}}}
 for(const g of A){if(g.lvl==1){g.y=Math.max(WT-4,Math.min(WT+4,g.y));g.x=Math.max(16,Math.min(SG.FW-16,g.x));continue}
  if(g.q.side=='p'||!g.q.march)g.x=Math.max(4,Math.min(SG.FW-4,g.x));if(g.q.side=='p')g.y=Math.min(SG.FH-4,g.y);
  if(g.y<SG.IY&&g.x>SG.K.x0-4&&g.x<SG.K.x1+4&&g.y<SG.K.y1+4)g.y=SG.K.y1+4;
  let gi=-1,bd=1e9;SG.GATES.forEach((G,i)=>{const d=Math.abs(g.x-G.x);if(d<bd){bd=d;gi=i}});const open=bd<SG.GATES[gi].hw+10&&(g.q.side=='p'||s.gates[gi].hp<=0)&&(bd<SG.GATES[gi].hw||g.path.length||g.q.side=='e');
  if(g.y>SG.IY&&g.y<SG.WY1+2){if(!open)g.y=g.y<(SG.IY+SG.WY1)/2?SG.IY:SG.WY1+2;else{const G=SG.GATES[gi];g.x=G.x+Math.max(-G.hw+2,Math.min(G.hw-2,g.x-G.x))}}
  if(g.y>SG.SY0-1&&g.y<SG.SY1+1&&!sgCross(SG.SC,g.x)){const c=SG.SC.reduce((a,b)=>Math.abs(b[0]-g.x)<Math.abs(a[0]-g.x)?b:a);if(Math.abs(g.x-c[0])<c[1]+12)g.x=c[0]+Math.sign(g.x-c[0])*(c[1]-2);else if(!(g.oy_>SG.SY0-1&&g.oy_<SG.SY1+1)){g.x=g.ox_;g.y=g.oy_}else g.y=g.y<(SG.SY0+SG.SY1)/2?SG.SY0-1:SG.SY1+1}}
 for(let i=s.pj.length-1;i>=0;i--){const p=s.pj[i];p.t+=dt;if(p.t>=p.T){if(!p.v.dead)sgHurt(s,p.a,p.v,p.mult);s.pj.splice(i,1)}}
 for(const G of s.gates)if(G.hp<=0&&!G.down){G.down=1;G.hp=0;s.fx.push({k:'boom',x:G.x,y:WY1-4,t:0});sfx('boom');s.fl.push({x:G.x,y:WY1-30,s:G.n+' 돌파!',c:'#ff6a4a',t:0})}
 // 적 사기: 남은 병력 25% 이하면 퇴각
 if(s.tick%20==0&&!s.routed&&s.corps.every(c=>c.go)){let e=0;for(const g of s.fig)if(!g.dead&&g.q.side=='e')e+=Math.max(0,g.hp);s.ePct=e/s.ePow0;if(s.ePct<.25){s.routed=1;for(const q of s.sq)if(q.side=='e'){q.rout=1;q.march=0}s.banner={t:0,s:'적군 퇴각! 추격하라'};sfx('horn')}}
 const pa=s.fig.some(g=>!g.dead&&g.q.side=='p'),ea=s.fig.some(g=>!g.dead&&g.q.side=='e')||s.corps.some(c=>!c.go);
 if(s.keep.hp<=0||!pa)sgEnd(s,0);else if(!ea)sgEnd(s,1)}
function sgEnd(s,win){if(s.phase=='end')return;s.phase='end';s.win=win;s.sel=null;const r=s.rec,h=r.hefei=r.hefei||{clr:0,best:0};
 let k=0;for(const g of s.fig)if(g.q.side=='e'&&g.dead&&!g.gone&&!g.ram)k++;s.kills=k;h.best=Math.max(h.best||0,k);
 let m=0;if(win){m=h.clr?1:3;h.clr++;save.merit=(save.merit|0)+m;persist()}sgSave(r);s.reward=m;sfx(win?'win':'die')}
// ---------- 명령 ----------
function sgCmd(s,k){const q=s.sel;if(!q)return;const al=q.figs.filter(g=>!g.dead);if(!al.length)return;q.auto=false;
 if(k=='amb'){if(!sgInF(q.px,q.py)||q.pl){s.msg='매복은 숲에서만 · 먼저 숲으로 이동';s.msgT=2.5;sfx('tick',2);return}q.st='amb';s.msg='매복: 적이 가까이 오면 기습 (첫 공격 2배 · 주변 적 혼란)';s.msgT=2.5}
 else if(k=='charge'){q.st='charge';s.msg='돌격: 넓은 범위의 적을 쫓아가 싸움';s.msgT=2}
 else if(k=='hold'){q.st='hold';s.msg='수비: 제자리를 지키며 가까운 적만 상대';s.msgT=2}
 else if(k=='back'){q.st='hold';sgOrder(s,q,SG.GC+(Math.random()-.5)*200,128,0,s.phase!='battle');s.msg='후퇴: 성 안으로';s.msgT=2}
 else if(k=='look'){sgFocus(s,al[0].x,al[0].y);return}
 sfx('pop')}
// ---------- 카메라·입력 ----------
function sgLay(){const top=PORT?44:28,bot=PORT?92:44,vh=VH-top-bot,sc=Math.min(VW/480,vh/300);return{sc,s:sc,ox:0,oy:top,vw:VW,vh,wv:VW/sc,hv:vh/sc,top,bot}}
function sgClamp(s,L){const c=s.cam;c.x=L.wv>=SG.FW?(SG.FW-L.wv)/2:Math.max(0,Math.min(SG.FW-L.wv,c.x));c.y=L.hv>=SG.FH?(SG.FH-L.hv)/2:Math.max(-30,Math.min(SG.FH-L.hv,c.y))}
function sgFocus(s,x,y){const L=s.L||sgLay();s.cam.x=x-L.wv/2;s.cam.y=y-L.hv/2;sgClamp(s,L)}
function sgMM(L){const w=PORT?200:Math.round(Math.min(190,L.vw*.24)),h=Math.round(w*SG.FH/SG.FW);return{x:L.vw-w-8,y:L.oy+L.vh-h-8,w,h,k:w/SG.FW}}
const sgW=(s,L,x,y)=>[s.cam.x+(x-L.ox)/L.sc,s.cam.y+(y-L.oy)/L.sc];
function sgSqAt(s,fx,fy){let b=null,bd=16;for(const q of s.sq){if(q.side!='p')continue;for(const g of q.figs){if(g.dead)continue;const d=Math.hypot(g.x-fx,g.y-(g.lvl?SG.E:0)-7-fy);if(d<bd){bd=d;b=q}}}return b}
function sgPtr(k,x,y){const s=ui.siege;if(!s)return;ac();const L=s.L||sgLay(),M=sgMM(L);
 if(k=='d'){for(const b of s.btns)if(x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3]){if(b[5]!==false)b[4]();return}
  if(s.phase=='end')return;
  if(x>=M.x&&y>=M.y&&x<M.x+M.w&&y<M.y+M.h){s.mmD=1;sgFocus(s,(x-M.x)/M.k,(y-M.y)/M.k);return}
  if(y<L.oy||y>L.oy+L.vh)return;const[fx,fy]=sgW(s,L,x,y);const q=sgSqAt(s,fx,fy);
  if(q){s.drag={q,x0:fx,y0:fy,x:fx,y:fy,mv:0,was:s.sel===q};s.sel=q;sfx('tick',4);return}
  s.pan={x0:x,y0:y,cx:s.cam.x,cy:s.cam.y,mv:0};return}
 if(k=='m'){if(s.mmD){sgFocus(s,(x-M.x)/M.k,(y-M.y)/M.k);return}
  if(s.pan){const p=s.pan;if(!p.mv&&Math.hypot(x-p.x0,y-p.y0)>7)p.mv=1;if(p.mv){s.cam.x=p.cx-(x-p.x0)/L.sc;s.cam.y=p.cy-(y-p.y0)/L.sc;sgClamp(s,L)}return}
  if(s.drag){const[fx,fy]=sgW(s,L,x,y);s.drag.x=fx;s.drag.y=fy;if(Math.hypot(fx-s.drag.x0,fy-s.drag.y0)>6)s.drag.mv=1}return}
 if(k=='u'){if(s.mmD){s.mmD=0;return}
  if(s.pan){const p=s.pan;s.pan=null;if(!p.mv&&s.sel){const[fx,fy]=sgW(s,L,p.x0,p.y0),q=sgPick(fx,fy);s.sel.auto=false;sgOrder(s,s.sel,q[0],q[1],q[2],s.phase!='battle');sfx('pop')}return}
  if(s.drag){const d=s.drag;s.drag=null;if(!d.mv){if(d.was)s.sel=null;return}const[fx,fy]=sgW(s,L,x,y),p=sgPick(fx,fy);d.q.auto=false;sgOrder(s,d.q,p[0],p[1],p[2],s.phase!='battle');sfx('pop')}}}
addEventListener('keydown',e=>{const s=ui&&ui.siege;if(!s)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[e.key];if(!d)return;s.cam.x+=d[0]*60;s.cam.y+=d[1]*60;sgClamp(s,s.L||sgLay());e.preventDefault()});
// ---------- 그리기 ----------
function sgFig(s,g,L,t){const sc=L.sc,q=g.q,E=SG.E;let el=g.lvl?E:0;if(g.climb>0)el=E*(1-g.climb/1.4);
 const X=Math.round(L.ox+(g.x-s.cam.x)*sc),Y=Math.round(L.oy+(g.y-el-s.cam.y)*sc);if(X<-40||X>L.vw+40||Y<L.oy-20||Y>L.oy+L.vh+60)return;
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
 ctx.save();if(g.hid)ctx.globalAlpha=.45;else if((q.pan>0||q.rout)&&Math.floor(t*8)%2)ctx.globalAlpha=.75;ctx.translate(X+(g.atkA>0&&!sgRanged(q.f)?g.face*2:0),Y);if(g.face<0)ctx.scale(-1,1);
 ctx.drawImage(S.v[v]||S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*k,-fr[5]*k,fr[2]*k,fr[3]*k);ctx.restore();
 if(q.side=='e'&&q.carry&&g===q.figs.find(x=>!x.dead)){ctx.fillStyle='#8a6230';ctx.fillRect(X-9,Y-24,18,2);ctx.fillRect(X-9,Y-20,18,2);for(let j=-8;j<9;j+=4)ctx.fillRect(X+j,Y-24,1,6)}}
function sgBar(x,y,w,f,c){x=Math.round(x);y=Math.round(y);ctx.fillStyle='#14100c';ctx.fillRect(x-1,y-1,w+2,5);ctx.fillStyle='#3a2a20';ctx.fillRect(x,y,w,3);ctx.fillStyle=c;ctx.fillRect(x,y,Math.round(w*Math.max(0,Math.min(1,f))),3)}
function sgBtn(s,x,y,w,h,lab,on,fn,pri,act){rbox(x,y,w,h,8,act?'#4a3a18':on?(pri?'#40301a':'#2a1f17'):'#221a14',act?'#ffe070':on?(pri?'#ecb840':'#8a6a48'):'#4a3c2c',(pri||act)&&on?2:1.5);tx(lab,x+w/2,y+h/2-5,on?'#fff4d8':'#7a6a58','center',1,0);s.btns.push([x,y,w,h,fn,on])}
function sgDash(pts,col,lw){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=lw||2;ctx.setLineDash([6,5]);ctx.lineDashOffset=-performance.now()/60;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.restore()}
function sgFog(s,L){if(s.phase=='prep'||!s.vis)return;const W=Math.ceil(L.vw),H=Math.ceil(L.vh);if(!s.fogC||s.fogC.width!=W||s.fogC.height!=H){s.fogC=document.createElement('canvas');s.fogC.width=W;s.fogC.height=H}
 const g=s.fogC.getContext('2d'),sc=L.sc,X=x=>(x-s.cam.x)*sc,Y=y=>(y-s.cam.y)*sc;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(8,12,20,.5)';g.fillRect(0,0,W,H);
 g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fillRect(0,0,W,Math.max(0,Y(SG.WY1+40)));
 for(const[x,y,r]of s.vis){g.globalAlpha=.55;g.beginPath();g.ellipse(X(x),Y(y),r*sc,r*sc*.9,0,0,7);g.fill();g.globalAlpha=1;g.beginPath();g.ellipse(X(x),Y(y),r*sc*.85,r*sc*.76,0,0,7);g.fill()}
 g.globalCompositeOperation='source-over';ctx.drawImage(s.fogC,L.ox,L.oy)}
function sgMini(s,L,t){const M=sgMM(L);if(!s.mm||s.mmW!=M.w){const c=document.createElement('canvas');c.width=M.w;c.height=M.h;const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(s.bg,0,0,M.w,M.h);s.mm=c;s.mmW=M.w}
 rbox(M.x-3,M.y-3,M.w+6,M.h+6,6,'rgba(14,21,24,.85)','#8a6a48',1.5);ctx.drawImage(s.mm,M.x,M.y,M.w,M.h);
 const P=(x,y)=>[M.x+Math.max(0,Math.min(SG.FW,x))*M.k,M.y+Math.max(0,Math.min(SG.FH,y))*M.k];
 if(s.vis&&s.phase=='battle'){ctx.save();ctx.beginPath();ctx.rect(M.x,M.y,M.w,M.h);ctx.clip();ctx.fillStyle='rgba(8,12,20,.45)';ctx.fillRect(M.x,M.y+(SG.WY1+40)*M.k,M.w,M.h);ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(60,70,60,.35)';for(const[x,y,r]of s.vis){const[a,b]=P(x,y);ctx.beginPath();ctx.arc(a,b,r*M.k*.85,0,7);ctx.fill()}ctx.restore()}
 for(const g of s.fig){if(g.dead||(g.q.side=='e'&&(!g.vis||g.hid))||(g.hid&&g.q.side=='e'))continue;const[x,y]=P(g.x,g.y);ctx.fillStyle=g.q.side=='p'?(g.hid?'#7ad86a':s.sel===g.q?'#ffe070':'#5ab0ff'):g.ram?'#ffb040':'#ff4a3a';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,g.q.hero||g.ram?3:2,g.q.hero||g.ram?3:2)}
 for(const G of s.gates)if(G.hit>0||G.hp<=0){const[x,y]=P(G.x,SG.WY1);if(Math.floor(t*6)%2){ctx.strokeStyle='#ff4a3a';ctx.lineWidth=1.5;ctx.strokeRect(x-4,y-4,8,8)}}
 const[cx,cy]=P(s.cam.x,s.cam.y);ctx.strokeStyle='#ffe070';ctx.lineWidth=1;ctx.strokeRect(Math.round(cx)+.5,Math.round(cy)+.5,Math.round(L.wv*M.k),Math.round(L.hv*M.k));
 tx('지도',M.x+3,M.y-13,'#cdb98f','left',1,1)}
function drawSiege(dt){const s=ui.siege;if(!s)return;bigOff=1;try{drawSiege0(s,dt)}finally{bigOff=0}}
function drawSiege0(s,dt){const t=s.t+=dt,L=s.L=sgLay(),{E,WY1}=SG,sc=L.sc;s.btns=[];sgClamp(s,L);
 if(s.roll){s.roll.t+=dt;if(s.roll.t>.75)sgRollDone(s)}
 if(s.phase=='battle'){let n=Math.min(60,Math.round(dt*60*s.spd));for(let i=0;i<n&&s.phase=='battle';i++)sgStep(s,1/60)}
 if(s.sel&&!s.sel.figs.some(g=>!g.dead))s.sel=null;
 ctx.fillStyle='#0e1518';ctx.fillRect(0,0,VW,VH);if(!s.bg){const o=THM.on;THM.on=false;s.bg=sgBg();THM.on=o}
 const FX_=x=>L.ox+(x-s.cam.x)*sc,FY_=y=>L.oy+(y-s.cam.y)*sc;
 ctx.save();ctx.beginPath();ctx.rect(0,L.oy,L.vw,L.vh);ctx.clip();
 ctx.imageSmoothingEnabled=false;ctx.drawImage(s.bg,Math.round(FX_(0)),Math.round(FY_(0)),Math.round(SG.FW*sc),Math.round(SG.FH*sc));
 for(const G of s.gates){const gx=FX_(G.x-G.hw),gy=FY_(WY1-E),gw=G.hw*2*sc,gh=E*sc,f=G.hp/G.max;
  if(G.hp>0){ctx.fillStyle=G.hit>0?'#c88a50':'#6a3c1c';ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle='#3a200c';ctx.fillRect(gx+gw/2-1,gy,2,gh);ctx.fillStyle='#c8a040';for(let i=0;i<3;i++)for(let j=0;j<2;j++)ctx.fillRect(gx+gw*(.2+.3*i)-1,gy+gh*(.3+.4*j),2,2);
   if(f<.6){ctx.strokeStyle='#1a0c04';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx+gw*.3,gy);ctx.lineTo(gx+gw*.45,gy+gh*.5);ctx.lineTo(gx+gw*.35,gy+gh);if(f<.3){ctx.moveTo(gx+gw*.7,gy+2);ctx.lineTo(gx+gw*.6,gy+gh*.6)}ctx.stroke()}}
  else{ctx.fillStyle='#1a1410';ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle='#5a3a1c';for(let i=0;i<5;i++)ctx.fillRect(gx+((i*37)%gw),gy+gh-3-(i%3)*2,5,2)}
  G.hit=Math.max(0,G.hit-dt);if(s.phase!='prep'){sgBar(FX_(G.x)-18,FY_(WY1-E-(G.x==SG.GC?38:22)),36,f,'#e0a040')}}
 s.keep.hit=Math.max(0,s.keep.hit-dt);
 for(const q of s.sq)if(q.side=='e'&&q.role=='ladder'&&q.ladT>0&&q.figs.some(g=>!g.dead)){const x=FX_(q.lx),y0=FY_(WY1+2),y1=FY_(WY1-E-4),p=q.lad?1:q.ladT/2.6;
  ctx.fillStyle='#8a6230';ctx.fillRect(x-4,y0-(y0-y1)*p,2,(y0-y1)*p);ctx.fillRect(x+3,y0-(y0-y1)*p,2,(y0-y1)*p);for(let yy=y0-3;yy>y0-(y0-y1)*p;yy-=4)ctx.fillRect(x-3,yy,7,1)}
 for(const q of s.sq){if(q.side!='p'||!q.mk)continue;q.mk.t-=dt;if(q.mk.t<=0){q.mk=null;continue}const X=FX_(q.mk.x),Y=FY_(q.mk.y-(q.mk.l?E:0));ctx.globalAlpha=Math.min(1,q.mk.t);ctx.strokeStyle='#ffe070';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X,Y,8,3,0,0,7);ctx.stroke();ctx.fillStyle='#ffe070';ctx.fillRect(X,Y-14,1,14);ctx.fillRect(X+1,Y-14,6,4);ctx.globalAlpha=1}
 if(s.sel){const g=s.sel.figs.find(g=>!g.dead&&g.path.length);if(g)sgDash([[FX_(g.x),FY_(g.y-(g.lvl?E:0))],...g.path.map(p=>[FX_(p.x),FY_(p.y-(p.lvl?E:0))])],'rgba(255,224,112,.6)')}
 const D=s.fig.filter(g=>!g.dead&&(g.q.side=='p'||g.vis||s.phase=='end')).sort((a,b)=>(a.y-(a.lvl?E:0))-(b.y-(b.lvl?E:0)));for(const g of D)sgFig(s,g,L,t);
 for(const q of s.sq){const al=q.figs.filter(g=>!g.dead&&(q.side=='p'||g.vis));if(!al.length||q.role=='ram')continue;let hp=0,mx=0,x=0,y=1e9;for(const g of q.figs){hp+=Math.max(0,g.hp);mx+=g.max}for(const g of al){x+=g.x;y=Math.min(y,g.y-(g.lvl?E:0))}x/=al.length;
  const X=Math.round(FX_(x)),Y=Math.round(FY_(y))-(q.hero?34:24);if(X<-30||X>L.vw+30||Y<L.oy-30||Y>L.oy+L.vh+30)continue;
  if(q.side=='p'){sgBar(X-10,Y,20,hp/mx,'#58c868');if(q.st!='hold'){ctx.fillStyle=q.st=='amb'?'#7ad86a':'#ff9a5a';ctx.fillRect(X+12,Y-2,6,6);ctx.fillStyle='#14100c';ctx.fillRect(X+14,Y,2,2)}
   if(q.hero)tx(q.hero.name,X,Y-12,'#cfe8ff','center',1,1)}
  else{if(hp<mx*.999||q.hero)sgBar(X-10,Y,20,hp/mx,'#e05030');if(q.hero)tx(q.hero.name,X,Y-12,'#ffb0a0','center',1,1);if(q.pan>0)tx('혼란',X,Y-(q.hero?24:12),'#ffe070','center',1,1)}}
 for(const p of s.pj){const k=p.t/p.T,arc=p.f==6?18:5,x=p.x0+(p.x1-p.x0)*k,y=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*arc,ang=Math.atan2(p.y1-p.y0-Math.cos(k*Math.PI)*arc*Math.PI,p.x1-p.x0);
  ctx.save();ctx.translate(FX_(x),FY_(y));ctx.rotate(ang);ctx.fillStyle=p.a.q.side=='p'?'#f0e0b0':'#3a2a1a';ctx.fillRect(-4,0,7,1);ctx.fillStyle='#c8c8c8';ctx.fillRect(3,0,1,1);ctx.restore()}
 for(let i=s.fx.length-1;i>=0;i--){const e=s.fx[i];e.t+=dt;const T=e.k=='boom'?.7:.45;if(e.t>T){s.fx.splice(i,1);continue}const X=FX_(e.x),Y=FY_(e.y),k=e.t/T;
  ctx.globalAlpha=1-k;ctx.fillStyle=e.k=='boom'?'#ffb040':'#c8b898';for(let j=0;j<8;j++){const a=j*.785+e.x,r=(e.k=='boom'?18:10)*k*sc;ctx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.6-6*k),3,3)}ctx.globalAlpha=1}
 sgFog(s,L);
 if(s.drag&&s.drag.mv){const q=s.drag.q,al=q.figs.filter(g=>!g.dead);if(al.length){let x=0,y=0;for(const g of al){x+=g.x;y+=g.y-(g.lvl?E:0)}x/=al.length;y/=al.length;const p=sgPick(s.drag.x,s.drag.y),X0=FX_(x),Y0=FY_(y),X1=FX_(p[0]),Y1=FY_(p[1]-(p[2]?E:0));
  sgDash([[X0,Y0],[X1,Y1]],'rgba(255,224,112,.95)');const a=Math.atan2(Y1-Y0,X1-X0);ctx.fillStyle='#ffe070';ctx.beginPath();ctx.moveTo(X1,Y1);ctx.lineTo(X1-9*Math.cos(a-.5),Y1-9*Math.sin(a-.5));ctx.lineTo(X1-9*Math.cos(a+.5),Y1-9*Math.sin(a+.5));ctx.fill();
  tx(p[2]?'성벽 위':p[1]<SG.IY?'성 안':sgInF(p[0],p[1])?'숲 (매복 가능)':sgOnHill(p[0],p[1])?'언덕 (사거리·시야↑)':'성 밖',X1,Y1+6,'#ffe070','center',1,1)}}
 for(let i=s.fl.length-1;i>=0;i--){const f=s.fl[i];f.t+=dt;if(f.t>2.4){s.fl.splice(i,1);continue}tx(f.s,FX_(f.x),FY_(f.y)-f.t*10,f.c,'center',1,1)}
 // 화면 밖 경보
 {const alerts=[];for(const G of s.gates)if(G.hit>0||(G.hp<=0&&s.phase=='battle'))alerts.push([G.x,SG.WY1,G.n+(G.hp>0?' 공격받음':' 돌파됨')]);
  if(s.keep.hit>0)alerts.push([SG.KF[0],SG.KF[1],'본진 공격받음']);for(const q of s.sq)if(q.side=='p'&&q.hitT&&s.t-q.hitT<.5){const g=q.figs.find(g=>!g.dead);if(g)alerts.push([g.x,g.y,(q.hero?q.hero.name:TYPES[q.f].n)+' 교전'])}
  for(let i=s.spot.length-1;i>=0;i--){const p=s.spot[i];p.t-=dt;if(p.t<=0)s.spot.splice(i,1);else alerts.unshift([p.x,p.y,p.s])}
  const seen=new Set();for(const[ax,ay,lab]of alerts){const X=FX_(ax),Y=FY_(ay);if(X>20&&X<L.vw-20&&Y>L.oy+16&&Y<L.oy+L.vh-16)continue;const ex=Math.max(28,Math.min(L.vw-28,X)),ey=Math.max(L.oy+22,Math.min(L.oy+L.vh-22,Y)),key=Math.round(ex/60)+','+Math.round(ey/40);if(seen.has(key))continue;seen.add(key);
   const a=Math.atan2(Y-ey,X-ex);ctx.fillStyle=Math.floor(t*5)%2?'#ff5a40':'#ffb070';ctx.beginPath();ctx.moveTo(ex+Math.cos(a)*12,ey+Math.sin(a)*12);ctx.lineTo(ex+Math.cos(a+2.4)*9,ey+Math.sin(a+2.4)*9);ctx.lineTo(ex+Math.cos(a-2.4)*9,ey+Math.sin(a-2.4)*9);ctx.fill();
   const w=PIX.width(lab,1),lx=Math.max(4,Math.min(L.vw-w-4,ex-w/2)),ly=ey+(ey>L.oy+L.vh/2?-26:14);tx(lab,lx,ly,'#ffc8b8','left',1,1);s.btns.push([ex-24,ey-20,48,40,()=>sgFocus(s,ax,ay),true])}}
 ctx.restore();
 sgMini(s,L,t);
 // 상단
 ctx.fillStyle='rgba(14,21,24,.92)';ctx.fillRect(0,0,VW,L.top);
 sgBtn(s,6,4,58,L.top-8,'나가기',true,()=>{ui.siege=null;ui.lobby={t:0};sfx('pop')});
 const pN=s.fig.filter(g=>!g.dead&&g.q.side=='p').length;
 const wl=s.phase=='prep'?'배치 · 아군 '+pN+'명':s.phase=='end'?(s.win?'승리':'패배'):'아군 '+pN+' · 적군 '+(s.ePct==null?'?':Math.round(s.ePct*100)+'%')+(s.routed?' 퇴각 중':'');
 tx('합비 수성전 · '+wl,72,PORT?6:9,'#ffd040','left',1,1);
 {let bx=PORT?72:VW-420;const by=PORT?26:9;for(const G of s.gates){tx(G.n,bx,by,'#e8cf98','left',1,1);sgBar(bx+28,by+2,44,G.hp/G.max,'#e0a040');bx+=80}tx('본진',bx,by,'#e8cf98','left',1,1);sgBar(bx+28,by+2,44,s.keep.hp/s.keep.max,s.keep.hit>0?'#fff':'#e05030');tx('공훈 '+(save.merit|0),bx+82,by,'#ffe070','left',1,1)}
 // 하단
 const by=VH-L.bot;ctx.fillStyle='rgba(14,21,24,.92)';ctx.fillRect(0,by,VW,L.bot);
 const bh=PORT?36:30,row=PORT?[by+6,by+48]:[by+7,by+7];
 if(s.sel&&s.phase!='end'){const q=s.sel,al=q.figs.filter(g=>!g.dead),nm=(q.hero?q.hero.name+' · ':'')+tnm(q.f,q.ev)+' '+al.length+'기 · '+SGST[q.st]+(q.auto?' · 자동':'');
  tx(nm,8,row[0]+bh/2-5,'#ffe070','left',1,1);const w=56,cmds=[['hold','수비'],['charge','돌격'],['amb','매복'],['back','후퇴'],['look','보기']];let x=PORT?8:Math.max(8+PIX.width(nm,1)+12,VW-8-(cmds.length+1)*(w+6));const yy=PORT?row[1]:row[0];
  for(const[k,l]of cmds){sgBtn(s,x,yy,w,bh,l,true,()=>sgCmd(s,k),false,q.st==k);x+=w+6}sgBtn(s,x,yy,w,bh,'닫기',true,()=>{s.sel=null;sfx('tick',3)});
  rbox(VW/2-100,L.oy+L.vh-22,200,17,6,'rgba(20,14,10,.8)',null);tx('땅을 누르면 그쪽으로 이동',VW/2-(PORT?0:40),L.oy+L.vh-18,'#ffe070','center',1,0)}
 else{
  {const ds=PORT?28:24,dx=8;for(let i=0;i<s.dice;i++){const v=s.roll?1+Math.floor((t*17+i*3)%6):s.last?s.last[i]:0,X=dx+i*(ds+5),Y=row[0]+(bh-ds)/2;rbox(X,Y,ds,ds,5,'#f4ead0','#8a6a48',1.5);
   if(v){const P={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]}[v];ctx.fillStyle=v==1?'#c02a20':'#2a1a10';for(const[a,b]of P)ctx.fillRect(Math.round(X+a*ds-2),Math.round(Y+b*ds-2),4,4)}}}
  const x0=8+s.dice*(PORT?33:29)+6;
  if(s.phase=='prep'){const on=s.throws>0&&!s.roll;
   sgBtn(s,x0,row[0],96,bh,'던지기 ('+s.throws+')',on,()=>sgThrow(s),false);sgBtn(s,x0+102,row[0],96,bh,'모두 던지기',on,()=>sgThrowAll(s),on);sgBtn(s,x0+204,row[0],86,bh,'자동 배치',!s.roll,()=>{sgAuto(s,true);s.msg='병종별 자동 배치 (직접 옮긴 부대도 초기화)';s.msgT=2.5;sfx('pop')});
   const hasP=s.sq.some(q=>q.side=='p'&&q.figs.some(g=>!g.dead));sgBtn(s,VW-138,row[1],130,bh,'전투 시작',hasP&&!s.roll&&s.throws==0,()=>sgStart(s),true);
   if(!PORT)tx(s.throws?'주사위를 모두 던진 뒤 전투':'부대 선택 → 땅 누르기',x0+298,row[0]+bh/2-5,'#cdb98f','left',1,0)}
  else if(s.phase=='battle'){
   sgBtn(s,VW-74,row[0],66,bh,'x'+s.spd,true,()=>{s.spd=s.spd>=3?1:s.spd+1;sfx('tick',3)});
   tx('부대를 눌러 명령 · 빈 땅 끌기 = 화면 이동 · 어두운 곳 = 시야 밖',PORT?VW/2:x0+4,PORT?row[1]+bh/2-5:row[0]+bh/2-5,'#cdb98f',PORT?'center':'left',1,0)}}
 if(s.msgT>0){s.msgT-=dt;const w=PIX.width(s.msg,1)+16;rbox(VW/2-w/2,L.oy+4,w,17,6,'rgba(20,14,10,.8)',null);tx(s.msg,VW/2,L.oy+8,'#ffe070','center',1,0)}
 if(s.banner){const b=s.banner;b.t+=dt;if(b.t>2.4)s.banner=null;else{const a=Math.min(1,b.t*4,(2.4-b.t)*3);ctx.globalAlpha=a;rbox(VW/2-130,L.oy+60,260,34,10,'rgba(30,20,12,.88)','#ecb840',2);tx(b.s,VW/2,L.oy+71,'#ffd040','center',1,0);ctx.globalAlpha=1}}
 if(s.phase=='end'){const w=Math.min(VW-20,300),h=150,x=VW/2-w/2,y=VH/2-h/2;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,VW,VH);rbox(x,y,w,h,12,'#2a1f17',s.win?'#ecb840':'#a05040',2);
  tx(s.win?'합비 사수 성공!':'합비 함락…',VW/2,y+16,s.win?'#ffd040':'#ff9a7a','center',2,1);
  tx(s.win?('손권의 대군을 물리쳤습니다 · 공훈 +'+s.reward):('적 '+s.kills+'명을 쓰러뜨렸지만 성이 무너졌습니다'),VW/2,y+50,'#e8cf98','center',1,0);
  tx('격파 '+s.kills+'명 · 최고 '+((s.rec.hefei&&s.rec.hefei.best)||0)+'명',VW/2,y+68,'#a89878','center',1,0);
  sgBtn(s,x+16,y+h-46,(w-44)/2,32,'다시 하기',true,()=>{ui.siege=sgOpen();sfx('horn')},true);sgBtn(s,x+28+(w-44)/2,y+h-46,(w-44)/2,32,'로비로',true,()=>{ui.siege=null;ui.lobby={t:0};sfx('pop')})}}
window.sgOpenUI=sgOpenUI;window.drawSiege=drawSiege;window.sgPtr=sgPtr;
