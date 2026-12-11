// mood.js — 전장 배경 감성 패스(시안). 보정(lookBg) 뒤에 실행해 하늘·원경·가장자리에만 분위기를 더한다.
// 원칙: 병사가 서는 중앙 바닥은 건드리지 않음. 모든 색은 그 자리 색에서 섞어 만들고, 단계 사이는 4×4 디더로 이어 띠 경계를 없앤다.
(()=>{
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>B4[(y&3)*4+(x&3)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const hash=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
// 연속값 t(0~1)를 n단계로 나누고 단계 사이를 디더로 섞는다 → 띠 없는 레트로 그라데이션
const dq=(t,x,y,n)=>{const v=clamp(t,0,1)*n,lo=Math.floor(v);return(lo+(bay(x,y)<v-lo?1:0))/n};
window.sceneMood=function(cv,seed){
 const K=window.__SKY;if(!K)return cv;const W=cv.width,H=cv.height,HZ=K.HZ,g=cv.getContext('2d'),id=g.getImageData(0,0,W,H),D=id.data;
 let s=seed*7919+3;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 const get=(x,y)=>{const i=(y*W+x)*4;return[D[i],D[i+1],D[i+2]]},set=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2]};
 const isSky=(x,y)=>y>=0&&y<HZ+8&&x>=0&&x<W&&K.mask[y*W+x];
 const dusk=K.base==1,night=K.night;
 const sunC=K.sun?hx(K.sun[2]):[255,240,200];
 const CW=night?[196,204,236]:dusk?[255,236,204]:[255,253,246];
 // 1) 해·달 후광: 동심원 띠 없이 거리 감쇠를 디더로
 if(K.sun){const X=Math.round(W*K.sun[0]),Y=Math.round(HZ*(K.sun[1]>.5?K.sun[1]:K.sun[1]*1.6)),rad=night?7:(K.sun[1]>.5?13:9),RG=night?70:110,GC=mix(sunC,[255,255,255],night?.6:.35);
  for(let y=Math.max(0,Y-RG);y<Math.min(H,Y+RG);y++)for(let x=Math.max(0,X-RG);x<Math.min(W,X+RG);x++){const d=Math.hypot(x-X,y-Y);if(d>=RG)continue;const t=1-d/RG;
   let a=t*t*(night?.32:.42)*(isSky(x,y)?1:.45);a=dq(a,x,y,12);if(a>0)set(x,y,mix(get(x,y),GC,a))}
  for(let y=Y-rad-1;y<=Y+rad+1;y++)for(let x=X-rad-1;x<=X+rad+1;x++){const d=Math.hypot(x-X,y-Y);if(d>rad+.5||!isSky(x,y))continue;
   const l=((X-x)*.5+(Y-y)*.7)/rad;let c=d>rad-1.2?mix(GC,sunC,.5):mix([255,255,250],GC,clamp(.35-l*.4,0,1));if(night&&((x-X-3)**2+(y-Y+1)**2<(rad-2)**2))c=mix(c,[150,160,200],.35);set(x,y,c)}}
 // 2) 은하수(밤): 대각선 띠를 따라 별 밀도·은은한 빛
 if(night){for(let y=0;y<HZ;y++)for(let x=0;x<W;x++){if(!isSky(x,y))continue;const dd=(y-(HZ*.95-x*HZ*.9/W))/26,gs=Math.exp(-dd*dd);
   const n=vn(x*.06,y*.06,seed);const a=dq(gs*(.1+.12*n),x,y,8);if(a>0)set(x,y,mix(get(x,y),[170,180,230],a));
   if(hash(x,y,seed+5)<gs*.035*(.5+n))set(x,y,hash(x,y,seed+6)<.3?[255,250,230]:[210,220,255])}}
 // 3) 뭉게구름: 타원 묶음 + 노이즈 가장자리, 좌상단 빛 음영을 디더로
 const cloud=(cx,cy,w,h,sd)=>{const E=[];const n=Math.max(3,Math.round(w/22));
  for(let i=0;i<n;i++){const u=i/(n-1),rx=w*(.16+.1*Math.sin(Math.PI*u))*(.85+.3*hash(i,1,sd)),ry=h*(.32+.45*Math.sin(Math.PI*u)*(.7+.5*hash(i,2,sd)));E.push([cx-w/2+w*u,cy-ry*.55,rx,ry])}
  for(let i=0;i<Math.round(n/2);i++){const u=.25+.5*hash(i,3,sd);E.push([cx-w/2+w*u,cy-h*(.55+.25*hash(i,4,sd)),w*(.12+.06*hash(i,5,sd)),h*(.35+.15*hash(i,6,sd))])}
  const top=Math.floor(Math.min(...E.map(e=>e[1]-e[3]))),x0=Math.floor(cx-w/2-w*.3),x1=Math.ceil(cx+w/2+w*.3);
  for(let y=top;y<=cy;y++)for(let x=x0;x<=x1;x++){if(!isSky(x,y))continue;let best=-9,inside=0;const nz=(vn(x*.18,y*.18,sd)-.5)*.32;
   for(const[ex,ey,rx,ry]of E){const nx=(x-ex)/rx,ny=(y-ey)/ry,q=nx*nx+ny*ny;if(q<1+nz){inside=1;const l=-(nx*.55+ny*.85)*(1-q*.35);if(l>best)best=l}}
   if(!inside)continue;const vt=(y-top)/Math.max(1,cy-top);let sh=clamp(.62+.42*best-.38*vt,0,1);
   const k=dq(sh,x,y,6),base=get(x,y);let c;
   if(k>=.34)c=mix(base,CW,.25+(k-.34)/.66*(night?.45:.72));else c=mix(base,mix(base,K.haze?K.haze.map(v=>v*.92):base,.6),(.34-k)*1.4);
   if(dusk&&vt>.6)c=mix(c,sunC,.18*(vt-.6)/.4);set(x,y,c)}};
 const big=R()<.5;
 if(!night){cloud(W*(big?.7:.3),HZ-3,130+R()*40,48+R()*14,seed+11);cloud(W*(big?.24:.76),36+R()*16,80+R()*30,22+R()*8,seed+12);cloud(W*(.46+R()*.1),18+R()*8,46+R()*16,12,seed+13);cloud(W*(big?.92:.06),56+R()*10,54,16,seed+14)}
 else{cloud(W*.3,50,90,18,seed+21);cloud(W*.82,70,70,14,seed+22)}
 // 4) 권운: 점묘 줄무늬
 for(let i=0;i<7;i++){const y0=Math.round(10+R()*HZ*.45),xs=R()*W,len=50+R()*110;for(let r=0;r<2;r++){const L=len*(r?.6:1),ox=xs+(r?14:0);
  for(let j=0;j<L;j++){const x=Math.round(ox+j),y=y0+r*2,u=j/L,a=.3*Math.sin(Math.PI*u)*(.5+.5*vn(x*.08,y,seed+i));if(isSky(x,y)&&bay(x,y)<a)set(x,y,mix(get(x,y),CW,.22))}}}
 // 5) 새 떼(낮)
 if(!night){const bx=W*(.25+R()*.45),by=HZ*(.28+R()*.25);for(let i=0;i<6;i++){const x=Math.round(bx+i*9+R()*6),y=Math.round(by+(i%3)*5+R()*4);if(!isSky(x,y))continue;const c=mix(get(x,y),[40,40,56],.65);
  set(x-2,y-1,c);set(x-1,y,c);set(x,y,c);set(x+1,y,c);set(x+2,y-1,c)}}
 // 6) 지평선 안개: 원경을 한 겹 뒤로 밀어 전장과 분리
 {let hc=[0,0,0],n=0;for(let x=0;x<W;x+=3){const y=HZ-12;if(isSky(x,y)){const c=get(x,y);hc[0]+=c[0];hc[1]+=c[1];hc[2]+=c[2];n++}}hc=n?hc.map(v=>v/n):get(W>>1,4);
  for(let y=HZ-22;y<=HZ+3;y++){const u=(y-(HZ-22))/25,a0=Math.sin(Math.PI*clamp(u,0,1))*(night?.22:.3);for(let x=0;x<W;x++){const a=dq(a0*(.75+.5*vn(x*.03,y*.2,seed+40)),x,y,8);if(a>0)set(x,y,mix(get(x,y),hc,a))}}}
 // 7) 가장자리 들꽃·풀 포기(중앙 전장 제외)
 const edge=(x,y)=>x<110||x>W-110||y>H-34||y<HZ+26;
 const grass=c=>c[1]>c[0]*1.02&&c[1]>c[2];
 const FL=night?[[200,210,240],[230,230,200]]:dusk?[[250,236,210],[250,200,120],[236,140,120]]:[[248,246,236],[250,214,96],[240,150,170],[160,180,240]];
 for(let i=0;i<160;i++){const x=Math.round(R()*W),y=Math.round(HZ+8+R()*(H-HZ-12));if(!edge(x,y)||!grass(get(x,y)))continue;
  const col=FL[Math.floor(R()*FL.length)],m=2+Math.floor(R()*4);for(let j=0;j<m;j++){const fx=x+Math.round((R()-.5)*8),fy=y+Math.round((R()-.5)*5);if(fy>=H-1||!grass(get(fx,fy)))continue;
   const b=get(fx,fy);set(fx,fy+1,b.map(v=>v*.72));set(fx,fy,mix(b,col,.78));if(R()<.4)set(fx+1,fy,mix(b,col,.45))}}
 for(let i=0;i<70;i++){const x=Math.round(R()*W),y=Math.round(HZ+10+R()*(H-HZ-14));if(!edge(x,y)||!grass(get(x,y)))continue;const b=get(x,y),hi=b.map(v=>Math.min(255,v*1.2)),lo=b.map(v=>v*.78);
  set(x-2,y,lo);set(x+2,y,lo);set(x-1,y-1,hi);set(x+1,y-1,hi);set(x,y-2,hi);set(x,y-1,b);set(x-1,y,lo);set(x+1,y,lo)}
 // 8) 반딧불(밤, 가장자리)
 if(night)for(let i=0;i<26;i++){const x=Math.round(R()*W),y=Math.round(HZ+6+R()*(H-HZ-10));if(!edge(x,y))continue;
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const d=Math.hypot(dx,dy);if(d>3)continue;const a=dq((1-d/3)*.35,x+dx,y+dy,6);if(a>0&&y+dy<H&&x+dx>=0&&x+dx<W)set(x+dx,y+dy,mix(get(x+dx,y+dy),[200,240,140],a))}
  set(x,y,[240,255,190])}
 g.putImageData(id,0,0);return cv};
})();
