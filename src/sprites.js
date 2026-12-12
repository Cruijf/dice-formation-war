// sprites.js — 병사 6종: 2.5등신 + 4단계 음영 + 색 윤곽선(로망 사가풍). Canvas 코드, 애니메이션(대기/걷기/공격), 전장용 0.75배 축소.
// buildSprites() → {1..6:{v:{p,e,h,w},a:{idle,walk,atk,gal?}}}  프레임=[sx,sy,sw,sh,ax,ay]
(()=>{
const RAMP={ // [어둠, 중간, 밝음, 하이라이트]
 skin:['#b87450','#e0a07a','#ffd0a4','#fff0d4'],
 cloth:['#9c9068','#cfc29a','#ece0bc','#fffadc'],leather:['#43240e','#744420','#a8683a','#d8a068'],
 bronze:['#64380c','#a4601a','#d89a40','#fcd478'],iron:['#38425c','#667490','#a8b4cc','#f0f6ff'],
 wood:['#5a3418','#8a5a2c','#bc884a','#dcb070'],straw:['#9c7a30','#d4b050','#ecd078','#fff0a8'],
 hair:['#1c1018','#3a2430','#5c3c48','#8c6470'],hair2:['#3a1c0c','#6a3c1c','#9c5e30','#cc8c58'],
 gold:['#8a5a10','#d8a020','#ffd848','#fff4a0'],red:['#701018','#b82828','#e85050','#ff9a8a'],green:['#1c5a2c','#3a9a4c','#6ad07c','#b8f4c0'],
 horse:['#5a3418','#8a5428','#b87c48','#dca470'],mane:['#2c160a','#4a2810','#6a3c1c','#8a5a2c']};
const TEAM={p:['#1c3a88','#2c58c8','#4a86f4','#a8ccff'],e:['#6c1426','#b02a3a','#e84e4e','#ffa090'],h:['#8a5a10','#d8a020','#ffd848','#fff4a0']};
const MATS={cloth:{ramp:RAMP.cloth,blade:RAMP.wood,t:0,name:'Cloth'},leather:{ramp:RAMP.leather,blade:['#4a4e58','#7c828e','#b4bac4','#e8ecf4'],t:1,name:'Leather'},
 bronze:{ramp:RAMP.bronze,blade:RAMP.bronze,t:2,name:'Bronze'},iron:{ramp:RAMP.iron,blade:RAMP.iron,t:3,name:'Iron'}};
const PROP={S:{hw:12,hh:11,tw:8,th:7,lh:5,arm:6}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const R=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function line(r,x0,y0,x1,y1,c,t=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx-dy;
 for(;;){r(x0,y0,t,t,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>-dy){e-=dy;x0+=sx}if(e2<dx){e+=dx;y0+=sy}}}
// 색 윤곽선: 이웃 색을 어둡게 해서 외곽선으로 사용
function outline(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)){let k=-1;for(const[dx,dy]of[[0,1],[-1,0],[1,0],[0,-1]])if(A(x+dx,y+dy)){k=((y+dy)*w+x+dx)*4;break}
  if(k>=0){const i=(y*w+x)*4;o[i]=d.data[k]*.34|0;o[i+1]=d.data[k+1]*.28|0;o[i+2]=d.data[k+2]*.34|0;o[i+3]=255}}
 g.putImageData(new ImageData(o,w,h),0,0)}
// 룩 시안(?ol=D1|D2|D3): 외곽선 두께·색 변형
window.OLV=(/[?&]ol=(D[123]|0)/.exec(location.search)||[])[1]||'D3';
function ring(c,col){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){const i=(y*w+x)*4;o[i]=col[0];o[i+1]=col[1];o[i+2]=col[2];o[i+3]=255}
 g.putImageData(new ImageData(o,w,h),0,0)}
function rim(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 const o=new Uint8ClampedArray(d.data);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(A(x,y)&&!A(x,y-1)){const i=(y*w+x)*4;if(d.data[i]+d.data[i+1]+d.data[i+2]<200)continue;o[i]=Math.min(255,d.data[i]*1.16+8);o[i+1]=Math.min(255,d.data[i+1]*1.16+8);o[i+2]=Math.min(255,d.data[i+2]*1.12+10)}
 g.putImageData(new ImageData(o,w,h),0,0)}
const OLC=[22,14,34];
function finS(c){const v=window.OLV;if(v=='0')return;if(v=='D3')rim(c);if(v=='D2')ring(c,OLC);else outline(c)}
function finH(c){const v=window.OLV;if(v=='0')return;if(v=='D3')rim(c);ring(c,OLC)}
// 음영 블록
function blk(r,x,y,w,h,p){r(x,y,w,h,p[1]);r(x,y,w,1,p[2]);r(x,y,1,h,p[2]);r(x+w-1,y+1,1,h-1,p[0]);r(x+1,y+h-1,w-1,1,p[0]);r(x,y,1,1,p[3])}
function cyl(r,x,y,w,h,p){r(x,y,w,h,p[1]);r(x,y,1,h,p[2]);if(w>2)r(x+w-1,y,1,h,p[0]);if(w>3)r(x+w-2,y,1,h,p[0]);r(x,y,1,Math.min(2,h),p[3])}
function disc(r,cx,cy,rad,p){for(let dy=-rad;dy<=rad;dy++){const hw=Math.round(Math.sqrt(rad*rad-dy*dy+rad*.4));r(cx-hw,cy+dy,hw*2+1,1,p[1])}
 for(let dy=-rad;dy<=rad;dy++){const hw=Math.round(Math.sqrt(rad*rad-dy*dy+rad*.4));r(cx-hw,cy+dy,1,1,dy<0?p[2]:p[1]);r(cx+hw,cy+dy,1,1,p[0])}r(cx-1,cy-rad,2,1,p[3])}
// ---------- 장수 전용 장식 ----------
function faceX(r,o,x,y,w,h,hr){const k=o.skin,bd=k.beard,bc=k.bcol||hr;
 if(bd=='long'){r(x+w-6,y+h-3,6,3,bc[1]);r(x+w-5,y+h,5,4,bc[1]);r(x+w-4,y+h+3,3,3,bc[0]);r(x+w-6,y+h-3,1,3,bc[2]);r(x+w-5,y+h,1,3,bc[2])}
 if(bd=='short'){r(x+w-5,y+h-3,5,3,bc[1]);r(x+w-4,y+h,3,1,bc[0]);r(x+w-5,y+h-3,1,2,bc[2]);r(x+w-6,y+h-4,6,1,bc[0])}
 if(k.extra=='eyepatch'){r(x+w-6,y+h-5,3,3,'#1a1018');r(x,y+h-6,w,1,'#1a1018')}}
