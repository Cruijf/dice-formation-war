// cutscene.js — 장수 등장 컷신. 페어(A급)는 짧고 단출하게, 트리플(S급)은 6단계 대형 연출.
// S급 흐름: 조명 속 실루엣 → 하늘 상승 → 우주 → 병사색 오라 폭발 → 화이트아웃 → 방사 광선 속 장수 공개
const AURA={1:[255,96,64],2:[196,104,255],3:[255,164,56],4:[80,232,128],5:[72,176,255],6:[255,216,72]};
const CS_DUR={A:2.6,S:6.8},CS_WHITE=3.9;
const SILC={};
const rgba=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+(+a).toFixed(3)+')';
const fr_=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const mixw=(c,k)=>[c[0]+(255-c[0])*k,c[1]+(255-c[1])*k,c[2]+(255-c[2])*k];
const easeOut=u=>1-Math.pow(1-u,3),clamp01=u=>u<0?0:u>1?1:u;
const overshoot=u=>{u=clamp01(u);const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
function csBox(c,frac){const S=heroSprite(c.f,c.h[0]),fr=S.a.idle[0],z=Math.max(2,Math.floor(Math.min(VH*frac/fr[3],VW*.4/fr[2])));return{S,fr,z}}
function csDraw(S,fr,x,y,z,white){ctx.drawImage(white?S.v.w:S.v.h,fr[0],fr[1],fr[2],fr[3],Math.round(x-fr[4]*z),Math.round(y-fr[5]*z),fr[2]*z,fr[3]*z)}
function csSil(S,fr,key){if(!SILC[key]){const cv=document.createElement('canvas');cv.width=fr[2];cv.height=fr[3];const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],0,0,fr[2],fr[3]);g.globalCompositeOperation='source-in';g.fillStyle='#05060c';g.fillRect(0,0,fr[2],fr[3]);SILC[key]=cv}return SILC[key]}
function csDrawSil(cv,fr,x,y,z,glow,col){ctx.save();if(glow&&!window.__lowq){ctx.shadowColor=col||'#fff';ctx.shadowBlur=Math.min(glow,22)}ctx.drawImage(cv,Math.round(x-fr[4]*z),Math.round(y-fr[5]*z),fr[2]*z,fr[3]*z);ctx.restore()}
function csEyes(fr,x,y,z,k,col){const cx=x+(fr[2]/2-fr[4])*z,cy=y-fr[5]*z+fr[3]*z*(fr[3]>fr[2]*1.1?.22:.3),sz=Math.max(2,z*.9)*k;
 ctx.save();ctx.globalCompositeOperation='lighter';for(const dx of[-1,1]){const ex=cx+dx*z*2.2;const gr=ctx.createRadialGradient(ex,cy,0,ex,cy,sz*5);gr.addColorStop(0,rgba(col||[255,255,255],.95));gr.addColorStop(.3,rgba(col||[255,255,255],.45));gr.addColorStop(1,rgba(col||[255,255,255],0));ctx.fillStyle=gr;ctx.fillRect(ex-sz*5,cy-sz*5,sz*10,sz*10);ctx.fillStyle='#fff';ctx.fillRect(ex-sz*.9,cy-sz*.5,sz*1.8,sz)}ctx.restore()}
const RAYC={};
function rayCv(n,len,col,wid){const key=[n,len,col.map(Math.round).join(),wid||.05].join('|');let c=RAYC[key];
 if(!c){const k=.5,sz=Math.ceil(len*2*k);c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.scale(k,k);g.translate(len,len);g.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){g.rotate(Math.PI*2/n);const w=(wid||.05)*(i%2?1:.55);const gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,rgba(col,1));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(len,-len*w);g.lineTo(len,len*w);g.fill()}RAYC[key]=c}return c}
function csRays(cx,cy,n,len,rot,col,alpha,wid){if(window.__lowq)n=Math.max(6,n>>1);
 len=Math.round(len/8)*8;const c=rayCv(n,len,col,wid);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,alpha);ctx.translate(cx,cy);ctx.rotate(rot);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,-len,-len,len*2,len*2);ctx.restore()}
window.csPrewarm=function(c){const tr=c.tr,col=AURA[c.f]||[255,220,100],B=csBox(c,tr?.62:.5);csSil(B.S,B.fr,c.f+c.h[0]);
 const R=(n,len,cl,w)=>rayCv(n,Math.round(len/8)*8,cl,w);
 if(tr){R(16,VH*1.3,col,.04);R(24,VH*1.4,[255,240,170],.035);R(12,VH*1.4,mixw(col,.5),.04);csStormBg();csBeam(col);csGlowC(col);csRevBg(col)}
 else{R(24,VH*1.4,[255,230,140],.03);R(18,VH*1.4,mixw(col,.5),.04);R(18,VH,[255,220,120],.04)}};
function csStar(x,y,r,col,rot){ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();const sb=ctx.shadowBlur;ctx.shadowBlur=0;ctx.lineJoin='round';ctx.lineWidth=Math.max(2.5,r*.34);ctx.strokeStyle='#000';ctx.stroke();ctx.shadowBlur=sb;ctx.fill()}
function csSpark(x,y,r,a,col){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=rgba(col||[255,255,255],a);ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.18,y-r*.18);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.18,y+r*.18);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.18,y+r*.18);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.18,y-r*.18);ctx.closePath();ctx.fill();ctx.restore()}
function csMotes(t,n,col,speed,top,bot,spread){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const sp=speed*(.5+fr_(i,1)),ph=fr_(i,2),y=bot-((t*sp+ph*(bot-top))%(bot-top)),x=VW/2+(fr_(i,3)-.5)*spread+Math.sin(t*1.3+i)*10,k=1-(bot-y)/(bot-top);ctx.fillStyle=rgba(col,.8*k*(.4+fr_(i,4)*.6));const s=1+Math.floor(fr_(i,5)*3);ctx.fillRect(Math.round(x),Math.round(y),s,s)}ctx.restore()}
// 영혼 날개(세로 불꽃 + 깃털 곡선)
function csSpirit(x,baseY,h,w,col,t,alpha,side){ctx.save();ctx.globalCompositeOperation='lighter';
 const gr=ctx.createLinearGradient(0,baseY,0,baseY-h);gr.addColorStop(0,rgba(col,0));gr.addColorStop(.3,rgba(col,.5*alpha));gr.addColorStop(1,rgba(col,0));ctx.fillStyle=gr;ctx.beginPath();
 for(let i=0;i<=24;i++){const u=i/24,ww=w*(.25+.6*Math.sin(Math.pow(u,.8)*Math.PI*.95))*(1-u*.35)+Math.sin(u*10+t*3+x)*w*.05;ctx.lineTo(x-ww,baseY-h*u)}
 for(let i=24;i>=0;i--){const u=i/24,ww=w*(.25+.6*Math.sin(Math.pow(u,.8)*Math.PI*.95))*(1-u*.35)+Math.sin(u*10+t*3+x+2)*w*.05;ctx.lineTo(x+ww,baseY-h*u)}ctx.fill();
 ctx.shadowColor=rgba(col,1);ctx.shadowBlur=14;ctx.lineCap='round';
 for(let k=0;k<7;k++){const s=side||(x<VW/2?-1:1);ctx.strokeStyle=rgba(mixw(col,.55+k*.04),(.85-k*.07)*alpha);ctx.lineWidth=Math.max(1.5,w*.07*(1-k*.1));ctx.beginPath();const y0=baseY-h*(.28+k*.075);ctx.moveTo(x-s*w*.05,y0);ctx.quadraticCurveTo(x+s*w*(.6+k*.12),y0-h*.1+Math.sin(t*2+k)*4,x+s*w*(.35+k*.1),y0-h*(.3+k*.025));ctx.stroke()}
 ctx.restore()}
