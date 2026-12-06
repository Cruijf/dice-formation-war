// sprites.js — 병종 6종 귀여운(치비) 도트 스프라이트를 Canvas 코드로 생성. 이미지 파일 없음.
// buildSprites() → {1..6:{v:{p,e,h,w},a:{idle,walk,atk,gal?}}}  프레임=[sx,sy,sw,sh,ax,ay] (1배 아틀라스, 앵커=발밑, 오른쪽을 바라봄)
(()=>{
const TM={p:{m:'#3d78f0',d:'#2450b8',l:'#9cc4ff'},e:{m:'#ee4646',d:'#a82230',l:'#ff9a8a'},h:{m:'#ffc828',d:'#c07818',l:'#fff4a0'}};
const C={sk:'#ffdcb4',skd:'#eaaa84',blush:'#ff98a4',eye:'#2a1a2e',st:'#d4dae8',std:'#8088a8',sth:'#ffffff',lea:'#a8683a',led:'#6a3c20',wd:'#c88a48',wdd:'#7a4a24',gold:'#ffd848',pt:'#5a4a78',boot:'#5a3a2a'};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function outline(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){const k=(y*w+x)*4;o[k]=40;o[k+1]=24;o[k+2]=44;o[k+3]=255}
 g.putImageData(new ImageData(o,w,h),0,0)}
const mkR=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function line(r,x0,y0,x1,y1,c,t=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx-dy;
 for(;;){r(x0,y0,t,t,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>-dy){e-=dy;x0+=sx}if(e2<dx){e+=dx;y0+=sy}}}
// ---------- 치비 공통 ----------
// 얼굴(11x9) : x,y = 좌상단
function face(r,x,y,hair){
 r(x+2,y,7,1,C.sk);r(x+1,y+1,9,1,C.sk);r(x,y+2,11,6,C.sk);r(x+1,y+8,9,1,C.sk);
 r(x+1,y+8,9,1,C.skd);r(x,y+7,11,1,C.skd);r(x+9,y+3,2,4,C.skd);
 // 머리카락
 r(x+2,y-1,7,1,hair);r(x+1,y,9,2,hair);r(x,y+2,3,3,hair);r(x+3,y+2,3,1,hair);
 // 눈(큰 눈 + 하이라이트) · 볼터치
 r(x+5,y+4,2,3,C.eye);r(x+8,y+4,2,3,C.eye);r(x+5,y+4,1,1,'#fff');r(x+8,y+4,1,1,'#fff');
 r(x+4,y+7,2,1,C.blush);r(x+9,y+7,1,1,C.blush)}
function legs(r,fx,fy,ph,b){const s=ph<0?0:[-1,0,1,0][ph],la=ph==1?1:0,lb=ph==3?1:0;
 r(fx-3+s,fy-3-lb,3,3+lb-1,C.pt);r(fx-3+s,fy-1,3,1,C.boot);r(fx+1-s,fy-3-la,3,3+la-1,C.pt);r(fx+1-s,fy-1,3,1,C.boot)}
function torso(r,T,fx,fy,b,lean,col,dk,belt){const x=fx-3+lean,y=fy-8+b;r(x,y,7,5,col||T.m);r(x,y,2,5,dk||T.d);r(x,y+4,7,1,belt||C.led);r(x+3,y+4,1,1,C.gold);r(x+1,y,5,1,T.l)}
function arm(r,x,y,hx,hy,col){line(r,x,y,hx,hy,col||C.skd,2);r(hx,hy,2,2,C.sk)}
// ---------- 검병 ----------
function drawSword(g,T,P){const r=mkR(g),fx=10,fy=24,{ph,b,i,k}=P,lean=k=='atk'?[0,-1,1,2,1][i]:0;
 legs(r,fx,fy,ph,b);torso(r,T,fx,fy,b,lean,C.lea,C.led);r(fx-3+lean,fy-8+b,7,2,T.m);
 const hx=fx-5+lean,hy=fy-17+b;face(r,hx,hy,'#7a4a2a');
 // 투구
 r(hx,hy-2,11,4,C.st);r(hx+1,hy-3,9,1,C.st);r(hx,hy-2,11,1,C.sth);r(hx,hy+1,2,5,C.std);r(hx+3,hy-5,3,3,T.m);r(hx+4,hy-6,1,1,T.l);r(hx+9,hy+1,2,1,C.std);
 // 방패
 const sx=fx-1+lean+(k=='atk'&&i>=2?1:0),sy=fy-9+b;r(sx-1,sy,7,7,C.std);r(sx,sy+1,5,5,T.m);r(sx,sy+1,5,1,T.l);r(sx+2,sy+3,1,1,C.gold);r(sx+1,sy+5,3,1,T.d);
 // 검
 const hand=[fx+4+lean,fy-9+b],tip=k=='atk'?[[fx+2,fy-22],[fx+7,fy-22],[fx+12,fy-17],[fx+13,fy-11],[fx+11,fy-8]][i]:[fx+8,fy-19];
 arm(r,fx+1+lean,fy-8+b,hand[0],hand[1]);line(r,hand[0],hand[1],tip[0],tip[1],C.st,2);line(r,hand[0]+1,hand[1],tip[0]+1,tip[1],C.sth,1);r(hand[0]-1,hand[1]-1,4,1,C.gold)}
// ---------- 극병 (갈래 도끼창) ----------
function drawJi(g,T,P){const r=mkR(g),fx=10,fy=26,{ph,b,i,k}=P,lean=k=='atk'?[-1,-1,1,2,1][i]:0;
 legs(r,fx,fy,ph,b);
 const hand=[fx+3+lean,fy-9+b],tip=k=='atk'?[[fx-1,fy-26],[fx+3,fy-27],[fx+11,fy-17],[fx+14,fy-9],[fx+12,fy-7]][i]:[fx+6,fy-25],
  but=[hand[0]-(tip[0]-hand[0])*.4,hand[1]-(tip[1]-hand[1])*.4];
 line(r,but[0],but[1],tip[0],tip[1],C.wd,2);
 torso(r,T,fx,fy,b,lean,C.st,C.std);r(fx-2+lean,fy-7+b,5,2,T.m);
 const hx=fx-5+lean,hy=fy-17+b;face(r,hx,hy,'#2a2030');
 r(hx,hy-2,11,4,C.std);r(hx+1,hy-3,9,1,C.st);r(hx,hy-2,11,1,C.st);r(hx,hy+1,2,5,C.std);r(hx+4,hy-6,2,4,'#e02828');r(hx+5,hy-7,1,2,'#ff7a6a');
 arm(r,fx+1+lean,fy-8+b,hand[0],hand[1]);
 const dx=tip[0]-hand[0],dy=tip[1]-hand[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,px=-uy,py=ux;
 line(r,tip[0]-ux*3,tip[1]-uy*3,tip[0]+ux*2,tip[1]+uy*2,C.sth,2);
 line(r,tip[0]-ux*2+px*4,tip[1]-uy*2+py*4,tip[0]-ux*2-px*4,tip[1]-uy*2-py*4,C.st,2);r(tip[0]-ux*4,tip[1]-uy*4,2,2,T.m)}
// ---------- 창병 ----------
function drawSpear(g,T,P){const r=mkR(g),fx=10,fy=24,{ph,b,i,k}=P,lean=k=='atk'?[-1,-1,2,2,1][i]:0;
 legs(r,fx,fy,ph,b);
 const hand=[fx+4+lean+(k=='atk'&&i>=2?2:0),fy-9+b],tip=k=='atk'?[[fx+10,fy-14],[fx+8,fy-12],[fx+19,fy-9],[fx+21,fy-9],[fx+15,fy-11]][i]:[fx+13,fy-19],
  but=[hand[0]-(tip[0]-hand[0])*.5,hand[1]-(tip[1]-hand[1])*.5];
 line(r,but[0],but[1],tip[0],tip[1],C.wd,2);
 torso(r,T,fx,fy,b,lean,C.lea,C.led);r(fx-2+lean,fy-7+b,5,2,T.m);
 const hx=fx-5+lean,hy=fy-17+b;face(r,hx,hy,'#3a2a1a');
 r(hx-1,hy-1,13,2,C.std);r(hx,hy-2,11,3,C.st);r(hx+1,hy-3,9,1,C.st);r(hx,hy-2,11,1,C.sth);r(hx+4,hy-5,3,2,T.m);
 const dx=tip[0]-hand[0],dy=tip[1]-hand[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 line(r,tip[0],tip[1],tip[0]+ux*4,tip[1]+uy*4,C.sth,3);r(tip[0]-ux*3,tip[1]-uy*3,3,2,T.m);
 const sx=fx-3+lean+(k=='atk'&&i==2?2:0),sy=fy-13+b;r(sx-1,sy,8,11,C.std);r(sx,sy+1,6,9,T.m);r(sx,sy+1,6,1,T.l);r(sx,sy+1,1,9,T.l);r(sx+5,sy+1,1,9,T.d);r(sx+2,sy+4,2,3,C.gold);
 arm(r,sx+3,fy-8+b,hand[0],hand[1],C.lea)}
// ---------- 연노병 ----------
function drawXbow(g,T,P){const r=mkR(g),fx=10,fy=24,{ph,b,i,k}=P,rec=k=='atk'?[0,0,-2,-1,0][i]:0,lean=rec;
 legs(r,fx,fy,ph,b);torso(r,T,fx,fy,b,lean,T.m,T.d);
 const hx=fx-5+lean,hy=fy-17+b;face(r,hx,hy,'#8a4a2a');
 r(hx,hy-2,11,3,C.std);r(hx+1,hy-3,9,1,C.st);r(hx,hy-2,11,1,C.st);r(hx-1,hy+1,2,5,C.std);r(hx+7,hy-4,4,1,'#4ac86a');r(hx+9,hy-5,3,1,'#8af09a');
 const cy=fy-9+b+(k=='atk'&&i==3?1:0),cx=fx+1+lean+rec;
 r(cx,cy,10,3,C.wd);r(cx,cy+2,10,1,C.wdd);r(cx-1,cy-1,2,5,C.wdd);r(cx+8,cy-5,2,12,C.wdd);r(cx+8,cy-5,1,12,C.lea);
 line(r,cx+8,cy-5,cx+3,cy+(k=='atk'&&i>=2?1:0),C.sth);line(r,cx+8,cy+6,cx+3,cy+(k=='atk'&&i>=2?1:0),C.sth);
 if(!(k=='atk'&&i>=2)){r(cx+3,cy,8,1,C.std);r(cx+10,cy,2,1,C.sth)}
 if(k=='atk'&&i==2){r(cx+11,cy-2,4,5,'#fff0a0');r(cx+14,cy,4,2,'#ffffff')}
 arm(r,fx+1+lean,fy-8+b,cx+3,cy,T.d)}
// ---------- 궁병 ----------
function drawBow(g,T,P){const r=mkR(g),fx=10,fy=24,{ph,b,i,k}=P;
 legs(r,fx,fy,ph,b);torso(r,T,fx,fy,b,0,'#58b868','#2a8040','#6a3c20');r(fx-3,fy-8+b,7,1,T.m);r(fx-3,fy-5+b,1,1,T.m);
 const hx=fx-5,hy=fy-17+b;face(r,hx,hy,'#5a3a22');
 // 삿갓
 r(hx-2,hy-1,15,2,C.wd);r(hx-1,hy-2,13,1,C.wd);r(hx+1,hy-3,9,1,C.wdd);r(hx+2,hy-4,7,1,C.wd);r(hx+4,hy-5,3,1,T.m);r(hx-2,hy,15,1,C.wdd);r(hx+9,hy+1,1,3,T.m);
 const draw=k=='atk'?[0,.5,1,0,0][i]:0,bx=fx+7,by=fy-10+b;
 for(let t=-7;t<=7;t++){const x=bx+Math.round(2-t*t/26);r(x,by+t,2,1,C.wd)}
 const sx=bx+(draw?-Math.round(draw*7)+1:0);
 line(r,bx,by-7,sx,by,'#fff4d8');line(r,bx,by+7,sx,by,'#fff4d8');
 if(draw>0){line(r,sx,by,bx+8,by,C.sth);r(bx+8,by-1,3,3,C.st)}else if(k!='atk'||i<1)r(bx-1,by,9,1,C.sth);
 arm(r,fx+1,fy-8+b,bx+1,by,C.skd);if(draw>0)arm(r,fx,fy-8+b,sx,by,C.skd)}
// ---------- 기병 (조랑말 + 꼬마 기수) ----------
function drawCav(g,T,P){const r=mkR(g),fy=29,{ph,b,i,k}=P,gal=k=='gal',cx=13;
 const hb=['#a8683a','#7a4824','#d89a62'];
 const PS=k=='walk'?[[[19,21,1],[17,19,0],[8,6,0],[10,9,1]],[[19,20,0],[17,18,1],[8,7,1],[10,10,0]],[[19,19,0],[17,17,2],[8,8,2],[10,11,0]],[[19,20,1],[17,18,0],[8,6,0],[10,10,2]]][i%4]
  :gal?[[[20,27,2],[18,24,1],[8,3,0],[10,6,1]],[[20,25,1],[18,22,0],[8,5,1],[10,8,0]],[[20,23,0],[18,21,1],[8,8,0],[10,11,2]],[[20,25,2],[18,22,2],[8,6,2],[10,9,0]]][i%4]
  :[[[19,19,0],[17,17,0],[8,8,0],[10,10,0]]][0];
 const ly=22,bb=gal?[0,-1,0,1][i%4]:(k=='idle'?(i>>1):0);
 for(const j of[1,3,0,2]){const[tx,fx2,l]=PS[j],back=j==1||j==3;line(r,tx,ly+bb,fx2,fy-1-l,back?hb[1]:hb[0],3);r(fx2-1,fy-1-l,4,2,'#2a1a2a')}
 // 꼬리
 line(r,7,ly-4+bb,3,ly+3+bb-(gal?2:0),'#5a3018',3);
 // 몸통(동글동글)
 r(7,ly-6+bb,15,8,hb[0]);r(8,ly-7+bb,13,1,hb[0]);r(8,ly+2+bb,13,1,hb[1]);r(9,ly-6+bb,11,2,hb[2]);
 r(7,ly-6+bb,8,8,T.m);r(8,ly-7+bb,6,1,T.m);r(7,ly-6+bb,8,1,T.l);r(7,ly+1+bb,8,1,T.d);r(10,ly-3+bb,2,2,C.gold);
 // 목·머리(큰 머리)
 const hn=gal?2:0,nd=k=='idle'?(i>>1):0;
 r(19,ly-9+bb,5,6,hb[0]);r(20+hn,ly-14+bb+nd,7,8,hb[0]);r(21+hn,ly-15+bb+nd,5,1,hb[0]);
 r(18,ly-11+bb,3,6,'#5a3018');r(20+hn,ly-15+bb+nd,2,2,'#5a3018');
 const hx=20+hn,hy=ly-14+bb+nd;r(hx+5,hy+3,4,4,hb[2]);r(hx+7,hy+4,1,1,C.eye);r(hx+3,hy+2,2,3,C.eye);r(hx+3,hy+2,1,1,'#fff');r(hx+4,hy+5,2,1,C.blush);r(hx+4,hy-2,2,3,hb[1]);
 // 꼬마 기수
 const rb=gal?2:0,rx=12+rb,ry=ly-6+bb;
 r(rx-3,ry-5,7,6,T.m);r(rx-3,ry-5,2,6,T.d);r(rx-2,ry-5,5,1,T.l);r(rx-3,ry,7,1,C.led);
 const fx2=rx-3,fy2=ry-14;face(r,fx2+1,fy2+1,'#6a3a22');
 r(fx2,fy2-1,11,4,C.st);r(fx2+1,fy2-2,9,1,C.st);r(fx2,fy2-1,11,1,C.sth);r(fx2,fy2+2,2,5,C.std);r(fx2+4,fy2-5,3,3,T.m);r(fx2+5,fy2-6,1,1,T.l);
 r(rx-1,ry+1,4,3,C.pt);r(rx-1,ry+3,5,1,C.boot);
 const hand=[rx+5,ry-3];
 if(k=='atk'){const tp=[[rx+3,ry-20],[rx+11,ry-19],[rx+17,ry-12],[rx+18,ry-4],[rx+11,ry]][i];arm(r,rx+2,ry-4,hand[0]-1,hand[1]);line(r,hand[0],hand[1],tp[0],tp[1],C.st,2);line(r,hand[0]+1,hand[1],tp[0]+1,tp[1],C.sth);r(hand[0]-1,hand[1]-1,4,1,C.gold)}
 else{const tp=gal?[rx+27,ry-1]:[rx+8,ry-26+(k=='idle'?(i>>1):0)];arm(r,rx+2,ry-4,hand[0]-1,hand[1]);line(r,rx+(gal?-2:7),ry+(gal?-3:1),tp[0],tp[1],C.wd,2);
  line(r,tp[0],tp[1],tp[0]+(gal?4:0),tp[1]+(gal?0:-4),C.sth,3);const fp=[tp[0]-(gal?7:0),tp[1]+(gal?-2:2)];r(fp[0],fp[1],gal?6:3,gal?4:5,T.m);r(fp[0],fp[1],gal?6:3,1,T.l)}}
const DEF={
 3:{fn:drawSword,W:30,H:28,fx:10,fy:24},2:{fn:drawJi,W:30,H:30,fx:10,fy:26},5:{fn:drawSpear,W:36,H:28,fx:10,fy:24},
 4:{fn:drawXbow,W:32,H:28,fx:10,fy:24},6:{fn:drawBow,W:30,H:28,fx:10,fy:24},1:{fn:drawCav,W:46,H:34,fx:13,fy:29}};
function buildOne(f,team){const D=DEF[f],T=TM[team],anims={idle:4,walk:4,atk:5};if(f==1)anims.gal=4;
 const names=Object.keys(anims),cw=D.W,ch=D.H,N=Math.max(...Object.values(anims)),at=mk(cw*N,ch*names.length),ag=at.getContext('2d');const A={};
 names.forEach((nm,row)=>{A[nm]=[];for(let i=0;i<anims[nm];i++){const c=mk(D.W,D.H),g=c.getContext('2d');
  const P={k:nm,i,ph:nm=='walk'||nm=='gal'?i:-1,b:nm=='idle'?(i>>1):nm=='walk'?(i%2?0:-1):0};
  D.fn(g,T,P);if(team=='h')crown(g,f,P);outline(c);ag.drawImage(c,i*cw,row*ch);A[nm].push([i*cw,row*ch,cw,ch,D.fx+.5,D.fy+1])}});
 return{at,A}}
// 영웅: 붉은 망토와 금 깃털
function crown(g,f,P){const r=mkR(g),fx=DEF[f].fx,fy=DEF[f].fy;if(f==1)return;
 const b=P.b||0;r(fx-6,fy-12+b,3,8,'#d83030');r(fx-7,fy-9+b,2,6,'#a01820');r(fx-3,fy-22+b,2,4,'#ff4040')}
window.buildSprites=function(){const out={};
 for(let f=1;f<=6;f++){const v={};let A;for(const t of['p','e','h']){const o=buildOne(f,t);v[t]=o.at;A=o.A}
  const w=mk(v.p.width,v.p.height),g=w.getContext('2d');g.drawImage(v.p,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);v.w=w;out[f]={v,a:A}}
 return out};
})();