function hatX(r,o,x,y,w,h,K){const k=o.skin,ex=k.extra,T=(o.T||TEAM[o.team]);
 if(ex=='feather'){for(let i=0;i<2;i++){const bx=x+w/2-1+i*3;for(let j=0;j<16;j++){r(bx+Math.round(j*(i?.45:-.15)),y-8-j,2,1,j>13?RAMP.red[2]:(j%3?RAMP.green[2]:RAMP.green[3]))}}}
 if(ex=='lion'){r(x+w/2-4,y-12,8,5,RAMP.gold[2]);r(x+w/2-4,y-12,8,1,RAMP.gold[3]);r(x+w/2-5,y-9,2,4,RAMP.gold[1]);r(x+w/2+3,y-9,2,4,RAMP.gold[1]);r(x+w/2-1,y-14,2,2,RAMP.red[2])}
 if(ex=='wild'){for(let i=-2;i<w+2;i+=2)r(x+i,y-4-(i%4?1:3),2,4,RAMP.hair[0]);r(x-2,y-3,w+4,3,RAMP.hair[1])}
 if(ex=='headband'){r(x-1,y-1,w+2,2,RAMP.red[2]);r(x-1,y-1,w+2,1,RAMP.red[3]);r(x-4,y,3,2,RAMP.red[1]);r(x-6,y+2,3,2,RAMP.red[0])}
 if(ex=='scholar'){r(x-1,y-8,w+2,7,RAMP.white[2]);r(x-1,y-8,w+2,1,RAMP.white[3]);r(x,y-10,w,2,RAMP.white[1]);r(x+w/2-1,y-11,2,1,RAMP.gold[2]);r(x-1,y-2,w+2,1,RAMP.blue[1]);r(x-4,y-1,3,6,RAMP.white[1])}
 if(ex=='fan'){r(x+w+1,y+h+2,2,5,RAMP.wood[1]);for(let i=0;i<5;i++)r(x+w-1+i,y+h-2-Math.abs(i-2),1,4,i%2?RAMP.white[3]:RAMP.white[2])}}
// ---------- 머리 ----------
function head(r,o,x,y){const P=PROP[o.prop],K=(o.K||MATS[o.mat]),T=(o.T||TEAM[o.team]),t=K.t,ty=o.type,w=P.hw,h=P.hh,hr=o.hair||(ty==2||ty==5?RAMP.hair:RAMP.hair2);const sk=(o.skin&&o.skin.face)||RAMP.skin;
 // 뒷머리
 r(x-1,y+2,2,h-3,hr[0]);r(x-1,y+2,1,h-4,hr[1]);
 // 얼굴
 r(x+1,y,w-2,h,sk[1]);r(x,y+1,w,h-2,sk[1]);r(x+1,y,w-2,1,sk[2]);r(x,y+1,1,h-3,sk[2]);r(x+w-2,y+2,2,h-3,sk[0]);r(x+1,y+h-1,w-2,1,sk[0]);r(x+2,y+1,2,1,sk[3]);
 // 눈·볼
 const ey=y+h-4;r(x+w-5,ey,1,2,'#2a1a2e');r(x+w-2,ey,1,2,'#2a1a2e');r(x+w-5,ey,1,1,'#6a4a6a');r(x+w-6,ey+2,2,1,'#f0907c');r(x+w-3,ey+2,2,1,'#f0907c');
 if(ty==2||ty==1){r(x+w-6,ey-1,3,1,hr[0]);r(x+w-3,ey-1,3,1,hr[0])}
 if(o.skin)faceX(r,o,x,y,w,h,hr);
 // 앞머리
 r(x+1,y-1,w-2,2,hr[1]);r(x+2,y-1,w-4,1,hr[2]);r(x,y,3,3,hr[1]);r(x+3,y,w-5,1,hr[1]);r(x+w-3,y+1,3,1,hr[1]);r(x+3,y-1,2,1,hr[3]);
 const hy=y;
 // 투구/모자
 if(o.skin&&o.skin.extra=='scholar'){hatX(r,o,x,y,w,h,K);return}
 if(ty==6&&!o.skin){const bw=w+8;r(x-4,hy,bw,2,RAMP.straw[1]);r(x-4,hy,bw,1,RAMP.straw[2]);r(x-4,hy+2,bw,1,RAMP.straw[0]);r(x-1,hy-4,w+2,4,RAMP.straw[1]);r(x-1,hy-4,w+2,1,RAMP.straw[3]);r(x,hy-5,w,1,RAMP.straw[2]);r(x-1,hy-2,1,2,RAMP.straw[2]);
  for(let i=0;i<bw;i+=3)r(x-4+i,hy+1,1,1,RAMP.straw[0]);if(t>=1)r(x-4,hy+1,bw,1,K.ramp[1]);if(t>=2){r(x-4,hy,1,3,K.ramp[2]);r(x+bw-5,hy,1,3,K.ramp[2]);}if(t>=3)r(x+w/2-1,hy-8,3,4,T[2]);
  r(x+w-1,hy+3,1,4,T[1]);return}
 if(t==0){blk(r,x-1,y-2,w+2,4,K.ramp);r(x-1,y+1,w+2,1,T[1]);r(x-4,y,3,2,T[1]);r(x-5,y+2,3,2,T[0]);for(let i=1;i<w;i+=3)r(x+i,y-1,1,2,K.ramp[0]);
  if(ty==2)r(x+w/2-1,y-4,3,3,RAMP.red[2]);if(ty==4)r(x+w-2,y-4,2,3,RAMP.green[2])}
 if(t==1){blk(r,x-1,y-3,w+2,5,K.ramp);r(x-1,y+1,w+2,1,K.ramp[0]);r(x-2,y,3,5,K.ramp[0]);r(x-2,y,1,4,K.ramp[1]);r(x+w-3,y+1,3,1,K.ramp[0]);r(x+w/2-1,y-4,2,1,K.ramp[2]);r(x+w/2,y-2,1,1,RAMP.gold[2]);
  if(ty==2)r(x+w/2-1,y-6,2,3,RAMP.red[2]);if(ty==4)r(x+w-3,y-6,2,4,RAMP.green[2]);if(ty==1||ty==3)r(x+w/2,y-6,2,3,T[2])}
 if(t==2){blk(r,x-1,y-4,w+2,6,K.ramp);r(x,y-5,w,1,K.ramp[2]);r(x-1,y+1,w+2,1,K.ramp[0]);r(x-2,y,3,6,K.ramp[1]);r(x-2,y+5,3,1,K.ramp[0]);r(x+w/2-1,y-7,2,2,K.ramp[3]);r(x+w/2-1,y-4,1,4,K.ramp[2]);
  if(ty==2)r(x+w/2-2,y-11,3,5,RAMP.red[2]);else r(x+w/2-3,y-8,3,3,T[2]);if(ty==4)r(x+w-2,y-8,2,4,RAMP.green[2]);r(x+w-1,y-2,2,2,RAMP.gold[2])}
 if(t==3){blk(r,x-1,y-5,w+2,7,K.ramp);r(x,y-6,w,1,K.ramp[2]);r(x+1,y-5,3,2,K.ramp[3]);r(x-1,y+1,w+2,1,K.ramp[0]);r(x-2,y,4,8,K.ramp[1]);r(x-2,y,1,7,K.ramp[2]);r(x-2,y+7,4,1,K.ramp[0]);r(x+w-2,y-1,1,4,K.ramp[0]);r(x+w/2-1,y-4,1,5,K.ramp[2]);
  r(x+w/2-1,y-9,3,3,K.ramp[3]);const pc=o.plume||(ty==2?RAMP.red:T);r(x+w/2-2,y-15,4,7,pc[2]);r(x+w/2-2,y-15,1,6,pc[3]);r(x+w/2+1,y-13,2,5,pc[0]);if(ty==4)r(x+w-2,y-9,2,5,RAMP.green[2])}
 if(o.skin)hatX(r,o,x,y,w,h,K)}