// 부채꼴 날개 (오라 폭발)
function csWings(cx,cy,sz,open,col,t){ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowColor=rgba(col,1);ctx.shadowBlur=window.__lowq?0:10;for(const side of[-1,1])for(let k=0;k<9;k++){const a=-Math.PI*.5+side*(.25+k*.19*open)+Math.sin(t*3+k)*.02,L=sz*(1-k*.045),w=sz*.07*(1-k*.04);const ex=cx+Math.cos(a)*L,ey=cy+Math.sin(a)*L;const gr=ctx.createLinearGradient(cx,cy,ex,ey);gr.addColorStop(0,rgba(mixw(col,.7),.95));gr.addColorStop(.6,rgba(col,.7));gr.addColorStop(1,rgba(col,0));ctx.fillStyle=gr;const px_=-Math.sin(a)*w,py_=Math.cos(a)*w;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*L*.45+px_,cy+Math.sin(a)*L*.45+py_);ctx.lineTo(ex,ey);ctx.lineTo(cx+Math.cos(a)*L*.45-px_,cy+Math.sin(a)*L*.45-py_);ctx.closePath();ctx.fill()}ctx.restore()}
function csBars(h){ctx.fillStyle='#000';ctx.fillRect(0,0,VW,h);ctx.fillRect(0,VH-h,VW,h)}
function csFlash(a){if(a>.01){ctx.fillStyle='rgba(255,255,255,'+Math.min(1,a).toFixed(3)+')';ctx.fillRect(0,0,VW,VH)}}
function csPlate(c,u,tr,col){ // 이름판
 const k=easeOut(clamp01(u*2.2)),y=VH*.72,w=(tr?340:250)*k,h=tr?74:64;ctx.save();ctx.globalAlpha=clamp01(u*4);
 const gr=ctx.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,tr?'#5a1410':'#3a2a10');gr.addColorStop(.5,tr?'#9c2a18':'#6a4a18');gr.addColorStop(1,tr?'#3a0c0a':'#2a1c08');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(VW/2-w,y-h/2);ctx.lineTo(VW/2+w,y-h/2);ctx.lineTo(VW/2+w+18,y);ctx.lineTo(VW/2+w,y+h/2);ctx.lineTo(VW/2-w,y+h/2);ctx.lineTo(VW/2-w-18,y);ctx.closePath();ctx.fill();
 ctx.strokeStyle=tr?'#ffd850':'#e8c060';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.stroke();ctx.restore();
 if(u>.25){ctx.save();ctx.globalAlpha=clamp01((u-.25)*5);txt(c.h[0],VW/2,y+(tr?16:12),tr?64:44,'#fff');ctx.restore()}
 if(u>.45){ctx.save();ctx.globalAlpha=clamp01((u-.45)*5);txt(c.h[4],VW/2,y+h/2+26,18,tr?'#ffe8a0':'#ffe080');ctx.restore()}}
// 글자 간격을 벌려 그리는 말풍선용 글씨(외곽선 없이 또렷하게). cy=글자 세로 중심
function csTxtSp(str,cx,cy,sc,col,gap){const cs=[...String(str)],ws=cs.map(ch=>PIX.width(ch,sc)),tw=ws.reduce((a,b)=>a+b,0)+gap*(cs.length-1);let x=cx-tw/2;const ko=/[^\x00-\x7f]/.test(str),yy=cy-(ko?5:3)*sc;
 cs.forEach((ch,i)=>{if(ch!=' '){PIX.drawText(ctx,ch,Math.round(x),yy,col,'#000','left',sc,0);if(sc>=2)PIX.drawText(ctx,ch,Math.round(x)+1,yy,col,'#000','left',sc,0)}x+=ws[i]+gap})}
const csSpW=(str,sc,gap)=>{const cs=[...String(str)];return cs.reduce((a,ch)=>a+PIX.width(ch,sc),0)+gap*(cs.length-1)};
function csWrapPx(q,mw,sc){const out=[];let cur='';for(const wd of String(q).split(/(?<= )/)){if(cur&&PIX.width((cur+wd).trim(),sc)>mw){out.push(cur.trim());cur=''}
  if(PIX.width(wd.trim(),sc)>mw){for(const ch of wd){if(cur&&PIX.width(cur+ch,sc)>mw){out.push(cur.trim());cur=''}cur+=ch}}else cur+=wd}if(cur.trim())out.push(cur.trim());return out}
// 말풍선: tail.d 'l'(왼쪽 꼬리)·'u'(위쪽 꼬리)·'d'(아래쪽 꼬리). y는 숫자 또는 높이를 받아 y를 돌려주는 함수
function csBubble(q,x,y,maxW,a,tail){let sc=2,ls=csWrapPx(q,(maxW-22)*.9,sc);const maxL=tail.d=='u'?2:5;if(ls.length>maxL){sc=1;ls=csWrapPx(q,(maxW-22)*.94,sc)}
 const lh=sc==2?24:13,tw=Math.max(...ls.map(l=>csSpW(l,sc,sc==2?2:1))),w=Math.min(maxW,tw+22),h=ls.length*lh+(sc==2?10:12),X=Math.round(typeof x=='function'?x(w):x),Y=Math.round(typeof y=='function'?y(h):y),T=typeof tail=='function'?tail(X,Y,w,h):tail;
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fffbe8';ctx.fillRect(X,Y,w,h);ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.strokeRect(X,Y,w,h);
 const P=T.d=='l'?[[X,Y+14],[X,Y+30]]:T.d=='u'?[[T.x-9,Y],[T.x+9,Y]]:[[T.x-9,Y+h],[T.x+9,Y+h]];
 ctx.fillStyle='#fffbe8';ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);ctx.lineTo(T.x,T.y);ctx.lineTo(P[1][0],P[1][1]);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#3b2414';ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);ctx.lineTo(T.x,T.y);ctx.lineTo(P[1][0],P[1][1]);ctx.stroke();
 ctx.fillStyle='#fffbe8';if(T.d=='l')ctx.fillRect(X-1,Y+16,3,13);else if(T.d=='u')ctx.fillRect(T.x-7,Y-1,14,3);else ctx.fillRect(T.x-7,Y+h-2,14,3);
 ls.forEach((l,i)=>csTxtSp(l,X+w/2,Y+(sc==2?18:11)+i*lh,sc,'#2a1608',sc==2?2:1));ctx.restore();return h}
function csQuote(c,u,tr,B){const q=heroQuote(c.h[0],st);if(!q||u<.5)return;const a=clamp01((u-.5)*4),z=Math.max(2,B.z),hw=B.fr[2]*z,top=VH*.7-B.fr[5]*z;
 if(VW<700){const mw=Math.min(VW-24,440),ty=top+B.fr[3]*z*.06;csBubble(q,w=>VW/2-w/2,h=>Math.max(VH*.16,ty-h-22),mw,a,(X,Y,w,h)=>({x:VW/2,y:Y+h+14,d:'d'}));return}
 const bx=VW/2+Math.round(hw*.42)+16,mw=Math.min(320,VW-bx-8),by=Math.max(VH*.2,top+VH*.06);csBubble(q,bx,by,mw,a,{x:bx-12,y:by+24,d:'l'})}
function csStars(n,x,y,u,col,gap){for(let i=0;i<n;i++){const ku=clamp01((u-i*.09)*4);if(ku<=0)continue;const sc=overshoot(ku);ctx.save();ctx.shadowColor='#ffd850';ctx.shadowBlur=12;csStar(x+(i-(n-1)/2)*gap,y,13*sc,col,0);ctx.restore()}}
// ----------------------------------------------------------------
function csSpot(c,u,t,B){ // 1) 조명 속 실루엣
 ctx.fillStyle='#07070d';ctx.fillRect(0,0,VW,VH);
 for(let x=0;x<VW;x+=9){ctx.fillStyle='rgba(60,34,18,.55)';ctx.fillRect(x,0,5,VH*.78)}
 const fl=ctx.createLinearGradient(0,VH*.78,0,VH);fl.addColorStop(0,'#5a2410');fl.addColorStop(1,'#1a0a06');ctx.fillStyle=fl;ctx.fillRect(0,VH*.78,VW,VH*.22);
 const a=clamp01(u*3.5),cone=ctx.createLinearGradient(0,0,0,VH*.8);cone.addColorStop(0,'rgba(255,244,210,'+(.1*a)+')');cone.addColorStop(1,'rgba(255,244,210,'+(.7*a)+')');ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(VW/2-34,0);ctx.lineTo(VW/2+34,0);ctx.lineTo(VW/2+130,VH*.8);ctx.lineTo(VW/2-130,VH*.8);ctx.fill();
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(255,236,190,.55)';ctx.beginPath();ctx.ellipse(VW/2,VH*.8,132,18,0,0,7);ctx.fill();ctx.restore();
 csMotes(t,26,[255,240,200],14,20,VH*.8,200);
 const sil=csSil(B.S,B.fr,c.f+c.h[0]),zz=Math.max(2,Math.floor(B.z*.88)),sc=.9+.1*easeOut(clamp01(u*2));csDrawSil(sil,B.fr,VW/2,VH*.8,Math.max(2,Math.round(zz*sc)));
 if(u>.55){const q=clamp01((u-.55)*2.2);ctx.save();ctx.globalAlpha=q*.9;txt('?',VW/2,VH*.12,40+Math.sin(t*8)*3,'#ffe8a0');ctx.restore()}
 const sh=(u>.7)?(u-.7)*5:0;if(sh>0){ctx.fillStyle='rgba(255,255,255,'+(sh*.08)+')';ctx.fillRect(0,0,VW,VH)}}
