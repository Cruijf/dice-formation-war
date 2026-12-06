// shell.js — 가로형 도트 UI 셸(상단바·주사위 트레이·전장·하단 대기부대·탭) 렌더링과 입력. 모든 그래픽은 Canvas 코드.
'use strict';
const screen=document.getElementById('screen'),ctx=screen.getContext('2d');
const PS=PIX.sprites;
let SC=2;
function fit(){const dpr=window.devicePixelRatio||1,k=Math.min(innerWidth*dpr/VW,innerHeight*dpr/VH),dv=k>=1?Math.floor(k):k;
 screen.width=Math.round(VW*dv);screen.height=Math.round(VH*dv);screen.style.width=screen.width/dpr+'px';screen.style.height=screen.height/dpr+'px';SC=dv}
addEventListener('resize',fit);fit();
const tx=(s,x,y,col,al,sc,ol)=>PIX.drawText(ctx,s,x,y,col||'#f4e6cc','#14100c',al||'left',sc||1,ol===undefined?1:ol);
function txt(s,x,y,size,col,al){s=String(s);const ko=/[^\x00-\x7f]/.test(s),sc=ko?(size<=14?1:Math.round(size/12)):(size<=8?1:size<=14?2:Math.round(size/9));
 PIX.drawText(ctx,s,x,y-(ko?5:3)*sc,col||'#fff','#000',al||'center',sc,2)}
// ---------- 도트 프레임 ----------
function bev(g,x,y,w,h,fill,hi,lo,out='#141a1e'){g.fillStyle=out;g.fillRect(x,y,w,h);if(w<=2||h<=2)return;g.fillStyle=fill;g.fillRect(x+1,y+1,w-2,h-2);
 g.fillStyle=hi;g.fillRect(x+1,y+1,w-2,1);g.fillRect(x+1,y+1,1,h-2);g.fillStyle=lo;g.fillRect(x+1,y+h-2,w-2,1);g.fillRect(x+w-2,y+1,1,h-2)}
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function wood(g,x,y,w,h){const cols=['#6b462a','#744c2e','#684327','#704a2c'],pw=26;
 for(let px=0,i=0;px<w;px+=pw,i++){const ww=Math.min(pw,w-px);g.fillStyle=cols[i%4];g.fillRect(x+px,y,ww,h);g.fillStyle='#3a2412';g.fillRect(x+px,y,1,h);g.fillStyle='#8a5c36';g.fillRect(x+px+1,y,1,h);
  for(let k=0;k<h/5;k++){const gx=x+px+3+((hash(i,k)*(ww-6))|0),gy=y+((hash(k,i*3)*h)|0),gl=3+((hash(i+9,k)*9)|0);g.fillStyle=hash(k,i)<.5?'#5a3a22':'#7e5532';g.fillRect(gx,gy,1,gl)}
  const ky=y+8+((hash(i,5)*(h-16))|0);if(hash(i,7)<.55){g.fillStyle='#3a2210';g.fillRect(x+px+8,ky,4,3);g.fillStyle='#5a361e';g.fillRect(x+px+9,ky-1,2,5)}
  for(const ny of[y+4,y+h-6]){g.fillStyle='#1c1410';g.fillRect(x+px+ww/2-1,ny,3,3);g.fillStyle='#98a8b8';g.fillRect(x+px+ww/2-1,ny,2,2)}}}