// ---------- 몸 ----------
function body(r,o,fx,ty){const P=PROP[o.prop],K=(o.K||MATS[o.mat]),T=(o.T||TEAM[o.team]),t=K.t,tw=P.tw,th=P.th,x=fx-(tw>>1);
 // 망토(가죽 이상)
 {const CP=o.cape||(o.team=='h'?RAMP.red:T);if(t>=1){cyl(r,x-4,ty+1,4,th+3,CP);r(x-4,ty+th+3,4,1,CP[0]);r(x-3,ty+th+2,2,1,CP[0])}}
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
function legs(r,o,fx,fy){const P=PROP[o.prop],K=(o.K||MATS[o.mat]),t=K.t,lh=P.lh,pa=RAMP.cloth;
 const pc=t<=1?RAMP.cloth:t==2?RAMP.leather:RAMP.iron;
 const s=o.pose.s||0,la=s>0?1:0,lb=s<0?1:0;cyl(r,fx-4+s,fy-lh-la,3,lh-2,pc);cyl(r,fx+1-s,fy-lh-lb,3,lh-2,pc);
 const bt=t>=2?K.ramp:RAMP.leather;blk(r,fx-5+s,fy-3-la,4,3,bt);blk(r,fx+1-s,fy-3-lb,5,3,bt);r(fx-5+s,fy-3-la,4,1,RAMP.cloth[2]);r(fx+1-s,fy-3-lb,5,1,RAMP.cloth[2]);if(t>=2){r(fx-4+s,fy-lh+1-la,2,2,K.ramp[2]);r(fx+2-s,fy-lh+1-lb,2,2,K.ramp[2])}}
// ---------- 무기 ----------
function shield(r,o,x,y,rad){const K=(o.K||MATS[o.mat]),T=(o.T||TEAM[o.team]),t=K.t;disc(r,x,y,rad,t==0?RAMP.wood:K.ramp);disc(r,x,y,rad-2,T);r(x-1,y-1,3,3,t>=2?K.ramp[3]:RAMP.gold[2]);r(x-1,y-1,1,1,'#fff')}
function weapon(r,o,fx,ty,hx,hy){const P=PROP[o.prop],K=(o.K||MATS[o.mat]),T=(o.T||TEAM[o.team]),t=K.t,bl=K.blade,pole=RAMP.wood;
 if(o.type==3){line(r,hx,hy,hx+6,hy-14,bl[1],3);line(r,hx+1,hy-1,hx+7,hy-14,bl[3],1);line(r,hx-1,hy,hx+5,hy-14,bl[0],1);r(hx+6,hy-16,3,3,bl[3]);r(hx-2,hy-1,6,2,RAMP.gold[2]);r(hx,hy+1,2,3,RAMP.wood[0]);shield(r,o,fx+(P.tw>>1)-2,ty+P.th-2,t>=2?5:4)}
 if(o.type==2){line(r,hx,hy+12,hx+2,hy-20,pole[1],2);line(r,hx,hy+12,hx,hy-20,pole[2],1);r(hx+1,hy-27,3,8,bl[1]);r(hx+1,hy-27,1,8,bl[3]);r(hx+2,hy-29,1,3,bl[3]);r(hx-3,hy-25,3,6,bl[1]);r(hx-3,hy-25,1,5,bl[3]);r(hx+4,hy-24,3,4,bl[1]);r(hx+6,hy-25,1,3,bl[3]);r(hx,hy-19,5,2,RAMP.red[2]);r(hx+3,hy-17,2,5,RAMP.red[0])}
 if(o.type==5){const e=LD.ext(o)*2;line(r,hx-1,hy+10,hx+4,hy-24-e,pole[1],2);line(r,hx-1,hy+10,hx+3,hy-24-e,pole[2],1);line(r,hx+4,hy-24-e,hx+5,hy-30-e,bl[1],3);r(hx+4,hy-32-e,2,3,bl[3]);r(hx+2,hy-23-e,5,2,RAMP.red[2]);r(hx+4,hy-21-e,2,4,RAMP.red[0]);
  const sx=fx+(P.tw>>1)-2,sy=ty+1;blk(r,sx,sy,7,12,t==0?RAMP.wood:K.ramp);blk(r,sx+1,sy+1,5,10,T);r(sx+2,sy+4,3,3,t>=2?K.ramp[3]:RAMP.gold[2])}
 if(o.type==4){const cx=fx+2,cy=ty+3;cyl(r,cx,cy,11,3,RAMP.wood);r(cx-2,cy-1,3,5,RAMP.wood[0]);cyl(r,cx+8,cy-5,3,13,t>=2?K.ramp:RAMP.wood);line(r,cx+9,cy-5,cx+3,cy+1,'#fff4d8');line(r,cx+9,cy+7,cx+3,cy+1,'#fff4d8');r(cx+3,cy-1,8,1,bl[2]);r(cx+10,cy-1,3,1,bl[3]);r(cx+4,cy-2,3,1,RAMP.green[2])}
 if(o.type==6){const bx=fx+(P.tw>>1)+3,by=ty+2,N=[9,10,11,12][LD.ext(o)];for(let tt=-N;tt<=N;tt++){const x=bx+Math.round(3-tt*tt/(3*N));r(x,by+tt,2,1,t==0?RAMP.wood[1]:t==1?RAMP.leather[2]:K.ramp[2])}
  line(r,bx,by-N,bx-3,by,'#fff4d8');line(r,bx,by+N,bx-3,by,'#fff4d8');r(bx-3,by,11,1,'#e8e0c8');r(bx+8,by-1,3,3,bl[2]);r(bx-4,by-1,2,3,T[2]);
  cyl(r,fx-(P.tw>>1)-3,ty-3,3,10,RAMP.leather);r(fx-(P.tw>>1)-2,ty-5,1,3,'#e8e0c8');r(fx-(P.tw>>1),ty-4,1,2,'#e8e0c8')}}
// ---------- 장수 전용 무기 (인물 상징물) ----------
function hpole(r,bx,by,tx,ty,c0,c1){line(r,bx,by,tx,ty,c0,2);line(r,bx,by,tx,ty,c1,1)}
function tassel(r,x,y,c){r(x,y,2,2,c[2]);r(x,y+2,2,3,c[1]);r(x+1,y+3,1,3,c[0])}
function sword(r,bx,by,len,bl,tc){line(r,bx,by,bx+Math.round(len*.28),by-len,bl[1],2);line(r,bx+1,by,bx+Math.round(len*.28)+1,by-len,bl[3],1);r(bx-2,by-1,6,2,RAMP.gold[2]);r(bx-1,by+1,2,3,RAMP.wood[0]);r(bx+len*.28-.5,by-len-2,2,2,bl[3]);if(tc)tassel(r,bx+2,by+2,tc)}
const HWF={
 fangtian(r,o,bx,by,tx,ty,K){hpole(r,bx,by,tx,ty,'#4a1410','#8a2a1c');const b=RAMP.iron,g=RAMP.gold;
  r(tx,ty-9,2,9,b[2]);r(tx,ty-9,1,9,b[3]);r(tx,ty-11,2,2,b[3]); // 중앙 창날
  for(const sd of[-1,1]){const x=sd<0?tx-4:tx+3;r(x,ty-6,2,6,b[1]);r(x+(sd<0?0:1),ty-6,1,6,b[3]);r(x+(sd<0?1:-1),ty-7,1,1,b[3]);r(x+(sd<0?1:-1),ty,1,1,b[0])} // 월아 두 날
  r(tx-3,ty-1,8,2,g[2]);r(tx-3,ty-1,8,1,g[3]);tassel(r,tx,ty+1,RAMP.red)},
 crescent(r,o,bx,by,tx,ty,K){hpole(r,bx,by,tx,ty,'#3a2410','#6a4620');const b=RAMP.green,i=RAMP.iron,g=RAMP.gold;
  for(let k=0;k<14;k++){const w=Math.round(2+4*Math.sin(k/13*3.14));r(tx-1,ty-k,w,1,i[1]);r(tx-1+w-1,ty-k,1,1,i[3]);r(tx-1,ty-k,1,1,b[2])}
  r(tx+1,ty-15,2,2,i[3]);for(let k=0;k<3;k++)r(tx-3,ty-3-k*4,2,2,g[2]); // 용 이빨 장식
  r(tx-2,ty+1,5,2,g[2]);tassel(r,tx,ty+3,RAMP.red)},
 serpent(r,o,bx,by,tx,ty,K){hpole(r,bx,by,tx,ty,'#1c1018','#3a2a34');const i=RAMP.iron;
  for(let k=0;k<15;k++){const x=tx-1+Math.round(1.6*Math.sin(k*1.2));r(x,ty-k,3,1,i[k%2?1:2]);r(x+2,ty-k,1,1,i[3])}
  r(tx,ty-17,1,3,i[3]);r(tx-2,ty+1,5,2,RAMP.gold[1]);tassel(r,tx,ty+3,['#1c1018','#3a2a34','#5c4a58','#8a7a88'])},
 dragon(r,o,bx,by,tx,ty,K){hpole(r,bx,by,tx,ty,'#6a4620','#bc884a');const i=RAMP.iron,tc=o.skin&&o.skin.tc||RAMP.white;
  r(tx,ty-10,3,10,i[2]);r(tx,ty-10,1,10,i[3]);r(tx+1,ty-12,1,2,i[3]);r(tx-1,ty-1,5,2,RAMP.gold[2]);r(tx-1,ty-1,5,1,RAMP.gold[3]);tassel(r,tx,ty+1,tc)},
 fan(r,o,bx,by,tx,ty,K){const cx=bx+3,cy=by-4,col=(o.skin&&o.skin.fanc)||RAMP.white;
  r(cx,cy,2,7,RAMP.wood[1]);r(cx,cy,1,7,RAMP.wood[2]);r(cx-1,cy+7,4,1,RAMP.gold[2]);
  for(let i=-4;i<=4;i++){const h=7-Math.abs(i)*.6|0;r(cx+1+i,cy-h,1,h,i%2?col[2]:col[3]);r(cx+1+i,cy-h,1,1,i%2?'#1a1a2a':'#3a3a4a')}
  r(cx-3,cy-4,2,1,col[1]);r(cx+5,cy-4,2,1,col[1])},
 sword(r,o,bx,by,tx,ty,K){sword(r,bx+1,by,17,RAMP.iron,(o.skin&&o.skin.tc)||RAMP.red)},
 twin(r,o,bx,by,tx,ty,K){sword(r,bx+1,by,15,RAMP.iron,RAMP.green);const x=bx-9,y=by+2;line(r,x,y,x+4,y-9,RAMP.iron[1],2);line(r,x+1,y,x+5,y-9,RAMP.iron[3],1);r(x-2,y-1,5,2,RAMP.gold[2]);tassel(r,x+1,y+1,RAMP.green)},
 broad(r,o,bx,by,tx,ty,K){const i=RAMP.iron;line(r,bx,by,bx+3,by-10,RAMP.wood[1],2);for(let k=0;k<13;k++){const w=2+(k>3&&k<11?2:0);r(bx+3+(k>>2),by-8-k,w,1,i[k%3?1:2]);r(bx+3+(k>>2)+w-1,by-8-k,1,1,i[3])}r(bx+2,by-9,5,2,RAMP.gold[2])}};
function heroWeapon(r,o,bx,by,tx,ty,K){(HWF[o.hw]||HWF.sword)(r,o,bx,by,tx,ty,K)}
const K_=o=>o.K||MATS[o.mat];
function foot(o){const P=PROP[o.prop],g=o.g,r=R(g),fx=o.fx,fy=o.fy,ty=fy-P.lh-P.th,hx=fx-(P.hw>>1)+1,hy=ty-P.hh+2,pz=o.pose;
 legs(r,o,fx,fy);g.save();g.translate(pz.lean||0,-(pz.bob||0));body(r,o,fx,ty);LD.body(r,o,fx,ty);
 const hand=[fx+(P.tw>>1)+1+(pz.hx||0),ty+P.th-3+(pz.hy||0)];
 if(o.type==6||o.type==4){cyl(r,fx+1,ty+1,hand[0]-fx+3,3,(o.T||TEAM[o.team]))}
 head(r,o,hx,hy);LD.head(r,o,hx,hy,P.hw,P.hh);if(o.hw){const hl=o.hw=='fan'?0:o.hw=='sword'||o.hw=='twin'||o.hw=='broad'?0:1;if(o.hw=='fan'||o.hw=='sword'||o.hw=='twin'||o.hw=='broad')heroWeapon(r,o,hand[0],hand[1],hand[0],hand[1]-14,K_(o));else heroWeapon(r,o,hand[0]-1,hand[1]+8,hand[0]+3,hand[1]-17,K_(o))}else{weapon(r,o,fx,ty,hand[0],hand[1]);LD.weapon(r,o,fx,ty,hand[0],hand[1])}r(hand[0]-1,hand[1]-1,3,3,(o.K||MATS[o.mat]).t>=3?RAMP.iron[2]:RAMP.skin[2]);g.restore()}
// ---------- 기병 ----------
function ride(o){const P=PROP[o.prop],g=o.g,r=R(g),K=(o.K||MATS[o.mat]),T=(o.T||TEAM[o.team]),t=K.t,fy=o.fy,H=o.horse||RAMP.horse,fx=o.fx,ly=fy-13;
 const pz=o.pose,ld=pz.ld||[0,0,0,0],ll=pz.ll||[0,0,0,0];[[-8,H[0]],[3,H[0]],[-12,H[1]],[8,H[1]]].forEach(([x,col],j)=>{cyl(r,fx+x+ld[j],ly+2,3,11-ll[j],[col,col,H[2],H[3]]);r(fx+x+ld[j],fy-2-ll[j],3,2,'#1c1018')});g.save();g.translate(0,-(pz.bob||0));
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
 LD.horse(r,o,fx,ly);
 // 기수
 const sit=ly-6,tw=P.tw,th=P.th,rx=fx-2,ty=sit-th+1,x=rx-(tw>>1);
 cyl(r,rx-4,sit-2,3,5,RAMP.leather);cyl(r,rx,sit-2,3,5,RAMP.leather);r(rx-4,sit+2,4,2,RAMP.leather[0]);
 const oo=Object.assign({},o);body(r,oo,rx,ty);LD.body(r,oo,rx,ty);const hx=rx-(P.hw>>1)+1,hy=ty-P.hh+2;head(r,oo,hx,hy);LD.head(r,oo,hx,hy,P.hw,P.hh);
 const hh=[rx+(tw>>1)+2+(pz.hx||0),ty+th-2+(pz.hy||0)];if(o.hw){heroWeapon(r,o,hh[0]-2,hh[1]+5,hh[0]+4,hh[1]-14,K);r(hh[0]-1,hh[1]-1,3,3,RAMP.skin[2]);g.restore();return}line(r,hh[0]-3,hh[1]+7,hh[0]+8,hh[1]-24,RAMP.wood[1],2);line(r,hh[0]-3,hh[1]+7,hh[0]+7,hh[1]-24,RAMP.wood[2],1);line(r,hh[0]+8,hh[1]-24,hh[0]+10,hh[1]-30,K.blade[1],3);r(hh[0]+9,hh[1]-32,2,3,K.blade[3]);r(hh[0]+5,hh[1]-22,5,2,T[2]);r(hh[0]+6,hh[1]-20,3,4,T[0]);LD.lance(r,o,hh);r(hh[0]-1,hh[1]-1,3,3,RAMP.skin[2]);g.restore()}

// ---------- 병사 계열: 승급 단계별 외형 변화(TLINE) ----------
window.TLINE=window.TLINE===undefined?!/[?&]tline=0/.test(location.search):window.TLINE;
const LD={
 on:o=>window.TLINE&&!o.hw&&!o.skin,
 ext:o=>LD.on(o)?K_(o).t:0,
 body(r,o,fx,ty){if(!LD.on(o))return;const P=PROP[o.prop],K=K_(o),t=K.t,tw=P.tw,th=P.th,x=fx-(tw>>1),f=o.type;
  if(f==1){if(t>=2){blk(r,x+1,ty+1,tw-2,th-2,K.ramp);r(x+tw/2-1,ty+1,2,th-3,RAMP.gold[2])}if(t>=3){r(x-1,ty+1,tw+2,2,RAMP.orange[2]);for(let i=0;i<tw+2;i+=3)r(x-1+i,ty+1,1,2,RAMP.black[1]);r(x-2,ty,3,2,RAMP.orange[1])}}
  if(f==2){if(t>=1)blk(r,x-3,ty-1,4,4,K.ramp);if(t>=2){blk(r,x-1,ty+th-1,tw+2,4,K.ramp);r(x-1,ty+th+2,tw+2,1,RAMP.gold[2])}if(t>=3){r(x-3,ty-4,1,3,K.ramp[3]);r(x+tw+1,ty-4,1,3,K.ramp[3]);r(x+tw/2-1,ty+1,2,3,RAMP.red[2])}}
  if(f==3){if(t>=1){r(x-2,ty+th-1,2,6,RAMP.leather[1]);r(x-2,ty+th-1,1,6,RAMP.leather[2])}if(t>=3){blk(r,x-2,ty-1,4,4,K.ramp);r(x-2,ty-1,4,1,K.ramp[3])}}
  if(f==4){if(t>=1)r(x-2,ty+th-3,3,5,RAMP.leather[1]);if(t>=2)blk(r,x-3,ty-1,4,3,K.ramp);if(t>=3){r(x,ty,tw,2,RAMP.red[2]);r(x-2,ty+1,2,4,RAMP.red[1])}}
  if(f==5){if(t>=2)blk(r,x-3,ty-1,4,3,K.ramp);if(t>=3){r(x-3,ty-2,6,1,RAMP.gold[3]);r(x+tw-3,ty-2,6,1,RAMP.gold[3]);r(x+tw/2-1,ty+1,2,4,RAMP.gold[2]);r(x,ty+th-2,tw,1,RAMP.gold[2])}}
  if(f==6){const qx=fx-(tw>>1)-3;if(t>=1){r(qx-1,ty-7,1,4,'#fff4d8');r(qx+2,ty-8,1,5,'#fff4d8')}if(t>=2){r(qx+1,ty-9,1,6,'#fff4d8');r(qx-2,ty+3,5,2,RAMP.gold[2])}if(t>=3){r(x,ty,tw,2,RAMP.red[2]);cyl(r,qx-2,ty-1,2,9,RAMP.leather)}}},
 head(r,o,x,y,w,h){if(!LD.on(o))return;const K=K_(o),t=K.t,T=o.T||TEAM[o.team],f=o.type;
  if(f==1){if(t>=1)r(x+w/2-1,y-6,2,3,T[2]);if(t>=3){r(x+w/2-4,y-9,8,4,RAMP.orange[2]);for(let i=0;i<8;i+=2)r(x+w/2-4+i,y-9,1,4,RAMP.black[1]);r(x+w/2-4,y-9,8,1,RAMP.orange[3]);r(x+w/2-5,y-6,2,3,RAMP.orange[1]);r(x+w/2+3,y-6,2,3,RAMP.orange[1])}}
  if(f==2){if(t>=2){r(x-1,y+4,3,6,K.ramp[1]);r(x+w-2,y+4,3,6,K.ramp[1])}if(t>=3){blk(r,x+w-5,y+h-4,5,4,K.ramp);r(x+w-4,y+h-3,3,1,'#14100c');r(x+w-4,y+h-2,3,1,RAMP.red[0])}}
  if(f==3){if(t>=2){r(x-1,y+3,3,7,K.ramp[1]);r(x-1,y+3,1,7,K.ramp[3])}if(t>=3){r(x+w-3,y+1,2,6,K.ramp[2]);r(x+w/2-1,y-10,3,5,RAMP.red[2])}}
  if(f==4){if(t>=1)r(x-1,y-1,w+2,2,T[1]);if(t>=3){r(x-2,y+h-3,w+4,2,RAMP.red[2]);r(x+w-1,y+h-1,3,3,RAMP.red[1])}}
  if(f==5){if(t>=2)r(x+w/2-2,y-12,3,6,RAMP.green[2]);if(t>=3){r(x+w/2-3,y-14,5,2,RAMP.gold[3]);r(x+w/2-1,y-17,2,4,RAMP.gold[2])}}
  if(f==6){if(t>=1)r(x-1,y-1,w+2,2,RAMP.red[1]);if(t>=3){r(x-4,y,3,2,RAMP.red[2]);r(x-6,y+2,3,2,RAMP.red[1]);r(x-8,y+4,3,2,RAMP.red[0])}}},
 weapon(r,o,fx,ty,hx,hy){if(!LD.on(o))return;const P=PROP[o.prop],K=K_(o),t=K.t,T=o.T||TEAM[o.team],f=o.type;
  if(f==3&&t>=1){const sx=fx+(P.tw>>1)-2,sy=ty+P.th-2;
   if(t==1){disc(r,sx,sy,5,K.ramp);disc(r,sx,sy,3,T);r(sx-1,sy-1,3,3,RAMP.gold[2])}
   if(t==2){blk(r,sx-5,sy-6,10,13,K.ramp);blk(r,sx-3,sy-4,6,9,T);r(sx-1,sy-1,3,3,RAMP.gold[3])}
   if(t==3){blk(r,sx-6,sy-9,13,18,K.ramp);r(sx-4,sy-7,9,14,T[1]);r(sx-4,sy-7,9,1,T[2]);r(sx-4,sy-7,1,14,T[2]);r(sx-4,sy+6,9,1,T[0]);disc(r,sx,sy,2,RAMP.gold);r(sx-1,sy-1,3,3,RAMP.gold[3]);for(const[a,b]of[[-5,-8],[5,-8],[-5,7],[5,7]])r(sx+a,sy+b,1,1,RAMP.gold[3])}}
  if(f==2){if(t>=2){r(hx+3,hy-24,6,4,T[2]);r(hx+3,hy-24,6,1,T[3])}if(t>=3){r(hx+1,hy-31,1,3,K.ramp[3]);r(hx+3,hy-21,8,3,RAMP.red[2]);r(hx+9,hy-20,3,2,RAMP.red[1])}}
  if(f==5){const e=t*2;if(t>=2){r(hx+5,hy-23-e,6,4,T[2]);r(hx+5,hy-23-e,6,1,T[3])}if(t>=3){r(hx+5,hy-24-e,9,10,T[1]);r(hx+5,hy-24-e,9,1,RAMP.gold[3]);r(hx+5,hy-15-e,9,1,RAMP.gold[3]);r(hx+5,hy-24-e,1,10,RAMP.gold[3]);r(hx+8,hy-21-e,3,3,RAMP.gold[2])}}
  if(f==4){const cx=fx+2,cy=ty+3;if(t>=1)r(cx+12,cy-1,2,3,RAMP.gold[2]);if(t>=2)blk(r,cx+2,cy-6,6,3,t>=3?K.ramp:RAMP.wood);if(t>=3){cyl(r,cx+4,cy-9,2,16,K.ramp);r(cx-2,cy+1,3,4,RAMP.red[2])}}
  if(f==6&&t>=3){const bx=fx+(P.tw>>1)+3,by=ty+2;for(let tt=-8;tt<=8;tt+=4)r(bx+Math.round(3-tt*tt/36),by+tt,2,2,RAMP.gold[3])}},
 horse(r,o,fx,ly){if(!LD.on(o))return;const K=K_(o),t=K.t;
  if(t==2){blk(r,fx-8,ly-4,14,9,K.ramp);for(let i=0;i<14;i+=3)r(fx-7+i,ly-3,1,1,K.ramp[3]);r(fx-8,ly+5,14,1,RAMP.gold[2])}
  if(t>=3){blk(r,fx-12,ly-5,22,13,RAMP.orange);for(let i=2;i<22;i+=5){r(fx-12+i,ly-4,1,11,RAMP.black[1])}r(fx-12,ly+8,22,1,RAMP.black[0]);r(fx-12,ly-5,22,1,RAMP.orange[3]);r(fx+9,ly-5,2,13,RAMP.red[2])}},
 lance(r,o,hh){if(!LD.on(o))return;const K=K_(o),t=K.t,T=o.T||TEAM[o.team];
  if(t>=1){r(hh[0]+6,hh[1]-27,5+t,3,T[2]);r(hh[0]+6,hh[1]-27,5+t,1,T[3])}if(t>=3){for(let i=0;i<8;i+=3)r(hh[0]+7+i,hh[1]-27,1,3,RAMP.black[1]);r(hh[0]+6,hh[1]-24,9,2,RAMP.orange[2])}}};
// ---------- 애니메이션 프레임 ----------
const DEF={3:{W:40,H:50,fx:15,fy:47},2:{W:40,H:50,fx:15,fy:47},5:{W:40,H:50,fx:15,fy:47},4:{W:40,H:50,fx:15,fy:47},6:{W:40,H:50,fx:15,fy:47},1:{W:52,H:62,fx:20,fy:59}};
const SHR=.75;
const ATK={3:[[-2,2],[-3,-3],[3,0],[4,3],[1,1]],2:[[-2,0],[-3,-2],[3,0],[5,1],[1,0]],5:[[-2,0],[-3,0],[4,0],[6,0],[1,0]],4:[[0,0],[-1,0],[0,1],[0,0],[0,0]],6:[[-1,0],[-2,0],[-3,0],[0,0],[0,0]],1:[[-2,2],[-4,-2],[3,1],[5,3],[1,1]]};
function pose(f,nm,i){const p={};
 if(nm=='idle')p.bob=i>>1;
 if(nm=='walk'){p.s=[-1,0,1,0][i];p.bob=i%2?0:1;p.lean=0;if(f==1){p.ld=[[-1,1,0,0],[0,0,1,-1],[1,-1,0,0],[0,0,-1,1]][i];p.ll=[[1,0,0,1],[0,1,1,0],[1,0,0,1],[0,1,1,0]][i]}}
 if(nm=='gal'){p.bob=[0,1,2,1][i];p.ld=[[-2,2,-1,1],[0,0,1,-1],[2,-2,1,-1],[0,0,-1,1]][i];p.ll=[[2,0,0,2],[0,2,2,0],[2,0,0,2],[0,2,2,0]][i]}
 if(nm=='atk'){const a=ATK[f][i];p.hx=a[0];p.hy=a[1];p.lean=i>=2?1:0}
 return p}
// 외곽선을 지키며 축소
function shrink(c,k){const w=c.width,h=c.height,ow=Math.ceil(w*k),oh=Math.ceil(h*k),o=mk(ow,oh),sg=c.getContext('2d').getImageData(0,0,w,h).data,og=o.getContext('2d'),od=og.createImageData(ow,oh);
 const A=(x,y)=>x>=0&&y>=0&&x<w&&y<h?sg[(y*w+x)*4+3]:0;
 for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){const x0=Math.floor(x/k),x1=Math.max(x0,Math.ceil((x+1)/k)-1),y0=Math.floor(y/k),y1=Math.max(y0,Math.ceil((y+1)/k)-1);
  let n=0,tot=0,dark=0,best=-1,bd=1e9;const cx=(x+.5)/k,cy=(y+.5)/k;
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){tot++;if(A(xx,yy)>40){n++;const i=(yy*w+xx)*4;if(sg[i]+sg[i+1]+sg[i+2]<150)dark++;const d=(xx+.5-cx)**2+(yy+.5-cy)**2;if(d<bd){bd=d;best=i}}}
  if(n/tot<.45)continue;let i=best;if(dark>=2){for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){const j=(yy*w+xx)*4;if(sg[j+3]>40&&sg[j]+sg[j+1]+sg[j+2]<150){i=j;yy=y1+1;break}}}
  const q=(y*ow+x)*4;od.data[q]=sg[i];od.data[q+1]=sg[i+1];od.data[q+2]=sg[i+2];od.data[q+3]=255}
 og.putImageData(od,0,0);return o}