function csSky(c,u,t,B,col){ // 2) 구름 위로 상승
 const gr=ctx.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#2e4a8c');gr.addColorStop(.5,'#c88a9c');gr.addColorStop(1,'#f4d0b0');ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);
 for(let l=0;l<3;l++)for(let i=0;i<9;i++){const sp=60+l*70,y=((i*83+l*41+t*sp)%(VH+120))-60,x=fr_(i,l+5)*VW,r=40+l*34+fr_(i,l+9)*40;ctx.fillStyle='rgba('+(255-l*18)+','+(228-l*30)+','+(222-l*18)+','+(.2+l*.12)+')';ctx.beginPath();ctx.ellipse(x,y,r*1.9,r*.55,0,0,7);ctx.ellipse(x+r*.7,y-r*.2,r*1.2,r*.5,0,0,7);ctx.fill()}
 const k=easeOut(clamp01(u*1.4));csSpirit(VW*.2,VH*1.02,VH*.8*k,95,mixc2(col,[130,220,255],.7),t,k,-1);csSpirit(VW*.8,VH*1.02,VH*.8*k,95,mixc2(col,[130,220,255],.7),t+1,k,1);csSpirit(VW*.08,VH*1.04,VH*.55*k,70,[150,230,255],t+2,k*.8,-1);csSpirit(VW*.92,VH*1.04,VH*.55*k,70,[150,230,255],t+3,k*.8,1);
 csRays(VW/2,VH*.56,16,VH*.9,t*.15,[255,255,255],.1*u,.03);
 const sil=csSil(B.S,B.fr,c.f+c.h[0]),y=VH*(.95-.4*easeOut(clamp01(u*1.2)))+Math.sin(t*2.2)*5,z=Math.max(2,Math.round(B.z*.9));csDrawSil(sil,B.fr,VW/2,y,z,18,'rgba(255,255,255,.8)');csEyes(B.fr,VW/2,y,z,.7+u*.6);
 csMotes(t,40,[255,255,255],110,0,VH,VW*.9)}
function csSpace(c,u,t,B,col){ // 3) 우주 + 행성
 ctx.fillStyle='#03030c';ctx.fillRect(0,0,VW,VH);
 const ng=ctx.createRadialGradient(VW*.65,VH*.3,10,VW*.65,VH*.3,420);ng.addColorStop(0,'rgba(120,60,180,.45)');ng.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=ng;ctx.fillRect(0,0,VW,VH);
 for(let i=0;i<170;i++){const x=((fr_(i,1)*VW-t*(8+fr_(i,2)*30))%VW+VW)%VW,y=fr_(i,3)*VH*.85,tw=.5+.5*Math.sin(t*4+i);ctx.fillStyle='rgba(255,255,255,'+(.3+.7*tw*fr_(i,4)).toFixed(2)+')';ctx.fillRect(x,y,fr_(i,5)>.9?2:1,fr_(i,5)>.9?2:1)}
 const py=VH*.98-(u*14),pg=ctx.createRadialGradient(VW/2,py+520,420,VW/2,py+520,560);pg.addColorStop(0,'#14306a');pg.addColorStop(.85,'#2a62b8');pg.addColorStop(1,'rgba(120,200,255,0)');ctx.fillStyle=pg;ctx.beginPath();ctx.arc(VW/2,py+520,560,0,7);ctx.fill();
 ctx.strokeStyle='rgba(150,220,255,.85)';ctx.lineWidth=3;ctx.shadowColor='#7ad0ff';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(VW/2,py+520,521,Math.PI*1.2,Math.PI*1.8);ctx.stroke();ctx.shadowBlur=0;
 const k=1;for(const[x,h,w,s]of[[.16,.95,125,-1],[.84,.95,125,1],[.34,.7,90,-1],[.66,.7,90,1],[.02,.6,70,-1],[.98,.6,70,1]])csSpirit(VW*x,VH*1.04,VH*h*k,w,mixc2(col,[120,230,255],.55+.2*Math.sin(t)),t+x*7,.9,s);
 for(let r=0;r<3;r++){const q=((u*1.6+r*.33)%1);ctx.strokeStyle='rgba(180,240,255,'+((1-q)*.6).toFixed(2)+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(VW/2,VH*.62,40+q*380,12+q*110,0,0,7);ctx.stroke()}
 csRays(VW/2,VH*.55,20,VH*1.1,-t*.2,mixw(col,.5),.12+.1*u,.025);
 const sil=csSil(B.S,B.fr,c.f+c.h[0]),y=VH*.74+Math.sin(t*2)*6,z=Math.max(2,Math.round(B.z*(.9+.15*u)));csDrawSil(sil,B.fr,VW/2,y,z,26,rgba(mixw(col,.4),1));csEyes(B.fr,VW/2,y,z,1+u*.8,mixw(col,.6));
 csMotes(t,30,mixw(col,.5),70,0,VH,VW*.8)}
function csBurst(c,u,t,B,col){ // 4) 병사색 오라 폭발
 ctx.fillStyle='#060410';ctx.fillRect(0,0,VW,VH);
 const rg=ctx.createRadialGradient(VW/2,VH*.5,0,VW/2,VH*.5,VH*(.6+u*.6));rg.addColorStop(0,rgba(col,.9));rg.addColorStop(.5,rgba(col,.35));rg.addColorStop(1,rgba(col,0));ctx.fillStyle=rg;ctx.fillRect(0,0,VW,VH);
 csRays(VW/2,VH*.52,28,VH*1.3,t*(.5+u*2),col,.34,.04);csRays(VW/2,VH*.52,14,VH*1.3,-t*.8,mixw(col,.6),.25,.03);
 csWings(VW/2,VH*.56,VH*(.55+u*.35),.45+u*.75,col,t);
 const sil=csSil(B.S,B.fr,c.f+c.h[0]),y=VH*.8,z=Math.max(2,Math.round(B.z*(1.0+u*.2)));csDrawSil(sil,B.fr,VW/2,y,z,40+u*30,rgba(mixw(col,.2),1));csEyes(B.fr,VW/2,y,z,1.8+u*2,[255,255,255]);
 for(let i=0;i<70;i++){const sp=140+fr_(i,1)*260,q=((t*sp/VH+fr_(i,2))%1),x=VW/2+(fr_(i,3)-.5)*VW*1.0*(0.3+q),y2=VH*.9-q*VH*.95;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=rgba(i%3?mixw(col,.5):[255,255,255],(1-q)*.9);ctx.fillRect(x,y2,2+(i%3),2+(i%3));ctx.restore()}
 const sh=u>.85?(u-.85)/.15:0;csFlash(sh)}
