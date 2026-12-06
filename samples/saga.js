// saga.js — 병사 도트 시안 2차: 작은 키(2.5~3등신) + 4단계 음영 + 색 윤곽선(로망 사가풍 깊이감). 장비만 천→가죽→구리→철로 성장. 모두 Canvas 코드.
(()=>{
const RAMP={ // [어둠, 중간, 밝음, 하이라이트]
 skin:['#b87450','#e0a07a','#ffd0a4','#fff0d4'],
 cloth:['#9c9068','#cfc29a','#ece0bc','#fffadc'],leather:['#43240e','#744420','#a8683a','#d8a068'],
 bronze:['#64380c','#a4601a','#d89a40','#fcd478'],iron:['#38425c','#667490','#a8b4cc','#f0f6ff'],
 wood:['#5a3418','#8a5a2c','#bc884a','#dcb070'],straw:['#9c7a30','#d4b050','#ecd078','#fff0a8'],
 hair:['#1c1018','#3a2430','#5c3c48','#8c6470'],hair2:['#3a1c0c','#6a3c1c','#9c5e30','#cc8c58'],
 gold:['#8a5a10','#d8a020','#ffd848','#fff4a0'],red:['#701018','#b82828','#e85050','#ff9a8a'],green:['#1c5a2c','#3a9a4c','#6ad07c','#b8f4c0'],
 horse:['#5a3418','#8a5428','#b87c48','#dca470'],mane:['#2c160a','#4a2810','#6a3c1c','#8a5a2c']};
const TEAM={p:['#1c3a88','#2c58c8','#4a86f4','#a8ccff'],e:['#6c1426','#b02a3a','#e84e4e','#ffa090']};
const MATS={cloth:{ramp:RAMP.cloth,blade:RAMP.wood,t:0,name:'천'},leather:{ramp:RAMP.leather,blade:['#4a4e58','#7c828e','#b4bac4','#e8ecf4'],t:1,name:'가죽'},
 bronze:{ramp:RAMP.bronze,blade:RAMP.bronze,t:2,name:'구리'},iron:{ramp:RAMP.iron,blade:RAMP.iron,t:3,name:'철'}};
const PROP={ // 비율
 S:{name:'S 2.5등신',hw:12,hh:11,tw:8,th:7,lh:5,arm:6},
 T:{name:'T 3등신',hw:10,hh:9,tw:9,th:9,lh:8,arm:7}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const R=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function line(r,x0,y0,x1,y1,c,t=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx-dy;
 for(;;){r(x0,y0,t,t,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>-dy){e-=dy;x0+=sx}if(e2<dx){e+=dx;y0+=sy}}}
// 색 윤곽선: 이웃 색을 어둡게 해서 외곽선으로 사용
function outline(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)){let k=-1;for(const[dx,dy]of[[0,1],[-1,0],[1,0],[0,-1]])if(A(x+dx,y+dy)){k=((y+dy)*w+x+dx)*4;break}
  if(k>=0){const i=(y*w+x)*4;o[i]=d.data[k]*.34|0;o[i+1]=d.data[k+1]*.28|0;o[i+2]=d.data[k+2]*.34|0;o[i+3]=255}}
 g.putImageData(new ImageData(o,w,h),0,0)}
// 음영 블록
function blk(r,x,y,w,h,p){r(x,y,w,h,p[1]);r(x,y,w,1,p[2]);r(x,y,1,h,p[2]);r(x+w-1,y+1,1,h-1,p[0]);r(x+1,y+h-1,w-1,1,p[0]);r(x,y,1,1,p[3])}
function cyl(r,x,y,w,h,p){r(x,y,w,h,p[1]);r(x,y,1,h,p[2]);if(w>2)r(x+w-1,y,1,h,p[0]);if(w>3)r(x+w-2,y,1,h,p[0]);r(x,y,1,Math.min(2,h),p[3])}
function disc(r,cx,cy,rad,p){for(let dy=-rad;dy<=rad;dy++){const hw=Math.round(Math.sqrt(rad*rad-dy*dy+rad*.4));r(cx-hw,cy+dy,hw*2+1,1,p[1])}
 for(let dy=-rad;dy<=rad;dy++){const hw=Math.round(Math.sqrt(rad*rad-dy*dy+rad*.4));r(cx-hw,cy+dy,1,1,dy<0?p[2]:p[1]);r(cx+hw,cy+dy,1,1,p[0])}r(cx-1,cy-rad,2,1,p[3])}
// ---------- 머리 ----------
function head(r,o,x,y){const P=PROP[o.prop],K=MATS[o.mat],T=TEAM[o.team],t=K.t,ty=o.type,w=P.hw,h=P.hh,sk=RAMP.skin,hr=ty==2||ty==5?RAMP.hair:RAMP.hair2;
 // 뒷머리
 r(x-1,y+2,2,h-3,hr[0]);r(x-1,y+2,1,h-4,hr[1]);
 // 얼굴
 r(x+1,y,w-2,h,sk[1]);r(x,y+1,w,h-2,sk[1]);r(x+1,y,w-2,1,sk[2]);r(x,y+1,1,h-3,sk[2]);r(x+w-2,y+2,2,h-3,sk[0]);r(x+1,y+h-1,w-2,1,sk[0]);r(x+2,y+1,2,1,sk[3]);
 // 눈·볼
 const ey=y+h-4;r(x+w-5,ey,1,2,'#2a1a2e');r(x+w-2,ey,1,2,'#2a1a2e');r(x+w-5,ey,1,1,'#6a4a6a');r(x+w-6,ey+2,2,1,'#f0907c');r(x+w-3,ey+2,2,1,'#f0907c');
 if(ty==2||ty==1){r(x+w-6,ey-1,3,1,hr[0]);r(x+w-3,ey-1,3,1,hr[0])}
 // 앞머리
 r(x+1,y-1,w-2,2,hr[1]);r(x+2,y-1,w-4,1,hr[2]);r(x,y,3,3,hr[1]);r(x+3,y,w-5,1,hr[1]);r(x+w-3,y+1,3,1,hr[1]);r(x+3,y-1,2,1,hr[3]);
 const hy=y;
 // 투구/모자
 if(ty==6){const bw=w+8;r(x-4,hy,bw,2,RAMP.straw[1]);r(x-4,hy,bw,1,RAMP.straw[2]);r(x-4,hy+2,bw,1,RAMP.straw[0]);r(x-1,hy-4,w+2,4,RAMP.straw[1]);r(x-1,hy-4,w+2,1,RAMP.straw[3]);r(x,hy-5,w,1,RAMP.straw[2]);r(x-1,hy-2,1,2,RAMP.straw[2]);
  for(let i=0;i<bw;i+=3)r(x-4+i,hy+1,1,1,RAMP.straw[0]);if(t>=1)r(x-4,hy+1,bw,1,K.ramp[1]);if(t>=2){r(x-4,hy,1,3,K.ramp[2]);r(x+bw-5,hy,1,3,K.ramp[2]);}if(t>=3)r(x+w/2-1,hy-8,3,4,T[2]);
  r(x+w-1,hy+3,1,4,T[1]);return}
 if(t==0){blk(r,x-1,y-2,w+2,4,K.ramp);r(x-1,y+1,w+2,1,T[1]);r(x-4,y,3,2,T[1]);r(x-5,y+2,3,2,T[0]);for(let i=1;i<w;i+=3)r(x+i,y-1,1,2,K.ramp[0]);
  if(ty==2)r(x+w/2-1,y-4,3,3,RAMP.red[2]);if(ty==4)r(x+w-2,y-4,2,3,RAMP.green[2])}
 if(t==1){blk(r,x-1,y-3,w+2,5,K.ramp);r(x-1,y+1,w+2,1,K.ramp[0]);r(x-2,y,3,5,K.ramp[0]);r(x-2,y,1,4,K.ramp[1]);r(x+w-3,y+1,3,1,K.ramp[0]);r(x+w/2-1,y-4,2,1,K.ramp[2]);r(x+w/2,y-2,1,1,RAMP.gold[2]);
  if(ty==2)r(x+w/2-1,y-6,2,3,RAMP.red[2]);if(ty==4)r(x+w-3,y-6,2,4,RAMP.green[2]);if(ty==1||ty==3)r(x+w/2,y-6,2,3,T[2])}
 if(t==2){blk(r,x-1,y-4,w+2,6,K.ramp);r(x,y-5,w,1,K.ramp[2]);r(x-1,y+1,w+2,1,K.ramp[0]);r(x-2,y,3,6,K.ramp[1]);r(x-2,y+5,3,1,K.ramp[0]);r(x+w/2-1,y-7,2,2,K.ramp[3]);r(x+w/2-1,y-4,1,4,K.ramp[2]);
  if(ty==2)r(x+w/2-2,y-11,3,5,RAMP.red[2]);else r(x+w/2-3,y-8,3,3,T[2]);if(ty==4)r(x+w-2,y-8,2,4,RAMP.green[2]);r(x+w-1,y-2,2,2,RAMP.gold[2])}
 if(t==3){blk(r,x-1,y-5,w+2,7,K.ramp);r(x,y-6,w,1,K.ramp[2]);r(x+1,y-5,3,2,K.ramp[3]);r(x-1,y+1,w+2,1,K.ramp[0]);r(x-2,y,4,8,K.ramp[1]);r(x-2,y,1,7,K.ramp[2]);r(x-2,y+7,4,1,K.ramp[0]);r(x+w-2,y-1,1,4,K.ramp[0]);r(x+w/2-1,y-4,1,5,K.ramp[2]);
  r(x+w/2-1,y-9,3,3,K.ramp[3]);const pc=ty==2?RAMP.red:T;r(x+w/2-2,y-15,4,7,pc[2]);r(x+w/2-2,y-15,1,6,pc[3]);r(x+w/2+1,y-13,2,5,pc[0]);if(ty==4)r(x+w-2,y-9,2,5,RAMP.green[2])}}
// ---------- 몸 ----------
function body(r,o,fx,ty){const P=PROP[o.prop],K=MATS[o.mat],T=TEAM[o.team],t=K.t,tw=P.tw,th=P.th,x=fx-(tw>>1);
 // 망토(가죽 이상)
 if(t>=1){cyl(r,x-4,ty+1,4,th+3,T);r(x-4,ty+th+3,4,1,T[0]);r(x-3,ty+th+2,2,1,T[0])}
 // 팔(뒤)
 cyl(r,x-2,ty+1,3,P.arm-1,T);r(x-2,ty+P.arm,3,2,RAMP.skin[1]);
 // 도포
 cyl(r,x,ty,tw,th,T);r(x+tw-1,ty,1,th,T[0]);r(x+1,ty,tw-3,1,T[3]);
 if(t==0){r(x+tw/2-1,ty,2,3,RAMP.cloth[3]);r(x+tw/2,ty+2,1,1,RAMP.cloth[2]);blk(r,x,ty+th-2,tw,2,RAMP.cloth);r(x+tw/2-1,ty+th-2,2,2,RAMP.gold[2])}
 if(t==1){blk(r,x+2,ty+1,tw-4,th-3,K.ramp);r(x+tw/2,ty+2,1,th-4,K.ramp[0]);for(let i=ty+3;i<ty+th-3;i+=2)r(x+3,i,tw-6,1,K.ramp[0]);blk(r,x,ty+th-2,tw,2,K.ramp);r(x+tw/2-1,ty+th-2,2,2,RAMP.gold[2]);r(x+1,ty,2,2,K.ramp[2]);r(x+tw-3,ty,2,2,K.ramp[2])}
 if(t==2){blk(r,x,ty,tw,th-2,K.ramp);r(x+1,ty+1,tw-3,1,K.ramp[3]);for(let i=ty+3;i<ty+th-3;i+=3)r(x+1,i,tw-2,1,K.ramp[0]);r(x+tw/2-1,ty+2,2,2,K.ramp[3]);
  blk(r,x-3,ty-1,5,4,K.ramp);blk(r,x+tw-2,ty-1,5,4,K.ramp);blk(r,x,ty+th-2,tw,2,RAMP.leather);r(x+tw/2-1,ty+th-2,2,2,RAMP.gold[3])}
 if(t==3){blk(r,x,ty,tw,th-2,K.ramp);r(x+1,ty+1,tw-3,1,K.ramp[3]);r(x+tw/2-1,ty+1,2,th-4,K.ramp[0]);r(x+tw/2,ty+1,1,th-4,K.ramp[2]);
  blk(r,x-3,ty-2,6,5,K.ramp);r(x-3,ty-2,6,1,K.ramp[3]);blk(r,x+tw-3,ty-2,6,5,K.ramp);r(x+tw-3,ty-2,6,1,K.ramp[3]);r(x-2,ty,1,1,RAMP.gold[3]);r(x+tw+1,ty,1,1,RAMP.gold[3]);
  blk(r,x,ty+th-2,tw,2,RAMP.leather);r(x+tw/2-1,ty+th-2,2,2,RAMP.gold[3]);for(let i=0;i<tw;i+=3){blk(r,x+i,ty+th,3,3,K.ramp)}r(x+2,ty+3,1,1,RAMP.gold[3]);r(x+tw-3,ty+3,1,1,RAMP.gold[3])}}
function legs(r,o,fx,fy){const P=PROP[o.prop],K=MATS[o.mat],t=K.t,lh=P.lh,pa=RAMP.cloth;
 const pc=t<=1?RAMP.cloth:t==2?RAMP.leather:RAMP.iron;
 cyl(r,fx-4,fy-lh,3,lh-2,pc);cyl(r,fx+1,fy-lh,3,lh-2,pc);
 const bt=t>=2?K.ramp:RAMP.leather;blk(r,fx-5,fy-3,4,3,bt);blk(r,fx+1,fy-3,5,3,bt);r(fx-5,fy-3,4,1,RAMP.cloth[2]);r(fx+1,fy-3,5,1,RAMP.cloth[2]);if(t>=2){r(fx-4,fy-lh+1,2,2,K.ramp[2]);r(fx+2,fy-lh+1,2,2,K.ramp[2])}}
// ---------- 무기 ----------
function shield(r,o,x,y,rad){const K=MATS[o.mat],T=TEAM[o.team],t=K.t;disc(r,x,y,rad,t==0?RAMP.wood:K.ramp);disc(r,x,y,rad-2,T);r(x-1,y-1,3,3,t>=2?K.ramp[3]:RAMP.gold[2]);r(x-1,y-1,1,1,'#fff')}
function weapon(r,o,fx,ty,hx,hy){const P=PROP[o.prop],K=MATS[o.mat],T=TEAM[o.team],t=K.t,bl=K.blade,pole=RAMP.wood;
 if(o.type==3){line(r,hx,hy,hx+6,hy-14,bl[1],3);line(r,hx+1,hy-1,hx+7,hy-14,bl[3],1);line(r,hx-1,hy,hx+5,hy-14,bl[0],1);r(hx+6,hy-16,3,3,bl[3]);r(hx-2,hy-1,6,2,RAMP.gold[2]);r(hx,hy+1,2,3,RAMP.wood[0]);shield(r,o,fx+(P.tw>>1)-2,ty+P.th-2,t>=2?5:4)}
 if(o.type==2){line(r,hx,hy+12,hx+2,hy-20,pole[1],2);line(r,hx,hy+12,hx,hy-20,pole[2],1);r(hx+1,hy-27,3,8,bl[1]);r(hx+1,hy-27,1,8,bl[3]);r(hx+2,hy-29,1,3,bl[3]);r(hx-3,hy-25,3,6,bl[1]);r(hx-3,hy-25,1,5,bl[3]);r(hx+4,hy-24,3,4,bl[1]);r(hx+6,hy-25,1,3,bl[3]);r(hx,hy-19,5,2,RAMP.red[2]);r(hx+3,hy-17,2,5,RAMP.red[0])}
 if(o.type==5){line(r,hx-1,hy+10,hx+4,hy-24,pole[1],2);line(r,hx-1,hy+10,hx+3,hy-24,pole[2],1);line(r,hx+4,hy-24,hx+5,hy-30,bl[1],3);r(hx+4,hy-32,2,3,bl[3]);r(hx+2,hy-23,5,2,RAMP.red[2]);r(hx+4,hy-21,2,4,RAMP.red[0]);
  const sx=fx+(P.tw>>1)-2,sy=ty+1;blk(r,sx,sy,7,12,t==0?RAMP.wood:K.ramp);blk(r,sx+1,sy+1,5,10,T);r(sx+2,sy+4,3,3,t>=2?K.ramp[3]:RAMP.gold[2])}
 if(o.type==4){const cx=fx+2,cy=ty+3;cyl(r,cx,cy,11,3,RAMP.wood);r(cx-2,cy-1,3,5,RAMP.wood[0]);cyl(r,cx+8,cy-5,3,13,t>=2?K.ramp:RAMP.wood);line(r,cx+9,cy-5,cx+3,cy+1,'#fff4d8');line(r,cx+9,cy+7,cx+3,cy+1,'#fff4d8');r(cx+3,cy-1,8,1,bl[2]);r(cx+10,cy-1,3,1,bl[3]);r(cx+4,cy-2,3,1,RAMP.green[2])}
 if(o.type==6){const bx=fx+(P.tw>>1)+3,by=ty+2;for(let tt=-9;tt<=9;tt++){const x=bx+Math.round(3-tt*tt/27);r(x,by+tt,2,1,t==0?RAMP.wood[1]:t==1?RAMP.leather[2]:K.ramp[2])}
  line(r,bx,by-9,bx-3,by,'#fff4d8');line(r,bx,by+9,bx-3,by,'#fff4d8');r(bx-3,by,11,1,'#e8e0c8');r(bx+8,by-1,3,3,bl[2]);r(bx-4,by-1,2,3,T[2]);
  cyl(r,fx-(P.tw>>1)-3,ty-3,3,10,RAMP.leather);r(fx-(P.tw>>1)-2,ty-5,1,3,'#e8e0c8');r(fx-(P.tw>>1),ty-4,1,2,'#e8e0c8')}}
function foot(o){const P=PROP[o.prop],g=o.g,r=R(g),fx=o.fx,fy=o.fy,ty=fy-P.lh-P.th,hx=fx-(P.hw>>1)+1,hy=ty-P.hh+2;
 legs(r,o,fx,fy);body(r,o,fx,ty);
 const hand=[fx+(P.tw>>1)+1,ty+P.th-3];
 if(o.type==6||o.type==4){cyl(r,fx+1,ty+1,hand[0]-fx+3,3,TEAM[o.team])}
 head(r,o,hx,hy);weapon(r,o,fx,ty,hand[0],hand[1]);r(hand[0]-1,hand[1]-1,3,3,MATS[o.mat].t>=3?RAMP.iron[2]:RAMP.skin[2])}
// ---------- 기병 ----------
function ride(o){const P=PROP[o.prop],g=o.g,r=R(g),K=MATS[o.mat],T=TEAM[o.team],t=K.t,fy=o.fy,H=RAMP.horse,fx=o.fx,ly=fy-13;
 for(const[x,col]of[[-8,H[0]],[3,H[0]],[-12,H[1]],[8,H[1]]]){cyl(r,fx+x,ly+2,3,11,[col,col,H[2],H[3]]);r(fx+x,fy-2,3,2,'#1c1018')}
 line(r,fx-14,ly-2,fx-19,ly+7,RAMP.mane[1],2);line(r,fx-19,ly+7,fx-18,ly+11,RAMP.mane[0],2);
 blk(r,fx-14,ly-6,28,11,H);r(fx-12,ly-6,24,2,H[3]);r(fx-10,ly+3,22,2,H[0]);
 // 안장천(팀색)
 blk(r,fx-8,ly-6,14,11,T);r(fx-8,ly+3,14,2,T[0]);
 if(t>=1){r(fx+6,ly-5,3,9,K.ramp[1]);r(fx+6,ly-5,1,9,K.ramp[3])}
 if(t>=2){r(fx-8,ly-6,14,2,K.ramp[2]);for(let i=0;i<14;i+=4)r(fx-8+i,ly-6,1,2,K.ramp[3])}
 if(t>=3){blk(r,fx-8,ly-4,14,7,K.ramp);for(let i=0;i<14;i+=3)r(fx-8+i,ly+1,1,2,K.ramp[0])}
 // 목·머리
 cyl(r,fx+10,ly-13,6,10,H);r(fx+13,ly-17,9,9,H[1]);r(fx+13,ly-17,9,1,H[2]);r(fx+14,ly-18,6,1,H[2]);r(fx+17,ly-20,3,3,H[0]);r(fx+10,ly-14,3,10,RAMP.mane[1]);r(fx+10,ly-14,1,10,RAMP.mane[2]);
 r(fx+19,ly-11,5,5,H[3]);r(fx+22,ly-9,1,1,'#2a1a2e');r(fx+16,ly-14,2,3,'#2a1a2e');r(fx+16,ly-14,1,1,'#fff');r(fx+19,ly-9,2,1,'#f0907c');
 if(t>=2){r(fx+14,ly-18,4,9,K.ramp[2]);r(fx+14,ly-18,1,9,K.ramp[3]);r(fx+19,ly-12,4,2,K.ramp[1])}
 if(t>=3){r(fx+14,ly-20,3,2,RAMP.red[2]);r(fx+19,ly-11,5,3,K.ramp[2])}
 // 기수
 const sit=ly-6,tw=P.tw,th=P.th,rx=fx-2,ty=sit-th+1,x=rx-(tw>>1);
 cyl(r,rx-4,sit-2,3,5,RAMP.leather);cyl(r,rx,sit-2,3,5,RAMP.leather);r(rx-4,sit+2,4,2,RAMP.leather[0]);
 const oo=Object.assign({},o);body(r,oo,rx,ty);const hx=rx-(P.hw>>1)+1,hy=ty-P.hh+2;head(r,oo,hx,hy);
 const hh=[rx+(tw>>1)+2,ty+th-2];line(r,hh[0]-3,hh[1]+7,hh[0]+8,hh[1]-24,RAMP.wood[1],2);line(r,hh[0]-3,hh[1]+7,hh[0]+7,hh[1]-24,RAMP.wood[2],1);line(r,hh[0]+8,hh[1]-24,hh[0]+10,hh[1]-30,K.blade[1],3);r(hh[0]+9,hh[1]-32,2,3,K.blade[3]);r(hh[0]+5,hh[1]-22,5,2,T[2]);r(hh[0]+6,hh[1]-20,3,4,T[0]);r(hh[0]-1,hh[1]-1,3,3,RAMP.skin[2])}
window.makeSaga=function(type,prop,mat,team){const cav=type==1,W=cav?52:40,H=cav?62:50,c=mk(W,H),g=c.getContext('2d');
 const o={g,type,prop,mat,team,fx:cav?20:15,fy:cav?H-3:H-3};if(cav)ride(o);else foot(o);outline(c);return c};
window.SAGA_META={MATS,PROP};
})();