function buildOne(f,team,mat){const D=DEF[f],anims={idle:4,walk:4,atk:5};if(f==1)anims.gal=4;
 const names=Object.keys(anims),cw=Math.ceil(D.W*SHR),ch=Math.ceil(D.H*SHR),N=5,at=mk(cw*N,ch*names.length),ag=at.getContext('2d');const A={};
 names.forEach((nm,row)=>{A[nm]=[];for(let i=0;i<anims[nm];i++){const c=mk(D.W,D.H),g=c.getContext('2d');
  const o={g,type:f,prop:'S',mat:mat||'leather',team,fx:D.fx,fy:D.fy,pose:pose(f,nm,i)};
  if(f==1)ride(o);else foot(o);outline(c);const sc=shrink(c,SHR);finS(sc);ag.drawImage(sc,i*cw,row*ch);A[nm].push([i*cw,row*ch,cw,ch,(D.fx+.5)*SHR,(D.fy+1)*SHR])}});
 return{at,A}}
window.buildSprites=function(mat){const out={};
 if(window.LAYERED&&LAYERED.soldierAnim&&!window.OLDSOL){const t=Math.max(0,['cloth','leather','bronze','iron'].indexOf(mat||'leather'));
  for(let f=1;f<=6;f++){const v={};let A;for(const tm of['p','e']){const o=LAYERED.soldierAnim(f,tm,t);v[tm]=o.at;A=o.A}
   const w=mk(v.p.width,v.p.height),g=w.getContext('2d');g.drawImage(v.p,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);v.w=w;out[f]={v,a:A}}
  return out}
 for(let f=1;f<=6;f++){const v={};let A;for(const t of['p','e']){const o=buildOne(f,t,mat);v[t]=o.at;A=o.A}
  const w=mk(v.p.width,v.p.height),g=w.getContext('2d');g.drawImage(v.p,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);v.w=w;out[f]={v,a:A}}
 return out};