function csReveal(c,u,t,tr,col,B){ // 5) 공개
 const bg=ctx.createRadialGradient(VW/2,VH*.5,10,VW/2,VH*.5,VH*.9);if(tr){bg.addColorStop(0,'#fff8d8');bg.addColorStop(.35,rgba(mixw(col,.35),1));bg.addColorStop(1,'#1a0814')}else{bg.addColorStop(0,'#fff0b0');bg.addColorStop(.4,'#c88a2a');bg.addColorStop(1,'#2a1608')}ctx.fillStyle=bg;ctx.fillRect(0,0,VW,VH);
 csRays(VW/2,VH*.5,tr?36:24,VH*1.4,t*(tr?.35:.2),tr?[255,240,170]:[255,230,140],tr?.5:.35,.03);if(tr)csRays(VW/2,VH*.5,18,VH*1.4,-t*.5,mixw(col,.5),.35,.04);
 if(tr){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const a=fr_(i,1)*6.283,q=((t*(.9+fr_(i,2)*1.5)+fr_(i,3))%1),r0=40+q*VH*.9,r1=r0+30+fr_(i,4)*60;ctx.strokeStyle='rgba(255,255,255,'+((1-q)*.55).toFixed(2)+')';ctx.lineWidth=1+fr_(i,5)*2;ctx.beginPath();ctx.moveTo(VW/2+Math.cos(a)*r0,VH*.5+Math.sin(a)*r0*.8);ctx.lineTo(VW/2+Math.cos(a)*r1,VH*.5+Math.sin(a)*r1*.8);ctx.stroke()}ctx.restore()}
 const gl=ctx.createRadialGradient(VW/2,VH*.52,0,VW/2,VH*.52,170);gl.addColorStop(0,'rgba(255,255,255,.85)');gl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,VW,VH);
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(VW/2,VH*.7,B.fr[2]*B.z*.35,12,0,0,7);ctx.fill();
 const sc=overshoot(u*2.6)*(1+.012*Math.sin(t*3)),z=Math.max(2,B.z*sc),by=VH*.7;
 ctx.save();ctx.shadowColor=tr?rgba(mixw(col,.2),1):'#ffd850';ctx.shadowBlur=tr?30:16;csDraw(B.S,B.fr,VW/2,by,Math.round(z*2)/2);ctx.restore();
 if(u<.12)csDraw(B.S,B.fr,VW/2,by,Math.round(z*2)/2,1);
 if(tr){for(let i=0;i<26;i++){const q=((t*.55+fr_(i,1))%1),x=VW/2+(fr_(i,2)-.5)*VW*.95,y=-10+q*(VH+20);ctx.save();ctx.translate(x,y);ctx.rotate(t*3+i);ctx.fillStyle=['#ff5a50','#ffd850','#58e0ff','#a8ff70','#ff8cf0'][i%5];ctx.fillRect(-3,-2,6,4);ctx.restore()}
  for(let i=0;i<10;i++){const a=t*1.7+i*2.1,r=130+fr_(i,3)*90;csSpark(VW/2+Math.cos(a)*r*1.4,VH*.45+Math.sin(a*1.3)*r*.55,6+fr_(i,4)*9,.5+.5*Math.sin(t*6+i),[255,250,210])}}
 csStars(tr?5:3,VW/2,tr?VH*.1:VH*.17,Math.max(0,u-.12),tr?'#ffd850':'#f0c050',tr?34:30);
 txt((tr?'S':(c.ent&&c.ent.hero&&c.ent.hero.tier)||'A')+'급 장수 - '+TYPES[c.f].n,VW/2,(tr?VH*.1:VH*.17)+(tr?52:44),24,tr?'#fff0a0':'#ffe8a0');
 csPlate(c,Math.max(0,u-.1)*1.4,tr,col);csQuote(c,u,tr,B);
 if(tr){const q=clamp01(u*3);ctx.save();ctx.translate(VW*.12,VH*.2);ctx.rotate(-.18);ctx.scale(overshoot(q),overshoot(q));ctx.fillStyle='#b01818';ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill();ctx.strokeStyle='#ffd850';ctx.lineWidth=4;ctx.stroke();ctx.font='bold 70px sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText('S',2,26);ctx.fillStyle='#fff0a0';ctx.fillText('S',0,24);ctx.restore()}
 if(u<.25){csFlash((.25-u)*2.4)}}

// ===== 트리플(S급) 연출 '천둥 강림': 번개 → 빛기둥 강림 → 폭발 → 공개. 그림자 블러·대형 그라데이션을 매 프레임 만들지 않고 캐시 사용 =====
const CSC={};
function csCache(key,fn){key=key+'|'+VW+'x'+VH;let c=CSC[key];if(!c){c=document.createElement('canvas');c.width=VW;c.height=VH;fn(c.getContext('2d'));CSC[key]=c}return c}
const csStormBg=()=>csCache('storm',g=>{const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#07050f');gr.addColorStop(.55,'#241646');gr.addColorStop(1,'#0c0814');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 for(let i=0;i<14;i++){const x=fr_(i,1)*VW,y=VH*(.04+fr_(i,2)*.4),r=50+fr_(i,3)*70;g.fillStyle='rgba(70,52,110,'+(.18+fr_(i,4)*.15).toFixed(2)+')';g.beginPath();g.ellipse(x,y,r*1.8,r*.45,0,0,7);g.fill()}
 g.fillStyle='#120a1c';g.fillRect(0,VH*.8,VW,VH*.2);g.fillStyle='rgba(120,90,160,.25)';g.fillRect(0,VH*.8,VW,2)});
const csBeam=col=>csCache('beam'+col.join(),g=>{const gr=g.createLinearGradient(0,0,0,VH*.84);gr.addColorStop(0,rgba(mixw(col,.7),.0));gr.addColorStop(.25,rgba(mixw(col,.55),.55));gr.addColorStop(1,rgba(col,.9));g.fillStyle=gr;g.fillRect(VW/2-60,0,120,VH*.84);
 const gx=g.createLinearGradient(VW/2-60,0,VW/2+60,0);gx.addColorStop(0,'rgba(0,0,0,.9)');gx.addColorStop(.3,'rgba(0,0,0,0)');gx.addColorStop(.7,'rgba(0,0,0,0)');gx.addColorStop(1,'rgba(0,0,0,.9)');g.globalCompositeOperation='destination-out';g.fillStyle=gx;g.fillRect(VW/2-60,0,120,VH*.84)});
const csGlowC=col=>csCache('glow'+col.join(),g=>{const rg=g.createRadialGradient(VW/2,VH*.52,0,VW/2,VH*.52,VH*.75);rg.addColorStop(0,'rgba(255,255,255,.9)');rg.addColorStop(.25,rgba(mixw(col,.5),.55));rg.addColorStop(1,rgba(col,0));g.fillStyle=rg;g.fillRect(0,0,VW,VH)});
const csRevBg=col=>csCache('revbg'+col.join(),g=>{const bg=g.createRadialGradient(VW/2,VH*.5,10,VW/2,VH*.5,VH*.9);bg.addColorStop(0,'#fff8d8');bg.addColorStop(.35,rgba(mixw(col,.35),1));bg.addColorStop(1,'#1a0814');g.fillStyle=bg;g.fillRect(0,0,VW,VH)});
function csBolt(x0,y1,seed,w,col,a){if(a<=0)return;ctx.save();ctx.globalAlpha=Math.min(1,a);ctx.lineJoin='round';const pts=[[x0,0]];let x=x0,y=0,i=0;while(y<y1){y+=20+fr_(i,seed)*30;x+=(fr_(i,seed+3)-.5)*70;pts.push([x,Math.min(y,y1)]);i++}
 ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=rgba(mixw(col,.3),.55);ctx.lineWidth=w*2.6;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=w;ctx.stroke();ctx.restore()}
function csStorm(c,pt,t,B,col,F){ // 1) 먹구름과 번개 (0~1.5초)
 ctx.drawImage(csStormBg(),0,0);
 ctx.strokeStyle='rgba(170,160,220,.35)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<34;i++){const x=((fr_(i,1)*VW+t*40)%VW),y=((fr_(i,2)*VH+t*520)%VH);ctx.moveTo(x,y);ctx.lineTo(x-4,y+14)}ctx.stroke();
 const K=[[.25,.28],[.7,.62],[1.15,.5]];let fl=0;
 K.forEach(([ts,px],i)=>{const d=pt-ts;if(d>=0&&d<.4){if(!F['s'+i]){F['s'+i]=1;sfx(i==2?'boom':'clash');shk=Math.max(shk,4+i*3)}csBolt(VW*px,VH*.8,10+i*7,3+i,col,1-d/.4);fl=Math.max(fl,(1-d/.4)*(.25+i*.12))}});
 if(pt>1.1){const a=clamp01((pt-1.1)*2.6),sil=csSil(B.S,B.fr,c.f+c.h[0]);ctx.globalAlpha=a;csDrawSil(sil,B.fr,VW/2,VH*.8,Math.max(2,Math.round(B.z*.88)));ctx.globalAlpha=1}
 if(fl>0)csFlash(fl)}