function rivet(g,x,y){g.fillStyle='#1c1410';g.fillRect(x,y,3,3);g.fillStyle='#98a8b8';g.fillRect(x,y,2,2)}
function bracket(g,x,y,dx,dy){g.fillStyle='#141a1e';g.fillRect(x,y,14*dx||1,3);}
// ---------- 정적 셸(1회 굽기) ----------
let shellBg;
function bakeShell(){shellBg=document.createElement('canvas');shellBg.width=VW;shellBg.height=VH;const g=shellBg.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#233238';g.fillRect(0,0,VW,VH);
 for(let y=0;y<VH;y+=2)for(let x=(y%4?2:0);x<VW;x+=4){g.fillStyle='#27383f';g.fillRect(x,y,1,1)}
 g.fillStyle='#11181c';g.fillRect(0,0,VW,2);g.fillRect(0,VH-2,VW,2);g.fillRect(0,0,2,VH);g.fillRect(VW-2,0,2,VH);g.fillStyle='#3b5058';g.fillRect(2,2,VW-4,1);
 // 상단 바
 bev(g,6,5,564,26,'#2a3b42','#47606a','#192428','#11181c');
 for(const sx of[96,250,350,450]){g.fillStyle='#172024';g.fillRect(sx,7,2,22);g.fillStyle='#47606a';g.fillRect(sx+2,7,1,22)}
 for(const[x,y]of[[9,8],[564,8],[9,25],[564,25]])rivet(g,x,y);
 // 트레이
 bev(g,8,40,164,276,'#5c3c24','#855836','#382212','#140e0a');
 bev(g,13,45,154,19,'#482d1a','#70482b','#2b1a0e','#140e0a');
 for(const[x,y]of[[17,49],[161,49],[17,57],[161,57]])rivet(g,x,y);
 PIX.drawText(g,'DICE TRAY',90,51,'#f4e6cc','#1c120a','center',1);
 bev(g,13,67,154,183,'#6b462a','#8c5e3a','#422916','#1c120a');wood(g,15,69,150,179);
 // 로그 판 + 범례
 bev(g,13,254,154,31,'#1c262b','#47606a','#11181c','#0c1014');
 bev(g,13,289,154,24,'#d8c5a3','#efe3cb','#9e8866','#1c120a');
 for(let i=1;i<=6;i++){const lx=16+(i-1)*25;if(i>1){g.fillStyle='#a89270';g.fillRect(lx-3,291,1,20)}PIX.drawText(g,i+':',lx,298,'#3b2818',null,'left',1);g.drawImage(PS['w'+i],lx+8,295)}
 // 전장 양피지 프레임
 bev(g,180,40,360,244,'#d6be96','#efe0c2','#8f7450','#18120c');bev(g,184,44,352,236,'#b89b72','#7a6040','#e6d3b0','#241a10');
 for(let i=0;i<260;i++){g.fillStyle=hash(i,1)<.5?'#a88c62':'#c8ac80';g.fillRect(186+((hash(i,2)*348)|0),46+((hash(i,3)*232)|0),1,1)}
 for(const[x,y]of[[184,44],[528,44],[184,272],[528,272]]){g.fillStyle='#18120c';g.fillRect(x,y,8,8);g.fillStyle='#d6be96';g.fillRect(x+1,y+1,6,6);g.fillStyle='#8f7450';g.fillRect(x+3,y+3,2,2)}
 g.fillStyle='#1c120a';g.fillRect(FX-1,FY-1,W+2,H+2);
 // 리본
 bev(g,276,38,8,14,'#b89a6e','#dec498','#785e3c','#1c120a');bev(g,436,38,8,14,'#b89a6e','#dec498','#785e3c','#1c120a');bev(g,282,34,156,20,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 // 하단 슬롯 바
 bev(g,180,288,360,28,'#5c3c24','#855836','#382212','#140e0a');
 for(let i=0;i<12;i++)bev(g,185+i*29,291,27,22,'#3b2414','#26160c','#855836','#140e0a');
 // 우측 탭 뒷판
 bev(g,540,60,6,92,'#382212','#5c3c24','#140e0a','#140e0a')}
// ---------- 입력 영역 ----------
const hits=[];let hov=null;
const hit=(x,y,w,h,fn,id)=>hits.push({x,y,w,h,fn,id});
const hitPoly=(poly,fn,id,cell)=>hits.push({poly,fn,id,cell});
const inR=(h,x,y)=>x>=h.x&&y>=h.y&&x<h.x+h.w&&y<h.y+h.h;
const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>y)!=(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c}return c};
const cellPoly=(c,l)=>[[-19,-16],[19,-16],[19,16],[-19,16]].map(([dx,dy])=>{const e=P(PX[c]+dx,LY[l]+dy);return[e[0]+FX,e[1]+FY]});
const EnemyPoly=(c,l)=>[[-19,-16],[19,-16],[19,16],[-19,16]].map(([dx,dy])=>{const e=P(EX[c]+dx,LY[l]+dy);return[e[0]+FX,e[1]+FY]});
const ui={tab:null,modal:null,hc:null,toast:'',tT:0};
function renderUI(){rebuildPV()}
function cellClick(i){if(phase!='prep'||seq||mode!='place')return false;
 if(sel>=0){const b=bench.splice(sel,1)[0];if(grid[i])bench.push(grid[i]);grid[i]=b;sel=-1}else if(grid[i]){bench.push(grid[i]);grid[i]=null}else return false;sfx('pop');renderUI();return true}
function openModal(lines,btn,cb,kind){ui.modal={lines,btn,cb,kind,t:0}}
const spinning=()=>reels.some(r=>r.sp);
const canRoll=()=>phase=='prep'&&mode=='roll'&&!seq&&rollsLeft>0&&!spinning();
function buyRoll(){if(phase!='prep'||seq||spinning()||rd.idx>0)return;if(save.gold<30){lastLog='금이 부족합니다.';return}save.gold-=30;rollsLeft++;mode='roll';lastLog='굴림 +1';persist();sfx('pop')}
function skipRoll(){if(mode=='roll'&&phase=='prep'&&!seq&&!spinning()&&rd.idx==0)goPlace()}
function doTrain(f){if(save.gold<40||phase!='prep'){lastLog='금이 부족합니다.';return}save.gold-=40;save.xp[f]+=4;persist();sfx('pop')}
function onPress(x,y){ac();
 if(ui.modal){for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(h.id=='modal'&&inR(h,x,y)){h.fn();return}}return}
 if(seq&&seq.phase=='hero'&&seq.pt>.8){seq.pt=99;return}
 for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(h.poly?inPoly(h.poly,x,y):inR(h,x,y)){if(h.fn()!==false)return}}
 if(ui.tab)ui.tab=null}