RAMP.black=['#0c0c14','#24243a','#464664','#8484a8'];RAMP.white=['#9aa4b8','#d0d8e8','#f0f4fc','#ffffff'];RAMP.blue=['#1c3a88','#2c58c8','#4a86f4','#a8ccff'];
RAMP.purple=['#3c1c58','#6a38a0','#9a64d0','#cca8f4'];RAMP.orange=['#7a3010','#d06020','#f89038','#ffd098'];RAMP.pink=['#7a1c48','#c83c78','#f070a4','#ffb4d0'];
const HK={ // 장수 개인 스킨: [갑옷, 망토, 머리, 깃, 수염, 수염색, 장식]
 '마대':['bronze','red','hair2','red','','','headband'],'방덕':['black','red','hair','white','short','','headband'],'한수':['iron','purple','hair','purple','long','white',''],
 '마초':['white','red','hair2','red','','','lion'],'공손찬':['white','white','hair','white','short','',''],
 '전위':['black','black','hair','red','short','',''],'태사자':['blue','blue','hair','blue','','',''],'감녕':['red','red','hair2','red','','','headband'],
 '장료':['black','blue','hair','blue','short','',''],'여포':['red','black','hair','red','','','feather'],
 '주태':['iron','green','hair','green','short','',''],'능통':['blue','blue','hair2','blue','','',''],'하후돈':['black','blue','hair','black','','','eyepatch'],'손책':['red','orange','hair2','orange','','',''],'관우':['green','green','hair','green','long','',''],'화웅':['black','black','hair','red','long','',''],'장수':['iron','blue','hair','blue','short','',''],'안량':['red','red','hair2','red','','','headband'],'조인':['iron','black','hair','black','short','',''],'조조':['black','purple','hair','purple','short','','scholar'],'허저':['bronze','black','hair','black','short','','headband'],
 '왕평':['iron','green','hair2','green','short','',''],'마충':['bronze','red','hair','red','','',''],'진식':['leather','blue','hair2','blue','','',''],'강유':['blue','white','hair','blue','','',''],'제갈량':['white','white','hair','white','long','','scholar'],
 '고순':['black','red','hair','red','short','',''],'문추':['bronze','red','hair2','red','long','',''],'장합':['iron','purple','hair','purple','','',''],'장비':['black','black','hair','black','long','','wild'],'조운':['white','white','hair','white','','',''],
 '엄안':['iron','red','hair','red','long','white',''],'정봉':['green','green','hair2','green','','',''],'손상향':['red','pink','hair','red','','',''],'하후연':['black','red','hair','red','','',''],'황충':['bronze','red','hair','red','long','white','']};