function csDescend(c,u,t,B,col){ // 2) 빛기둥 속 강림 (1.5~3.1초)
 ctx.drawImage(csStormBg(),0,0);
 const k=easeOut(clamp01(u*1.6));ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55+.4*k;const bw=VW*.45*(.35+.65*k);ctx.drawImage(csBeam(col),VW/2-60,0,120,VH*.84,VW/2-bw/2,0,bw,VH*.84);ctx.restore();
 for(let r=0;r<3;r++){const q=((u*1.5+r*.33)%1);ctx.strokeStyle=rgba(mixw(col,.5),(1-q)*.7);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(VW/2,VH*.8,30+q*VW*.4,8+q*VH*.12,0,0,7);ctx.stroke()}
 const y=VH*(.25+.55*easeOut(clamp01(u*1.15))),sil=csSil(B.S,B.fr,c.f+c.h[0]);csDrawSil(sil,B.fr,VW/2,y,Math.max(2,Math.round(B.z*(.88+.12*u))));csEyes(B.fr,VW/2,y,Math.max(2,Math.round(B.z*.9)),.8+u,[255,255,255]);
 ctx.fillStyle=rgba(mixw(col,.6),.8);for(let i=0;i<22;i++){const q=((t*(.5+fr_(i,1))+fr_(i,2))%1),x=VW/2+(fr_(i,3)-.5)*VW*.3*(.4+q),yy=VH*.82-q*VH*.8;ctx.fillRect(x,yy,2,2+(i%2))}
 if(u>.82)csFlash((u-.82)/.18*.7)}
function csBurst2(c,u,t,B,col){ // 3) 병사색 폭발 (3.1~3.9초)
 ctx.fillStyle='#060410';ctx.fillRect(0,0,VW,VH);ctx.save();ctx.globalAlpha=.55+.45*u;ctx.drawImage(csGlowC(col),0,0);ctx.restore();
 csRays(VW/2,VH*.52,16,VH*1.3,t*(.6+u*2),col,.4,.04);
 const sil=csSil(B.S,B.fr,c.f+c.h[0]),z=Math.max(2,Math.round(B.z*(1+u*.15)));csDrawSil(sil,B.fr,VW/2,VH*.8,z);csEyes(B.fr,VW/2,VH*.8,z,2+u*2,[255,255,255]);
 csFlash(u>.5?(u-.5)*2:0)}