function pos(e){const r=screen.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*VH]}
screen.addEventListener('pointerdown',e=>{const[x,y]=pos(e);onPress(x,y);e.preventDefault()});
screen.addEventListener('pointermove',e=>{const[x,y]=pos(e);let o=null;for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(h.poly?inPoly(h.poly,x,y):inR(h,x,y)){o=h;break}}hov=o?o.id:null;ui.hc=o&&o.cell!=null?o.cell:null;screen.style.cursor=o?'pointer':'default'});
// ---------- 부품 그리기 ----------
function btn(x,y,w,h,label,fill,hi,lo,on,fn,id,sub){const press=hov==id&&on?0:0;bev(ctx,x,y+press,w,h-press,on?fill:'#4d3a34',on?hi:'#665048',on?lo:'#2e221e','#180c08');
 if(sub){tx(label,x+w/2,y+h/2-8,on?'#fff4d8':'#a89088','center',1);tx(sub,x+w/2,y+h/2+2,on?'#fff4d8':'#a89088','center',1)}else tx(label,x+w/2,y+h/2-3,on?'#fff4d8':'#a89088','center',1);
 if(hov==id&&on){ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x+1,y+1,w-2,h-2)}
 hit(x,y,w,h,()=>{if(on)fn();return true},id)}
function pips(v,x,y,w,h,isz){const m=isz;const fx=(a)=>x+Math.round((w-m)*a),fy=(b)=>y+Math.round((h-m)*b);
 switch(v){case 1:return[[fx(.5),fy(.5)]];case 2:return[[fx(.2),fy(.22)],[fx(.8),fy(.78)]];case 3:return[[fx(.12),fy(.12)],[fx(.5),fy(.5)],[fx(.88),fy(.88)]];
  case 4:return[[fx(.1),fy(.1)],[fx(.9),fy(.1)],[fx(.1),fy(.9)],[fx(.9),fy(.9)]];case 5:return[[fx(.1),fy(.1)],[fx(.9),fy(.1)],[fx(.5),fy(.5)],[fx(.1),fy(.9)],[fx(.9),fy(.9)]];
  default:return[[fx(.1),fy(.06)],[fx(.9),fy(.06)],[fx(.1),fy(.5)],[fx(.9),fy(.5)],[fx(.1),fy(.94)],[fx(.9),fy(.94)]]}}
function face(v,x,y,w,h,big,blur){ // 주사위 면: N개의 병기 아이콘
 ctx.fillStyle='#efe5cf';ctx.fillRect(x,y,w,h);ctx.fillStyle='#d4c3a3';ctx.fillRect(x,y,w,2);ctx.fillRect(x,y,2,h);ctx.fillStyle='#fffaf0';ctx.fillRect(x+2,y+2,w-4,1);
 if(!v){tx('?',x+w/2,y+h/2-3,'#a08c6a','center',big?3:2);return}
 const sp=PS[v==1?'horseLarge':'w'+v],isz=v==1?(big?60:40):20;
 for(const[ix,iy]of pips(v,x+3,y+3,w-6,h-6,isz)){if(blur){ctx.globalAlpha=.3;ctx.drawImage(sp,ix,iy-4,isz,isz);ctx.drawImage(sp,ix,iy+4,isz,isz);ctx.globalAlpha=1}ctx.drawImage(sp,ix,iy,isz,isz)}
 if(!blur)tx(String(v),x+w-5,y+h-8,'#3b2414','right',1,0)}
function wellRect(i,d){if(d==1)return[50,71,80,78];if(d==2)return[[16,75,70,68],[94,75,70,68]][i];return[[18,74,44,70],[68,74,44,70],[118,74,44,70]][i]}
function drawWells(t){const d=st.d;
 for(let i=0;i<d;i++){const r=reels[i],[x,y,w,h]=wellRect(i,d);
  bev(ctx,x-4,y-4,w+8,h+8,'#3b2414','#26160c','#855836','#18100a');
  const glow=r.glow>0?Math.min(1,r.glow):0;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  const big=d==1;
  if(!r.sp&&r.val==0)face(0,x,y,w,h,big);
  else for(let k=Math.floor(r.pos)-1;k<=Math.floor(r.pos)+2;k++){const cy=y+(r.pos-(k+0))*h;if(cy>y+h||cy+h<y)continue;
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();face(symAt(r,k),x,cy-0,w,h,big,r.sp&&(r.spd||0)>5);ctx.restore()}
  ctx.restore();
  if(r.sp){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(.75,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h)}
  if(glow>0){ctx.strokeStyle='rgba(255,220,80,'+(.55+.45*Math.sin(t*12))*glow+')';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2)}
  if(r.sp&&r.sp.reach){ctx.strokeStyle='rgba(255,70,50,'+(.5+.5*Math.sin(t*14))+')';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2)}
  if(!r.sp&&r.val)tx(TYPES[r.val].n,x+w/2,y+h+6,'#f4e6cc','center',1)}}