const HW={'여포':'fangtian','관우':'crescent','장비':'serpent','조운':'dragon','마초':'dragon','강유':'dragon','제갈량':'fan','사마의':'fan','방통':'fan','유비':'twin','조조':'sword','주유':'sword','손권':'sword','손책':'sword','손견':'broad','허저':'broad','감녕':'broad','황개':'broad'};
const HTC={'조운':RAMP.white,'마초':RAMP.red,'강유':RAMP.blue,'조조':RAMP.purple,'주유':RAMP.blue,'손권':RAMP.green,'손책':RAMP.orange};
const HFC={'사마의':['#6a6a78','#9a9aa8','#c4c4d0','#e8e8f0'],'방통':['#8a7a50','#c4b080','#e8d8a8','#fff4d0']};
const HHORSE={'여포':['#6a1810','#a82a1c','#d85a3a','#f08a60'],'마초':['#8c8c9c','#c4c4d4','#e8e8f4','#ffffff'],'공손찬':['#8c8c9c','#c4c4d4','#e8e8f4','#ffffff'],'마대':null};
const HFACE={'관우':['#8a2418','#c04030','#e06048','#f09080'],'장비':['#4a2c20','#6a4030','#8a5a44','#a87458']};

// ---------- S급 장수 추가 디테일(크기·비율 유지): 등기·가슴 보석·견갑 장식·무기 광채·발밑 기운 ----------
const SMOT={'제갈량':'halo','순욱':'halo','강유':'halo','유비':'halo','손책':'sun','조창':'sun','원소':'sun','조조':'crown','손권':'crown','사마의':'wisp','가후':'wisp','사마소':'wisp','종회':'wisp','육손':'wisp','황충':'quiver','하후연':'quiver','마초':'scarf','조운':'scarf','공손찬':'scarf','여몽':'scarf','주유':'scarf','장료':'scarf','등애':'scarf','위연':'horns','손견':'horns','허저':'horns','여포':'wisp','장비':'wisp','관우':'scarf','서황':'scarf'};
function sdetPre(g,o,D,f,i,pal,name){const r=R(g),P=PROP.S,fx=D.fx,fy=D.fy,sw=[0,1,2,1,0][i%5];
 const rider=f==1,ty=rider?fy-25:fy-P.lh-P.th,cx=rider?fx-2:fx;
 // 등기(背旗): 몸 뒤에서 흔들리는 깃발 — destination-over 로 뒤에 깔림
 g.save();g.globalCompositeOperation='destination-over';
 const bx=cx-(P.tw>>1)-5,by=ty-10;r(bx,by,1,rider?34:30,'#3a2a1a');r(bx,by-2,1,2,pal[3]);
 for(let y=0;y<9;y++){const w=8-(y>5?(y-5)*1.4:0)|0,wob=Math.round(Math.sin(y*.6+i*1.4)*1.5)+sw;r(bx-w-wob,by+y,w+wob,1,y<2||y>7?pal[0]:y%3==0?pal[2]:pal[1])}
 r(bx-7+sw,by+2,3,3,pal[3]);
 g.restore();

 // 인물 상징 모티프
 const M=SMOT[name],hx0=cx-(P.hw>>1)+1,hy0=ty-P.hh+2;
 if(M=='scarf'){for(let k=0;k<9;k++){const wv=Math.round(Math.sin(k*.7+i*1.3)*1.5);r(cx-3-k,ty+1+(k>>2)+wv,2,2,k%3?pal[2]:pal[1]);if(k==8)r(cx-4-k,ty+2+wv,2,3,pal[0])}}
 if(M=='quiver'){g.save();g.globalCompositeOperation='destination-over';r(cx-9,ty+1,4,10,'#5a3418');r(cx-9,ty+1,1,10,'#8a5a2c');for(let k=0;k<3;k++){r(cx-9+k,ty-3,1,4,pal[3]);r(cx-9+k,ty-4,1,1,pal[2])}r(cx-9,ty+4,4,1,pal[2]);g.restore()}
 if(M=='halo'||M=='sun'){g.save();g.globalCompositeOperation='destination-over';const hc=[hx0+6,hy0+2],rr=M=='sun'?11:9;
  for(let a=0;a<28;a++){const an=a/28*6.283,x=hc[0]+Math.cos(an)*rr,y=hc[1]+Math.sin(an)*rr;r(x,y,1,1,a%2?pal[3]:pal[2])}
  if(M=='sun'){for(let a=0;a<12;a++){const an=a/12*6.283+i*.15;r(hc[0]+Math.cos(an)*(rr+2),hc[1]+Math.sin(an)*(rr+2),1,1,pal[3]);r(hc[0]+Math.cos(an)*(rr+3),hc[1]+Math.sin(an)*(rr+3),1,1,pal[2])}for(let yy=-rr+2;yy<=rr-2;yy++){const hw=Math.round(Math.sqrt((rr-2)**2-yy*yy));g.globalAlpha=.35;r(hc[0]-hw,hc[1]+yy,hw*2+1,1,pal[1])}g.globalAlpha=1}
  else{for(let a=0;a<8;a++){const an=a/8*6.283+i*.2;r(hc[0]+Math.cos(an)*(rr-3),hc[1]+Math.sin(an)*(rr-3),1,1,pal[3])}}g.restore()}
 if(M=='crown'){r(hx0+1,hy0-4,10,2,'#d8a020');r(hx0+1,hy0-4,10,1,'#ffd848');for(const dx of[2,5,8])r(hx0+dx,hy0-6,2,2,'#ffd848');r(hx0+5,hy0-7,2,1,pal[3]);r(hx0+5,hy0-6,2,1,pal[2])}
 if(M=='horns'){for(const sd of[0,1]){const bx=sd?hx0+10:hx0;for(let k=0;k<8;k++)r(bx+(sd?k*.5:-k*.5),hy0-1-k,2,1,k>5?pal[3]:k>2?'#ece0bc':'#a89868')}}
 if(M=='wisp'){for(let n=0;n<7;n++){const ph=(i*2+n*3)%10,x=cx-6+n*2+Math.round(Math.sin(n+i)*1.5),y=ty-ph*2.4;g.globalAlpha=1-ph/11;r(x,y,2,3,n%2?pal[2]:pal[1]);if(ph<2)r(x,y-1,1,1,pal[3])}g.globalAlpha=1}
 // 가슴 보석 + 견갑 장식
 r(cx-1,ty+3,3,3,pal[1]);r(cx,ty+3,1,1,pal[3]);r(cx-1,ty+5,3,1,pal[0]);
 r(cx-(P.tw>>1)-3,ty-1,2,2,pal[2]);r(cx+(P.tw>>1)+2,ty-1,2,2,pal[2]);r(cx-(P.tw>>1)-3,ty-2,1,1,pal[3]);r(cx+(P.tw>>1)+3,ty-2,1,1,pal[3]);
 // 허리 장식 띠
 r(cx-(P.tw>>1),ty+P.th-3,P.tw,1,pal[2])}