function csRevealS(c,u,t,col,B){ // 4) 공개 (3.9초~)
 ctx.drawImage(csRevBg(col),0,0);
 csRays(VW/2,VH*.5,24,VH*1.4,t*.35,[255,240,170],.45,.035);csRays(VW/2,VH*.5,12,VH*1.4,-t*.5,mixw(col,.5),.3,.04);
 ctx.save();ctx.globalAlpha=.8;ctx.drawImage(csGlowC(col),0,0);ctx.restore();
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(VW/2,VH*.7,B.fr[2]*B.z*.35,12,0,0,7);ctx.fill();
 const sc=overshoot(u*2.6)*(1+.012*Math.sin(t*3)),z=Math.max(2,B.z*sc),by=VH*.7;csDraw(B.S,B.fr,VW/2,by,Math.round(z*2)/2);if(u<.12)csDraw(B.S,B.fr,VW/2,by,Math.round(z*2)/2,1);
 const pal=['#ff5a50','#ffd850','#58e0ff','#a8ff70','#ff8cf0'];for(let i=0;i<16;i++){const q=((t*.55+fr_(i,1))%1);ctx.fillStyle=pal[i%5];ctx.fillRect(VW/2+(fr_(i,2)-.5)*VW*.95,-10+q*(VH+20),6,4)}
 csStars(5,VW/2,VH*.1,Math.max(0,u-.12),'#ffd850',34);
 txt('S급 장수 - '+TYPES[c.f].n,VW/2,VH*.1+52,24,'#fff0a0');
 csPlate(c,Math.max(0,u-.1)*1.4,true,col);csQuote(c,u,true,B);
 {const q=clamp01(u*3);ctx.save();ctx.translate(VW*.12,VH*.2);ctx.rotate(-.18);ctx.scale(overshoot(q),overshoot(q));ctx.fillStyle='#b01818';ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill();ctx.strokeStyle='#ffd850';ctx.lineWidth=4;ctx.stroke();ctx.font='bold 70px sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText('S',2,26);ctx.fillStyle='#fff0a0';ctx.fillText('S',0,24);ctx.restore()}
 if(u<.25)csFlash((.25-u)*2.4)}
function mixc2(a,b,k){return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
// ----------------------------------------------------------------
window.csHint=(t)=>{ctx.save();ctx.globalAlpha=.55+.45*Math.sin(t*5);txt('화면을 눌러 계속',VW-120,VH-58,16,'#fff6c8');ctx.restore()};
window.csDuration=c=>c.tr?CS_DUR.S:CS_DUR.A;
window.csSkip=s=>{if(!s||(s.phase!='hero'&&s.phase!='pick')||!s.cur)return;if(s.wait){s.go=true;return}
 if(s.phase=='pick'){if(s.pt<s.pick.landT)s.pt=s.pick.landT+.01;else s.pt=s.pickDur+.01;return}
 const tr=s.cur.tr;if(tr){if(s.pt<CS_WHITE-.4)s.pt=CS_WHITE-.4;else s.pt=CS_DUR.S+.1}else s.pt=CS_DUR.A+.1};
window.drawHeroSeq=function(s,t){const c=s.cur,tr=c.tr,col=AURA[c.f]||[255,220,100],pt=s.pt;
 const B=csBox(c,tr?.62:.5);ctx.save();
 if(!tr){ // ===== A급: 단출한 금빛 연출 =====
  const bars=Math.min(26,Math.round(pt*150));ctx.fillStyle='#07060c';ctx.fillRect(0,0,VW,VH);
  if(!s.sfxA){s.sfxA=1;sfx('fanfare')}
  const u=clamp01(pt/CS_DUR.A);csReveal(c,clamp01(pt/1.2),t,false,col,B);csBars(bars);
  if(pt>CS_DUR.A-.3){csFlash(0)}if(s.wait)csHint(t);ctx.restore();return}
 // ===== S급 =====
 if(!s.fl){s.fl={}}
 const F=s.fl,stE=1.5,beE=3.1;
 if(pt<stE){if(!F.a){F.a=1;sfx('charge')}csStorm(c,pt,t,B,col,F)}
 else if(pt<beE){if(!F.b){F.b=1;sfx('horn');shk=Math.max(shk,8)}csDescend(c,(pt-stE)/(beE-stE),t,B,col)}
 else if(pt<CS_WHITE){if(!F.d){F.d=1;sfx('boom');shk=Math.max(shk,16)}csBurst2(c,(pt-beE)/(CS_WHITE-beE),t,B,col)}
 else{if(!F.e){F.e=1;sfx('fanfare');sfx('win');shk=Math.max(shk,18)}
  const u=(pt-CS_WHITE)/(CS_DUR.S-CS_WHITE),shake=Math.max(0,.5-(pt-CS_WHITE))*14;if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);csRevealS(c,clamp01(u),t,col,B);
  csFlash(Math.max(0,.45-(pt-CS_WHITE)*1.6))}
 csFlash(Math.max(0,.4-Math.abs(pt-stE)*3));
 if(s.wait)csHint(t);ctx.restore()};

// ===== 장수 추첨 회전판: 후보를 보여 주고 감속하며 돌다가 당첨 =====
window.csPool=c=>{const had=usedH.delete(c.h[0]);const l=heroPool(c.f,c.tier||(c.tr?'S':'A'),st);if(had)usedH.add(c.h[0]);return l};
const CS_BEG=2.9,CS_T1=.9,CS_PLEA=['저를 뽑아주십시오!','제가 적임입니다!','충성을 다하겠소!','저요, 저요!','한 번만 기회를!','반드시 이기겠소!','제게 맡겨 주십시오!'];
window.csStartPick=function(s,c){let list=csPool(c);if(list.length>3){const oth=list.filter(h=>h[0]!=c.h[0]).sort(()=>Math.random()-.5).slice(0,2),me=list.find(h=>h[0]==c.h[0])||c.h;list=[me,...oth].sort(()=>Math.random()-.5)}const N=list.length,target=Math.max(0,list.findIndex(h=>h[0]==c.h[0])),start=(Math.random()*N)|0;
 let K=13;while((start+K)%N!=target)K++;const times=[];let tt=.35+CS_BEG;for(let k=0;k<=K;k++){times.push(tt);tt+=.07+.4*Math.pow(k/K,2.1)}
 s.phase='pick';s.pt=0;s.cur=c;s.pick={list,N,target,start,K,times,last:-1,landT:times[K],landed:false};s.pickDur=times[K]+1.5;s.fl={};s.sfxA=0};
window.drawPickSeq=function(s,t){const c=s.cur,P=s.pick,pt=s.pt,tr=c.tr,N=P.N;
 ctx.fillStyle=tr?'#14060c':'#0a0a14';ctx.fillRect(0,0,VW,VH);
 const bg=ctx.createRadialGradient(VW/2,VH*.5,10,VW/2,VH*.5,VH*.8);bg.addColorStop(0,tr?'rgba(255,90,50,.35)':'rgba(255,210,90,.3)');bg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,VW,VH);
 csRays(VW/2,VH*.5,18,VH,t*.25,tr?[255,140,90]:[255,220,120],.12,.04);
 txt(tr?'S급 장수 등장!':'A급 장수 추첨!',VW/2,56,tr?48:36,tr?'#ff9a60':'#ffe080');
 if(pt<P.landT)txt(TYPES[c.f].n+' 장수 후보',VW/2,92,18,'#fff');
 // 현재 칸
 let k=0;while(k<P.K&&pt>=P.times[k+1])k++;if(pt<P.times[0])k=-1;
 const cur=k<0?-1:(P.start+k)%N,landed=pt>=P.landT;
 if(cur!=P.last&&cur>=0){P.last=cur;sfx(landed?'reveal':'pop');}
 if(landed&&!P.landed){P.landed=true;sfx('boom');shk=Math.max(shk,8)}
 const cw=214,gap=22,tw=N*cw+(N-1)*gap,x0=(VW-tw)/2,y0=118,ch=256,sum=P.list.reduce((a,h)=>a+h[1],0);
 const SC=Math.min(1,(VW-16)/tw),CY=y0+ch/2;ctx.save();ctx.translate(VW/2,window.PORT?VH*.44:CY);ctx.scale(SC,SC);ctx.translate(-VW/2,-CY);
 for(let i=0;i<N;i++){const h=P.list[i],x=x0+i*(cw+gap),on=cur==i,win=landed&&i==P.target,dim=landed&&!win,lift=win?-14-Math.sin(pt*8)*3:on?-8:0;
  ctx.save();ctx.globalAlpha=dim?.35:1;ctx.translate(x+cw/2,y0+ch/2+lift);const sc=win?1.08+.02*Math.sin(pt*10):on?1.03:1;ctx.scale(sc,sc);ctx.translate(-cw/2,-ch/2);
  if(on||win){ctx.shadowColor=win?'#fff060':'#ffd040';ctx.shadowBlur=win?36:22}
  const g=ctx.createLinearGradient(0,0,0,ch);g.addColorStop(0,on||win?(tr?'#7a2418':'#5a4412'):'#241c2c');g.addColorStop(1,on||win?(tr?'#3a0e0c':'#2a2008'):'#120e18');ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);ctx.shadowBlur=0;
  ctx.strokeStyle=win?'#fff060':on?'#ffd040':'#5a4a6a';ctx.lineWidth=win?5:on?4:2;ctx.strokeRect(1,1,cw-2,ch-2);
  const S=heroSprite(c.f,h[0]),fr=S.a.idle[0],z=Math.max(2,Math.floor(Math.min(150/fr[3],150/fr[2])));
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cw/2,170,fr[2]*z*.32,8,0,0,7);ctx.fill();
  const rv=clamp01((pt-CS_T1)/.35),beg=pt>CS_T1&&pt<P.times[0]+.4,bob=pt>CS_T1?-Math.abs(Math.sin(pt*(beg?7:4)+i*1.7))*(on||win?14:beg?11:3):0,sway=pt>CS_T1&&!landed?Math.sin(pt*(beg?9:5)+i*2.1)*(beg?.09:.04):0;
  ctx.save();ctx.translate(cw/2,170);ctx.rotate(sway);ctx.translate(-cw/2,-170);
  csDrawSil(csSil(S,fr,'pk'+h[0]),fr,cw/2,170+bob,z,on&&!landed?16:0,'#ffd040');
  if(rv>0){ctx.save();ctx.globalAlpha=rv;csDraw(S,fr,cw/2,170+bob,z,false);ctx.restore()}
  ctx.restore();
  if(pt>CS_T1+.25&&(beg||(on&&!landed)||win)){const msg=win?'감사합니다!':CS_PLEA[(i*2+(beg?0:P.last))%CS_PLEA.length],w2=csSpW(msg,2,2),big=w2+18<=cw+gap-2,bh=big?44:28,bw2=big?w2+18:Math.min(cw-8,PIX.width(msg,1)*2+18),bx2=(cw-bw2)/2,by2=6+Math.sin(pt*6+i)*2;ctx.globalAlpha=clamp01((pt-CS_T1-.25)*5)*(dim?.5:1);ctx.fillStyle='#fffbe8';ctx.fillRect(bx2,by2,bw2,bh);ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.strokeRect(bx2,by2,bw2,bh);ctx.fillStyle='#fffbe8';ctx.beginPath();ctx.moveTo(cw/2-6,by2+bh);ctx.lineTo(cw/2+6,by2+bh);ctx.lineTo(cw/2,by2+bh+10);ctx.fill();ctx.beginPath();ctx.moveTo(cw/2-6,by2+bh);ctx.lineTo(cw/2,by2+bh+10);ctx.lineTo(cw/2+6,by2+bh);ctx.stroke();ctx.fillStyle='#fffbe8';ctx.fillRect(cw/2-5,by2+bh-2,10,3);csTxtSp(msg,cw/2,by2+(big?bh/2:14),big?2:1,win?'#1c6a2c':'#8a1c10',big?2:1)}
  ctx.restore();
  const rt=clamp01((pt-CS_T1)/.4);ctx.save();ctx.globalAlpha=dim?.35:1;ctx.translate(0,lift);if(rt<1){ctx.save();ctx.globalAlpha*=1-rt;txt('???',x+cw/2,y0+206,34,'#8a82a0');ctx.restore()}ctx.globalAlpha*=rt;if(rt>0){txt(h[0],x+cw/2,y0+206,h[0].length<=7?34:h[0].length<=10?27:18,win?'#fff8c0':'#fff');txt(h[4],x+cw/2,y0+236,8,'#ffe8a0');0}ctx.restore()}
 ctx.restore();
 if(landed){const q=clamp01((pt-P.landT)/.5);{const qq=heroQuote(c.h[0],st);if(qq&&pt-P.landT>.5){const wx=x0+P.target*(cw+gap)+cw/2,bwid=Math.min(VW-24,620),byy=y0+ch+22;csBubble(qq,w=>Math.max(12,Math.min(VW-12-w,wx-w/2)),byy,bwid,clamp01((pt-P.landT-.5)*3),{x:wx,y:byy-12,d:'u'})}}
  for(let i=0;i<14;i++){const a=i*.45+t*2,r=40+((pt-P.landT)*180)%160;csSpark(VW/2+Math.cos(a)*r*2.2,y0+ch/2+Math.sin(a)*r*.9,6+fr_(i,2)*8,.7*(1-((pt-P.landT)%1)),[255,240,160])}}
 else{ctx.save();ctx.globalAlpha=.7+.3*Math.sin(t*12);txt(pt<CS_T1?'가려진 장수들...':pt<P.times[0]?'장수들이 간청한다!':'누가 나올까...',VW/2,VH-30,24,'#ffe0a0');ctx.restore()}
 if(pt>=CS_T1&&!P.rv){P.rv=1;sfx('reveal');shk=Math.max(shk,6)}if(pt>=CS_T1&&pt<CS_T1+.3)csFlash((CS_T1+.3-pt)*2.2);
 if(pt<.25){csFlash((.25-pt)*3)}if(landed&&pt-P.landT<.3)csFlash((.3-(pt-P.landT))*1.6);if(s.wait)csHint(t)};
