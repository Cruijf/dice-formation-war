// scene.js — 전장 배경을 Canvas 코드 도트로 그린다 (이미지 파일 없음).
// 픽셀 단위 노이즈·디더링·3~4톤 음영·외곽선으로 풍부한 도트 질감을 만들고, 스테이지(삼국지 전투)별 소품을 얹는다.
(()=>{
const TH=[
 {sky:['#3b82d6','#4f9ae0','#67afea','#84c2f2','#a4d4f6','#c4e4fa','#dff1fc'],cl:['#ffffff','#e2edf8','#b4cae6'],fh:['#86abd0','#7298c4'],mh:['#5e9a60','#4e8a54'],tr:['#1f5a2a','#2f7a34','#44963f','#62b455'],gr:['#5a9a38','#69a943','#4c8a30','#80c054'],dt:['#bd9a6e','#ad8a5e','#cba67a','#8f6e48'],st:['#8a9098','#aab0ba','#6a707c','#c8ced8'],sun:[.74,.30,'#fff8d0'],tint:null},
 {sky:['#d8783c','#e8924a','#f2aa5a','#f8c070','#fad48a','#fce4a8','#fef0c8'],cl:['#fff4dc','#f4d8b0','#d8aa80'],fh:['#a08a86','#8e7a7c'],mh:['#8a8a46','#7a7a3c'],tr:['#4a4a1c','#6a6a28','#8c8434','#b0a044'],gr:['#9aa440','#a8b24a','#8a9438','#bcc45e'],dt:['#c49a64','#b48a54','#d4aa74','#946c40'],st:['#908a80','#b0a898','#706a60','#d0c8b8'],sun:[.5,.88,'#fff0b0'],tint:null},
 {sky:['#141a3c','#1e2a5a','#2c3c78','#40508e','#5a68a4','#7a84b8','#9aa0cc'],cl:['#6a74a8','#525c90','#3a4472'],fh:['#2c3868','#26305a'],mh:['#1e4a52','#183e46'],tr:['#0c2c34','#14424a','#1e5a5c','#2e7470'],gr:['#2e6a5a','#38786a','#265a4c','#468a78'],dt:['#6a5a6a','#5a4a5a','#7a6a7a','#443844'],st:['#58607a','#7a84a0','#3e4660','#9aa4c0'],sun:[.22,.22,'#f4f4ff'],stars:1,tint:'#10204040'}];
// ---- 삼국지 시나리오별 팔레트 오버라이드 ----
const OV={
 yel:{base:0,sky:['#b8983a','#c8a846','#d8b858','#e4c66e','#ecd488','#f2e2a8','#f8eec8'],cl:['#f4e4b0','#dcc888','#bca468'],fh:['#a89060','#98804e'],mh:['#a08c4a','#8a783c'],tr:['#4a3a14','#6a5420','#8a7430','#a89040'],gr:['#b0a048','#bcae54','#9c8c3c','#cabc68'],dt:['#c8a468','#b89458','#d8b478','#9a7848'],st:['#a09070','#c0b090','#80704e','#d8c8a8'],sun:[.7,.34,'#fff0a0']},
 fire:{base:2,sky:['#240a10','#3e1010','#5c1812','#802816','#a83e1e','#cc5e28','#ee8a3c'],cl:['#7a3a38','#5a2a2c','#3a1c20'],fh:['#4a2028','#3c1a22'],mh:['#2c2a2a','#242222'],tr:['#1a1810','#2a2a16','#3c4020','#52582c'],gr:['#34402a','#3e4c30','#2c3822','#4e5e3c'],dt:['#5a4838','#4a3a2c','#6a5848','#382a20'],st:['#584c4c','#78686a','#3e3434','#9a8a8c'],stars:0,sun:null,tint:'#30060640'},
 desert:{base:0,sky:['#6aa4d8','#86b8e0','#a4cce8','#c4ddf0','#e0e8ec','#f0ecdc','#f8f0d8'],cl:['#ffffff','#f4ecdc','#d8ccb4'],fh:['#c8a888','#b89878'],mh:['#c09a62','#b08a54'],tr:['#6a5a2c','#8a7438','#a89048','#c8b060'],gr:['#c8aa68','#d4b674','#b89858','#e0c488'],dt:['#e0c08a','#d0b07a','#ecd0a0','#a88a58'],st:['#a8785a','#c89a72','#84583e','#e0b890']},
 gate:{base:0,fh:['#8a90a0','#787e90'],mh:['#6a7078','#585e68'],st:['#8a8e98','#aeb2bc','#666a76','#ccd0da']},
 gate2:{base:1,fh:['#7a727a','#6a626c'],mh:['#58525a','#4a444c'],st:['#908a90','#b4aeb4','#6a646a','#d4ced4']},
 steppe:{base:0,gr:['#7ab04a','#88bc56','#6a9c40','#9ccc6a'],dt:['#b8a070','#a89060','#c8b080','#8a7248'],mh:['#7aae68','#6a9e5a'],fh:['#98b8d0','#88a8c4']},
 dusk:{base:1},
 castle:{base:0,st:['#8e949c','#b2b8c2','#6c727e','#d0d6e0']},
 river:{base:0,gr:['#8aa850','#98b45c','#7a9846','#a8c470'],dt:['#c4aa78','#b49a68','#d4ba88','#947a50']},
 camp:{base:1,gr:['#a8a444','#b6b04e','#98943a','#c6c262']},
 grassfire:{base:2,sky:['#1c0c14','#3a1214','#5c1c14','#842c18','#a84220','#c8622c','#e88a40'],gr:['#5a6a34','#68783e','#4c5a2c','#7c8e4c'],tr:['#2a3414','#3c4a1c','#52642a','#6c8038'],dt:['#5a4a30','#4a3c26','#6a5a3c','#382c1a'],stars:0,sun:null,tint:'#28060830'},
 water:{base:0},
 chain:{base:2,gr:['#2a4a48','#345a58','#223c3a','#427068'],tint:'#08142050'},
 chibi:{base:2,sky:['#240a10','#44100e','#68180c','#902a10','#b84416','#dc6a22','#f8983a'],cl:['#8a3a30','#682a28','#441c20'],gr:['#3a3a34','#46463e','#2e2e2a','#5a5a50'],dt:['#5a4030','#4a3426','#6a5040','#382618'],st:['#6a4a40','#8c6458','#4a3030','#b08470'],stars:0,sun:null,tint:'#40080830'}};
const SCN={yel:'yel',fire:'fire',desert:'desert',gate:'gate',gate2:'gate2',steppe:'steppe',dusk:'dusk',castle:'castle',river:'river',camp:'camp',grassfire:'grassfire',bridge:'water',naval:'water',chain:'chain',chibi:'chibi'};
// ---- 수학/색 도우미 ----
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ri=Math.round;
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
const ramp=a=>a.map(hx).sort((p,q)=>lum(p)-lum(q));
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const hash=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y,s,o)=>{let t=0,a=.5,f=1,n=0;for(let i=0;i<(o||3);i++){t+=a*vn(x*f,y*f,s+i*31);n+=a;a*=.5;f*=2}return t/n};
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>B4[(y&3)*4+(x&3)];
const css=c=>'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')';
window.OSC=+(new URLSearchParams(location.search).get("osc"))||1.5;
window.mkScene2=function(W,H,d,seed,scn){
 const O=OV[SCN[scn]]||null,T=Object.assign({},TH[O?O.base:(d-1)%3],O||{});
 if(window.PAL2){const k=SCN[scn]||'',bi=O?O.base:(d-1)%3,P=PAL2[k]||PAL2['b'+bi];if(P)Object.assign(T,P)}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;let g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 let s=seed*977+13;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},S=seed|0;
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(ri(x),ri(y),w,h)};
 const blob=(cx,cy,rx,ry,col)=>{cx=ri(cx);cy=ri(cy);rx=ri(rx);ry=ri(ry);for(let y=-ry;y<=ry;y++){const w=ri(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));if(w>0)px(cx-w,cy+y,w*2,1,col)}};
 const line=(x0,y0,x1,y1,col,t)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t||1,t||1,col)};
 const spr=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const o=g;g=c.getContext('2d');g.imageSmoothingEnabled=false;fn();g=o;window.SAGA.outline(c);return c};
 const grp=fn=>{const c=document.createElement('canvas');c.width=W;c.height=H;const o=g;g=c.getContext('2d');g.imageSmoothingEnabled=false;fn();g=o;window.SAGA.outline(c);g.drawImage(c,0,0)};
 const HZ=Math.round(H*.37),GY=HZ+3;
 const sky=T.sky.map(hx),CL=T.cl.map(hx),GR=ramp(T.gr),DT=ramp(T.dt),TR=ramp(T.tr),ST=ramp(T.st),MH=T.mh.map(hx),FH=T.fh.map(hx);
 const hazeC=mixc(sky[sky.length-2],sky[sky.length-1],.5);
 const night=(O?O.base:(d-1)%3)==2;
 // ================= 하늘 =================
 const bh=HZ/sky.length;for(let i=0;i<sky.length;i++){px(0,i*bh,W,Math.ceil(bh)+1,css(sky[i]));if(i>0){const a=css(sky[i-1]),yy=ri(i*bh);for(let x=0;x<W;x++){if(((x+yy)&1)==0)px(x,yy,1,1,a);if(x%4==0)px(x,yy+1,2,1,a);if(x%4==2)px(x,yy-1,2,1,css(sky[i]))}}}
 if(T.stars!==0&&night){for(let i=0;i<150;i++){const x=R()*W,y=R()*HZ*.8,k=R();px(x,y,1,1,k<.7?'#c8d0f0':'#fff');if(k>.93){px(x-1,y,3,1,'#fff');px(x,y-1,1,3,'#fff')}}}
 // 해/달 + 후광
 if(T.sun){const[sx,sy,sc]=T.sun,X=ri(W*sx),Y=ri(HZ*(sy>.5?sy:sy*1.6));const rad=night?7:(sy>.5?13:9);
  for(let r=7;r>=1;r--){g.globalAlpha=.07;g.fillStyle=sc;g.beginPath();g.arc(X,Y,rad+r*6,0,7);g.fill()}g.globalAlpha=1;
  blob(X,Y,rad+1,rad+1,night?'#a8b0d8':'#ffd890');blob(X,Y,rad,rad,sc);if(night){blob(X+3,Y-2,rad-2,rad-2,'#dce0f8');blob(X-4,Y+2,2,2,'#c4c8e4');blob(X+2,Y+4,3,2,'#c4c8e4')}}
 // 구름: 덩어리+아랫면 음영+하이라이트+가는 권운
 const cloud=(cx,cy,sc)=>{const P=[[0,0,15,6],[-13,3,10,4],[13,3,11,4],[-5,-4,10,6],[7,-3,9,5],[-20,5,6,3],[20,5,6,3]];
  for(const[dx,dy,rx,ry]of P)blob(cx+dx*sc,cy+dy*sc+3*sc,rx*sc,ry*sc,css(CL[0]));
  for(const[dx,dy,rx,ry]of P)blob(cx+dx*sc,cy+dy*sc+1.5*sc,rx*sc,ry*sc,css(CL[1]));
  for(const[dx,dy,rx,ry]of P)blob(cx+dx*sc,cy+dy*sc,rx*sc,ry*sc,css(CL[2]));
  for(const[dx,dy,rx,ry]of P.slice(0,5))blob(cx+(dx-2)*sc,cy+(dy-2)*sc,rx*sc*.62,ry*sc*.55,css(CL[CL.length-1]));
  px(cx-22*sc,cy+9*sc,44*sc,1,css(CL[0]))};
 CL.reverse();cloud(W*.17,H*.13,1.25);cloud(W*.45,H*.075,.95);cloud(W*.76,H*.15,1.45);cloud(W*.93,H*.07,.8);cloud(W*.31,H*.245,.7);cloud(W*.62,H*.225,.62);CL.reverse();
 for(let i=0;i<14;i++){const x=R()*W,y=R()*HZ*.55+8,w=20+R()*60;g.globalAlpha=.35;px(x,y,w,1,css(CL[2]));px(x+8,y+2,w*.6,1,css(CL[2]));g.globalAlpha=1}
 if(!night&&!O||(O&&O.base==0)){for(let i=0;i<5;i++){const x=W*.12+R()*W*.5,y=HZ*.35+R()*30;px(x,y,2,1,'#2a2a38');px(x+2,y-1,2,1,'#2a2a38');px(x+4,y,2,1,'#2a2a38');px(x+6,y-1,2,1,'#2a2a38');px(x+8,y,2,1,'#2a2a38')}}
 // ================= 원산: 능선 노이즈 + 빛 방향 음영 + 안개 =================
 const hazeCol=mixc(hazeC,[255,255,255],night?0:.1);
 const mount=(base,amp,fq,col1,col2,seedo,fog,snow)=>{const hs=[];for(let x=0;x<W;x++){const n=fbm(x*fq,seedo,S+seedo*7,4),r=Math.abs(n-.5)*2;hs.push(base-amp*(clamp((n-.22)/.56,0,1.2)*.9+(1-r)*.35))}
  for(let x=0;x<W;x++){const y0=ri(hs[x]),slope=(hs[clamp(x+3,0,W-1)]-hs[clamp(x-3,0,W-1)]);
   for(let y=y0;y<=HZ+6;y++){const dep=(y-y0)/Math.max(1,HZ+6-y0);let c=slope<-.9?col1:col2;
    if(slope<-.9&&dep>.45&&dep<.7&&bay(x,y)<.4)c=col2;
    c=mixc(c,hazeCol,fog+dep*.28*(bay(x,y)<dep?1:.5));
    if(snow&&y-y0<3+Math.max(0,-slope)*3&&y0<base-amp*.55)c=mixc(c,[255,255,255],.75);
    px(x,y,1,1,css(c))}
   if(((x*7+seedo)%5)==0&&y0<HZ-4)px(x,y0-1,1,1,css(mixc(col1,hazeCol,fog*.5)))}};
 mount(HZ-6,26,.011,mixc(FH[0],[255,255,255],.2),FH[1],1,.38,!night&&(O?O.base:0)==0);
 mount(HZ-1,16,.016,mixc(MH[0],FH[0],.35),mixc(MH[1],FH[1],.25),2,.22);
 mount(HZ+3,9,.024,MH[0],MH[1],3,.08);
 // 원경 소나무 점묘
 for(let i=0;i<70;i++){const x=R()*W,y=HZ-2+R()*7,k=R();const c=TR[k<.5?0:1];px(x,y-3,1,1,css(mixc(c,hazeCol,.1)));px(x-1,y-2,3,1,css(c));px(x-1,y-1,3,1,css(c));px(x,y,1,1,css(TR[0]))}
 // ================= 지면: 노이즈·디더 ·가장자리 =================
 const G0=HZ-2,gh=H-G0,id=g.createImageData(W,gh),pd=id.data,mask=new Uint8Array(W*gh);
 const fog=mixc(hazeC,GR[2],.45),litCol=night?[.62,.68,.9]:[1,1,1];
 for(let y=G0;y<H;y++){const t=clamp((y-HZ)/(H-HZ),0,1);
  for(let x=0;x<W;x++){const cxw=1-clamp(Math.abs(x/W-.5)*1.45,0,1),n1=fbm(x/85,y/50,S+11,3),b=bay(x,y);
   let dv=.26+.68*cxw*clamp(t*2.2,0,1)+(n1-.5)*.7;if(t<.1)dv-=.5;
   const isD=dv>.52+(b-.5)*.2;mask[(y-G0)*W+x]=isD?1:0}}
 for(let y=G0;y<H;y++){const t=clamp((y-HZ)/(H-HZ),0,1);
  for(let x=0;x<W;x++){const m=(y-G0)*W+x,isD=mask[m];
   const n2=fbm(x/12,y/7,S+23,2),n3=hash(x,y,S+5),b=bay(x,y);
   let rp=isD?DT:GR,v=n2*.9+(b-.5)*.17+.07;const lg=fbm(x/90,y/45,S+41,2);if(lg<.36)v-=.22;else if(lg>.68)v+=.14;
   if(t>.9)v-=.12;
   let ci=clamp(Math.floor(v*4),0,3),c=rp[ci];
   if(isD){const nb=(x>0&&!mask[m-1])||(x<W-1&&!mask[m+1])||(y<H-1&&!mask[m+W])||(y>G0&&!mask[m-W]);if(nb)c=mixc(DT[0],[40,24,12],.5)
    else if(n3<.012)c=DT[3];else if(n3>.992)c=mixc(DT[0],[0,0,0],.25);
    else if(Math.abs(fbm(x/14,y/9,S+77,2)-.5)<.012)c=mixc(c,[0,0,0],.28)}
   else{const nbD=(x>0&&mask[m-1])||(x<W-1&&mask[m+1])||(y<H-1&&mask[m+W])||(y>G0&&mask[m-W]);if(y<H-1&&mask[m+W])c=mixc(GR[3],[255,255,220],.18);else if(nbD)c=mixc(GR[1],GR[2],.2);
    else if(n3<.05)c=GR[3];else if(n3>.97)c=GR[0]}
   if(t<.34){const k=(1-t/.34)*.6;if(b<k)c=mixc(c,fog,.5)}
   const o=((y-G0)*W+x)*4;pd[o]=c[0];pd[o+1]=c[1];pd[o+2]=c[2];pd[o+3]=255}}
 g.putImageData(id,0,G0);
 // ----- 지면 장식(그림자 있는 도트 소품) -----
 const tuft=(x,y,k)=>{x=ri(x);y=ri(y);const c0=css(GR[0]),c1=css(GR[2]),c2=css(GR[3]);px(x,y-1,1,1,c0);px(x-2,y-2,1,2,c1);px(x,y-4,1,4,c2);px(x+1,y-3,1,3,c1);px(x+2,y-2,1,2,c0);px(x-1,y-3,1,2,c2)};
 for(let i=0;i<90;i++){const x=R()*W,y=GY+8+R()*(H-GY-12),m=mask[clamp(ri(y)-G0,0,gh-1)*W+clamp(ri(x),0,W-1)];if(!m||R()<.35)tuft(x,y)}
 if(!night&&(T.gr[0]!='#b0a048')){const fc=['#fff4d0','#f8e060','#f0f0ff','#f08090'];for(let i=0;i<40;i++){const x=R()*W,y=GY+10+R()*(H-GY-14);if(!mask[clamp(ri(y)-G0,0,gh-1)*W+clamp(ri(x),0,W-1)]){const c=fc[(R()*4)|0];px(x,y,1,1,c);px(x,y-1,1,1,'#3a6a2a')}}}
 const shadow=(x,y,rx,ry,a)=>{g.globalAlpha=a;blob(x,y,rx,ry,'#10140c');g.globalAlpha=1};
 const rock=(x,y,sc)=>{x=ri(x);y=ri(y);shadow(x+2,y+2,ri(6*sc),ri(2*sc)+1,.35);const c=spr(ri(14*sc)+2,ri(10*sc)+2,()=>{const w=ri(12*sc),h=ri(8*sc);blob(w/2+1,h/2+2,w/2,h/2,css(ST[1]));blob(w/2,h/2+1,w/2-1,h/2-1,css(ST[2]));blob(w/2-1,h/2,w/2-2,h/2-2,css(ST[3]||ST[2]));px(w/2-2,h/2-2,2,1,css(mixc(ST[3],[255,255,255],.5)))});g.drawImage(c,x-ri(7*sc),y-ri(6*sc))};
 for(let i=0;i<18;i++)rock(R()*W,GY+16+R()*(H-GY-26),.45+R()*.55);
 for(const[x,y]of[[16,H-16],[70,H-8],[W-30,H-20],[W-70,H-9]])rock(x,y,1.3);
 const bush=(x,y,sc)=>{x=ri(x);y=ri(y);shadow(x+3,y+3,ri(9*sc),ri(3*sc),.3);const c=spr(ri(26*sc),ri(18*sc),()=>{const w=ri(24*sc),h=ri(14*sc);for(const[dx,dy,r]of[[.3,.6,.32],[.65,.55,.34],[.5,.35,.36],[.2,.45,.22],[.8,.5,.22]])blob(w*dx+1,h*dy+2,w*r,h*r+2,css(TR[0]));for(const[dx,dy,r]of[[.3,.6,.3],[.65,.55,.32],[.5,.35,.34]])blob(w*dx,h*dy+1,w*r-1,h*r+1,css(TR[1]));for(const[dx,dy,r]of[[.45,.3,.2],[.7,.5,.16]])blob(w*dx,h*dy,w*r,h*r,css(TR[2]));for(let i=0;i<10;i++)px(w*.2+R()*w*.6,h*.2+R()*h*.5,1,1,css(TR[3]))});g.drawImage(c,x-ri(13*sc),y-ri(12*sc))};
 const stake=(x,y)=>{shadow(x+6,y+9,14,3,.3);grp0(()=>{for(let i=0;i<5;i++){line(x-6+i*3,y+8,x+4+i*3,y-13,'#2a1808',3);line(x-5+i*3,y+8,x+5+i*3,y-13,'#9a6a38',1);line(x-4+i*3,y+8,x+6+i*3,y-13,'#c89a60',1)}px(x-8,y+2,22,3,'#2a1808');px(x-8,y+2,22,2,'#7a4e28');px(x-8,y+2,22,1,'#a87848')})};
 const grp0=fn=>{const c=document.createElement('canvas');c.width=W;c.height=H;const o=g;g=c.getContext('2d');g.imageSmoothingEnabled=false;fn();g=o;window.SAGA.outline(c);g.drawImage(c,0,0)};
 // ---- 시나리오 소품 ----
 const flame=(x,y,sc)=>{x=ri(x);y=ri(y);blob(x,y,3*sc,5*sc,'#b82008');blob(x,y-sc,2.2*sc,4*sc,'#f06818');blob(x,y-2*sc,1.4*sc,3*sc,'#ffc040');px(x,y-3*sc,1,2*sc,'#fff4b0')};
 const glow=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
 const wall=(x0,x1,by,h)=>{h=ri(h*OSC);x0=ri(x0);x1=ri(x1);for(let y=by-h;y<by;y++){const t=(y-(by-h))/h;for(let x=x0;x<x1;x++){const row=((y-(by-h))/5|0),off=(row%2)*4,bx=((x-x0+off)/9|0),k=hash(bx,row,S+3);let c=mixc(ST[1],ST[2],t*.7);c=mixc(c,ST[3],k<.3?.25:0);if((y-(by-h))%5==0||(x-x0+off)%9==0)c=mixc(c,ST[0],.55);px(x,y,1,1,css(c))}}
  px(x0,by-h,x1-x0,2,css(ST[3]));px(x0,by,x1-x0,2,css(mixc(ST[0],[0,0,0],.3)));
  for(let x=x0;x<x1-3;x+=9){px(x,by-h-5,6,5,css(ST[1]));px(x,by-h-5,6,1,css(ST[3]));px(x+5,by-h-5,1,5,css(ST[0]));px(x+1,by-h-3,2,2,css(ST[0]))}};
 const tower=(cx,by,w,h,flag)=>{w=ri(w*OSC);h=ri(h*OSC);cx=ri(cx);const l=cx-(w>>1);for(let y=by-h*.5;y<by;y++)for(let x=l;x<l+w;x++){const row=((y-(by-h*.5))/5|0),off=(row%2)*4,c=((y-(by-h*.5))%5==0||(x-l+off)%9==0)?ST[0]:mixc(ST[1],ST[2],(y-(by-h*.5))/(h*.5)*.6);px(x,y,1,1,css(c))}
  const gw=ri(w*.34);px(cx-gw/2,by-h*.34,gw,h*.34,'#120a06');blob(cx,by-h*.34,gw/2,gw*.42,'#120a06');px(cx-gw/2-1,by-h*.34,1,h*.34,css(ST[3]));px(cx+gw/2,by-h*.34,1,h*.34,css(ST[0]));
  const hw=ri(w*.84),hl=cx-(hw>>1);px(hl,by-h*.8,hw,h*.3,'#7c2a20');px(hl,by-h*.8,hw,2,'#b04a34');px(hl,by-h*.5-3,hw,3,'#4a1810');for(let x=hl+2;x<hl+hw;x+=7){px(x,by-h*.8+2,2,h*.3-2,'#e0b868');px(x+3,by-h*.7,3,5,'#2a1408');px(x+3,by-h*.7,3,1,'#6a3418')}
  const rw=ri(w*1.25);for(let i=0;i<7;i++){const ww=rw-i*ri(w*.13);px(cx-ww/2,by-h*.8-i*2-2,ww,2,i<1?'#14202c':i<4?'#2a4256':'#3c5c78');if(i<4)px(cx-ww/2,by-h*.8-i*2-2,ww,1,'#486a86')}
  px(cx-rw/2-3,by-h*.8-3,3,2,'#14202c');px(cx-rw/2-5,by-h*.8-5,2,2,'#14202c');px(cx+rw/2,by-h*.8-3,3,2,'#14202c');px(cx+rw/2+3,by-h*.8-5,2,2,'#14202c');
  px(cx,by-h*.8-22,1,14,'#2a1808');px(cx+1,by-h*.8-22,10,6,flag||'#c02020');px(cx+1,by-h*.8-22,10,1,'#f08060');px(cx+4,by-h*.8-20,3,2,'#f4d060');
  px(hl-2,by-h*.5,2,5,'#d03020');px(hl+hw,by-h*.5,2,5,'#d03020')};
 const tent=(cx,by,w,h,col,dk)=>{w*=OSC;h=ri(h*OSC);cx=ri(cx);for(let y=0;y<h;y++){const ww=ri(w*(1-y/h)*.5+1);px(cx-ww,by-y,ww*2,1,y%5==0?dk:col);px(cx-ww,by-y,Math.max(1,ww>>1),1,dk);if(y<h-2)px(cx+ww-1,by-y,1,1,dk)}px(cx-ri(w*.08),by-ri(h*.45),ri(w*.16),ri(h*.45),'#1a0e08');px(cx,by-h-6,1,7,'#2a1808');px(cx+1,by-h-6,7,3,'#c02020');px(cx+1,by-h-6,7,1,'#f08060')};
 const ship=(cx,by,sc,burn,sail)=>{cx=ri(cx);const hw=ri(26*sc),hh=ri(7*sc);for(let y=0;y<hh;y++){const k=ri(y*1.2*sc*.6);px(cx-hw+k,by-hh+y,hw*2-k*2,1,y<2?'#9a6a38':y<4?'#6a4424':'#4a2e18')}px(cx-hw-ri(3*sc),by-hh-ri(2*sc),ri(5*sc),ri(3*sc),'#4a2e18');px(cx+hw-ri(2*sc),by-hh-ri(3*sc),ri(4*sc),ri(4*sc),'#4a2e18');px(cx-hw,by-hh,hw*2,1,'#c89a60');
  px(cx,by-ri(34*sc),Math.max(1,ri(sc)),ri(28*sc),'#2a1808');if(!burn){px(cx+1,by-ri(32*sc),ri(15*sc),ri(18*sc),sail||'#e8dcc0');px(cx+1,by-ri(32*sc),ri(15*sc),1,'#fff');px(cx+ri(14*sc),by-ri(32*sc),1,ri(18*sc),'#b8a888');for(let y=by-ri(32*sc)+4;y<by-ri(14*sc);y+=5)px(cx+1,y,ri(15*sc),1,'#b8a888')}
  else{px(cx+1,by-ri(30*sc),ri(10*sc),ri(12*sc),'#4a2018');flame(cx+4*sc,by-ri(22*sc),sc*1.1);flame(cx-hw*.4,by-hh-2,sc*.9);flame(cx+hw*.45,by-hh-1,sc*.8)}px(cx-1,by-ri(36*sc),ri(6*sc),ri(3*sc),'#c02020')};
 const cliff=(x0,w,h,by)=>{for(let i=0;i<w;i++){const jag=Math.sin(i*.9)*3+Math.sin(i*.37)*4,top=ri(by-h+jag+(i<5||i>w-6?8:0));for(let y=top;y<by;y++){const k=hash(i,y,S),c=i%7<2?'#7a2e24':i%7<5?'#9c4430':'#b85a3c';px(x0+i,y,1,1,k<.1?'#5a2018':(y-top<3?'#d8764c':c))}if(i%9==0)px(x0+i,top,1,by-top,'#5a2018')}};
 const waterband=(y0,y1,c)=>{const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,y0,W,y1-y0);for(let yy=y0;yy<y1;yy+=2){for(let x=0;x<W;x+=1){const w=Math.sin(x*.21+yy*1.7)+Math.sin(x*.09-yy*.6);if(w>1.5&&((x+yy)&1)==0)px(x,yy,2,1,c[3]);else if(w<-1.5)px(x,yy,2,1,c[2])}}for(let x=0;x<W;x++)if(bay(x,y0)<.5)px(x,y0,1,1,c[3]);
  px(0,y1-1,W,1,c[2])};
 const pole=(x,y,col)=>{x=ri(x);y=ri(y);px(x,y-22,1,24,'#2a1808');for(let i=0;i<7;i++)px(x+1,y-22+i,10-((i+1)>>1),1,col);px(x-1,y-24,3,2,'#c8a030')};
 const SCENE={
  yel:{far(){for(const[x,y]of[[40,0],[110,3],[190,-1],[290,4],[380,1],[470,5],[540,-2]])pole(x,HZ+y+4,'#e8c820');tent(W*.62,HZ+6,34,16,'#d8c060','#a89038');tent(W*.2,HZ+7,28,13,'#d8c060','#a89038')}},
  fire:{far(){for(const[x,w]of[[60,30],[170,36],[300,30],[430,36],[540,28]]){tent(x,HZ+6,w,16,'#5a3a2c','#2c1c14')}},glo(){for(const x of[60,170,300,430,540]){flame(x-6,HZ-6,2.4);flame(x+8,HZ-2,1.8);glow(x,HZ-6,34,'rgba(255,160,50,.45)')}for(let i=0;i<10;i++)flame(R()*W,HZ+2+R()*3,1+R()*1.2)},mid(){glow(W*.5,GY+10,260,'rgba(255,110,30,.16)')}},
  desert:{far(){for(const[x,w,h]of[[40,70,26],[200,90,34],[400,80,28],[520,70,22]]){px(x,HZ-h+4,w,h,'#a8785a');px(x+4,HZ-h-2,w-8,6,'#c89a72');for(let i=0;i<w;i+=6)px(x+i,HZ-h+4,2,h,'#84583e');px(x+4,HZ-h-2,w-8,1,'#e0b890')}}},
  gate:{far(){wall(0,W,HZ+8,22);for(const x of[W*.12,W*.88])tower(x,HZ+8,40,44,'#c02020');tower(W*.5,HZ+8,64,62,'#d8b020')}},
  gate2:{far(){wall(0,W,HZ+8,26);for(const x of[W*.1,W*.3,W*.7,W*.9])tower(x,HZ+8,36,46,'#c02020');tower(W*.5,HZ+8,86,78,'#a01818');for(let i=0;i<8;i++)pole(40+i*72,HZ+10,'#b01818')}},
  steppe:{far(){for(let i=0;i<5;i++)tent(70+i*115,HZ+8,30,13,'#e8e0cc','#b8b098')}},
  dusk:{far(){for(let i=0;i<5;i++)pole(60+i*110,HZ+8,'#c02828');tent(W*.75,HZ+7,34,15,'#a89070','#6a5640')}},
  castle:{far(){wall(W*.08,W*.92,HZ+8,28);tower(W*.5,HZ+8,56,52,'#2060c0');tower(W*.08,HZ+8,36,44,'#2060c0');tower(W*.92,HZ+8,36,44,'#2060c0');for(let i=0;i<7;i++)pole(70+i*72,HZ+30,'#2060c0')}},
  river:{far(){for(let i=0;i<4;i++)tent(90+i*120,HZ+3,28,12,'#c8b890','#8a7a5c')},mid(){waterband(GY-2,GY+16,['#4a7ab8','#3a64a0','#6a9ad0','#a8c8ec']);px(0,GY+16,W,2,'#6a5c3c');px(0,GY+17,W,1,'#8a7a50')}},
  camp:{far(){for(const[x,w,h]of[[40,38,18],[110,42,20],[190,36,17],[270,46,22],[350,40,19],[430,44,21],[510,40,18]])tent(x,HZ+8,w,h,'#c8b078','#8a7444');for(let x=0;x<W;x+=7){px(x,HZ+3,3,10,'#2a1808');px(x,HZ+3,2,9,'#7a5028')}},glo(){flame(W*.9,HZ-6,3.2);glow(W*.9,HZ-8,60,'rgba(255,150,40,.5)');flame(W*.84,HZ-4,2);flame(W*.95,HZ-3,2.2)}},
  grassfire:{glo(){for(let i=0;i<22;i++)flame(10+i*27+R()*10,HZ+2+R()*4,1.4+R()*1.6);glow(W*.5,HZ,300,'rgba(255,120,30,.22)')},mid(){for(let i=0;i<120;i++){const x=R()*W,y=GY+14+R()*180;px(x,y-6,1,6,'#6a7c34');px(x+1,y-8,1,8,'#7c9040');px(x-1,y-5,1,5,'#52642a')}for(let i=0;i<16;i++)flame(R()*W,GY+30+R()*150,.7+R()*.6)}},
  bridge:{mid(){waterband(GY-6,GY+22,['#4a86c0','#3a6ca8','#78acd8','#b8d8f0']);const bx=ri(W*.5-24);grp(()=>{px(bx,GY-8,48,34,'#2a1808');px(bx+2,GY-8,44,34,'#8a5e34');for(let y=GY-8;y<GY+26;y+=4)px(bx+2,y,44,1,'#5a3a1c');px(bx,GY-8,3,34,'#c89a60');px(bx+45,GY-8,3,34,'#c89a60');for(let y=GY-8;y<GY+26;y+=9){px(bx-1,y,5,3,'#2a1808');px(bx+44,y,5,3,'#2a1808')}});px(0,GY+22,W,2,'#6a5c3c')}},
  naval:{mid(){waterband(GY-14,GY+20,['#4a86c0','#3a6ca8','#78acd8','#b8d8f0']);grp(()=>{for(const[x,sv,c]of[[70,.7,'#e8dcc0'],[190,.9,'#e8dcc0'],[330,1,'#d86050'],[450,.8,'#e8dcc0'],[540,.7,'#e8dcc0']])ship(x,GY+10-(sv<.8?6:0),sv,false,c)});px(0,GY+20,W,2,'#6a5c3c')}},
  chain:{mid(){waterband(GY-14,GY+22,['#1c3a58','#142c46','#2c5a7c','#4a86a8']);grp(()=>{for(let i=0;i<7;i++)ship(40+i*88,GY+12,.8,false,'#a8a090');for(let i=0;i<7;i++)px(40+i*88+20,GY-1,68,1,'#6a6050')});for(let i=0;i<60;i++){g.globalAlpha=.2;px(R()*W,GY-16+R()*36,12+R()*30,1,'#b4c8dc');g.globalAlpha=1}px(0,GY+22,W,2,'#3a3a34')}},
  chibi:{far(){cliff(0,70,70,HZ+8);cliff(W-80,80,86,HZ+8);cliff(ri(W*.4),50,34,HZ+8)},mid(){waterband(GY-14,GY+22,['#3a1a28','#2a1420','#b84a28','#ffb050']);grp(()=>{for(const[x,sv]of[[110,.9],[230,1.05],[350,.95],[470,1],[560,.7]])ship(x,GY+12,sv,true)});for(const x of[110,230,350,470,560])glow(x,GY-14,46,'rgba(255,140,40,.45)');px(0,GY+22,W,2,'#3a2a22')}}};
 const SC_=SCENE[scn]||{},SPECIAL=!!(SC_.far||SC_.mid);
 // ================= 수목선/랜드마크/큰 나무 =================
 const clump=(cx,cy,r,off)=>{blob(cx+2,cy+3,r,r*.85,css(TR[0]));blob(cx,cy+1,r,r*.85,css(TR[1]));blob(cx-1,cy-1,r*.8,r*.7,css(TR[2]));blob(cx-2,cy-3,r*.5,r*.4,css(TR[3]))};
 const wild=!/desert|chibi|fire|grassfire/.test(scn||'');
 // 수목선(원경): 나무 군락
 if(wild){grp(()=>{for(let i=0;i<60;i++){const x=R()*W,r=3.5+R()*4.5;clump(x,HZ+R()*4,r)}})}
 if(SC_.far)SC_.far();
 if(!SPECIAL){grp(()=>{ // 폐허 돌담
  const ruin=(x0,w,h,dir)=>{for(let i=0;i<w;i+=5){const hh=Math.max(7,h*(1-Math.pow(Math.abs((i-(dir>0?0:w))/w),1.2))+R()*5-2);for(let y=0;y<hh;y+=5){const k=hash(i,y,S);px(x0+i,HZ+5-y-5,5,5,css(ST[0]));px(x0+i+(y/5%2),HZ+5-y-5,4,4,css(k<.5?ST[1]:ST[2]));px(x0+i,HZ+5-y-5,4,1,css(ST[3]))}}};
  ruin(ri(W*.1),ri(W*.2),24,1);ruin(ri(W*.68),ri(W*.2),24,-1)})}
 if(SC_.glo)SC_.glo();
 if(SC_.mid)SC_.mid();
 // 큰 나무(양쪽)
 const bigTree=(cx,base,sc)=>{shadow(cx+14*sc,base+3,26*sc,5*sc,.32);grp(()=>{const w=ri(6*sc);for(let y=0;y<30*sc;y++){const ww=w+(y>24*sc?ri((y-24*sc)*.5):0);for(let x=0;x<ww;x++){const c=x<ww*.3?'#8a5e30':x>ww*.7?'#2a1808':'#5a3a1c';px(cx-ww/2+x,base-30*sc+y,1,1,hash(x,y,S+9)<.12?'#2a1808':c)}}
   const cs=[[0,-46,23,18],[-17,-33,16,14],[17,-33,16,14],[-6,-57,15,12],[10,-52,13,11],[-22,-45,10,9],[24,-44,10,9]];
   for(const[dx,dy,rx,ry]of cs)blob(cx+dx*sc+2,base+dy*sc+3*sc,rx*sc,ry*sc,css(TR[0]));
   for(const[dx,dy,rx,ry]of cs)blob(cx+dx*sc,base+dy*sc+sc,rx*sc,ry*sc,css(TR[1]));
   for(const[dx,dy,rx,ry]of cs)blob(cx+(dx-3)*sc,base+(dy-3)*sc,rx*sc*.72,ry*sc*.62,css(TR[2]));
   for(const[dx,dy,rx,ry]of cs.slice(0,5))blob(cx+(dx-6)*sc,base+(dy-6)*sc,rx*sc*.34,ry*sc*.3,css(TR[3]));
   for(let i=0;i<70;i++){const a=R()*6.28,rr=R()*22*sc;const x=cx+Math.cos(a)*rr*1.1,y=base-44*sc+Math.sin(a)*rr*.75;px(x,y,2,1,css(TR[3]));if(i%3==0)px(x+1,y+3,2,1,css(TR[0]))}})};
 if(!/chibi|desert/.test(scn||'')){bigTree(14,HZ+26,1.35);bigTree(W-14,HZ+24,1.35)}
 else{bush(18,HZ+30,1.6);bush(W-18,HZ+28,1.6)}
 if(!SPECIAL){grp(()=>{for(const[x,sc]of[[.2,.5],[.8,.45],[.5,.35]]){const cx=ri(W*x),b=HZ+(sc>.4?7:3);px(cx-1,b-12*sc*2,2,12*sc*2,'#4a2e18');clump(cx,b-18*sc*1.6,10*sc*2,0)}})}
 // 울타리/바리케이드
 const fence=(x0,x1,y)=>grp(()=>{for(let x=x0;x<=x1;x+=10){px(x,y-11,4,16,'#2a1808');px(x+1,y-11,2,15,'#8a5a30');px(x+1,y-11,1,15,'#c89a60');px(x,y-12,4,1,'#e0b878')}for(const dy of[-7,-2]){px(x0,y+dy,x1-x0+4,3,'#2a1808');px(x0,y+dy,x1-x0+4,2,'#8a5a30');px(x0,y+dy,x1-x0+4,1,'#c89a60')}});
 if(!SPECIAL){fence(ri(W*.33),ri(W*.43),HZ+13);fence(ri(W*.57),ri(W*.67),HZ+12)}
 for(let i=0;i<8;i++)bush(R()*W,GY+30+R()*(H-GY-50),.55+R()*.5);
 stake(W-26,GY+50);stake(W-14,GY+86);stake(22,GY+92);
 // ===== [전장 개선] 전투 흔적·전경 프레임 =====
 const MK=(x,y)=>mask[clamp(ri(y)-G0,0,gh-1)*W+clamp(ri(x),0,W-1)];
 // 땅에 꽂힌 화살·창, 버려진 방패, 부러진 깃발(양 끝 가장자리 위주, 중앙 전투 공간은 비움)
 const arrow=(x,y)=>{x=ri(x);y=ri(y);g.globalAlpha=.35;px(x+1,y,6,1,'#0a0c08');g.globalAlpha=1;line(x,y,x+4,y-11,'#2a1808',3);line(x,y,x+4,y-11,'#c89a60',1);px(x+3,y-14,3,3,'#f4f0e0');px(x+4,y-14,1,3,'#c8c0b0');px(x+2,y-12,2,3,'#d04030')};
 const spearIn=(x,y)=>{x=ri(x);y=ri(y);shadow(x+5,y+1,7,1,.35);grp0(()=>{line(x,y,x-5,y-22,'#8a5a30',2);line(x,y,x-5,y-22,'#c89a60',1);px(x-7,y-27,3,6,'#c8ced8');px(x-7,y-27,1,6,'#ffffff');px(x-6,y-21,3,2,'#b82828')})};
 const shieldDown=(x,y)=>{x=ri(x);y=ri(y);shadow(x+1,y+3,8,2,.35);grp0(()=>{blob(x,y,7,4,'#5a3418');blob(x,y-1,6,3,'#8a5a2c');blob(x,y-1,3,2,'#b02a3a');px(x-1,y-2,2,1,'#f4cc4c')})};
 const flagDown=(x,y,c)=>{x=ri(x);y=ri(y);shadow(x+4,y+1,9,2,.3);grp0(()=>{line(x,y,x+3,y-26,'#4a2e18',2);for(let i=0;i<9;i++){const w=10-(i>6?(i-6)*2:0);px(x+4+Math.round(Math.sin(i*.7)*1.5),y-25+i,w,1,i<1?'#fff4c0':i%4==3?'#7a1420':c)}})};
 const side=k=>k<.5?R()*W*.2:W*.8+R()*W*.2;
 for(let i=0;i<12;i++){const x=side(R()),y=GY+20+R()*(H-GY-30);arrow(x,y)}
 for(let i=0;i<6;i++){const x=W*.25+R()*W*.5,y=GY+20+R()*(H-GY-30);if(R()<.6)arrow(x,y)}
 spearIn(W*.06,H-34);spearIn(W*.95,GY+44);shieldDown(W*.12,H-22);shieldDown(W*.9,H-40);
 if(!SPECIAL){flagDown(W*.03,GY+40,'#b02a3a');flagDown(W*.93,GY+24,'#2c58c8')}
 // 전경 프레임: 화면 아래 모서리에 어두운 큰 풀·바위 실루엣(깊이감)
 grp0(()=>{const dk=css(mixc(GR[0],[8,10,6],.55)),dm=css(mixc(GR[0],[8,10,6],.3)),hi=css(GR[1]);
  for(const[cx,dir]of[[0,1],[W,-1]]){for(let i=0;i<9;i++){const bx=cx+dir*(4+i*6),hh=10+((i*37)%11)-i;for(let k=0;k<hh;k++){const w=Math.max(1,ri(3-k*2/hh));px(bx+dir*ri(k*k/(hh*2)),H-1-k,w,1,k>hh-3?hi:dk)}}
   blob(cx+dir*10,H-2,18,7,dk);blob(cx+dir*9,H-4,14,5,dm)}});
 // 구름 그림자/빛 번짐/비네팅
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const e=Math.min(x+24,W-x+24,(H-y)*1.4)/46;if(e<1&&bay(x,y)>e&&y>HZ){g.globalAlpha=.3;px(x,y,2,2,'#04060a');g.globalAlpha=1}}
 if(T.tint){g.fillStyle=T.tint;g.fillRect(0,0,W,H)}
 return cv};
})();