function sdetPost(g,c,o,D,f,i,pal,name){const r=R(g),fx=D.fx,fy=D.fy,k=(i%4)/4;
 // 무기 광채: 손 위쪽 반짝임
 const rider=f==1,hxp=(rider?fx+4:fx+6),hyp=rider?fy-48:fy-34;
 for(let n=0;n<4;n++){const ph=(i*3+n*5)%9,x=hxp+((n*7)%7)-2,y=hyp-((n*5)%12)+ (ph>4?1:0);if(ph<6){r(x,y,1,1,pal[3]);if(ph<3){r(x-1,y,3,1,pal[2]);r(x,y-1,1,3,pal[2])}}}
 // 발밑 기운: 장수 색 원형 광채(윤곽선 뒤, 맥동)
 g.save();g.globalCompositeOperation='destination-over';
 const rx=rider?24:16,ry=rider?6:5,pu=Math.sin(i/4*Math.PI*2)*1.2;
 for(let yy=-ry;yy<=ry;yy++){const hw=Math.round(Math.sqrt(1-(yy/ry)**2)*(rx+pu));const edge=Math.abs(yy)>=ry-1;g.globalAlpha=edge?.9:.38;r(fx-hw,fy-2+yy,hw*2+1,1,edge?pal[2]:pal[1])}
 for(let n=0;n<6;n++){const a=n/6*6.283+i*.5,x=fx+Math.cos(a)*(rx-2),y=fy-2+Math.sin(a)*(ry-1);g.globalAlpha=.95;r(x,y,1,1,pal[3])}
 g.restore();g.globalAlpha=1}