const _csSkip=window.csSkip;
window.csSkip=function(s){if(s&&s.phase=='sil'){s.pt=Math.max(s.pt,1.61);return}if(s&&s.phase=='pick'){if(s.wait){s.go=true;return}const P=s.pick;if(s.pt<P.landT)s.pt=P.landT;else if(s.pt<P.landT+.9)s.pt=P.landT+.9;else s.pt=s.pickDur+.1;return}_csSkip(s)};

// ===== 상자 뽑기 연출: 등급(일반·희귀·전설)이 높을수록 화려해진다 =====
const CHS={};
function chSil(id){if(CHS[id])return CHS[id];const c=document.createElement('canvas');c.width=c.height=12;const x=c.getContext('2d');x.drawImage(RICON(id),0,0);x.globalCompositeOperation='source-in';x.fillStyle='#10101a';x.fillRect(0,0,12,12);return CHS[id]=c}
function chestPix(x,y,open,col){ // 도트풍 상자. open 0~1
 x=Math.round(x);y=Math.round(y);const lift=Math.round(open*54),ang=-open*.55;
 ctx.fillStyle='#2a1608';ctx.fillRect(x-47,y-2,94,50);ctx.fillStyle='#8a5a2a';ctx.fillRect(x-44,y,88,44);ctx.fillStyle='#a06a34';ctx.fillRect(x-44,y,88,6);ctx.fillStyle='#5e3a1c';ctx.fillRect(x-44,y+36,88,8);
 ctx.fillStyle='#e8c040';ctx.fillRect(x-34,y,8,44);ctx.fillRect(x+26,y,8,44);ctx.fillStyle='#b88a20';ctx.fillRect(x-34,y+36,8,8);ctx.fillRect(x+26,y+36,8,8);
 if(open>0){const g=ctx.createLinearGradient(0,y-lift,0,y+4);g.addColorStop(0,rgba(mixw(col,.7),0));g.addColorStop(1,rgba(mixw(col,.5),.95));ctx.fillStyle=g;ctx.fillRect(x-42,y-lift,84,lift+4)}
 ctx.save();ctx.translate(x+44,y-lift*.55);ctx.rotate(ang);ctx.translate(-44,0);
 ctx.fillStyle='#2a1608';ctx.fillRect(-47,-34,94,38);ctx.fillStyle='#a06a34';ctx.fillRect(-44,-30,88,32);ctx.fillStyle='#bc8444';ctx.fillRect(-44,-30,88,6);ctx.fillStyle='#8a5a2a';ctx.fillRect(-44,-8,88,10);
 ctx.fillStyle='#e8c040';ctx.fillRect(-34,-30,8,32);ctx.fillRect(26,-30,8,32);ctx.restore();
 ctx.fillStyle='#2a1608';ctx.fillRect(x-9,y-8+(open?-lift*.1:0),18,22);ctx.fillStyle=open?'#8a7a40':'#f4d050';ctx.fillRect(x-7,y-6,14,18);ctx.fillStyle='#1a1008';ctx.fillRect(x-2,y,4,7)}
window.chestPress=function(u){
 if(u.ph==0){u.ph=1;u.ot=u.t;sfx('charge');if(u.res.tier=='L'){sfx('horn');shk=Math.max(shk,6)}return}
 if(u.ph==1){const D=u.D;if(u.t-u.ot<D*.9)u.ot=u.t-D*.9;return}
 if(u.ph==2&&u.t-u.t2>.7){const cb=u.cb;ui.chest=null;cb&&cb()}};
window.drawChestSeq=function(u,dt){
 u.t+=dt;const t=u.t,res=u.res,tr=res.tier,col={g:[214,194,120],C:[190,208,220],R:[96,168,255],L:[255,208,64]}[tr],D=u.D=({g:1.0,C:1.3,R:2.1,L:3.4})[tr],cx=VW/2,cy=VH*.62;
 ctx.fillStyle=tr=='L'&&u.ph>=1?'rgba(4,2,10,.94)':'rgba(6,4,12,.88)';ctx.fillRect(0,0,VW,VH);
 hit(0,0,VW,VH,()=>{chestPress(u);return true},'chestbg');
 const q=u.ph==0?0:u.ph==2?1:clamp01((t-u.ot)/D);
 const gr=ctx.createRadialGradient(cx,cy-20,4,cx,cy-20,300);gr.addColorStop(0,rgba(col,.12+.55*q*(tr=='L'?1:.7)));gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);
 if(u.ph>=1){const n={g:8,C:12,R:22,L:36}[tr],len={g:170,C:240,R:360,L:620}[tr];csRays(cx,cy-20,n,len*(.35+.65*q),t*(tr=='L'?.5:.25),mixw(col,.3),(.14+.36*q)*(u.ph==2?.85:1),.04);if(tr=='L')csRays(cx,cy-20,20,len,-t*.7,[255,255,255],.22*q,.05);
  if(tr=='R'||tr=='L'){for(let i=0;i<3;i++){const k=((t*.9+i/3)%1);ctx.save();ctx.strokeStyle=rgba(col,(1-k)*.5);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy-10,40+k*260,14+k*70,0,0,7);ctx.stroke();ctx.restore()}}}
 const shake=u.ph==0?Math.sin(t*14)*1.2:u.ph==1?Math.sin(t*44)*(1.5+5*q*(tr=='L'?1.6:1)):0;
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy+48,64,12,0,0,7);ctx.fill();
 ctx.save();if(u.ph==2)ctx.globalAlpha=Math.max(.18,1-(t-u.t2)*2);chestPix(cx+shake,cy,u.ph==0?0:u.ph==2?1:clamp01((t-u.ot)/(D*.6)),col);ctx.restore();
 if(u.ph==0){ctx.save();ctx.globalAlpha=.6+.4*Math.sin(t*5);txt('상자를 눌러 열기',cx,cy+90,24,'#fff6c8');ctx.restore();txt('전투 승리 보상',cx,70,26,'#ffe890')}
 if(u.ph==1){
  if(res.kind=='relic'&&q<.9){const k=Math.floor(t*(14-9*q)),id=RELICS[(k*7+3)%RELICS.length].id;ctx.save();ctx.globalAlpha=.5+.4*q;ctx.drawImage(chSil(id),cx-40,cy-170-q*20,80,80);ctx.restore()}
  if(tr=='L'&&q>.72)csFlash((q-.72)/.28*.95);else if(tr=='R'&&q>.85)csFlash((q-.85)/.15*.6);
  if(Math.random()<dt*(10+30*q)){u.p.push({x:cx+(Math.random()-.5)*60,y:cy-10,vx:(Math.random()-.5)*80,vy:-60-Math.random()*200*(1+q),g:200,life:.9,max:.9,col:'rgb('+col.join(',')+')',sz:2+(tr=='L')})}
  if(q>=1){u.ph=2;u.t2=t;sfx(tr=='L'?'fanfare':tr=='R'?'reveal':'pop');if(tr=='L'){sfx('boom');sfx('win');shk=Math.max(shk,18)}else if(tr=='R'){sfx('boom');shk=Math.max(shk,8)}
   const N={g:6,C:24,R:70,L:180}[tr];for(let i=0;i<N;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=140+Math.random()*(tr=='L'?420:280);u.p.push({x:cx,y:cy-40,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,life:1.4+Math.random()*1.4,max:2.5,col:tr=='L'?['#ffd040','#fff6c8','#ff8a50','#a0e8ff','#ffffff'][i%5]:tr=='R'?['#6aa8ff','#ffffff','#a0d0ff'][i%3]:['#d8d8c8','#ffffff'][i%2],sz:2+(i%3)})}}}
 if(u.ph==2){const k=t-u.t2,sc=overshoot(k*2.4);
  const iy=VH*.3;const hg=ctx.createRadialGradient(cx,iy,4,cx,iy,170);hg.addColorStop(0,rgba(mixw(col,.5),.85));hg.addColorStop(1,rgba(col,0));ctx.fillStyle=hg;ctx.fillRect(cx-180,iy-180,360,360);
  if(tr=='L'||tr=='R')csRays(cx,iy,tr=='L'?24:14,230,t*.6,mixw(col,.4),.3,.05);
  ctx.save();ctx.translate(cx,iy);ctx.scale(sc,sc);
  if(res.kind=='relic'){ctx.fillStyle='#10101a';ctx.fillRect(-60,-60,120,120);ctx.fillStyle=rgba(col,1);ctx.fillRect(-57,-57,114,114);ctx.fillStyle='#2a2438';ctx.fillRect(-52,-52,104,104);ctx.drawImage(RICON(res.id),-48,-48,96,96)}
  else if(res.kind=='gold'){ctx.fillStyle='#b88a20';ctx.beginPath();ctx.arc(0,0,48,0,7);ctx.fill();ctx.fillStyle='#f4d050';ctx.beginPath();ctx.arc(0,0,42,0,7);ctx.fill();ctx.strokeStyle='#b88a20';ctx.lineWidth=4;ctx.strokeRect(-14,-14,28,28)}
  else{ctx.fillStyle='#2a2438';ctx.fillRect(-48,-48,96,96);ctx.fillStyle='#58c868';ctx.fillRect(-44,-44,88,88);ctx.fillStyle='#fff';ctx.fillRect(-8,-30,16,60);ctx.fillRect(-30,-8,60,16)}
  ctx.restore();
  const a=clamp01(k*3);ctx.save();ctx.globalAlpha=a;
  if(res.kind=='relic'){const r=RELIC_BY[res.id],G=GRADE[r.g];txt((tr=='L'?'전설':tr=='R'?'희귀':'일반')+' 보물!',cx,iy+84,tr=='L'?36:28,tr=='L'?'#ffd040':tr=='R'?'#8ac0ff':'#e8e8d8');txt(r.n,cx,iy+128,40,'#fff');txt(r.d,cx,iy+176,r.d.length<=26?22:12,'#ffe890')}
  else if(res.kind=='gold'){txt('공훈 +'+res.amt,cx,iy+92,36,'#ffe890');if(res.dup)txt(res.dup+' 중복 → 공훈으로 변환',cx,iy+136,18,'#cfc8e0')}
  else{txt(TYPES[res.f].n+' 강화 +'+res.amt,cx,iy+92,32,'#aef0b8');txt('공·방·체 +10% (영구)',cx,iy+136,18,'#cfe8d0')}
  ctx.restore();
  if(k>.9){ctx.save();ctx.globalAlpha=.55+.45*Math.sin(t*5);txt('화면을 눌러 계속',cx,VH-34,18,'#fff6c8');ctx.restore()}
  if(k<.5&&tr!='g')csFlash((.5-k)*(tr=='L'?1.6:.9))}
 for(let i=u.p.length-1;i>=0;i--){const p=u.p[i];p.life-=dt;if(p.life<=0){u.p.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.fillStyle=p.col;ctx.globalAlpha=Math.min(1,p.life/(p.max*.5));ctx.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.sz)}ctx.globalAlpha=1};
