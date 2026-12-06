// sprites.js — 병종 6종 코드 도트 스프라이트(이미지 파일 없음). buildSprites() → {1..6:{v:{p,e,h,w},a:{idle,walk,atk,gal?}}}
// 프레임 [sx,sy,sw,sh,ax,ay] 는 2배 확대 아틀라스 좌표(앵커=발밑). 오른쪽을 바라봄.
(()=>{
const K='#161018';
const TM={p:{m:'#3f6fe0',d:'#2849a8',l:'#8ab0ff'},e:{m:'#d84040',d:'#962228',l:'#ff8a78'},h:{m:'#f0c030',d:'#a87414',l:'#fff2a8'}};
const C={sk:'#f2bc8c',skd:'#c8885c',st:'#c9d0de',std:'#7b849e',sth:'#f8fbff',lea:'#8c5632',led:'#54301a',wd:'#b07a3c',wdd:'#6e4620',hair:'#2e1e16',gold:'#f4cc4c',pt:'#4a3c5c'};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function outline(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){const k=(y*w+x)*4;o[k]=22;o[k+1]=16;o[k+2]=24;o[k+3]=255}
 g.putImageData(new ImageData(o,w,h),0,0)}
const mkR=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
// 두께 t 선분
function line(r,x0,y0,x1,y1,c,t=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx-dy;
 for(;;){r(x0,y0,t,t,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>-dy){e-=dy;x0+=sx}if(e2<dx){e+=dx;y0+=sy}}}
// ---------- 공통 인체 ----------
// fx,fy: 발밑 중심. ph: 걷기 위상(0~3, -1=서있기) b: 상하 흔들림 lean: 상체 앞 쏠림
function legs(r,fx,fy,ph){const s=ph<0?0:[-2,0,2,0][ph],la=ph==1?1:0,lb=ph==3?1:0;
 for(const[x,l,sw]of[[fx-3-s*.5,lb,-1],[fx+1+s*.5,la,1]]){const h=7-l;r(x,fy-7,3,h-2,C.pt);r(x,fy-7,1,h-2,'#35294a');r(x,fy-2-l,3,2,C.led);r(x+1,fy-2-l,2,1,C.lea)}}
function torso(r,T,fx,fy,b,lean,col,dk){r(fx-4+lean,fy-15+b,8,9,col||T.m);r(fx-4+lean,fy-15+b,2,9,dk||T.d);r(fx-4+lean,fy-7+b,8,1,C.led);r(fx+lean,fy-7+b,1,1,C.gold)}
function head(r,fx,fy,b,lean,eye=1){const x=fx-2+lean+1,y=fy-20+b;r(x,y,5,5,C.sk);r(x,y+3,5,2,C.sk);r(x+3,y+3,2,1,C.skd);if(eye)r(x+3,y+2,1,1,K);}
function arm(r,sx,sy,hx,hy,col,hc=C.sk){line(r,sx,sy,hx,hy,col,2);r(hx,hy,2,2,hc)}
// ---------- 검병 ----------
function drawSword(g,T,P){const r=mkR(g),fx=12,fy=29,{ph,b,i,a,k}=P;
 const lean=k=='atk'?[0,-1,1,2,1][i]:0;
 legs(r,fx,fy,ph);
 // 검 뒷팔(등)
 torso(r,T,fx,fy,b,lean,C.lea,C.led);r(fx-4+lean,fy-15+b,8,2,T.m);r(fx-4+lean,fy-15+b,8,1,T.l);r(fx-1+lean,fy-14+b,2,7,T.m);
 head(r,fx,fy,b,lean);
 // 투구
 const hx=fx-1+lean,hy=fy-20+b;r(hx,hy-1,6,3,C.st);r(hx,hy-1,6,1,C.sth);r(hx,hy+2,1,3,C.std);r(hx+2,hy-3,2,2,T.m);r(hx+2,hy-4,1,1,T.l);
 // 방패(몸 앞)
 const shx=fx-1+lean+(k=='atk'&&i>=2?1:0),shy=fy-14+b;r(shx-1,shy,7,8,C.std);r(shx,shy+1,5,6,T.m);r(shx,shy+1,5,1,T.l);r(shx,shy+6,5,1,T.d);r(shx+1,shy+2,3,3,T.d);r(shx+2,shy+3,1,1,C.gold);
 // 검
 const hand=[fx+4+lean,fy-12+b],tips=k=='atk'?[[fx+3,fy-24],[fx+7,fy-25],[fx+13,fy-20],[fx+15,fy-14],[fx+12,fy-10]][i]:[[fx+8,fy-23],[fx+8,fy-23],[fx+8,fy-22],[fx+8,fy-22]][i%4]||[fx+8,fy-23];
 arm(r,fx+1+lean,fy-13+b,hand[0],hand[1],C.sk===0?0:C.lea);
 line(r,hand[0],hand[1],tips[0],tips[1],C.st);line(r,hand[0]+1,hand[1],tips[0]+1,tips[1],C.sth);
 r(hand[0]-1,hand[1]-1,3,1,C.gold);r(hand[0],hand[1]+1,1,2,C.wdd)}
// ---------- 극병(극=갈래창) ----------
function drawJi(g,T,P){const r=mkR(g),fx=12,fy=29,{ph,b,i,k}=P;const lean=k=='atk'?[-1,-1,1,2,1][i]:0;
 legs(r,fx,fy,ph);
 const hand=[fx+3+lean,fy-11+b];
 const tip=k=='atk'?[[fx-1,fy-27],[fx+2,fy-29],[fx+10,fy-18],[fx+14,fy-9],[fx+12,fy-8]][i]:[[fx+5,fy-27],[fx+5,fy-27],[fx+6,fy-26],[fx+6,fy-26]][i%4]||[fx+5,fy-27];
 const but=[hand[0]-(tip[0]-hand[0])*.45,hand[1]-(tip[1]-hand[1])*.45];
 line(r,but[0],but[1],tip[0],tip[1],C.wd);line(r,but[0]+1,but[1],tip[0]+1,tip[1],C.wdd);
 torso(r,T,fx,fy,b,lean,C.st,C.std);r(fx-3+lean,fy-14+b,6,1,C.sth);r(fx-1+lean,fy-13+b,2,6,T.m);r(fx-4+lean,fy-15+b,2,2,T.m);
 head(r,fx,fy,b,lean);const hx=fx-1+lean,hy=fy-20+b;r(hx,hy-2,6,4,C.st);r(hx,hy-2,6,1,C.sth);r(hx,hy+2,1,3,C.std);r(hx+2,hy-4,2,3,T.m);r(hx+3,hy-5,1,1,T.l);
 arm(r,fx+1+lean,fy-13+b,hand[0],hand[1],C.std);
 // 극 날(갈래)
 const dx=tip[0]-hand[0],dy=tip[1]-hand[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,px=-uy,py=ux;
 line(r,tip[0]-ux*3,tip[1]-uy*3,tip[0]+ux*3,tip[1]+uy*3,C.sth);
 line(r,tip[0]-ux*2+px*3,tip[1]-uy*2+py*3,tip[0]-ux*2-px*3,tip[1]-uy*2-py*3,C.st,1);
 line(r,tip[0]-ux*2+px*3,tip[1]-uy*2+py*3,tip[0]+ux*1+px*3,tip[1]+uy*1+py*3,C.sth);
 r(tip[0]-ux*5,tip[1]-uy*5,2,2,T.m)}
// ---------- 창병 ----------
function drawSpear(g,T,P){const r=mkR(g),fx=11,fy=29,{ph,b,i,k}=P;const lean=k=='atk'?[-1,-1,2,3,1][i]:0;
 legs(r,fx,fy,ph);
 const hand=[fx+5+lean+(k=='atk'&&i>=2?2:0),fy-11+b];
 const tip=k=='atk'?[[fx+11,fy-17],[fx+9,fy-14],[fx+19,fy-11],[fx+21,fy-10],[fx+15,fy-13]][i]:[[fx+13,fy-22],[fx+13,fy-22],[fx+13,fy-23],[fx+13,fy-23]][i%4]||[fx+13,fy-22];
 const but=[hand[0]-(tip[0]-hand[0])*.5,hand[1]-(tip[1]-hand[1])*.5];
 line(r,but[0],but[1],tip[0],tip[1],C.wd);line(r,but[0],but[1]+1,tip[0],tip[1]+1,C.wdd);
 torso(r,T,fx,fy,b,lean,C.lea,C.led);r(fx-3+lean,fy-14+b,6,2,T.m);
 head(r,fx,fy,b,lean);const hx=fx-1+lean,hy=fy-20+b;r(hx,hy-1,6,3,C.std);r(hx,hy-1,6,1,C.st);r(hx+5,hy+1,1,3,C.std);r(hx+1,hy-2,3,1,T.m);r(hx,hy+2,1,2,C.std);
 // 창날
 const dx=tip[0]-hand[0],dy=tip[1]-hand[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 line(r,tip[0],tip[1],tip[0]+ux*4,tip[1]+uy*4,C.sth,2);r(tip[0]-ux*1.5,tip[1]-uy*1.5,2,2,T.m);
 // 대형 방패
 const sx=fx-2+lean+(k=='atk'&&i==2?2:0),sy=fy-18+b;r(sx-1,sy-1,8,15,C.std);r(sx,sy,6,13,T.m);r(sx,sy,6,1,T.l);r(sx,sy,1,13,T.l);r(sx+5,sy,1,13,T.d);r(sx+1,sy+11,5,2,T.d);r(sx+2,sy+4,2,4,C.gold);r(sx+2,sy+5,2,2,T.d);
 arm(r,sx+2,fy-12+b,hand[0],hand[1],C.lea)}
// ---------- 연노병 ----------
function drawXbow(g,T,P){const r=mkR(g),fx=11,fy=29,{ph,b,i,k}=P;const rec=k=='atk'?[0,0,-2,-1,0][i]:0,lean=rec;
 legs(r,fx,fy,ph);torso(r,T,fx,fy,b,lean,T.m,T.d);r(fx-3+lean,fy-15+b,6,2,C.lea);r(fx-4+lean,fy-13+b,2,5,C.led);
 head(r,fx,fy,b,lean);const hx=fx-1+lean,hy=fy-20+b;r(hx,hy-1,6,2,C.std);r(hx,hy-1,6,1,C.st);r(hx-1,hy+1,2,4,C.std);r(hx+3,hy-2,2,1,T.m);
 // 노
 const cy=fy-12+b+(k=='atk'&&i==3?1:0),cx=fx+1+lean+rec;
 r(cx,cy,12,2,C.wd);r(cx,cy+1,12,1,C.wdd);r(cx-1,cy-1,2,4,C.wdd);r(cx+9,cy-6,2,14,C.wdd);r(cx+9,cy-6,1,14,C.lea);
 line(r,cx+9,cy-6,cx+4,cy+(k=='atk'&&i>=2?0:-1),C.sth);line(r,cx+9,cy+7,cx+4,cy+(k=='atk'&&i>=2?0:-1),C.sth);
 if(!(k=='atk'&&i>=2)){r(cx+4,cy-1,8,1,C.std);r(cx+11,cy-1,2,1,C.sth)}
 if(k=='atk'&&i==2){r(cx+12,cy-3,3,6,'#ffe890');r(cx+14,cy-1,4,2,'#fff8d0')}
 arm(r,fx+1+lean,fy-12+b,cx+3,cy,T.d);r(cx+2,cy,2,2,C.sk)}
// ---------- 궁병 ----------
function drawBow(g,T,P){const r=mkR(g),fx=11,fy=29,{ph,b,i,k}=P;const lean=0;
 legs(r,fx,fy,ph);torso(r,T,fx,fy,b,lean,C.lea,C.led);r(fx-3,fy-14+b,6,2,T.m);r(fx-4,fy-8+b,1,6,T.m);
 head(r,fx,fy,b,lean);const hx=fx-1,hy=fy-20+b;
 // 삿갓
 r(hx-2,hy-1,10,1,C.wd);r(hx-1,hy-2,8,1,C.wd);r(hx,hy-3,6,1,C.wdd);r(hx+1,hy-4,4,1,C.wdd);r(hx+2,hy-5,2,1,T.m);r(hx-2,hy-1,10,1,T.m);r(hx-2,hy,2,1,C.wdd);
 const draw=k=='atk'?[0,.5,1,0,0][i]:0,rel=k=='atk'&&i>=3;
 const bx=fx+7,by=fy-12+b;
 // 활
 for(let t=-8;t<=8;t++){const x=bx+Math.round(2-t*t/32);r(x,by+t,1,1,C.wd);if(t%3==0)r(x+1,by+t,1,1,C.wdd)}
 const sx=bx+(draw?-Math.round(draw*8)+1:0);
 line(r,bx,by-8,sx,by,'#f6ecd0');line(r,bx,by+8,sx,by,'#f6ecd0');
 if(draw>0)line(r,sx,by,bx+8,by,C.sth),r(bx+8,by-1,2,3,C.st);else if(k!='atk'||i<1)r(bx-1,by,10,1,C.sth);
 arm(r,fx+2,fy-13+b,bx+1,by,C.lea);if(draw>0)arm(r,fx+1,fy-13+b,sx,by,C.lea)}
// ---------- 기병 ----------
function drawCav(g,T,P){const r=mkR(g),fy=37,{ph,b,i,k}=P;const gal=k=='gal',cx=20;
 const hb=['#8e5a34','#6a4024','#b27a48'];const nod=(k=='idle')?(i>>1):0;
 // 말 다리 포즈 [윗x, 발x, 들림]
 const PS=k=='walk'?[[[24,27,2],[22,25,0],[12,10,0],[14,13,1]],[[24,26,0],[22,24,1],[12,11,1],[14,14,0]],[[24,25,0],[22,24,2],[12,12,2],[14,15,0]],[[24,26,1],[22,25,0],[12,10,0],[14,12,2]]][i%4]
  :gal?[[[28,38,3],[26,35,2],[12,5,0],[14,8,1]],[[28,36,1],[26,33,0],[12,7,1],[14,10,0]],[[28,34,0],[26,31,1],[12,10,0],[14,13,2]],[[28,36,2],[26,33,3],[12,8,2],[14,11,0]]][i%4]
  :[[[24,25,0],[22,23,0],[12,11,0],[14,14,0]]][0];
 const ly=29,bb=gal?[0,-1,0,1][i%4]:0;
 for(const j of[1,3,0,2]){const[tx,fx2,l]=PS[j],back=j==1||j==3;const col=back?hb[1]:hb[0];line(r,tx,ly+bb,fx2,fy-l,col,3);r(fx2,fy-l-1,3,2,K);r(fx2,fy-l-1,3,1,'#2a2030')}
 // 꼬리
 line(r,10,ly-7+bb,5,ly+1+bb+(gal?-2:0),'#2e1e16',2);r(4,ly+bb+(gal?-2:1),2,3,'#2e1e16');
 // 몸통
 r(11,ly-9+bb,19,10,hb[0]);r(12,ly-10+bb,17,1,hb[0]);r(11,ly-1+bb,19,2,hb[1]);r(13,ly-9+bb,15,2,hb[2]);r(29,ly-9+bb,2,8,hb[0]);
 // 마의(팀색)
 r(11,ly-9+bb,9,9,T.m);r(11,ly-9+bb,9,1,T.l);r(11,ly-2+bb,9,2,T.d);r(14,ly-5+bb,3,3,C.gold);
 // 목·머리(대각선 말머리)
 const hn=gal?3:0,nd=nod;line(r,27,ly-6+bb,33+hn,ly-17+bb+nd,hb[0],6);r(26,ly-9+bb,5,6,hb[0]);
 line(r,28,ly-10+bb,32+hn,ly-18+bb+nd,'#2e1e16',2);
 const hx=33+hn,hy=ly-19+bb+nd;line(r,hx,hy,hx+4,hy+7,hb[0],5);line(r,hx+4,hy+7,hx+5,hy+9,hb[2],4);r(hx+2,hy-2,2,3,hb[1]);r(hx+1,hy-3,1,2,'#2e1e16');r(hx+3,hy+2,1,1,K);r(hx+5,hy+10,1,1,K);
 // 기수
 const rb=gal?2:0,ry=ly-10+bb,rx=cx+rb;
 r(rx-2,ry-1,5,2,C.led);r(rx-3,ry-9+0,8,9,T.m);r(rx-3,ry-9,2,9,T.d);r(rx-3,ry-1,8,1,C.led);r(rx-2,ry-8,6,1,T.l);r(rx-3,ry-9,8,3,C.st);r(rx-3,ry-9,8,1,C.sth);
 r(rx+5-(gal?0:1),ry-12,5,5,C.sk);r(rx+6,ry-10,1,1,K);r(rx+5,ry-14,6,3,C.st);r(rx+5,ry-14,6,1,C.sth);r(rx+9,ry-12,2,4,C.std);r(rx+7,ry-17,2,3,T.m);r(rx+8,ry-18,1,1,T.l);
 line(r,rx+3,ry-4,rx+4,ry+3,C.pt,3);r(rx+3,ry+3,3,2,C.led);
 // 무기
 const hand=[rx+8,ry-6];
 if(k=='atk'){const tp=[[rx+4,ry-22],[rx+12,ry-22],[rx+19,ry-14],[rx+19,ry-6],[rx+12,ry-3]][i];arm(r,rx+3,ry-7,hand[0]-2,hand[1],T.d);line(r,hand[0],hand[1],tp[0],tp[1],C.st);line(r,hand[0]+1,hand[1],tp[0]+1,tp[1],C.sth);r(hand[0]-1,hand[1]-1,3,1,C.gold)}
 else{const tp=gal?[rx+27,ry+1]:[rx+11,ry-27+nod];arm(r,rx+3,ry-7,hand[0]-1,hand[1],T.d);line(r,rx+(gal?-3:5),ry+(gal?-5:2),tp[0],tp[1],C.wd);line(r,rx+(gal?-3:5),ry+(gal?-4:3),tp[0],tp[1]+1,C.wdd);
  r(0,0,0,0,K);line(r,tp[0],tp[1],tp[0]+(gal?4:1),tp[1]+(gal?0:-4),C.sth,2);
  const fp=[tp[0]-(gal?6:1),tp[1]+(gal?-1:3)];r(fp[0],fp[1],gal?5:1,gal?3:5,T.m);r(fp[0],fp[1],gal?5:1,1,T.l)}
 // 방패 없음. 
}
const DEF={
 3:{fn:drawSword,W:32,H:32,fx:12,fy:29},2:{fn:drawJi,W:32,H:34,fx:12,fy:31},5:{fn:drawSpear,W:36,H:32,fx:11,fy:29},
 4:{fn:drawXbow,W:32,H:32,fx:11,fy:29},6:{fn:drawBow,W:34,H:32,fx:11,fy:29},1:{fn:drawCav,W:54,H:42,fx:20,fy:37}};
// 2번(극병)만 키가 커서 fy 보정
function buildOne(f,team){const D=DEF[f],T=TM[team],anims={idle:4,walk:4,atk:5};if(f==1)anims.gal=4;
 const names=Object.keys(anims),cw=D.W*2,ch=D.H*2,N=Math.max(...Object.values(anims)),at=mk(cw*N,ch*names.length),ag=at.getContext('2d');ag.imageSmoothingEnabled=false;const A={};
 names.forEach((nm,row)=>{A[nm]=[];for(let i=0;i<anims[nm];i++){const c=mk(D.W,D.H),g=c.getContext('2d');
  const P={k:nm,i,ph:nm=='walk'||nm=='gal'?i:-1,b:nm=='idle'?(i>>1):nm=='walk'?(i%2?0:1):0};
  if(f==2){g.translate(0,2)}
  D.fn(g,T,P);outline(c);ag.drawImage(c,0,0,D.W,D.H,i*cw,row*ch,cw,ch);A[nm].push([i*cw,row*ch,cw,ch,D.fx*2+1,(D.fy+(f==2?2:0))*2+1])}});
 return{at,A}}
window.buildSprites=function(){const out={};
 for(let f=1;f<=6;f++){const v={},A0=null;let A;for(const t of['p','e','h']){const o=buildOne(f,t);v[t]=o.at;A=o.A}
  const w=mk(v.p.width,v.p.height),g=w.getContext('2d');g.drawImage(v.p,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);v.w=w;out[f]={v,a:A}}
 return out};
})();