// ---------- 상단 바 ----------
function drawTop(){
 ctx.drawImage(PS.coin,12,13);tx('G:',26,17,'#f8e6b8');tx(String(save.gold),40,14,'#f8e6b8','left',2);
 tx('LIFE:',104,17,'#f4e6cc');const hn=phase=='prep'?10:Math.ceil(teamR*10);for(let i=0;i<10;i++)ctx.drawImage(i<hn?PS.heartFull:PS.heartEmpty,132+i*11,14);
 const placed=grid.filter(Boolean).length;ctx.drawImage(PS.helmet,260,13);tx('UNITS: '+placed+'/'+(placed+bench.length),274,17);
 ctx.drawImage(PS.redDie,360,13);tx('DICE: '+rollsLeft+'/'+Math.max(st.r,rollsLeft),374,17);
 tx('STAGE '+(save.stage+1)+'/'+STAGES.length,510,9,'#f8e6b8','center');
 ctx.fillStyle='#141c20';ctx.fillRect(462,19,96,8);for(let s=0;s<STAGES.length;s++){ctx.fillStyle=s<save.stage?'#f8e6b8':s==save.stage?(Math.floor(T*3)%2?'#f8a848':'#c07828'):'#3b4e54';ctx.fillRect(464+s*6,21,4,4)}}
// ---------- 트레이 ----------
function drawTray(t){
 drawWells(t);
 const tot=Math.max(st.r,rollsLeft);for(let i=0;i<tot;i++){const px=90-(tot*12-4)/2+i*12,py=168,a=i<rollsLeft;ctx.fillStyle='#1c120a';ctx.fillRect(px,py,8,8);ctx.fillStyle=a?'#e8d8b8':'#4a3220';ctx.fillRect(px+1,py+1,6,6);if(a){ctx.fillStyle='#fff';ctx.fillRect(px+2,py+2,2,2)}}
 tx(rollsLeft+' ROLLS LEFT',90,181,'#f4e6cc','center');
 const cr=canRoll();
 btn(16,193,84,30,'ROLL','#b83828','#e86854','#681c14',cr,roll,'roll','DICE');
 btn(104,196,60,24,'+ROLL','#855836','#b07a4e','#3b2414',phase=='prep'&&!seq&&!spinning()&&rd.idx==0&&save.gold>=30,buyRoll,'buy','30 G');
 btn(16,229,148,17,mode=='roll'?'PLACE >>':'PLACE MODE',mode=='roll'?'#4a6a3c':'#3a4a34',mode=='roll'?'#6a9a58':'#4a5a44','#22301c',mode=='roll'&&phase=='prep'&&!seq&&!spinning()&&rd.idx==0,skipRoll,'skip');
 // 로그 판
 const lines=wrapLines(String(lastLog||''),146).slice(-2);lines.forEach((l,i)=>tx(l,17,258+i*12,'#f0e8c8'))}
function wrapLines(s,maxw){const out=[];for(const para of s.split('\n')){let cur='';for(const ch of para){if(PIX.width(cur+ch)>maxw){out.push(cur);cur=ch}else cur+=ch}out.push(cur)}return out}
// ---------- 전장 ----------
function drawFig(f,t){
 if(f.dead||f.gone)return;const q=f.q,k=q.hero?1.5:1,S=SP[q.f];
 const lunge=f.atkT>0?f.face*2:0,e=P(f.x,f.y),X=e[0],Y=e[1];
 ctx.fillStyle='rgba(0,0,0,.30)';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),6*k,2.2*k,0,0,7);ctx.fill();
 ctx.strokeStyle=q.side=='p'?'#6a9aff99':'#ff6a6a99';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),6.5*k,2.6*k,0,0,7);ctx.stroke();
 const A=S.a;let name='idle';if(f.atkA>0)name='atk';else if(f.mv)name=(q.f==1&&f.chg&&A.gal)?'gal':'walk';
 const fl=A[name]&&A[name].length?A[name]:A.idle,n=fl.length;let i;
 if(name=='atk')i=Math.min(n-1,Math.floor((1-clamp(f.atkA/(q.f==6||q.f==4?.5:.42),0,1))*n));else if(name=='idle')i=Math.floor(t*3+f.ph)%n;else i=Math.floor(t*(q.f==1?11:8)+f.ph)%n;
 const fr=fl[(i+n)%n],v=f.flash>0?'w':q.hero?'h':q.side,bob=f.mv&&name!='gal'?(Math.floor(t*10+f.ph)%2):0;
 ctx.save();ctx.translate(Math.round(X+lunge),Math.round(Y-bob));if(f.face<0)ctx.scale(-1,1);if(q.rout)ctx.globalAlpha=.75;
 ctx.drawImage(S.v[v],fr[0],fr[1],fr[2],fr[3],-fr[4]*k,-fr[5]*k,fr[2]*k,fr[3]*k);ctx.restore()}