window.openChest=function(res,cb){ui.chest={t:0,ph:0,ot:0,t2:0,res,cb,p:[],D:1};sfx('pop')};

// ===== 병사 승급 컷신 (강화·상자 보상으로 승급 단계가 오를 때) =====
const promoQ=[];
function promoPush(f,from,to){if(to>from)promoQ.push({f,from,to})}
function promoUpd(){if(promoQ.length&&!ui.promo&&!seq&&!ui.relic&&!ui.chest&&!ui.lobby&&!ui.help&&!ui.duel&&!ui.set&&!ui.conf&&!ui.coach&&!banner){ui.promo=Object.assign(promoQ.shift(),{t:0});sfx('horn')}}
function promoTap(){const M=ui.promo;if(!M||M.t<.9)return;if(M.t<2.5){M.t=2.5;return}ui.promo=null;sfx('pop')}
function drawPromo(dt){const M=ui.promo;if(!M)return;bigOff=1;try{drawPromo0(M,dt)}finally{bigOff=0}}
function drawPromo0(M,dt){M.t+=dt;const t=M.t,cx=CX,cy=Math.round(VH*.5),S0=spTier(M.from)[M.f],S1=spTier(M.to)[M.f];
 ctx.fillStyle='rgba(4,2,10,.97)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>{promoTap();return true},'promo');
 const dsp=(S,x,y,z,al)=>{if(window.lookSprite)for(const k in S.v)lookSprite(S.v[k]);const fl=S.a.idle,fr=fl[Math.floor(t*3)%fl.length];ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=al;ctx.drawImage(S.v.p,fr[0],fr[1],fr[2],fr[3],Math.round(x-fr[4]*z),Math.round(y-fr[5]*z),Math.round(fr[2]*z),Math.round(fr[3]*z));ctx.restore()};
 const fr0=S0.a.idle[0],z=Math.min(PORT?7:6,VH*.36/fr0[3]),by=cy+VH*.12,hh=VH;
 if(t<1.7){const u=Math.min(1,t/1.6),e=u*u;
  const g=ctx.createRadialGradient(cx,by-z*14,4,cx,by-z*14,VH*.5*(.3+e*.7));g.addColorStop(0,'rgba(255,220,120,'+(.15+e*.45).toFixed(2)+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='rgba(255,230,150,.9)';for(let i=0;i<36;i++){const a=i*2.399+t*.8,r=(1-e)*VW*.38*(.4+(i%5)*.15)+8;ctx.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(by-z*14+Math.sin(a)*r*.7),2,2)}
  dsp(S0,cx-z*13,by,z*.8,.8);dsp(S0,cx+z*13,by,z*.8,.8);dsp(S0,cx,by+z*2,z,1);
  txt('병사 승급',cx,Math.round(hh*.1),PORT?26:20,'#ffe090','center');txt(tnm(M.f,M.from),cx,Math.round(hh*.1)+(PORT?36:28),PORT?20:16,'#e8d8b0','center');
  if(t>1.2){ctx.fillStyle='rgba(255,255,255,'+Math.min(1,(t-1.2)*2).toFixed(2)+')';ctx.fillRect(0,0,VW,VH)}}
 else{const d=t-1.7,pop=1+Math.max(0,.5-d)*1.4;
  ctx.save();ctx.translate(cx,by-z*14);ctx.rotate(t*.35);for(let i=0;i<14;i++){ctx.rotate(.4488);ctx.fillStyle='rgba(255,214,110,'+(.1+.05*Math.sin(t*3+i)).toFixed(3)+')';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(VH*.9,-VH*.06);ctx.lineTo(VH*.9,VH*.06);ctx.closePath();ctx.fill()}ctx.restore();
  dsp(S1,cx-z*13,by,z*.8*pop,.9);dsp(S1,cx+z*13,by,z*.8*pop,.9);dsp(S1,cx,by+z*2,z*pop,1);
  for(let i=0;i<10;i++){const a=i*.628+t*.7,r=z*20+(i%3)*8;const px=cx+Math.cos(a)*r,py=by-z*14+Math.sin(a)*r*.55;ctx.fillStyle=i%2?'#ffe890':'#fff';ctx.fillRect(Math.round(px)-1,Math.round(py),3,1);ctx.fillRect(Math.round(px),Math.round(py)-1,1,3)}
  ctx.globalAlpha=Math.min(1,d*3);txt('승급!',cx,Math.round(hh*.07),PORT?40:32,'#ffd040','center');
  txt(tnm(M.f,M.from)+'  ▶  '+tnm(M.f,M.to),cx,Math.round(hh*.07)+(PORT?50:40),PORT?24:20,'#fff4d0','center');
  const sk=(typeof SKN!='undefined'&&SKN[M.f]&&SKN[M.f][M.to-1])?'새 스킬 · '+SKN[M.f][M.to-1]+(SKD[M.f]&&SKD[M.f][M.to-1]?' — '+SKD[M.f][M.to-1]:''):'';
  const ly=Math.round(hh*.84);if(sk){wrapK(sk,VW-40).slice(0,3).forEach((l,i)=>tx(l,cx,ly+i*(PORT?22:14),'#ffe8a0','center',PORT?2:1,0))}
  if(t>2.5){ctx.globalAlpha=.55+.45*Math.sin(t*5);tx('화면을 눌러 닫기',cx,Math.round(hh*.95),'#cdb98f','center',PORT?2:1,0)}ctx.globalAlpha=1}}
