// soldiers.js — 병사 도트 시안(1.5배 크기). 3가지 스타일 × 6병종 × 재료 4단계(천→가죽→구리→철). 모두 Canvas 코드.
(()=>{
const TM={p:{m:'#3d78f0',d:'#2450b8',l:'#9cc4ff'},e:{m:'#ee4646',d:'#a82230',l:'#ff9a8a'}};
const MAT={
 cloth:{m:'#e2d6b2',d:'#a89a74',l:'#faf2d6',blade:'#c8a468',edge:'#ecd29c',t:0,name:'천'},
 leather:{m:'#a8683a',d:'#6a3c20',l:'#d49c64',blade:'#8c929c',edge:'#c8ccd4',t:1,name:'가죽'},
 bronze:{m:'#c88a3a',d:'#7e4c14',l:'#f6c86a',blade:'#d89a40',edge:'#fcdc88',t:2,name:'구리'},
 iron:{m:'#9aa6bc',d:'#566078',l:'#e8f0fc',blade:'#cfd8e8',edge:'#ffffff',t:3,name:'철'}};
const C={sk:'#ffdcb4',skd:'#e8a880',blush:'#ff98a4',eye:'#2a1a2e',wd:'#c88a48',wdd:'#7a4a24',gold:'#ffd848',pt:'#5a4a78',boot:'#4a3020',straw:'#e8cc7a',strd:'#a88a40'};
const ST={ // 스타일별 비율
 A:{name:'A 방울형 (큰 머리 + 작은 몸)',hw:15,hh:13,ov:2,tw:11,th:9,lh:6,hair:'#4a3020'},
 M:{name:'M 모찌형 (머리와 몸이 한 덩어리)',hw:17,hh:14,ov:5,tw:11,th:8,lh:4,hair:'#4a3020'},
 H:{name:'H 투구형 (투구가 얼굴보다 큼)',hw:13,hh:10,ov:2,tw:11,th:9,lh:6,hair:'#4a3020',hat:2},
 B:{name:'B 소년 장수',hw:11,hh:10,ov:1,tw:11,th:13,lh:9,hair:'#3a2a1c'},
 C:{name:'C 상투 전포',hw:13,hh:11,ov:1,tw:12,th:12,lh:7,hair:'#2a2030'}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const R=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function line(r,x0,y0,x1,y1,c,t=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx-dy;
 for(;;){r(x0,y0,t,t,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>-dy){e-=dy;x0+=sx}if(e2<dx){e+=dx;y0+=sy}}}
function disc(r,cx,cy,rad,c){for(let dy=-rad;dy<=rad;dy++){const hw=Math.round(Math.sqrt(rad*rad-dy*dy+rad*.4));r(cx-hw,cy+dy,hw*2+1,1,c)}}
function outline(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){const k=(y*w+x)*4;o[k]=40;o[k+1]=24;o[k+2]=44;o[k+3]=255}
 g.putImageData(new ImageData(o,w,h),0,0)}
// ---------- 얼굴 ----------
function face(r,s,x,y){const S=ST[s],w=S.hw,h=S.hh;
 r(x+1,y,w-2,h,C.sk);r(x,y+1,w,h-2,C.sk);r(x+1,y+h-1,w-2,1,C.skd);r(x+w-2,y+2,2,h-4,C.skd);
 // 머리카락(뒤통수)
 r(x-1,y+1,3,h-3,S.hair);r(x,y,w-3,2,S.hair);
 if(s=='A'){const ey=y+h-6;r(x+w-7,ey,2,3,C.eye);r(x+w-3,ey,2,3,C.eye);r(x+w-7,ey,1,1,'#fff');r(x+w-3,ey,1,1,'#fff');r(x+w-9,ey+3,2,1,C.blush);r(x+w-3,ey+3,2,1,C.blush)}
 if(s=='M'){const ey=y+h-6;r(x+w-8,ey,2,2,C.eye);r(x+w-4,ey,2,2,C.eye);r(x+w-10,ey+3,2,1,C.blush);r(x+w-3,ey+3,2,1,C.blush);r(x+w-6,ey+4,2,1,C.skd)}
 if(s=='H'){const ey=y+h-5;r(x+w-6,ey,2,2,C.eye);r(x+w-3,ey,2,2,C.eye);r(x+w-8,ey+2,2,1,C.blush)}
 if(s=='B'){const ey=y+h-5;r(x+w-6,ey,2,3,C.eye);r(x+w-3,ey,2,3,C.eye);r(x+w-6,ey,1,1,'#fff');r(x+w-3,ey,1,1,'#fff');
  r(x+w-7,ey-2,3,1,S.hair);r(x+w-4,ey-2,3,1,S.hair);r(x+w-8,ey+2,2,1,C.blush);r(x+w-5,ey+3,1,1,C.skd)}
 if(s=='C'){const ey=y+h-6;r(x+w-7,ey,3,2,C.eye);r(x+w-3,ey,3,2,C.eye);r(x+w-7,ey,1,1,'#fff');r(x+w-3,ey,1,1,'#fff');
  r(x+w-8,ey-2,3,1,S.hair);r(x+w-4,ey-3,3,1,S.hair);r(x+w-9,ey+2,2,1,C.blush);r(x+w-5,ey+3,2,1,C.skd)}}
// ---------- 투구/머리 장식 ----------
function head(r,o,x,y){const S=ST[o.style],K=MAT[o.mat],T=TM[o.team],t=K.t,ty=o.type,hb=S.hat||0;let w=S.hw+hb*2;x-=hb;y-=hb;
 if(ty==6){ // 삿갓
  const bw=w+8;r(x-4,y+1,bw,2,C.straw);r(x-4,y+2,bw,1,C.strd);r(x-2,y-3,w+4,4,C.straw);r(x,y-5,w,2,C.straw);r(x+2,y-6,w-4,1,C.strd);
  if(t>=1){r(x-4,y+2,bw,1,K.m)}if(t>=2){for(let i=0;i<bw;i+=4)r(x-4+i,y+1,1,1,K.l)}if(t>=3){r(x-1,y-2,w+2,1,K.m);r(x+w/2-1,y-8,3,3,T.m)}
  r(x+w,y+3,1,3,T.m);return}
 if(o.style=='C'&&t<=1){const hc=S.hair;r(x+w/2-2,y-6,5,5,hc);r(x+w/2-1,y-7,3,1,hc);r(x+w/2-1,y-6,1,1,'#6a5a7a');r(x-1,y-1,w+2,3,hc);r(x-1,y+1,w+2,1,t==0?T.m:K.d);r(x-2,y+1,2,6,hc);r(x+w/2-1,y+1,3,1,t?C.gold:'#fff');r(x+w/2-5,y-4,10,2,t?K.m:K.l);if(ty==2)r(x+w/2+3,y-9,2,4,'#e03030');if(ty==4)r(x+w-2,y-8,2,4,'#4ac86a');return}
 if(t==0){r(x-1,y-1,w+2,4,K.m);r(x-1,y-1,w+2,1,K.l);for(let i=1;i<w;i+=3)r(x+i,y,1,2,K.d);r(x-1,y+3,w+2,1,T.m);r(x-4,y+2,4,2,T.m);r(x-5,y+4,3,2,T.d);
  if(ty==2){r(x+w/2-1,y-4,3,3,'#e03030')}if(ty==4){r(x+w-2,y-4,2,3,'#4ac86a')}}
 if(t==1){r(x-1,y-2,w+2,6,K.m);r(x-1,y-2,w+2,1,K.l);r(x-1,y+3,w+2,1,K.d);r(x-2,y+2,3,5,K.d);r(x+w-3,y+3,3,1,K.d);r(x+w/2-1,y-4,3,2,K.d);
  if(ty==2){r(x+w/2-1,y-6,2,3,'#e03030')}if(ty==4){r(x+w-3,y-5,2,4,'#4ac86a')}if(ty==3||ty==1)r(x+w/2,y-5,2,3,T.m)}
 if(t==2){r(x-1,y-3,w+2,7,K.m);r(x,y-4,w,1,K.m);r(x-1,y-3,w+2,1,K.l);r(x,y-2,w-1,1,K.l);r(x-2,y+3,w+4,1,K.d);r(x-2,y+4,3,3,K.d);r(x+w/2-1,y-7,2,3,K.l);r(x+w/2-1,y-8,2,1,K.m);
  for(let i=1;i<w;i+=4)r(x+i,y+2,1,1,K.l);if(ty==2)r(x+w/2-1,y-11,3,4,'#e03030');else r(x+w/2-3,y-8,3,3,T.m);if(ty==4)r(x+w-2,y-6,2,4,'#4ac86a')}
 if(t==3){r(x-1,y-4,w+2,8,K.m);r(x,y-5,w,1,K.m);r(x-1,y-4,w+2,1,K.l);r(x+1,y-3,3,2,K.l);r(x-1,y+3,w+2,1,K.d);r(x-2,y+3,4,7,K.m);r(x-2,y+3,1,7,K.d);r(x-2,y+9,4,1,K.d);
  r(x+w/2-1,y-8,3,3,K.l);r(x+w/2,y-9,1,1,'#fff');r(x-1,y,w+2,1,K.d);
  r(x+w/2-2,y-14,4,6,ty==2?'#e03030':T.m);r(x+w/2-1,y-15,2,1,ty==2?'#ff8a7a':T.l);r(x+w/2+2,y-12,2,4,ty==2?'#a01818':T.d);if(ty==4)r(x+w-2,y-7,2,5,'#4ac86a')}}
// ---------- 몸통/갑옷 ----------
function body(r,o,fx,ty){const S=ST[o.style],K=MAT[o.mat],T=TM[o.team],tw=S.tw,th=S.th,t=K.t,x=fx-(tw>>1);
 // 망토(팀색) : 가죽 이상
 if(t>=1){r(x-4,ty+1,4,th+2,T.m);r(x-4,ty+1,1,th+2,T.d);r(x-3,ty+th,3,2,T.d)}
 // 속옷(팀색 도포)
 r(x,ty,tw,th,T.m);r(x,ty,2,th,T.d);r(x+1,ty,tw-2,1,T.l);r(x+tw-2,ty+1,2,th-1,T.d);
 if(o.style=='C'){r(x-2,ty+th-3,tw+4,8,T.m);r(x-2,ty+th+3,tw+4,2,K.m);r(x-2,ty+th+4,tw+4,1,K.d);r(x-2,ty+th-3,tw+4,1,T.l);r(x+tw/2,ty+th-2,1,6,T.d)} // 전포 자락
 if(t==0){r(x+tw/2-1,ty,2,4,'#fff8e0');r(x,ty+th-3,tw,2,K.m);r(x+tw/2-1,ty+th-3,2,2,C.gold)}
 if(t==1){r(x+1,ty+1,tw-2,th-4,K.m);r(x+tw/2,ty+1,1,th-4,K.d);r(x+1,ty+1,tw-2,1,K.l);r(x,ty+th-3,tw,2,K.d);r(x+tw/2-1,ty+th-3,2,2,C.gold);
  for(let i=ty+3;i<ty+th-4;i+=2)r(x+1,i,tw-2,1,K.d)}
 if(t==2){r(x,ty,tw,th-2,K.m);r(x,ty,tw,1,K.l);r(x,ty,1,th-2,K.l);r(x+tw-1,ty+1,1,th-3,K.d);for(let i=ty+3;i<ty+th-3;i+=3)r(x+1,i,tw-2,1,K.d);
  r(x-2,ty-1,4,4,K.m);r(x-2,ty-1,4,1,K.l);r(x+tw-2,ty-1,4,4,K.m);r(x+tw-2,ty-1,4,1,K.l);r(x,ty+th-3,tw,2,K.d);r(x+tw/2-1,ty+th-3,2,2,K.l);r(x+tw/2-1,ty+2,2,2,K.l)}
 if(t==3){r(x,ty,tw,th-1,K.m);r(x,ty,tw,1,'#fff');r(x,ty,1,th-1,K.l);r(x+tw-2,ty+1,2,th-2,K.d);r(x+tw/2-1,ty+1,2,th-3,K.d);r(x+tw/2,ty+1,1,th-3,K.l);
  r(x-3,ty-2,5,5,K.m);r(x-3,ty-2,5,1,'#fff');r(x-3,ty+2,5,1,K.d);r(x+tw-2,ty-2,5,5,K.m);r(x+tw-2,ty-2,5,1,'#fff');r(x+tw-2,ty+2,5,1,K.d);
  r(x,ty+th-3,tw,2,'#6a4a14');r(x+tw/2-1,ty+th-3,2,2,C.gold);for(let i=0;i<tw;i+=3){r(x+i,ty+th-1,3,3,K.m);r(x+i,ty+th+1,3,1,K.d)}
  r(x+1,ty+3,1,1,C.gold);r(x+tw-3,ty+3,1,1,C.gold);r(x+tw/2-3,ty-1,6,1,K.l)}}
function legs(r,o,fx,fy){const S=ST[o.style],K=MAT[o.mat],lh=S.lh,t=K.t;
 if(o.style=='C'&&!o.sit){r(fx-4,fy-3,3,3,C.pt);r(fx+1,fy-3,3,3,C.pt)}else{r(fx-5,fy-lh,4,lh,C.pt);r(fx+1,fy-lh,4,lh,C.pt)}
 const bt=t>=2?K.d:C.boot;r(fx-5,fy-2,5,2,bt);r(fx+1,fy-2,5,2,bt);
 if(t>=1&&o.style!='C'){r(fx-5,fy-lh+1,4,Math.min(4,lh-2),t==1?'#8a5230':K.m);r(fx+1,fy-lh+1,4,Math.min(4,lh-2),t==1?'#8a5230':K.m)}}
// ---------- 무기 ----------
function shield(r,o,x,y,rad){const K=MAT[o.mat],T=TM[o.team],t=K.t,rim=t==0?C.wdd:t==1?K.d:K.m;disc(r,x,y,rad,'#1c1420');disc(r,x,y,rad-1,t==0?C.wd:T.m);disc(r,x,y,rad-3,t==0?'#dcae6a':T.d);disc(r,x,y,rad-4,T.m);r(x-1,y-1,3,3,t>=2?K.l:C.gold);r(x-1,y-1,1,1,'#fff')
 for(let a=0;a<8;a++){const px=x+Math.round(Math.cos(a*.785)*(rad-1)),py=y+Math.round(Math.sin(a*.785)*(rad-1));r(px,py,1,1,t==0?C.wdd:K.l)}}
function weapon(r,o,fx,ty,hx,hy){const K=MAT[o.mat],T=TM[o.team],S=ST[o.style],t=K.t;
 const bl=K.blade,ed=K.edge;
 if(o.type==3){ // 검 + 원형 방패
  line(r,hx,hy,hx+7,hy-17,bl,3);line(r,hx+1,hy,hx+8,hy-17,ed,1);r(hx+7,hy-19,3,3,ed);r(hx-2,hy-1,7,2,t==0?C.wdd:C.gold);r(hx,hy+1,3,3,C.wdd);
  shield(r,o,fx+S.tw/2-1,ty+S.th-2,t>=2?6:5)}
 if(o.type==2){ // 극(갈래창)
  line(r,hx,hy+14,hx+3,hy-26,t==0?C.wd:C.wdd,2);r(hx+2,hy-33,3,8,bl);r(hx+3,hy-33,1,8,ed);r(hx+3,hy-35,1,3,ed);
  r(hx-3,hy-31,3,6,bl);r(hx-4,hy-31,1,5,ed);r(hx+5,hy-29,3,4,bl);r(hx+7,hy-30,1,3,ed);r(hx+1,hy-25,5,2,'#d03030');r(hx+4,hy-23,2,5,'#a01818')}
 if(o.type==5){ // 창 + 큰 방패
  line(r,hx-1,hy+12,hx+5,hy-30,t==0?C.wd:C.wdd,2);line(r,hx+5,hy-30,hx+6,hy-37,bl,3);r(hx+5,hy-39,2,3,ed);r(hx+3,hy-29,5,2,'#d03030');r(hx+5,hy-27,2,5,'#a01818');
  const sx=fx+S.tw/2-3,sy=ty+2;r(sx-1,sy-1,9,16,'#1c1420');r(sx,sy,7,14,t==0?C.wd:t==1?K.d:K.m);r(sx+1,sy+1,5,12,T.m);r(sx+1,sy+1,5,1,T.l);r(sx+5,sy+1,1,12,T.d);r(sx+2,sy+5,3,4,t>=2?K.l:C.gold);r(sx+3,sy+6,1,2,'#fff')}
 if(o.type==4){ // 연노
  const cx=fx+2,cy=ty+4;r(cx,cy,13,3,C.wd);r(cx,cy+2,13,1,C.wdd);r(cx-2,cy-1,3,6,C.wdd);r(cx+10,cy-6,3,15,t>=2?K.m:C.wdd);r(cx+10,cy-6,1,15,t>=2?K.l:C.wd);
  line(r,cx+11,cy-6,cx+4,cy+1,'#fff4d8');line(r,cx+11,cy+8,cx+4,cy+1,'#fff4d8');r(cx+4,cy,10,1,bl);r(cx+13,cy,3,1,ed);r(cx+5,cy-1,3,1,'#4ac86a');r(cx+3,cy+3,3,4,t==0?C.wdd:K.d)}
 if(o.type==6){ // 활 + 화살통
  const bx=fx+S.tw/2+4,by=ty+3;for(let tt=-10;tt<=10;tt++){const x=bx+Math.round(3-tt*tt/30);r(x,by+tt,2,1,t==0?C.wd:t==1?'#8a5230':K.m)}
  line(r,bx,by-10,bx-4,by,'#fff4d8');line(r,bx,by+10,bx-4,by,'#fff4d8');r(bx-4,by,13,1,'#e8e0c8');r(bx+9,by-1,3,3,bl);r(bx+11,by,1,1,ed);r(bx-5,by-1,2,3,T.m);
  r(fx-S.tw/2-3,ty-3,4,11,C.wdd);r(fx-S.tw/2-3,ty-3,4,1,C.wd);r(fx-S.tw/2-2,ty-6,1,4,'#e8e0c8');r(fx-S.tw/2,ty-5,1,3,'#e8e0c8')}}
// ---------- 보병 ----------
function foot(o){const S=ST[o.style],g=o.g,r=R(g),fx=o.fx,fy=o.fy,ty=fy-S.lh-S.th,hx=fx-(S.hw>>1)+1,hy=ty-S.hh+S.ov;
 legs(r,o,fx,fy);body(r,o,fx,ty);
 // 앞팔/손
 const hand=[fx+(S.tw>>1)+1,ty+S.th-4];
 if(o.type==6||o.type==4)r(fx+2,ty+2,hand[0]-fx+3,3,MAT[o.mat].t>=2?MAT[o.mat].m:TM[o.team].d);
 face(r,o.style,hx,hy);head(r,o,hx,hy);
 weapon(r,o,fx,ty,hand[0],hand[1]);r(hand[0]-1,hand[1]-1,3,3,C.sk)}
// ---------- 기병 ----------
function ride(o){const g=o.g,r=R(g),K=MAT[o.mat],T=TM[o.team],t=K.t,fy=o.fy,hb=['#b07a4a','#7a4824','#dca470'];
 const ly=fy-17;
 // 다리 4개
 for(const[x,dx,col] of[[ -9,0,hb[1]],[4,0,hb[1]],[-14,0,hb[0]],[9,0,hb[0]]]){r(o.fx+x,ly+4,4,13,col);r(o.fx+x,fy-3,4,3,'#2a1a2a')}
 line(r,o.fx-17,ly-2,o.fx-23,ly+9,'#5a3018',3);line(r,o.fx-23,ly+9,o.fx-22,ly+14,'#5a3018',2); // 꼬리
 r(o.fx-17,ly-8,34,14,hb[0]);r(o.fx-15,ly-9,30,1,hb[0]);r(o.fx-15,ly+5,30,2,hb[1]);r(o.fx-12,ly-8,24,3,hb[2]);
 // 마의(팀색 안장천)
 r(o.fx-9,ly-8,17,13,T.m);r(o.fx-9,ly-8,17,1,T.l);r(o.fx-9,ly+3,17,2,T.d);
 if(t>=1){r(o.fx+8,ly-6,4,11,K.m);r(o.fx+8,ly-6,1,11,K.l)} // 가슴띠
 if(t>=2){r(o.fx-9,ly-8,17,2,K.m);for(let i=0;i<17;i+=4)r(o.fx-9+i,ly-8,1,2,K.l)}
 if(t>=3){r(o.fx-9,ly-6,17,9,K.m);r(o.fx-9,ly-6,17,1,'#fff');for(let i=0;i<17;i+=3)r(o.fx-9+i,ly+1,1,3,K.d);r(o.fx+6,ly-6,6,11,K.m)}
 // 목·머리
 r(o.fx+12,ly-16,8,12,hb[0]);r(o.fx+16,ly-21,10,11,hb[0]);r(o.fx+17,ly-22,8,1,hb[0]);r(o.fx+19,ly-24,3,3,hb[1]);r(o.fx+12,ly-17,4,12,'#5a3018'); // 갈기
 r(o.fx+22,ly-14,6,6,hb[2]);r(o.fx+26,ly-12,1,1,C.eye);r(o.fx+19,ly-17,3,4,C.eye);r(o.fx+19,ly-17,1,1,'#fff');r(o.fx+21,ly-12,2,1,C.blush);
 if(t>=2){r(o.fx+16,ly-22,4,10,K.m);r(o.fx+16,ly-22,4,1,K.l);r(o.fx+20,ly-16,5,2,K.m)}
 if(t>=3){r(o.fx+16,ly-23,3,2,'#e03030');r(o.fx+22,ly-14,6,3,K.m)}
 // 기수
 const S=ST[o.style],fx=o.fx-2,sit=ly-8,ty=sit-S.th+2;
 const oo=Object.assign({},o,{sit:1});
 r(fx-4,sit-3,4,7,C.pt);r(fx,sit-3,4,7,C.pt);r(fx-4,sit+3,5,2,C.boot);
 body(r,oo,fx,ty);const hx=fx-(S.hw>>1)+1,hy=ty-S.hh+S.ov;face(r,o.style,hx,hy);head(r,oo,hx,hy);
 // 창
 const hh=[fx+(S.tw>>1)+2,ty+S.th-3];line(r,hh[0]-4,hh[1]+8,hh[0]+9,hh[1]-28,t==0?C.wd:C.wdd,2);line(r,hh[0]+9,hh[1]-28,hh[0]+11,hh[1]-35,K.blade,3);r(hh[0]+10,hh[1]-37,2,3,K.edge);r(hh[0]+6,hh[1]-26,5,2,T.m);r(hh[0]+7,hh[1]-24,3,4,T.d);r(hh[0]-1,hh[1]-1,3,3,C.sk)}
// ---------- 생성 ----------
window.makeSoldier=function(type,style,mat,team){const W=type==1?64:46,H=type==1?74:64,c=mk(W,H),g=c.getContext('2d');
 const o={g,type,style,mat,team,fx:type==1?24:19,fy:type==1?H-4:H-3};
 if(type==1)ride(o);else foot(o);outline(c);return c};
window.SOLDIER_META={MAT,ST,TM};
})();