function drawFlag(q){const al=q.figs.filter(f=>!f.dead&&!f.gone);if(!al.length||(q.rout&&phase!='prep'))return;
 let mx=0,my=1e9;for(const f of al){const e=P(f.x,f.y);mx+=e[0];if(e[1]<my)my=e[1]}mx=Math.round(mx/al.length);const y=Math.round(my-(q.hero?44:q.f==1?36:30));
 const hp=al.reduce((a,f)=>a+f.hp,0)/q.hpMax;
 ctx.fillStyle='#000';ctx.fillRect(mx-7,y-1,14,9);ctx.fillStyle=q.hero?'#f0c040':q.side=='p'?'#3a6ad0':'#d04040';ctx.fillRect(mx-6,y,12,7);
 PIX.drawText(ctx,String(q.f),mx-2,y+1,q.hero?'#000':'#fff',null,'left',1);
 ctx.fillStyle='#000';ctx.fillRect(mx-7,y+9,14,3);ctx.fillStyle=hp>.5?'#60d060':hp>.25?'#e0c040':'#e04040';ctx.fillRect(mx-6,y+10,Math.round(12*clamp(hp,0,1)),1)}
function drawParts(dt){
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}
  if(!p.scr){const e=P(p.x,p.y);p.x=e[0];p.y=e[1]+(p.oy||0);p.scr=1}
  if(p.ring){p.r+=p.dr*dt*.7;ctx.globalAlpha=p.life/p.max;ctx.strokeStyle=p.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.5,0,0,7);ctx.stroke();ctx.globalAlpha=1;continue}
  if(p.txt!==undefined){p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.life/p.max*2);txt(String(p.txt),Math.round(p.x),Math.round(p.y),p.size,p.col);ctx.globalAlpha=1;continue}
  if(!p.stick){p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;p.vy+=(p.g||0)*dt}
  ctx.globalAlpha=p.stick?Math.min(1,p.life):p.life/p.max;ctx.fillStyle=p.col;ctx.fillRect(p.x|0,p.y|0,p.sz||1,p.sz||1);ctx.globalAlpha=1}}
function drawProj(){for(const p of projs){const k=p.t/p.T,k2=Math.min(1,k+.05),h=Math.hypot(p.x1-p.x0,p.y1-p.y0),ah=p.arc?16+h*.12:0;
  const pos=kk=>{const e=P(p.x0+(p.x1-p.x0)*kk,p.y0+(p.y1-p.y0)*kk);return[e[0],e[1]-Math.sin(kk*Math.PI)*ah-8]};
  const a=pos(k),b=pos(k2),g=P(p.x0+(p.x1-p.x0)*k,p.y0+(p.y1-p.y0)*k);
  ctx.fillStyle='#0004';ctx.fillRect(Math.round(g[0]),Math.round(g[1]),2,1);ctx.strokeStyle=p.arc?'#f4ecc8':'#ffe080';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+(b[0]-a[0])*1.6,a[1]+(b[1]-a[1])*1.6);ctx.stroke()}}