const HSP={};
window.heroSprite=function(f,name){const key=f+name;if(HSP[key])return HSP[key];
 if(window.LAYERED&&LAYERED.heroAnim&&!window.OLDHERO){const S=LAYERED.heroAnim(name),at=S.v.h,ag=at.getContext('2d'),hh_=window.heroByName&&heroByName(name),th_=window.HFX&&HFX.TH[name],pal_=th_&&HFX.PAL[th_[0]];
  if(hh_&&hh_.tier=='S'&&pal_){const D2={fx:Math.floor(S.anc[0]),fy:S.anc[1]-1},ff=heroByName(name).f;for(const nm in S.a)S.a[nm].forEach((r,i)=>{const c=mk(r[2],r[3]),g=c.getContext('2d');g.drawImage(at,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);sdetPost(g,c,{},D2,ff,i,pal_,name);ag.clearRect(r[0],r[1],r[2],r[3]);ag.drawImage(c,r[0],r[1])})}
  const w=mk(at.width,at.height),g=w.getContext('2d');g.drawImage(at,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);
  return HSP[key]={v:{h:at,w},a:S.a}}const k=HK[name]||(window.HSKIN&&HSKIN(name))||['iron','red','hair','red','','',''];
 const skin={beard:k[4],bcol:k[5]?RAMP[k[5]]:null,extra:k[6],tc:HTC[name],fanc:HFC[name],face:HFACE[name]},arm=RAMP[k[0]]||RAMP.iron,K={ramp:arm,blade:(k[0]=='bronze'?RAMP.bronze:RAMP.iron),t:3,name:'Hero'},
  T=RAMP[k[0]=='white'?'white':k[0]=='black'?'black':k[0]=='green'?'green':k[0]=='red'?'red':k[0]=='blue'?'blue':k[0]=='bronze'?'orange':k[0]=='leather'?'blue':'blue'];
 const D=DEF[f],anims={idle:4,walk:4,atk:5};if(f==1)anims.gal=4;const names=Object.keys(anims),cw=D.W,ch=D.H,at=mk(cw*5,ch*names.length),ag=at.getContext('2d');const A={};
 names.forEach((nm,row)=>{A[nm]=[];for(let i=0;i<anims[nm];i++){const c=mk(D.W,D.H),g=c.getContext('2d');
  const o={g,type:f,prop:'S',mat:'iron',team:'p',K,T,cape:RAMP[k[1]],hair:RAMP[k[2]],plume:RAMP[k[3]],skin,fx:D.fx,fy:D.fy,pose:pose(f,nm,i),hw:HW[name],horse:HHORSE[name]};
  if(f==1)ride(o);else foot(o);
  const hh_=window.heroByName&&heroByName(name),th_=window.HFX&&HFX.TH[name],pal_=th_&&HFX.PAL[th_[0]],isS=hh_&&hh_.tier=='S'&&pal_;
  if(isS)sdetPre(g,o,D,f,i,pal_,name);outline(c);finH(c);if(isS)sdetPost(g,c,o,D,f,i,pal_,name);ag.drawImage(c,i*cw,row*ch);A[nm].push([i*cw,row*ch,cw,ch,D.fx+.5,D.fy+1])}});
 const w=mk(at.width,at.height),g=w.getContext('2d');g.drawImage(at,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);
 return HSP[key]={v:{h:at,w},a:A}};
window.SAGA={RAMP,MATS,TEAM,foot,ride,outline,mk};
})();