function drawGrid(t){ // 아군 3x3 (좌), 적 3x3 (우)
 const pul=.65+.35*Math.sin(t*6);
 for(let l=0;l<3;l++)for(let c=0;c<3;c++){const i=l*3+c,poly=cellPoly(c,l).map(([x,y])=>[x-FX,y-FY]);
  const place=mode=='place'&&phase=='prep',filled=!!grid[i],hv=place&&ui.hc==i;
  let fill='rgba(250,240,200,.10)',stroke='rgba(240,225,170,.35)';
  if(place){fill=hv?'rgba(255,232,120,.45)':sel>=0?`rgba(248,212,104,${(.22*pul).toFixed(2)})`:'rgba(255,255,255,.12)';stroke=hv?'#fff':sel>=0?'#f8d868':'#ffffffaa'}
  if(filled&&!place){fill='rgba(72,136,216,.18)';stroke='#78b8f8'}
  ctx.beginPath();ctx.moveTo(poly[0][0],poly[0][1]);for(let k=1;k<4;k++)ctx.lineTo(poly[k][0],poly[k][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();
  if(hv&&sel>=0){ctx.fillStyle='#fff';const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=poly;ctx.fillRect(x0-1,y0-1,4,1);ctx.fillRect(x0-1,y0-1,1,4);ctx.fillRect(x1-2,y1-1,4,1);ctx.fillRect(x1+1,y1-1,1,4);ctx.fillRect(x3-1,y3,4,1);ctx.fillRect(x3-1,y3-3,1,4);ctx.fillRect(x2-2,y2,4,1);ctx.fillRect(x2+1,y2-3,1,4)}
  const ep=EnemyPoly(c,l).map(([x,y])=>[x-FX,y-FY]);ctx.beginPath();ctx.moveTo(ep[0][0],ep[0][1]);for(let k=1;k<4;k++)ctx.lineTo(ep[k][0],ep[k][1]);ctx.closePath();ctx.fillStyle='rgba(140,114,78,.14)';ctx.fill();ctx.strokeStyle='rgba(110,88,60,.5)';ctx.stroke()}}
function renderField(t,dt){
 const sx=shk>.3?Math.round((Math.random()-.5)*shk*.6):0,sy=shk>.3?Math.round((Math.random()-.5)*shk*.6):0;shk*=.88;
 ctx.save();ctx.translate(FX+sx,FY+sy);ctx.beginPath();ctx.rect(-sx,-sy,W,H);ctx.clip();
 ctx.drawImage(bg,0,0);ctx.drawImage(bodies,0,0);
 const prep=phase=='prep',list=prep?[...pv,...enemyP]:squads;
 if(prep){drawGrid(t);if(mode=='place'&&!seq)for(let l=0;l<3;l++)for(let c=0;c<3;c++)hitPoly(cellPoly(c,l),()=>cellClick(l*3+c),'cell'+(l*3+c),l*3+c)}
 const figs=[];for(const q of list)for(const f of q.figs)if(!f.dead&&!f.gone)figs.push(f);figs.sort((a,b)=>a.y-b.y);
 for(const f of figs)drawFig(f,t);
 for(const q of list)if(q.hero&&!q.rout&&!q.figs[0].dead){const f=q.figs[0],e=P(f.x,f.y);ctx.strokeStyle='#f0c040aa';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(Math.round(e[0]),Math.round(e[1]),11+Math.sin(t*4),4.5,0,0,7);ctx.stroke();txt(q.hero.name,Math.round(e[0]),Math.round(e[1]-48),8,'#f0c040')}
 drawProj();for(const q of list)drawFlag(q);drawParts(dt);
 if(!prep){let a=0,b=0,am=1,bm=1;for(const q of squads){const s=q.figs.reduce((x,f)=>x+(f.dead||f.gone?0:f.hp),0);if(q.side=='p'){a+=s;am+=q.hpMax}else{b+=s;bm+=q.hpMax}}
  teamR=clamp(a/am,0,1);const bx=Math.round(W/2-70);ctx.fillStyle='#000';ctx.fillRect(bx-1,3,142,9);ctx.fillStyle='#4a7ee0';const wa=Math.round(69*clamp(a/am,0,1));ctx.fillRect(bx+70-wa,5,wa,5);ctx.fillStyle='#d84a4a';const wb=Math.round(69*clamp(b/bm,0,1));ctx.fillRect(bx+71,5,wb,5);ctx.fillStyle='#fff';ctx.fillRect(bx+70,3,1,9)}
 // 프롬프트
 if(prep&&mode=='place'){const b=sel>=0?bench[sel]:null;
  if(b){tx('DEPLOY UNIT',W/2-20,10,'#ffffff','center',1,2);tx(b.hero?`${b.hero.name} (${TYPES[b.f].n})`:`${TYPES[b.f].n} ${b.n}기`,W/2-20,22,'#f8e698','center',1,2)}
  else tx(bench.length?'SELECT A UNIT':'TAP A TILE TO RECALL',W/2-20,12,'#fff4d8','center',1,2)}
 else if(prep&&mode=='roll'&&!reels.some(r=>r.val)&&rd.idx==0)tx('PRESS ROLL DICE',W/2,16,'#fff4d8','center',1,2);
 const pf=prep&&pv.length?formOf(pv):'';if(pf)tx('FORM: '+pf,6,6,'#ffe890','left',1,2);
 if(banner){banner.t+=dt;const k=banner.t;if(k>2.4)banner=null;else{ctx.globalAlpha=k>1.8?1-(k-1.8)/.6:1;const z=Math.min(1,k*5);txt(banner.txt,W/2,H/2-22,banner.big?34:26*(.6+z*.4),banner.big?(result&&result.win?'#ffd040':'#ff6060'):'#fff');if(banner.sub)txt(banner.sub,W/2,H/2+4,10,'#ffe890');ctx.globalAlpha=1}}
 // 필드 버튼
 ctx.restore();
 fieldButtons()}
function formOf(list){const has=(c,l)=>list.some(s=>s.c==c&&s.l==l),ln=l=>list.filter(s=>s.l==l).length;
 return [0,1,2].every(l=>has(0,l))?'방진':[0,1,2].every(c=>has(c,1))?'종대':(ln(0)>=2&&ln(2)>=2&&ln(1)<=1)?'학익진':''}
function fieldButtons(){
 const px=FX+W-30,py=FY+4;
 btn(px-30,py,28,13,'X'+speed,'#3a4a50','#5a7078','#1c2a30',true,()=>{speed=speed==1?2:speed==2?4:1},'speed');
 btn(px,py,26,13,muted?'OFF':'SND','#3a4a50','#5a7078','#1c2a30',true,()=>{muted=!muted},'mute');
 if(phase=='prep'&&mode=='place'&&!seq){
  const any=grid.some(Boolean);
  btn(FX+W-112,FY+H-22,50,17,'AUTO','#855836','#b07a4e','#3b2414',true,autoPlace,'auto');
  btn(FX+W-58,FY+H-22,54,17,'BATTLE!','#247834','#58c868','#14481e',any,()=>{fight()},'fight')}}
// ---------- 하단 대기 부대 ----------
function drawBench(){
 for(let i=0;i<12;i++){const x=185+i*29,y=291,b=bench[i];
  if(!b){continue}
  const on=i==sel;bev(ctx,x,y,27,22,on?'#6a5420':'#244878',on?'#f0c040':'#5898e8',on?'#3a2c10':'#142848',b.hero?'#f0c040':'#10141c');
  ctx.drawImage(PS['w'+b.f],x+3,y+3);
  if(b.hero)tx('H',x+19,y+4,'#ffd040','left',1);else tx('X'+b.n,x+15,y+4,'#f8e688','left',1);
  tx(b.hero?b.hero.name.slice(0,2):TYPES[b.f].n.slice(0,2),x+13,y+13,'#fff','center',1,0);
  hit(x,y,27,22,()=>{if(seq||phase!='prep'||mode!='place')return false;sel=sel==i?-1:i;sfx('pop');return true},'b'+i)}
 if(bench.length>12)tx('+'+(bench.length-12),534,293,'#f8e688','right')}
// ---------- 탭·팝업 ----------
const TABS=[['UNIT','tab_UNIT'],['FORM','tab_DEF'],['SHOP','tab_SHOP']];
function drawTabs(){
 TABS.forEach(([id,ic],i)=>{const act=ui.tab==id,x=act?542:546,y=62+i*30;bev(ctx,x,y,22,26,act?'#8c643c':'#5c4028',act?'#c49464':'#855e3c','#382414','#140e0a');
  ctx.drawImage(PS[ic],x+5,y+7);hit(x,y,22,26,()=>{ui.tab=ui.tab==id?null:id;sfx('pop');return true},'tab'+id)});
 if(ui.tab)drawPopup()}
function drawPopup(){const x=FX+8,y=FY+6,w=W-16,h=H-12;
 hit(x,y,w,h,()=>true,'popup');
 bev(ctx,x,y,w,h,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 const c='#3b2414',sh='#f8eed8';
 if(ui.tab=='UNIT'){PIX.drawText(ctx,'UNITS',x+w/2,y+7,c,sh,'center',1);
  for(let f=1;f<=6;f++){const ry=y+20+(f-1)*25;ctx.fillStyle='#d8c5a3';ctx.fillRect(x+6,ry,w-12,23);ctx.drawImage(PS['w'+f],x+9,ry+6);
   tx(f+' '+TYPES[f].n+'  LV'+lvOf(f),x+24,ry+4,c,'left',1,0);tx(`${TYPES[BEATS[f]].n}에 강함`,x+24,ry+14,'#7a4a24','left',1,0);
   tx(`${save.xp[f]%4}/4`,x+w-92,ry+9,'#5a4430','right',1,0);
   const on=save.gold>=40&&phase=='prep';bev(ctx,x+w-88,ry+3,80,17,on?'#855836':'#9a8a70',on?'#b07a4e':'#b0a088','#3b2414','#180c08');tx('+4XP 40G',x+w-48,ry+8,on?'#fff4d8':'#6a5a48','center',1,0);hit(x+w-88,ry+3,80,17,()=>{doTrain(f);return true},'tr'+f)}
  tx('우세 +50%  열세 -30%  (1은 6을 이김)',x+w/2,y+h-12,'#5a4430','center',1,0)}
 else if(ui.tab=='FORM'){PIX.drawText(ctx,'FORMATION',x+w/2,y+7,c,sh,'center',1);
  const L=['방진: 전열 3칸 모두 배치','  전열이 받는 피해 -20%','학익진: 좌우 줄 2칸+, 가운데 비움','  측면·후방 공격 강화','종대: 중열 3칸 모두 배치','  중열 공격력 +20%','','측면 +20%, 후방 +40%','기병 돌격 첫 타 2.2배','병력이 많이 죽으면 궤주'];
  L.forEach((s,i)=>tx(s,x+12,y+24+i*15,i%3==0&&i<6?'#7a2410':c,'left',1,0))}
 else if(ui.tab=='SHOP'){PIX.drawText(ctx,'MERCHANT',x+w/2,y+7,c,sh,'center',1);tx('GOLD: '+save.gold,x+w/2,y+26,'#7a4a10','center',2,0);
  const on=phase=='prep'&&!seq&&!spinning()&&rd.idx==0&&save.gold>=30;bev(ctx,x+w/2-60,y+52,120,30,on?'#b83828':'#7a6058',on?'#e86854':'#8a7068','#681c14','#180c08');tx('+1 ROLL  30G',x+w/2,y+63,'#fff4d8','center',1,0);hit(x+w/2-60,y+52,120,30,()=>{buyRoll();return true},'shopbuy');
  tx('굴림을 늘려 병력을 더 모읍니다.',x+w/2,y+96,c,'center',1,0);tx('눈별 훈련은 UNIT 탭에서 합니다.',x+w/2,y+112,c,'center',1,0)}}
// ---------- 모달 ----------
function drawModal(dt){const m=ui.modal;if(!m)return;m.t+=dt;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,VW,VH);
 const w=240,lines=m.lines.filter(Boolean),h=48+lines.length*14+26,x=360-w/2,y=(VH-h)/2|0;
 bev(ctx,x,y,w,h,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 lines.forEach((s,i)=>{if(i==0)txt(s,360,y+18,22,m.kind=='win'?'#e08a10':'#c03030');else tx(s,360,y+34+i*14,'#3b2414','center',1,0)});
 const bw=110,bx=360-bw/2,by=y+h-26;bev(ctx,bx,by,bw,18,'#247834','#58c868','#14481e','#101810');tx(m.btn,360,by+4,'#f4ffe8','center',1,0);
 hit(bx,by,bw,18,()=>{const cb=m.cb;ui.modal=null;cb()},'modal')}
// ---------- 영웅 컷신 ----------
function drawSeq(t){const s=seq;
 if(s.phase=='hype'){ctx.fillStyle='rgba(0,0,8,.5)';ctx.fillRect(0,0,VW,VH);const k=Math.min(1,s.pt/.25),tr=s.queue.some(q=>q.tr);txt(tr?'TRIPLE!!':'PAIR!',VW/2,VH/2+10,Math.round((30+k*20)),tr?'#ff5a30':'#ffd040')}
 if(s.phase=='hero'&&s.cur){const c=s.cur,k=Math.min(1,s.pt/.35),bars=Math.min(40,Math.round(s.pt*160));
  ctx.fillStyle='rgba(0,0,0,.84)';ctx.fillRect(0,0,VW,VH);
  const gr=ctx.createRadialGradient(VW/2,VH/2,5,VW/2,VH/2,220);gr.addColorStop(0,c.tr?'rgba(255,100,40,.7)':'rgba(255,220,100,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);
  ctx.save();ctx.translate(VW/2,VH/2);ctx.rotate(t*.4);ctx.fillStyle=c.tr?'rgba(255,150,60,.18)':'rgba(255,230,140,.16)';for(let i=0;i<12;i++){ctx.rotate(.5236);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(320,-30);ctx.lineTo(320,30);ctx.fill()}ctx.restore();
  {const S=SP[c.f];if(S){const fr=S.a.idle[0],z=Math.max(2,Math.round((c.tr?9:8)*(.4+.6*k)));ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],Math.round(VW/2-fr[4]*z),Math.round(VH/2+70-fr[5]*z),fr[2]*z,fr[3]*z)}}
  ctx.fillStyle='#000';ctx.fillRect(0,0,VW,bars);ctx.fillRect(0,VH-bars,VW,bars);
  if(s.pt>.3){txt(`${c.tr?'S급':'A급'} 영웅 · ${TYPES[c.f].n}`,VW/2,bars+18,13,c.tr?'#ff9060':'#ffd040');txt(c.h[0],VW/2,VH-bars-42,40,'#fff');txt(c.h[4],VW/2,VH-bars-16,13,'#ffe890')}}}
// ---------- 메인 렌더 ----------
function render(t,dt){
 ctx.setTransform(SC,0,0,SC,0,0);ctx.imageSmoothingEnabled=false;hits.length=0;
 ctx.drawImage(shellBg,0,0);
 drawTop();drawTray(t);
 renderField(t,dt);
 tx(st.n,360,40,'#3b2414','center',1,0);
 drawBench();drawTabs();
 if(seq)drawSeq(t);drawModal(dt)}
// ---------- 루프 ----------
let last=performance.now(),acc=0,T=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 if(phase=='battle'||phase=='end'){acc+=dt*speed;let n=0;while(acc>=1/60&&n<40){step(1/60);acc-=1/60;n++}if(n>=40)acc=0}
 updReels(dt);if(seq)updSeq(dt);
 render(T,dt);requestAnimationFrame(loop)}
function init(){Object.assign(SP,buildSprites());bakeShell();startStage();requestAnimationFrame(loop)}
init();
// 테스트용 훅
window.__dbg={get st(){return st},get mode(){return mode},get phase(){return phase},get bench(){return bench},get grid(){return grid},roll,goPlace,autoPlace,fight,get rollsLeft(){return rollsLeft},get seq(){return seq},reels,get ui(){return ui},hits};
