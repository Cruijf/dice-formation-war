// shell.js — 가로형 도트 UI 셸(상단바·주사위 트레이·전장·하단 대기부대·탭) 렌더링과 입력. 모든 그래픽은 Canvas 코드.
'use strict';
const screen=document.getElementById('screen');let ctx=screen.getContext('2d');const mainCtx=ctx;
const PS=PIX.sprites;
let SC=2;
const MOB=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
let SAL=0,SAT=0;
let HY=0,REGZ=null,REGS=null,REGC=[],POY=450,PWd=397,PHd=300,PH0=300,PHP=420,REGP=null,HUDR=null,BNY=0,BNH=72,AB=null,PORT=false,IB=null,OFF=false,CVW=800,CVH=450,off=null,offCtx=null,bgP=null,REG=[];
const PW=596,PHMIN=960,PHMAX=1300;let LREADY=false,LP=null;
function fit(){const dpr=window.devicePixelRatio||1,de=document.documentElement;let cw=de.clientWidth||innerWidth,ch=de.clientHeight||innerHeight;
 {const sa=document.getElementById('sa');if(sa){const c=getComputedStyle(sa);SAL=parseFloat(c.paddingLeft)||0;const SAR=parseFloat(c.paddingRight)||0;SAT=parseFloat(c.paddingTop)||0;const SAB=parseFloat(c.paddingBottom)||0;cw-=SAL+SAR;ch-=SAT+SAB}}
 PORT=ch>cw*1.12;const asp=cw/ch;
 if(PORT){CVW=PW;CVH=Math.max(PHMIN,Math.min(PHMAX,Math.round(PW*ch/cw)))}else{CVW=Math.max(800,Math.min(1080,Math.round(450*asp)));CVH=450}
 OFF=PORT||CVW>800;
 const k=Math.min(cw*dpr/CVW,ch*dpr/CVH),dv=k>=1.5?Math.floor(k*2)/2:k;
 screen.width=Math.round(CVW*dv);screen.height=Math.round(CVH*dv);const w=screen.width/dpr,h=screen.height/dpr;screen.style.width=w+'px';screen.style.height=h+'px';
 screen.style.left=(SAL+Math.max(0,Math.round((cw-w)/2)))+'px';screen.style.top=(SAT+Math.max(0,Math.round((ch-h)/2)))+'px';SC=dv;
 ctx=mainCtx;
 if(OFF){off=off||document.createElement('canvas');off.width=Math.round(800*dv);off.height=Math.round((PORT?1280:450)*dv);offCtx=off.getContext('2d');if(LREADY)bakeLayout()}
 else{off=null;REG=[];HY=0;setCam(0,596)}VW=800;VH=450}
addEventListener('resize',fit);addEventListener('orientationchange',fit);addEventListener('pageshow',fit);if(window.visualViewport)visualViewport.addEventListener('resize',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(document.documentElement);fit();setTimeout(fit,300);setTimeout(fit,1200);
let CX=FX+W/2;
const tx=(s,x,y,col,al,sc,ol)=>PIX.drawText(ctx,s,x,y,col||'#f4e6cc','#14100c',al||'left',(sc||1)==1&&save.set&&save.set.f?(bigOff?1:1.25):sc||1,ol===undefined?1:ol);
function txt(s,x,y,size,col,al){s=String(s);const ko=/[^\x00-\x7f]/.test(s),sc=ko?(size<=14?1:Math.round(size/12)):(size<=8?1:size<=14?2:Math.round(size/9));
 PIX.drawText(ctx,s,x,y-(ko?5:3)*sc,col||'#fff','#000',al||'center',sc,2)}
// 중간 크기 글씨(글자 높이 13픽셀): 1배 도트 글씨를 비트맵으로 캐시해 13/11배로 찍는다
const TH_=new Map();
function txtH(s,x,y,col){if(!s)return;s=String(s);const key=s+'|'+col;let e=TH_.get(key);
 if(!e){const tw=PIX.width(s,1),pad=4,c=document.createElement('canvas');c.width=tw+pad*2+2;c.height=22+pad*2;PIX.drawText(c.getContext('2d'),s,pad,pad+3,col||'#fff','#000','left',1,2);if(TH_.size>200)TH_.clear();e={c,tw,pad};TH_.set(key,e)}
 const k=13/11,w=e.c.width*k,h=e.c.height*k;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(e.c,Math.round(x-(e.tw/2+e.pad)*k),Math.round(y-(e.pad+8)*k),Math.round(w),Math.round(h));ctx.restore()}
// ---------- 도트 프레임 ----------
function bev(g,x,y,w,h,fill,hi,lo,out='#141a1e'){
 if(THM.id){const bd=THM.shade(fill,-.42);g.fillStyle=bd;g.fillRect(x+1,y,w-2,h);g.fillRect(x,y+1,w,h-2);if(w>2&&h>2){g.fillStyle=fill;g.fillRect(x+1,y+1,w-2,h-2);if(h>8&&w>6){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+2,y+1,w-4,1)}}return}
 g.fillStyle=out;g.fillRect(x,y,w,h);if(w<=2||h<=2)return;g.fillStyle=fill;g.fillRect(x+1,y+1,w-2,h-2);
 g.fillStyle=hi;g.fillRect(x+1,y+1,w-2,1);g.fillRect(x+1,y+1,1,h-2);g.fillStyle=lo;g.fillRect(x+1,y+h-2,w-2,1);g.fillRect(x+w-2,y+1,1,h-2)}
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function wood(g,x,y,w,h){if(THM.id){g.fillStyle='#6b462a';g.fillRect(x,y,w,h);return}
const cols=['#6b462a','#744c2e','#684327','#704a2c'],pw=26;
 for(let px=0,i=0;px<w;px+=pw,i++){const ww=Math.min(pw,w-px);g.fillStyle=cols[i%4];g.fillRect(x+px,y,ww,h);g.fillStyle='#3a2412';g.fillRect(x+px,y,1,h);g.fillStyle='#8a5c36';g.fillRect(x+px+1,y,1,h);
  for(let k=0;k<h/5;k++){const gx=x+px+3+((hash(i,k)*(ww-6))|0),gy=y+((hash(k,i*3)*h)|0),gl=3+((hash(i+9,k)*9)|0);g.fillStyle=hash(k,i)<.5?'#5a3a22':'#7e5532';g.fillRect(gx,gy,1,gl)}
  const ky=y+8+((hash(i,5)*(h-16))|0);if(hash(i,7)<.55){g.fillStyle='#3a2210';g.fillRect(x+px+8,ky,4,3);g.fillStyle='#5a361e';g.fillRect(x+px+9,ky-1,2,5)}
  for(const ny of[y+4,y+h-6]){g.fillStyle='#1c1410';g.fillRect(x+px+ww/2-1,ny,3,3);g.fillStyle='#98a8b8';g.fillRect(x+px+ww/2-1,ny,2,2)}}}
function rivet(g,x,y){if(THM.id)return;g.fillStyle='#1c1410';g.fillRect(x,y,3,3);g.fillStyle='#98a8b8';g.fillRect(x,y,2,2)}
// ---------- 정적 셸(1회 굽기) ----------
let shellBg;
function bakeShell(){const on0=THM.on;THM.on=true;shellBg=document.createElement('canvas');shellBg.width=VW;shellBg.height=VH;const g=shellBg.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#233238';g.fillRect(0,0,VW,VH);
 if(!THM.id)for(let y=0;y<VH;y+=2)for(let x=(y%4?2:0);x<VW;x+=4){g.fillStyle='#27383f';g.fillRect(x,y,1,1)}
 g.fillStyle='#11181c';g.fillRect(0,0,VW,2);g.fillRect(0,VH-2,VW,2);g.fillRect(0,0,2,VH);g.fillRect(VW-2,0,2,VH);g.fillStyle='#3b5058';g.fillRect(2,2,VW-4,1);
 bev(g,6,4,788,22,'#2a3b42','#47606a','#192428','#11181c');
 for(const sx of[156,420,610]){g.fillStyle='#172024';g.fillRect(sx,6,2,18);g.fillStyle='#47606a';g.fillRect(sx+2,6,1,18)}
 for(const[x,y]of[[9,7],[784,7],[9,20],[784,20]])rivet(g,x,y);
 // 트레이
 bev(g,6,30,146,416,'#5c3c24','#855836','#382212','#140e0a');
 bev(g,10,34,138,15,'#482d1a','#70482b','#2b1a0e','#140e0a');for(const[x,y]of[[13,38],[142,38]])rivet(g,x,y);
 PIX.drawText(g,'주사위 판',79,39,'#f4e6cc','#1c120a','center',1);
 bev(g,10,52,138,246,'#6b462a','#8c5e3a','#422916','#1c120a');wood(g,12,54,134,242);
 bev(g,12,54,134,128,'#1c3a28','#2c5a3c','#0c1c14','#120c06');g.fillStyle='#2e5e3c';g.fillRect(14,56,130,124);
 if(!THM.id)for(let i=0;i<520;i++){g.fillStyle=hash(i,4)<.5?'#356a46':'#27533a';g.fillRect(14+((hash(i,5)*130)|0),56+((hash(i,6)*124)|0),1,1)}
 for(const[x,y]of[[15,57],[141,57],[15,175],[141,175]])rivet(g,x,y);
 bev(g,14,184,130,38,'#2a1a10','#4a3220','#140c06','#0c0804');
 bev(g,10,302,138,70,'#1c262b','#47606a','#11181c','#0c1014');
 bev(g,10,376,138,66,'#d8c5a3','#efe3cb','#9e8866','#1c120a');
 // 전장 프레임
 bev(g,158,30,606,380,'#d6be96','#efe0c2','#8f7450','#18120c');bev(g,161,43,600,362,'#b89b72','#7a6040','#e6d3b0','#241a10');
 if(!THM.id)for(let i=0;i<520;i++){g.fillStyle=hash(i,1)<.5?'#a88c62':'#c8ac80';g.fillRect(163+((hash(i,2)*596)|0),45+((hash(i,3)*358)|0),1,1)}
 if(!THM.id)for(const[x,y]of[[161,43],[753,43],[161,397],[753,397]]){g.fillStyle='#18120c';g.fillRect(x,y,8,8);g.fillStyle='#d6be96';g.fillRect(x+1,y+1,6,6);g.fillStyle='#8f7450';g.fillRect(x+3,y+3,2,2)}
 g.fillStyle='#1c120a';g.fillRect(FX-1,FY-1,W+2,H+2);
 if(!THM.id){bev(g,CX-88,34,8,14,'#b89a6e','#dec498','#785e3c','#1c120a');bev(g,CX+80,34,8,14,'#b89a6e','#dec498','#785e3c','#1c120a')}bev(g,CX-82,31,164,18,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 bev(g,158,414,606,30,'#5c3c24','#855836','#382212','#140e0a');
 if(!THM.id)bev(g,764,60,6,124,'#382212','#5c3c24','#140e0a','#140e0a');THM.on=on0}
// ---------- 입력 ----------
const hits=[];let hov=null;
const hit=(x,y,w,h,fn,id)=>{if(MOB&&!(id&&(id=='ground'||id.startsWith('sq')))){const ck=(parseFloat(screen.style.width)||VW)/CVW*(PORT&&x<152?2:1),mn=Math.min(34,44/ck);if(h<mn){y-=(mn-h)/2;h=mn}if(w<mn){x-=(mn-w)/2;w=mn}}hits.push({x,y,w,h,fn,id})};
const inR=(h,x,y)=>x>=h.x&&y>=h.y&&x<h.x+h.w&&y<h.y+h.h;
const ui={tab:null,modal:null};
function renderUI(){rebuildPV()}
function musScene(){
 if(ui.siege)return[ui.siege.phase=='battle'?(ui.siege.w>=3?'charge':'advance'):ui.siege.phase=='end'?(ui.siege.win?'victory':'strings'):'tactical',1];
 if(ui.modal&&ui.modal.kind=='lose')return['strings',1];
 if((ui.modal&&ui.modal.kind=='win')||ui.chest||ui.relic)return['victory',1];
 if(banner&&banner.hold)return['strings',1];
 const duck=seq&&(seq.phase=='hero'||seq.phase=='pick'||seq.phase=='sil')?.3:1;
 if((phase=='battle'||phase=='end')&&!ui.modal){const i=endless?(endless.w%5==0?10:12):save.stage;return[i==STAGES.length-1?'boss':BOSS.includes(i)?'charge':i>=11?'march':'advance',duck]}
 return['tactical',duck]}
function openModal(lines,btn,cb,kind,btn2,cb2,btn3,cb3){ui.modal={lines,btn,cb,kind,btn2,cb2,btn3,cb3,t:0}}
const spinning=()=>reels.some(r=>r.sp);
const idle=()=>phase=='prep'&&!seq&&!spinning()&&rd.idx==0;
const freeDice=()=>{let n=0;for(let i=0;i<st.d;i++)if(rd.hold[i])n++;return n};
const canRoll=()=>phase=='prep'&&mode=='roll'&&!seq&&rollsLeft>0&&!spinning()&&rd.stage=='throw';
// 필살: 3스테이지부터, 아군에 장수가 있을 때만 사용 가능(무제한 모드는 장수가 있으면 가능)
function cmdOK(){return (endless||save.stage>=2)&&squads.some(q=>q.side=='p'&&q.hero)}
function skipRoll(){if(mode=='roll'&&idle())goPlace()}
// 모두 던지기: 남은 라운드를 주사위 전부 동시에 던져 자동 확정(다시 던지기 없음). 장수 컷신은 그대로 재생.
let autoRoll=false,autoT=0;
const autoOK=()=>!!(endless||save.gdSkip||save.stage>=1||(save.tutP|0)>=2);
const canAuto=()=>autoOK()&&phase=='prep'&&mode=='roll'&&!seq&&rd.stage=='throw'&&rd.idx==0&&rollsLeft>0&&!spinning()&&!(banner&&banner.hold)&&!ui.modal&&!ui.lobby;
function autoStart(){if(autoRoll){autoRoll=false;sfx('tick',2);return}if(!canAuto())return;if(deferBanner){deferBanner=null;ui.tab=null}autoRoll=true;autoT=0;lastLog='모두 던지기: 남은 횟수를 자동으로 던져요.\n(다시 던지기는 쓰지 않아요)';sfx('pop')}
function autoTick(dt){if(!autoRoll)return;if(phase!='prep'||mode!='roll'||ui.modal||ui.lobby||ui.help){autoRoll=false;return}
 if(seq||spinning()||(banner&&banner.hold)||ui.chest||ui.relic)return;
 if(rd.stage=='hold'){confirmRoll();return}
 if(rd.stage=='throw'&&rd.idx==0&&rollsLeft>0){autoT-=dt;if(autoT<=0){autoT=.35;ac();for(let i=0;i<st.d;i++)throwDie(i,false)}}
 else if(rollsLeft<=0)autoRoll=false}
const upCost=(k,f)=>1+(save.up.atk[f]>>2),UPMAX=10;
const runIdle=()=>!endless&&phase=='prep'&&save.stage==save.runStart&&rollsLeft==st.r&&army.every(a=>a.hero&&a.hero.guest)&&!seq;
let deferBanner=null;
function reprep(){startStage();deferBanner=banner;banner=null}
function openPrep(){if(!endless&&save.merit>0&&runIdle()){deferBanner=banner;banner=null;ui.tab='SHOP';ui.prep=true;coachOpen();lastLog='정비: 공훈으로 강화·주사위·던지기를 고른 뒤 원정 시작을 누르세요.'}}
function newRun(){startStage();openPrep()}
const DICEC=[3,8],RP={C:2,R:5,L:10};
function buyDice(){if(save.dice>=3)return;if(!runIdle()){sfx('tick',2);lastLog='주사위 구매는 원정을 시작하기 전에만 할 수 있습니다.';renderUI();return}const c=DICEC[save.dice-1];if(save.merit<c){sfx('tick',2);lastLog='공훈이 부족합니다. 보스를 격파하면 공훈을 얻습니다.';renderUI();return}save.merit-=c;save.dice++;persist();sfx('reveal');reprep();lastLog='주사위가 '+save.dice+'개가 되었습니다!';renderUI()}
const RCOST=[4,8,14,22],RRCOST=[6,12];
function buyReroll(){const n=save.rr||0;if(n>=RRCOST.length)return;if(!runIdle()){sfx('tick',2);lastLog='다시 던지기는 원정을 시작하기 전에만 늘릴 수 있습니다.';renderUI();return}const c=RRCOST[n];if(save.merit<c){sfx('tick',2);lastLog='공훈이 부족합니다.';renderUI();return}save.merit-=c;save.rr=n+1;persist();sfx('pop');lastLog='다시 던지기 +1회 (스테이지당 '+(1+save.rr)+'회, 주사위 2개 이상일 때)';reprep();renderUI()}
function buyRounds(){const rn=save.rnd||0;if(rn>=RCOST.length)return;if(!runIdle()){sfx('tick',2);lastLog='던지는 횟수는 원정을 시작하기 전에만 늘릴 수 있습니다.';renderUI();return}const c=RCOST[rn];if(save.merit<c){sfx('tick',2);lastLog='공훈이 부족합니다.';renderUI();return}save.merit-=c;save.rnd=rn+1;persist();sfx('reveal');reprep();lastLog='던지는 횟수가 '+(RBASE+save.rnd)+'회가 되었습니다!';renderUI()}
function buyRelic(r){if(save.relics.includes(r.id))return;if(!runIdle()){sfx('tick',2);lastLog='보물 구매는 원정을 시작하기 전에만 할 수 있습니다.';renderUI();return}const c=RP[r.g];if(save.merit<c){sfx('tick',2);lastLog='공훈이 부족합니다.';renderUI();return}save.merit-=c;unlockRelic(r.id);persist();sfx('reveal');lastLog=r.n+' 구매!'+(save.equip.includes(r.id)?' 자동 장착':' 슬롯이 가득 차 장착은 직접 하세요.');renderUI()}
function upgrade(k,f){const lv=save.up.atk[f],c=upCost(k,f);if(lv>=UPMAX){return}if(!runIdle()){sfx('tick',2);lastLog='강화는 원정을 시작하기 전에만 할 수 있습니다.';renderUI();return}if(save.merit<c){sfx('tick',2);return}save.merit-=c;const e0=evoOf(f);save.up.atk[f]++;save.up.hp[f]++;save.up.def[f]++;promoPush(f,e0,evoOf(f));persist();sfx('pop')}
function pickStage(i){if(seq||spinning()||!runIdle()||!(i==0||i<=save.unlock&&BOSS.includes(i-1))){sfx('tick',2);return}save.stage=save.runStart=i;persist();ui.tab=null;startStage()}
// ----- 진형 수정(편집): 배치 구역 안에서 드래그/탭으로 자유 배치 -----
const editing=()=>mode=='edit'&&phase=='prep'&&!seq&&!ui.modal;
const skInfo=b=>{if(b.hero)return b.hero.name+' ('+b.hero.tier+'급 장수)\n'+b.hero.desc;const t=evoOf(b.f),m=b.tier||0,L=[tnm(b.f,t)+' - 승급 '+t+'/3 (강화 Lv 3/6/9에 승급) · 숙련 ★'+m+'/3 (같은 부대를 합치면 숙련 상승)'];for(let i=0;i<3;i++)L.push((t>i?'[X] ':'[ ] ')+SKN[b.f][i]+(t>i?': '+SKD[b.f][i]:'  [강화 Lv '+EVL[i]+']'));return L.join('\n')};
function tapEnt(b){if(!editing())return false;
 if(!selE){selE=b;sfx('pop');lastLog=skInfo(b);renderUI();return true}
 if(selE===b){selE=null;return true}
 const a=selE;if(canAbsorb(a,b)){uPush();absorb(a,b);selE=null;return true}
 [a.x,b.x]=[b.x,a.x];[a.y,b.y]=[b.y,a.y];selE=null;sfx('pop');renderUI();return true}
function tapGround(x,y){if(!editing()||!selE)return false;
 const[fx,fy]=IP(x-FX,y-FY),p=freeSpot(fx,fy,selE);selE.x=p[0];selE.y=p[1];selE=null;sfx('pop');renderUI();return true}
function onPress(x,y){ac();
 if(ui.duel){for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(/^(du|cx)/.test(h.id||'')&&inR(h,x,y)){h.fn();return}}return}
 if(ui.conf||ui.set){const re=ui.set?/^st/:/^cf/;for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(re.test(h.id||'')&&inR(h,x,y)){h.fn();return}}return}
 if(ui.help){if(seq&&seq.hp){if(seq.phase=='hero'||seq.phase=='pick'||seq.phase=='sil')csSkip(seq);return}for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(/^hp/.test(h.id||'')&&inR(h,x,y)){h.fn();return}}return}
 if(ui.lobby){for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(/^lb/.test(h.id||'')&&inR(h,x,y)){h.fn();return}}return}
 if(ui.modal){for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(/^modal[23]?$/.test(h.id||'')&&inR(h,x,y)){h.fn();return}}return}
 if(seq&&seq.phase=='hero'&&seq.pt>.8){seq.pt=99;return}
 for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(inR(h,x,y)){if(/^(rl\d+|sy\d+|dh)$/.test(h.id||'')){relPress={h,t:performance.now()};return}if(h.fn(x,y)!==false)return}}
 if(selE)selE=null;else if(ui.tab)ui.tab=null}
const ovlOn=()=>!!(ui.siege||ui.promo||ui.modal||ui.relic||ui.chest||ui.lobby||ui.duel||ui.help||ui.coach||ui.set||ui.conf);
function pos(e){const r=screen.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*CVW,y=(e.clientY-r.top)/r.height*CVH;
 if(!OFF||ovlOn())return[x,y];
 if(drag){const g=REGZ||REG[0];return[g.sx+(x-g.dx)/g.k,g.sy+(y-g.dy)/(g.ky||g.k)]}
 for(const g of REG)if(x>=g.dx&&y>=g.dy&&x<g.dx+g.dw&&y<g.dy+g.dh)return[g.sx+(x-g.dx)/g.k,g.sy+(y-g.dy)/(g.ky||g.k)];
 return[x+2000,y+2000]}
const hitN=(x,y,w,h,fn,id)=>hit(x+2000,y+2000,w,h,fn,id);
const topHit=(x,y)=>{for(let i=hits.length-1;i>=0;i--)if(inR(hits[i],x,y))return hits[i];return null};
let drag=null,relPress=null,synTip=-1;
screen.addEventListener('pointerdown',e=>{const[x,y]=pos(e);ac();mobStart();if(ui.siege){sgPtr('d',x,y);try{screen.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();return}if(ui.promo){promoTap();e.preventDefault();return}if(ui.coach){coachTap(x,y);e.preventDefault();return}if(ui.lobby||ui.modal||ui.duel||ui.help||ui.set||ui.conf){onPress(x,y);e.preventDefault();return}if(banner&&banner.hold){if(banner.t>.25){banner=null;sfx('tick',6)}e.preventDefault();return}if(seq&&(seq.phase=='hero'||seq.phase=='pick'||seq.phase=='sil')){csSkip(seq);return}
 if(editing()){const h=topHit(x,y);if(h&&h.id&&h.id.startsWith('sq')){const q=pv.find(s=>'sq'+s.id==h.id);if(q){const[fx,fy]=IP(x-FX,y-FY);drag={ent:q.ent,x0:x,y0:y,moved:false,ox:q.ent.x-fx,oy:q.ent.y-fy};try{screen.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();return}}}
 onPress(x,y);e.preventDefault()});
screen.addEventListener('pointermove',e=>{const[x,y]=pos(e);if(ui.siege){sgPtr('m',x,y);return}
 if(drag){if(!drag.moved&&Math.hypot(x-drag.x0,y-drag.y0)<5)return;if(!drag.moved)drag.snap=army.map(e=>({e,x:e.x,y:e.y,tier:e.tier||0}));drag.moved=true;selE=drag.ent;const[fx,fy]=IP(x-FX,y-FY),p=zc(fx+drag.ox,fy+drag.oy);drag.ent.x=p[0];drag.ent.y=p[1];renderUI();return}
 let o=null;for(let i=hits.length-1;i>=0;i--){if(inR(hits[i],x,y)){o=hits[i];break}}hov=o?o.id:null;screen.style.cursor=o&&o.id!='ground'?(o.id&&o.id.startsWith('sq')?'grab':'pointer'):'default'});
function endDrag(){if(!drag)return;const d=drag;drag=null;if(!d.moved){tapEnt(d.ent);return}
 const tg=army.find(o=>canAbsorb(d.ent,o)&&Math.hypot(o.x-d.ent.x,o.y-d.ent.y)<26);if(tg){if(d.snap)uHist.push(d.snap);absorb(d.ent,tg);selE=null;return}
 const same=army.find(o=>o!==d.ent&&!o.hero&&!d.ent.hero&&o.f==d.ent.f&&Math.hypot(o.x-d.ent.x,o.y-d.ent.y)<26);if(same){lastLog='같은 병사·같은 단계끼리만 합칠 수 있습니다.';}
 const p=freeSpot(d.ent.x,d.ent.y,d.ent);d.ent.x=p[0];d.ent.y=p[1];if(d.snap){uHist.push(d.snap);if(uHist.length>30)uHist.shift()}selE=null;sfx('pop');renderUI()}
let mobInit=false;function mobStart(){if(mobInit||!MOB)return;mobInit=true;try{const de=document.documentElement;if(de.requestFullscreen&&!matchMedia('(display-mode: standalone)').matches)de.requestFullscreen({navigationUI:'hide'}).then(()=>{try{if(!PORT&&screen_.orientation)screen_.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}}
const screen_=window.screen;addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mobInit){try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}}});
screen.addEventListener('pointerup',e=>{if(relPress){const r=relPress;relPress=null;if(performance.now()-r.t<420)r.h.fn()}});screen.addEventListener('pointerup',endDrag);screen.addEventListener('pointerup',e=>{if(ui.siege){const[x,y]=pos(e);sgPtr('u',x,y)}});screen.addEventListener('pointercancel',()=>{drag=null});
// ---------- 부품 ----------
function btn(x,y,w,h,label,fill,hi,lo,on,fn,id,sub,sc){sc=sc||1;bev(ctx,x,y,w,h,on?fill:'#4d3a34',on?hi:'#665048',on?lo:'#2e221e','#180c08');
 if(sub){tx(label,x+w/2,y+h/2-8,on?'#fff4d8':'#a89088','center',1);tx(sub,x+w/2,y+h/2+2,on?'#fff4d8':'#a89088','center',1)}else tx(label,x+w/2,y+h/2-3*sc-(sc>1?1:0),on?'#fff4d8':'#a89088','center',sc);
 if(hov==id&&on){ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x+1,y+1,w-2,h-2)}
 hit(x,y,w,h,()=>{if(on)fn();return true},id)}
function pips(v,x,y,w,h,mw,mh){const fx=a=>x+Math.round((w-mw)*a),fy=b=>y+Math.round((h-mh)*b);
 switch(v){case 1:return[[fx(.5),fy(.5)]];case 2:return[[fx(.2),fy(.2)],[fx(.8),fy(.8)]];case 3:return[[fx(.1),fy(.1)],[fx(.5),fy(.5)],[fx(.9),fy(.9)]];
  case 4:return[[fx(.08),fy(.08)],[fx(.92),fy(.08)],[fx(.08),fy(.92)],[fx(.92),fy(.92)]];case 5:return[[fx(.08),fy(.08)],[fx(.92),fy(.08)],[fx(.5),fy(.5)],[fx(.08),fy(.92)],[fx(.92),fy(.92)]];
  default:return[[fx(.08),fy(.04)],[fx(.92),fy(.04)],[fx(.08),fy(.5)],[fx(.92),fy(.5)],[fx(.08),fy(.96)],[fx(.92),fy(.96)]]}}
// 주사위 눈 아이콘 = 병사 치비 스프라이트(여백 잘라냄)
const ICON={};
function buildIcons(){for(let f=1;f<=6;f++){const S=SP[f],fr=S.a.idle[0],c=document.createElement('canvas');c.width=fr[2];c.height=fr[3];const g=c.getContext('2d');g.drawImage(S.v.p,fr[0],fr[1],fr[2],fr[3],0,0,fr[2],fr[3]);
  const d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);ICON[f]=o}}
const ICT={};
function iconT(t,f){const k=t*10+f;if(ICT[k])return ICT[k];const S=spTier(t)[f],fr=S.a.idle[0],c=document.createElement('canvas');c.width=fr[2];c.height=fr[3];const g=c.getContext('2d');g.drawImage(S.v.p,fr[0],fr[1],fr[2],fr[3],0,0,fr[2],fr[3]);
 const d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return ICT[k]=o}
const TPIP=['#000','#c89050','#e08a40','#d8e4f4'];
let popXT={id:null,t:0};
function xHintOn(){const u=save.ux;return !!(ui.tab&&!ui.prep&&u&&!save.gdSkip&&!endless&&!(u.xd&&u.xd[ui.tab])&&popXT.id==ui.tab&&performance.now()-popXT.t>2200&&!ui.modal)}
function pips(x,y,t){for(let i=0;i<t;i++){ctx.fillStyle='#000';ctx.fillRect(x+i*5,y,5,5);ctx.fillStyle=TPIP[t];ctx.fillRect(x+i*5+1,y+1,3,3);ctx.fillStyle='#fff8';ctx.fillRect(x+i*5+1,y+1,3,1)}}
const TCOL={1:'#c8643c',2:'#8a62c8',3:'#c84a4a',4:'#3c9460',5:'#3c80c8',6:'#c89a34'};
const TLT={1:'#f6dcc8',2:'#e4d8f4',3:'#f6d2d2',4:'#d4ecdf',5:'#d4e4f6',6:'#f6eac6'};
const TDK={1:'#e6bea4',2:'#cbbce6',3:'#e6b4b4',4:'#b6d6c4',5:'#b6cde8',6:'#e6d29e'};
function iconPlan(v,x,y,w,h,small){ // 아이콘 배치 {sp,mw,mh,pos}
 const sp=small?PS[v==1?'horseLarge':'w'+v]:ICON[v],iw=sp.width,ih=sp.height;
 if(v==1){const s=Math.max(1,Math.floor(Math.min(w/iw,h/ih,4)));return{sp,mw:iw*s,mh:ih*s,pos:[[x+((w-iw*s)>>1),y+((h-ih*s)>>1)]]}}
 if(!small&&v>=5){for(const s of[3,2,1]){const mw=iw*s,mh=ih*s;if(s==1||(3*mw+6<=w&&2*mh+4<=h)){const p=[],rows=[3,v-3];rows.forEach((n,ri)=>{const tw=n*mw+(n-1)*3,ry=y+((h-(2*mh+3))>>1)+ri*(mh+3);for(let i=0;i<n;i++)p.push([x+((w-tw)>>1)+i*(mw+3),ry])});return{sp,mw,mh,pos:p}}}}
 const side=Math.min(w,h),bx=x+((w-side)>>1),by=y+((h-side)>>1);
 for(const s of[4,3,2,1]){const mw=iw*s,mh=ih*s,p=pips(v,bx,by,side,side,mw,mh);let ok=true;for(let i=0;i<p.length&&ok;i++)for(let j=i+1;j<p.length;j++)if(Math.abs(p[i][0]-p[j][0])<mw+1&&Math.abs(p[i][1]-p[j][1])<mh+1){ok=false;break}
  if(ok||s==1)return{sp,mw,mh,pos:p}}}
// ---------- 주사위(3D 큐브) ----------
const texC={};
function pdisc(g,cx,cy,r,rim,main,hi,lo){for(let dy=-r;dy<=r;dy++){const hw=Math.round(Math.sqrt(r*r-dy*dy+r*.35));g.fillStyle=rim;g.fillRect(cx-hw,cy+dy,hw*2+1,1)}
 const r2=r-1;for(let dy=-r2;dy<=r2;dy++){const hw=Math.round(Math.sqrt(r2*r2-dy*dy+r2*.35));g.fillStyle=main;g.fillRect(cx-hw,cy+dy,hw*2+1,1);if(dy>r2*.35){g.fillStyle=lo;g.fillRect(cx-hw+1,cy+dy,hw*2-1,1)}}
 g.fillStyle=hi;g.fillRect(cx-r2+2,cy-r2+1,Math.max(1,r>>1),1);g.fillRect(cx-r2+1,cy-r2+2,1,Math.max(1,r>>1))}
const dieTex=THM.raw(function dieTex(v,S){const key=v+'_'+S;if(texC[key])return texC[key];const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},O='#2a1a0e',cr=Math.max(2,Math.round(S/22));
 R(cr,0,S-2*cr,S,O);R(0,cr,S,S-2*cr,O);R(1,1,S-2,S-2,O);
 R(cr,1,S-2*cr,S-2,'#f4ead2');R(1,cr,S-2,S-2*cr,'#f4ead2');R(2,2,S-4,S-4,'#f4ead2');
 R(cr,1,S-2*cr,1,'#fffdf2');R(1,cr,1,S-2*cr,'#fffdf2');R(cr+1,2,S-2*cr-2,1,'#fffae8');
 R(cr,S-3,S-2*cr,2,'#cdb98c');R(S-3,cr,2,S-2*cr,'#cdb98c');R(cr+1,S-2,S-2*cr-2,1,'#a8946a');R(S-2,cr+1,1,S-2*cr-2,'#a8946a');
 const b=Math.max(3,Math.round(S/12));R(b,b,S-2*b-1,S-2*b-1,'#f9f1de');R(b,b,S-2*b-1,1,'#fffdf4');R(b,b,1,S-2*b-1,'#fffdf4');R(b,S-b-2,S-2*b-1,1,'#e2d4b0');R(S-b-2,b,1,S-2*b-1,'#e2d4b0');
 for(let i=cr+2;i<S-cr-2;i+=2){R(i,S-4,1,1,'#bfa97c');R(S-4,i,1,1,'#bfa97c')}
 const m=Math.round(S*.26),cx=S>>1,hi=S-m-1,pr=Math.max(3,Math.round(S/9)),P=pips(v,0,0,S-1,S-1,0);
 const pos=v==1?[[cx,cx]]:v==2?[[m,m],[hi,hi]]:v==3?[[m,m],[cx,cx],[hi,hi]]:v==4?[[m,m],[hi,m],[m,hi],[hi,hi]]:v==5?[[m,m],[hi,m],[cx,cx],[m,hi],[hi,hi]]:[[m,m],[hi,m],[m,cx],[hi,cx],[m,hi],[hi,hi]];
 const col=TCOL[v],dk={1:'#6a2c14',2:'#44286c',3:'#701c1c',4:'#144a2c',5:'#143c6c',6:'#6c4a0c'}[v];
 for(const[px,py]of pos)pdisc(g,px,py,v==1?Math.round(pr*1.6):pr,dk,col,'#fff',dk);
 return texC[key]=c});
const FACEN={},FACEU={},FACEV={};for(const v in FROT){const R=FROT[v];FACEN[v]=[R[6],R[7],R[8]];FACEU[v]=[R[0],R[1],R[2]];FACEV[v]=[R[3],R[4],R[5]]}
const mv3=(M,p)=>[M[0]*p[0]+M[1]*p[1]+M[2]*p[2],M[3]*p[0]+M[4]*p[1]+M[5]*p[2],M[6]*p[0]+M[7]*p[1]+M[8]*p[2]];
const drawCube=THM.raw(function drawCube(dx){const S=dx.sz,h=S/2*(1+dx.z/220),cx=Math.round(dx.x),cy=Math.round(dx.y-dx.z*.55),Rc=M3.mul(M3.rx(dx.tilt||0),dx.R),list=[];
 for(let v=1;v<=6;v++){const w=mv3(Rc,FACEN[v]);if(w[2]>.02)list.push([w[2],v,w])}
 list.sort((a,b)=>a[0]-b[0]);
 for(const[,v,w]of list){const U=mv3(Rc,FACEU[v]).map(k=>k*h),V=mv3(Rc,FACEV[v]).map(k=>k*h),Cx=w[0]*h,Cy=w[1]*h,tex=dieTex(v,S);
  ctx.save();ctx.setTransform(SC*U[0]*2/S,SC*U[1]*2/S,SC*V[0]*2/S,SC*V[1]*2/S,SC*(cx+Cx-U[0]-V[0]),SC*(cy+Cy-U[1]-V[1]));ctx.drawImage(tex,0,0);ctx.restore();
  const sh=Math.max(0,.55-w[2]*.55);if(sh>.02){ctx.fillStyle='rgba(10,5,0,'+sh.toFixed(2)+')';ctx.beginPath();ctx.moveTo(cx+Cx-U[0]-V[0],cy+Cy-U[1]-V[1]);ctx.lineTo(cx+Cx+U[0]-V[0],cy+Cy+U[1]-V[1]);ctx.lineTo(cx+Cx+U[0]+V[0],cy+Cy+U[1]+V[1]);ctx.lineTo(cx+Cx-U[0]+V[0],cy+Cy-U[1]+V[1]);ctx.fill()}}});
function drawFloor(t){const d=st.d,sl=SLOTS[d],S=DSZ[d],ox=tshk>.3?Math.round((Math.random()-.5)*tshk):0,oy=tshk>.3?Math.round((Math.random()-.5)*tshk):0;tshk*=.85;
 ctx.save();ctx.beginPath();ctx.rect(12,52,134,132);ctx.clip();ctx.translate(ox,oy);
 for(let i=0;i<d;i++){const r=reels[i],[x,y]=sl[i];
  if(!r.sp&&!r.val){ctx.fillStyle='#3e7650';const q=S>>1;for(let k=0;k<S;k+=4){ctx.fillRect(x-q+k,y-q,2,1);ctx.fillRect(x-q+k,y+q-1,2,1);ctx.fillRect(x-q,y-q+k,1,2);ctx.fillRect(x+q-1,y-q+k,1,2)}tx('?',x,y-5,'#4c8a60','center',3,0);continue}
  const dx=r.dx;if(!dx)continue;
  const k=Math.max(0,1-dx.z/90),sw=Math.round(S*.46*(1-dx.z/260));ctx.fillStyle='rgba(0,0,0,'+(.34*k).toFixed(2)+')';const sy=Math.round(dx.y+S*.34);ctx.fillRect(Math.round(dx.x)-sw+3,sy,sw*2-4,3);ctx.fillRect(Math.round(dx.x)-sw+1,sy+1,sw*2,2);
  if(!r.sp&&r.val){const q=S>>1;ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(Math.round(dx.x)-q+2,Math.round(dx.y)-q+3,S,S);ctx.drawImage(dieTex(r.val,S),Math.round(dx.x)-q,Math.round(dx.y)-q);
   if(rd.stage=='hold'){const h=rd.hold[i];ctx.strokeStyle=h?'#ffd040':'rgba(255,255,255,.35)';ctx.lineWidth=h?3:1;ctx.strokeRect(Math.round(dx.x)-q-2,Math.round(dx.y)-q-2,S+4,S+4);hit(Math.round(dx.x)-q-4,Math.round(dx.y)-q-4,S+8,S+8,()=>{toggleHold(i);return true},'hd'+i);
    if(h){ctx.fillStyle='#000';ctx.fillRect(Math.round(dx.x)-33,Math.round(dx.y)-q-1,66,12);ctx.fillStyle='#ffd040';ctx.fillRect(Math.round(dx.x)-32,Math.round(dx.y)-q,64,10);tx('다시 던지기',Math.round(dx.x),Math.round(dx.y)-q-2,'#3b2414','center',1,0)}}
   {const cv=reels.slice(0,d).filter(z=>!z.sp&&z.val&&z.val==r.val).length;if(cv>=2){const X=Math.round(dx.x),Y=Math.round(dx.y),pu=.5+.5*Math.sin(t*7);ctx.save();
     if(cv>=3&&d>=3){const gr=ctx.createLinearGradient(X-q,Y-q,X+q,Y+q);for(let k=0;k<=6;k++)gr.addColorStop(k/6,'hsl('+Math.round((k*60+t*320)%360)+',100%,62%)');ctx.shadowColor='hsl('+Math.round((t*320)%360)+',100%,60%)';ctx.shadowBlur=16;ctx.strokeStyle=gr;ctx.lineWidth=4;ctx.strokeRect(X-q-3,Y-q-3,S+6,S+6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.fillStyle='hsla('+Math.round((t*200+i*80)%360)+',100%,60%,'+(.14+.1*pu).toFixed(2)+')';ctx.fillRect(X-q,Y-q,S,S);
      for(let k=0;k<7;k++){const a=t*2.2+k*0.9+i,rr=q*1.18+Math.sin(t*5+k)*3,sx=X+Math.cos(a)*rr,sy=Y+Math.sin(a)*rr,tw=.5+.5*Math.sin(t*10+k*2);ctx.fillStyle='hsla('+Math.round((k*50+t*300)%360)+',100%,75%,'+tw.toFixed(2)+')';ctx.fillRect(Math.round(sx)-1,Math.round(sy)-3,2,6);ctx.fillRect(Math.round(sx)-3,Math.round(sy)-1,6,2)}}
     else{ctx.shadowColor='#fff';ctx.shadowBlur=12+8*pu;ctx.strokeStyle='rgba(255,255,255,'+(.75+.25*pu).toFixed(2)+')';ctx.lineWidth=3;ctx.strokeRect(X-q-3,Y-q-3,S+6,S+6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,'+(.1+.1*pu).toFixed(2)+')';ctx.fillRect(X-q,Y-q,S,S)}
     ctx.restore()}}
   if(r.glow>0){const gl=Math.min(1,r.glow);ctx.strokeStyle='rgba(255,220,80,'+((.55+.45*Math.sin(t*12))*gl).toFixed(2)+')';ctx.lineWidth=2;ctx.strokeRect(Math.round(dx.x)-q-1,Math.round(dx.y)-q-1,S+2,S+2)}}
  else drawCube(dx)}
 if(reels.some(r=>r.sp&&r.sp.ph=='teeter')){ctx.strokeStyle='rgba(255,70,50,'+(.45+.45*Math.sin(t*14)).toFixed(2)+')';ctx.lineWidth=2;ctx.strokeRect(15,57,128,122)}
 {const ts=trayStatus();if(ts){const w=Math.min(126,PIX.width(ts[0],1)+12);ctx.fillStyle='rgba(10,6,4,.62)';ctx.fillRect(79-w/2,57,w,14);tx(ts[0],79,60,ts[1],'center',1,0)}}
 ctx.restore();
 // 결과 칸: 나온 병사 도트 + 기수
 const cw=Math.floor(130/Math.max(d,1));
 for(let i=0;i<d;i++){const r=reels[i],x0=14+i*cw,ic=r.val&&!r.sp?ICON[r.val]:null;
  if(i>0){ctx.fillStyle='#4a3220';ctx.fillRect(x0,186,1,34)}
  if(rd.stage=='hold'){hit(x0,186,cw,34,()=>{toggleHold(i);return true},'hs'+i);if(rd.hold[i]){ctx.fillStyle='rgba(255,208,64,.25)';ctx.fillRect(x0+1,186,cw-1,34);ctx.strokeStyle='#ffd040';ctx.lineWidth=1;ctx.strokeRect(x0+1.5,186.5,cw-2,33)}}
  if(!ic){tx('-',x0+cw/2,198,'#5a4430','center',2,0);continue}
  if(d>=3){const iw=ic.width,ih=ic.height,xs='x'+r.val,gw=iw+4+PIX.width(xs,1),gx=Math.round(x0+(cw-gw)/2);ctx.drawImage(ic,gx,Math.round(199-ih/2),iw,ih);tx(xs,gx+iw+4,194,'#f8e688','left',1,0);tx(TYPES[r.val].n,x0+cw/2,208,'#ffffff','center',1,0);continue}
  const s2=Math.max(1,Math.min(Math.floor(34/ic.height),Math.floor((cw-30)/ic.width)||1,3));const iw=ic.width*s2,ih=ic.height*s2;
  const xs='x'+r.val,nm=TYPES[r.val].n,gw=iw+4+Math.max(PIX.width(xs,2),PIX.width(nm,1)),gx=Math.round(x0+(cw-gw)/2);
  ctx.drawImage(ic,gx,Math.round(203-ih/2),iw,ih);
  tx(xs,gx+iw+4,196,'#f8e688','left',2,0);tx(nm,gx+iw+4,211,'#ffffff','left',1,0)}}
function drawTParts(dt){for(let i=tparts.length-1;i>=0;i--){const p=tparts[i];p.life-=dt;if(p.life<=0){tparts.splice(i,1);continue}
  ctx.save();ctx.beginPath();ctx.rect(12,52,134,132);ctx.clip();
  if(p.ring){p.r+=p.dr*dt;ctx.globalAlpha=p.life/p.max*.6;ctx.strokeStyle='#e8e0b8';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.45,0,0,7);ctx.stroke()}
  else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;ctx.globalAlpha=p.life/p.max;ctx.fillStyle=p.col;ctx.fillRect(p.x|0,p.y|0,2,2)}ctx.restore()}ctx.globalAlpha=1}
// ---------- 상단 바 ----------
function nextBossTxt(){const nb=BOSS.find(b=>b>=save.stage);if(nb===undefined)return'마지막';const d=nb-save.stage;return d==0?'보스전':'보스까지 '+d}
function drawTop(){
 if(SPC&&SPC.k=='merit')spotBox(8,4,108,24);
 hit(8,4,108,24,()=>{meritSeen();return true},'meritHud');
 ctx.drawImage(PS.coin,14,10);tx('공훈',30,12,'#ffd040');tx(String(endless?endless.left:save.merit),58,9,'#ffd040','left',2);
 ctx.drawImage(PS.helmet,168,9);tx('부대',182,12);tx(String(army.length),216,9,'#f8e6b8','left',2);
 ctx.drawImage(PS.redDie,432,9);tx('주사위',446,12);tx(st.d+'',482,9,'#f8e6b8','left',2);tx('라운드',512,12);tx((mode=='roll'?Math.min(st.r,st.r-rollsLeft+1):st.r)+'/'+st.r,548,9,'#f8e6b8','left',2);
 if(endless){tx('무제한 · 웨이브 '+endless.w,702,6,'#f8e6b8','center');ctx.fillStyle='#141c20';ctx.fillRect(656,15,92,7)}else{
 tx((save.stage+1)+'/'+STAGES.length+' · '+nextBossTxt(),702,6,'#f8e6b8','center');
 ctx.fillStyle='#141c20';ctx.fillRect(656,15,92,7);for(let s=0;s<STAGES.length;s++){ctx.fillStyle=s<save.stage?'#f8e6b8':s==save.stage?(Math.floor(T*3)%2?'#f8a848':'#c07828'):BOSS.includes(s)?'#d85a40':'#3b4e54';ctx.fillRect(Math.round(657+s*3.5),17,2,3)}}}
// ---------- 트레이 ----------
function trayStatus(){if(phase!='prep'||seq||mode=='edit')return mode=='edit'&&phase=='prep'?['진형을 배치하세요','#cdb98f']:null;
 const d=st.d,v=reels.slice(0,d).map(r=>r.val),all=v.every(x=>x>0)&&!reels.slice(0,d).some(r=>r.sp);
 if(reels.some(r=>r.sp&&r.sp.ph=='teeter'))return[(d>=3?'리치!':'찬스!')+' 같은 눈이면 장수','#ff7a58'];
 if(spinning()||rd.stage=='rr')return['던지는 중...','#f4e6cc'];
 if(all&&d>=2){const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const m=Math.max(...Object.values(c));if(m>=3)return['트리플! S급 장수','#ffd040'];if(m==2)return['페어! A급 장수','#ffd040']}
 if(rd.stage=='hold')return['다시 던질 주사위를 누르세요','#a8e0b0'];
 if(all)return null;
 return['주사위를 던지세요','#f4e6cc']}
function drawTray(t){
 hit(15,57,128,122,()=>true,'dh');
 drawFloor(t);
 const tot=st.r;for(let i=0;i<tot;i++){const px=79-(tot*12-4)/2+i*12,py=PORT?220:226,a=i<rollsLeft;ctx.fillStyle='#1c120a';ctx.fillRect(px,py,8,8);ctx.fillStyle=a?'#e8d8b8':'#4a3220';ctx.fillRect(px+1,py+1,6,6);if(a){ctx.fillStyle='#fff';ctx.fillRect(px+2,py+2,2,2)}}
 tx('남은 주사위 '+rollsLeft,79,PORT?231:238,'#f4e6cc','center');
 if(mode=='edit'){}
 else if(rd.stage=='hold'){const okc=freeDice()>0&&rd.rr>0;btn(14,250,130,24,'다시 던지기 ('+rd.rr+')','#b87a18','#e8b048','#684408',okc&&!spinning(),roll,'roll')}
 else btn(14,250,130,24,autoRoll?'자동 던지기 중':spinning()||rd.stage=='rr'?'던지는 중':'주사위 던지기','#b83828','#e86854','#681c14',canRoll()&&!autoRoll,roll,'roll');
 if(mode=='roll'&&rd.stage=='hold'&&!autoRoll)btn(14,278,130,16,'확정 ✓','#2f9a44','#6ae07c','#0e4a1a',!spinning(),confirmRoll,'skip');
 else if(mode=='roll'){btn(14,278,64,16,autoRoll?'중지':'모두 던지기','#7a4a2a','#b07a4e','#3b2414',autoRoll||canAuto(),autoStart,'autoall');btn(82,278,62,16,'건너뛰기','#5a5048','#80746a','#2a221c',idle()&&!autoRoll,skipRoll,'skip')}
 else btn(14,278,130,16,'던지기 건너뛰기','#5a5048','#80746a','#2a221c',false,skipRoll,'skip');
 const lines=wrapLines(String(lastLog||''),128).slice(-5);lines.forEach((l,i)=>tx(l,14,306+i*13,'#f0e8c8','left',1,0));
 for(let i=1;i<=6;i++){const cx=14+((i-1)%3)*44,cy=381+(((i-1)/3)|0)*29;bev(ctx,cx,cy,42,26,'#ecdcb8','#fff4d8','#a88c62','#180c08');
  ctx.drawImage(PS['w'+i],0,0,10,10,cx+2,cy+3,20,20);tx(String(i),cx+32,cy+5,'#7a2410','center',1,0);tx(ABBR[i],cx+31,cy+16,'#3b2818','center',1,0)}}
function wrapLines(s,maxw){const out=[];for(const para of s.split('\n')){let cur='';for(const ch of para){if(PIX.width(cur+ch)>maxw){out.push(cur);cur=ch}else cur+=ch}out.push(cur)}return out}
// ---------- 전장 ----------
function shadow(X,Y,r){ctx.fillStyle=window.OLV&&OLV!='0'?'rgba(14,8,26,.5)':'rgba(0,0,0,.30)';ctx.fillRect(X-r+2,Y-2,2*r-4,1);ctx.fillRect(X-r,Y-1,2*r,2);ctx.fillRect(X-r+2,Y+1,2*r-4,1)}
const SPT=[];const spTier=t=>SPT[t]||(SPT[t]=THM.raw(buildSprites)(MAT4[t]));
// 시너지 적용 표식: 시너지 칩에 가져다 대거나(호버) 누르는 동안에만 해당 시너지가 적용된 병사에 오라 표시
let SYA=null;
function drawSynMark(f,q,X,Y,k,t){const A=SYA;if(!A||!A.sy)return;if(A.sy=='u'&&A.m&&!A.m.includes(q.f))return;
 const col=A.sy=='u'?'90,240,200':'200,130,255',pu=.5+.5*Math.sin(t*5+f.x*.1),cx=Math.round(X),cy=Math.round(Y)+1;
 ctx.save();ctx.fillStyle='rgba('+col+','+(.22+.16*pu).toFixed(2)+')';ctx.beginPath();ctx.ellipse(cx,cy,9*k,3.8*k,0,0,7);ctx.fill();
 ctx.strokeStyle='rgba('+col+',.95)';ctx.lineWidth=1.4;ctx.setLineDash([2,2]);ctx.lineDashOffset=-t*6;ctx.beginPath();ctx.ellipse(cx,cy,9*k,3.8*k,0,0,7);ctx.stroke();
 ctx.setLineDash([]);ctx.fillStyle='rgba('+col+',.85)';for(let i=0;i<2;i++){const u=((t*.8+f.x*.05+i*.5)%1);ctx.fillRect(Math.round(cx+Math.sin(t*3+i*3)*4*k),Math.round(cy-u*18*k),1,2)}
 ctx.restore()}
// 숙련(★) 병사의 약한 오라: ★1 은빛 · ★2 금빛 · ★3 주황빛(+떠오르는 불씨)
const AURC=[null,'90,170,255','255,200,40','255,90,40'];
function drawAura(f,q,X,Y,k,t){const n=Math.min(3,q.tier|0),c=AURC[n];if(!c)return;const ph=t*3+f.x*.11+f.y*.07,pu=Math.sin(ph),rx=(6.5+n*1.2)*k,ry=(2.6+n*.5)*k,cx=Math.round(X),cy=Math.round(Y)+1;
 ctx.save();ctx.fillStyle='rgba('+c+','+(.3+.08*pu).toFixed(3)+')';ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fill();
 ctx.fillStyle='rgba('+c+','+(.38+.1*pu).toFixed(3)+')';ctx.beginPath();ctx.ellipse(cx,cy,rx*.62,ry*.62,0,0,7);ctx.fill();
 if(n>=1){ctx.strokeStyle='rgba('+c+','+(.55+.1*pu).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke()}
 if(n>=3&&!window.__lowq){ctx.fillStyle='rgba(255,200,150,.7)';for(let i=0;i<2;i++){const u=((t*.9+f.x*.05+i*.5)%1);ctx.fillRect(Math.round(cx+Math.sin(ph+i*3)*4*k),Math.round(cy-u*16*k),1,1)}}
 ctx.restore()}
// 숙련(★)에 따라 병사 테두리·빛 번짐 색: ★1 청 · ★2 금 · ★3 홍 (프레임별 캐시)
const TTC=[null,'#4aa0ff','#ffc828','#ff4a30'],TTM=new WeakMap();
function tierGlow(c,fr,n){n=Math.min(3,n|0);if(!n)return null;let m=TTM.get(c);if(!m){m=new Map();TTM.set(c,m)}const key=fr[0]+','+fr[1]+','+n;let e=m.get(key);if(e)return e;
 const R=n+1,w=fr[2]+R*2,h=fr[3]+R*2,o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');
 const sl=document.createElement('canvas');sl.width=fr[2];sl.height=fr[3];const sg=sl.getContext('2d');sg.drawImage(c,fr[0],fr[1],fr[2],fr[3],0,0,fr[2],fr[3]);sg.globalCompositeOperation='source-in';sg.fillStyle=TTC[n];sg.fillRect(0,0,fr[2],fr[3]);
 const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
 for(let r=R;r>=2;r--){g.globalAlpha=.16+.04*n;for(const d of D)g.drawImage(sl,R+d[0]*r,R+d[1]*r)}
 g.globalAlpha=1;for(const d of D.slice(0,4))g.drawImage(sl,R+d[0],R+d[1]);
 g.drawImage(c,fr[0],fr[1],fr[2],fr[3],R,R,fr[2],fr[3]);
 return m.set(key,e={c:o,R}).get(key)}
function drawFig(f,t){
 if(f.dead||f.gone)return;const q=f.q,k=PORT?1.3:1,S=q.hero?heroSprite(q.f,q.hero.name):spTier(q.ev||0)[q.f];
 const lunge=f.atkT>0?f.face*2:0,e=P(f.x,f.y),X=e[0],Y=e[1];
 shadow(Math.round(X),Math.round(Y),Math.round((q.hero?(q.f==1?9:7):5)*k));
 if(q.tier>0&&!q.hero&&q.side=='p')drawAura(f,q,X,Y,k,t);if(q.side=='p')drawSynMark(f,q,X,Y,k,t);
 const A=S.a;let name='idle';if(f.atkA>0)name='atk';else if(f.mv)name=(q.f==1&&f.chg&&A.gal)?'gal':'walk';
 const fl=A[name]&&A[name].length?A[name]:A.idle,n=fl.length;let i;
 if(name=='atk')i=Math.min(n-1,Math.floor((1-clamp(f.atkA/(q.f==6||q.f==4?.5:.42),0,1))*n));else if(name=='idle')i=Math.floor(t*3+f.ph)%n;else i=Math.floor(t*(q.f==1?11:8)+f.ph)%n;
 if(window.lookSprite)for(const kk in S.v)if(kk!='w')lookSprite(S.v[kk]);
 const fr=fl[(i+n)%n],v=f.flash>0?'w':q.hero?'h':q.side,bob=f.mv&&name!='gal'?(Math.floor(t*10+f.ph)%2):0;
 ctx.save();ctx.translate(Math.round(X+lunge),Math.round(Y-bob));if(f.face<0)ctx.scale(-1,1);if(q.rout)ctx.globalAlpha=.75;
 const gl=(v=='p'&&!q.hero&&q.tier>0)?tierGlow(S.v[v],fr,q.tier):null;
 if(gl)ctx.drawImage(gl.c,-(fr[4]+gl.R)*k,-(fr[5]+gl.R)*k,gl.c.width*k,gl.c.height*k);else ctx.drawImage(S.v[v],fr[0],fr[1],fr[2],fr[3],-fr[4]*k,-fr[5]*k,fr[2]*k,fr[3]*k);ctx.restore()}
function squadBox(q){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const f of q.figs){if(f.dead||f.gone)continue;const e=P(f.x,f.y);x0=Math.min(x0,e[0]);x1=Math.max(x1,e[0]);y0=Math.min(y0,e[1]);y1=Math.max(y1,e[1])}return x0>x1?null:[x0,x1,y0,y1]}
function drawFlag(q){const al=q.figs.filter(f=>!f.dead&&!f.gone);if(!al.length||(q.rout&&phase!='prep'))return;
 let mx=0,my=1e9;for(const f of al){const e=P(f.x,f.y);mx+=e[0];if(e[1]<my)my=e[1]}mx=Math.round(mx/al.length);const y=Math.round(my-(q.hero?(q.f==1?78:66):q.f==1?30:24));
 const hp=al.reduce((a,f)=>a+f.hp,0)/q.hpMax;
  ctx.fillStyle='#000';ctx.fillRect(mx-7,y+9,14,3);ctx.fillStyle=hp>.5?'#60d060':hp>.25?'#e0c040':'#e04040';ctx.fillRect(mx-6,y+10,Math.round(12*clamp(hp,0,1)),1);
 }
// 필살 컷인 띠(장수 대결과 동일 연출): 장수 스프라이트가 왼쪽에서 들어오고 장수명+필살명 표시
function drawCutins(dt){if(!cutins.length)return;const b=cutins[0];if(b.d>0){b.d-=dt;return}b.t-=dt;if(b.t<=0){cutins.shift();return}
 const k=1-b.t/b.T,inn=Math.min(1,k*6),out=b.t<.25?b.t*4:1,bh=PORT?66:46,y=Math.round(H*.3);ctx.save();ctx.globalAlpha=out;
 ctx.fillStyle='rgba(10,6,4,.78)';ctx.fillRect(0,y,W,bh);ctx.fillStyle='#4a8ad8';ctx.fillRect(0,y,W,3);ctx.fillRect(0,y+bh-3,W,3);
 for(let i=0;i<12;i++){ctx.fillStyle='rgba(255,255,255,.06)';const sx=((i*97+k*600)%(W+60))-30;ctx.fillRect(Math.round(sx),y+4,22,bh-8)}
 {const S=heroSprite(b.f,b.name),fr=S.a.idle[0],z=PORT?2.4:1.9;if(window.lookSprite)for(const kk in S.v)lookSprite(S.v[kk]);ctx.save();ctx.translate(Math.round(W*.12+(1-inn)*-160),Math.round(y+bh+8));ctx.imageSmoothingEnabled=false;ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*z,-fr[5]*z,fr[2]*z,fr[3]*z);ctx.restore()}
 txt(b.txt,W*.6,y+(PORT?16:11),PORT?24:18,b.c,'center');ctx.restore()}
function drawParts(dt){
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}
  if(!p.scr){const e=P(p.x,p.y);p.x=e[0];p.y=e[1]+(p.oy||0);p.scr=1}
  if(p.slash){const u=1-p.life/p.max,L=p.len*(.5+u*.7),c=Math.cos(p.a),sn=Math.sin(p.a);ctx.globalAlpha=Math.min(1,p.life/p.max*1.6);ctx.fillStyle=p.col;const st0=Math.floor(L*u*.4);for(let q=st0;q<L;q++)ctx.fillRect(Math.round(p.x-c*L*.5+c*q),Math.round(p.y-sn*L*.5+sn*q),2,2);ctx.globalAlpha=1;continue}
  if(p.star){const s=p.sz,a2=p.life/p.max;ctx.globalAlpha=a2;ctx.fillStyle=p.col;ctx.fillRect(Math.round(p.x)-s,Math.round(p.y),s*2+1,1);ctx.fillRect(Math.round(p.x),Math.round(p.y)-s,1,s*2+1);ctx.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,3,3);ctx.globalAlpha=1;continue}
  if(p.ring){p.r+=p.dr*dt*.7;ctx.globalAlpha=p.life/p.max;ctx.strokeStyle=p.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.5,0,0,7);ctx.stroke();ctx.globalAlpha=1;continue}
  if(p.txt!==undefined){p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.life/p.max*2);txt(String(p.txt),clamp(Math.round(p.x),String(p.txt).length*(p.size>9?6:3)+8,W-String(p.txt).length*(p.size>9?6:3)-8),Math.round(p.y),p.size,p.col);ctx.globalAlpha=1;continue}
  if(!p.stick){p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;p.vy+=(p.g||0)*dt}
  ctx.globalAlpha=p.stick?Math.min(1,p.life):p.life/p.max;ctx.fillStyle=p.col;ctx.fillRect(p.x|0,p.y|0,p.sz||1,p.sz||1);ctx.globalAlpha=1}}
function drawProj(){for(const p of projs){const k=p.t/p.T,k2=Math.min(1,k+.05),h=Math.hypot(p.x1-p.x0,p.y1-p.y0),ah=p.arc?16+h*.12:0;
  const pos=kk=>{const e=P(p.x0+(p.x1-p.x0)*kk,p.y0+(p.y1-p.y0)*kk);return[e[0],e[1]-Math.sin(kk*Math.PI)*ah-8]};
  const a=pos(k),b=pos(k2),g=P(p.x0+(p.x1-p.x0)*k,p.y0+(p.y1-p.y0)*k);
  ctx.fillStyle='#0004';ctx.fillRect(Math.round(g[0]),Math.round(g[1]),2,1);ctx.strokeStyle=p.fire?'#ff8a20':p.arc?'#f4ecc8':'#ffe080';ctx.lineWidth=p.fire?2:1;if(p.fire&&Math.random()<.6)parts.push({x:p.x0+(p.x1-p.x0)*k,y:p.y0+(p.y1-p.y0)*k,oy:-10-Math.sin(k*Math.PI)*(p.arc?16+h*.12:0),vx:rnd(-6,6),vy:rnd(-10,6),g:0,life:.3,max:.3,col:'#ffb040',sz:1});ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+(b[0]-a[0])*1.6,a[1]+(b[1]-a[1])*1.6);ctx.stroke()}}
function drawHeroFx(dt){for(let i=heroFx.length-1;i>=0;i--){const f=heroFx[i];f.t+=dt;if(f.t>1.9){heroFx.splice(i,1);continue}
 const e=P(f.x,f.y),X=Math.round(e[0]),Y=Math.round(e[1]),k=f.t/1.9;
 if(!f.sp){f.sp=1;for(let n=0;n<32;n++)parts.push({x:f.x+rnd(-12,12),y:f.y+rnd(-4,4),oy:-4,vx:rnd(-34,34),vy:rnd(-120,-30),g:60,life:1.2,max:1.2,col:n%3?'#ffe060':'#fff',sz:n%4==0?2:1});sfx('fanfare');shk=Math.max(shk,8)}
 if(f.t<.3){ctx.fillStyle='rgba(255,244,190,'+(.55*(1-f.t/.3)).toFixed(2)+')';ctx.fillRect(0,0,W,H)}
 const w=Math.round(18*(1-k*.5)),top=Math.min(1,f.t*5)*160,gr=ctx.createLinearGradient(0,Y-top,0,Y);gr.addColorStop(0,'rgba(255,240,160,0)');gr.addColorStop(1,'rgba(255,248,200,'+(.9*(1-k)).toFixed(2)+')');ctx.fillStyle=gr;ctx.fillRect(X-(w>>1),Y-top,w,top);
 ctx.fillStyle='rgba(255,255,255,'+(.8*(1-k)).toFixed(2)+')';ctx.fillRect(X-2,Y-top,4,top);
 for(let r=0;r<3;r++){const kk=f.t-r*.2;if(kk<0||kk>1)continue;ctx.globalAlpha=1-kk;ctx.strokeStyle=r==1?'#fff':'#ffd040';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,6+kk*50,2.5+kk*22,0,0,7);ctx.stroke()}ctx.globalAlpha=1;
 if(f.t>.15&&f.t<1.5){ctx.globalAlpha=Math.min(1,(1.5-f.t)*2);txt(f.name,X,Y-58-Math.round(f.t*10),10,'#ffe060');ctx.globalAlpha=1}}}
function renderField(t,dt){
 const sx=shk>.3?Math.round((Math.random()-.5)*shk*.6):0,sy=shk>.3?Math.round((Math.random()-.5)*shk*.6):0;shk*=.88;
 ctx.save();ctx.translate(FX+sx,FY+sy);ctx.beginPath();ctx.rect(-sx,-sy,W,H);ctx.clip();
 ctx.drawImage(bg,0,0);ctx.restore();ctx.save();ctx.translate(FX+sx,FY+sy);ctx.beginPath();ctx.rect(-sx,-sy,W,H);ctx.clip();
 const prep=phase=='prep',list=prep?[...pv,...enemyP]:squads,ed=editing();
 if(ed){hit(FX,FY+ZY0-24,ZX1+60,ZY1-ZY0+60,tapGround,'ground');const zp=[[ZX0-16,ZY0-16],[ZX1+16,ZY0-16],[ZX1+16,ZY1+16],[ZX0-16,ZY1+16]].map(([a,b])=>P(a,b));ctx.beginPath();zp.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle='rgba(255,246,190,.10)';ctx.fill();ctx.save();ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(255,246,190,.7)';ctx.lineWidth=1;ctx.stroke();ctx.restore();tx('배치 구역',Math.round(zp[0][0])+4,Math.round(zp[0][1])+3,'#fff4c0','left',1,2)}
 const figs=[];for(const q of list)for(const f of q.figs)if(!f.dead&&!f.gone)figs.push(f);figs.sort((a,b)=>a.y-b.y);
 if(ed&&selE){const q=pv.find(s=>s.ent===selE);if(q){const b=squadBox(q);if(b){const cx=Math.round((b[0]+b[1])/2),cy=Math.round(b[3]);const w=Math.round((b[1]-b[0])/2)+14,pul=Math.floor(t*4)%2;ctx.fillStyle=pul?'#fff4a0':'#f0c040';ctx.fillRect(cx-w+2,cy-2,2*w-4,1);ctx.fillRect(cx-w,cy-1,2*w,2);ctx.fillRect(cx-w+2,cy+1,2*w-4,1)}}}
  {const tc_=tutCur();if(prep&&tc_&&tc_.hl=='tier')for(const q of pv){if(!(q.tier>0))continue;const b=squadBox(q);if(!b)continue;const al=.6+.4*Math.sin(t*8),bx=Math.round(b[0])-12,by=Math.round(b[2])-26,bw=Math.round(b[1]-b[0])+24,bh=Math.round(b[3]-b[2])+34;ctx.save();ctx.fillStyle='rgba(255,220,80,'+(al*.18).toFixed(2)+')';ctx.fillRect(bx,by,bw,bh);ctx.strokeStyle='rgba(255,220,80,'+al.toFixed(2)+')';ctx.lineWidth=2;ctx.strokeRect(bx,by,bw,bh);ctx.strokeStyle='rgba(20,10,0,.8)';ctx.lineWidth=1;ctx.strokeRect(bx-2,by-2,bw+4,bh+4);ctx.restore()}}
 for(const q of list)if(q.hero&&!q.rout&&!q.figs[0].dead){const f=q.figs[0],e=P(f.x,f.y),X=Math.round(e[0]),Y=Math.round(e[1]),a=.3+.2*Math.sin(t*5);ctx.fillStyle='rgba(255,220,80,'+a.toFixed(2)+')';ctx.fillRect(X-12,Y-1,24,2);ctx.fillRect(X-9,Y-2,18,1);ctx.fillRect(X-9,Y+1,18,1)}
 for(const f of figs)drawFig(f,t);
 for(const q of list)if(q.hero&&!q.rout&&!q.figs[0].dead){const f=q.figs[0],e=P(f.x,f.y);txt(q.hero.name,Math.round(e[0]),Math.round(e[1]-46),8,'#f0c040')}
 drawProj();for(const q of list)drawFlag(q);drawParts(dt);if(window.drawSkFx)drawSkFx(dt,ctx,P);drawHeroFx(dt);drawCutins(dt);
 if(ed){const by=Math.round(Math.sin(t*6)*1.5);if(selE){const q=pv.find(s=>s.ent===selE),b=q&&squadBox(q);if(b){const cx=Math.round((b[0]+b[1])/2),ay=Math.round(b[2])-(q.hero?54:q.f==1?40:34)+by;ctx.fillStyle='#000';ctx.fillRect(cx-4,ay,9,3);ctx.fillRect(cx-3,ay+3,7,2);ctx.fillRect(cx-2,ay+5,5,2);ctx.fillRect(cx-1,ay+7,3,1);ctx.fillStyle='#ffe060';ctx.fillRect(cx-3,ay+1,7,1);ctx.fillRect(cx-2,ay+2,5,2);ctx.fillRect(cx-1,ay+4,3,2)}}}
 if(!prep){let a=0,b=0,am=1,bm=1;for(const q of squads){const s=q.figs.reduce((x,f)=>x+(f.dead||f.gone?0:f.hp),0);if(q.side=='p'){a+=s;am+=q.hpMax}else{b+=s;bm+=q.hpMax}}
  teamR=clamp(a/am,0,1);const bx=Math.round(W/2-70);ctx.fillStyle='#000';ctx.fillRect(bx-1,3,142,9);ctx.fillStyle='#4a7ee0';const wa=Math.round(69*clamp(a/am,0,1));ctx.fillRect(bx+70-wa,5,wa,5);ctx.fillStyle='#d84a4a';const wb=Math.round(69*clamp(b/bm,0,1));ctx.fillRect(bx+71,5,wb,5);ctx.fillStyle='#fff';ctx.fillRect(bx+70,3,1,9)}
 if(PORT){}else if(prep&&mode=='edit'&&!seq)tx(selE?'놓을 곳을 누르세요':'부대를 끌어 배치한 뒤 전투 개시!',W/2,H-16-(PORT?62:0),'#fff4d8','center',1,2);
 else if(prep&&mode=='roll'&&rd.stage=='hold'&&!seq)tx('다시 던질 주사위를 눌러 선택한 뒤 다시 던지기 또는 확정',W/2,H-16-(PORT?62:0),'#fff4d8','center',1,2);
 else if(prep&&mode=='roll'&&!reels.some(r=>r.val)&&rd.idx==0&&!seq)tx('주사위를 던져 병력을 모으세요',W/2,H-16-(PORT?62:0),'#fff4d8','center',1,2);
 {const L=(prep?army:squads.filter(q=>q.side=='p')),SYo=synergyOf(L.map(b=>b.hero?(b.hero.name||b.hero):null).filter(Boolean)),USo=unitSyn(L);const chips=[...infoChips(prep),...SYo.chips,...USo.chips,...relicChips()];if(synTip>=chips.length)synTip=-1;
  // 적 칸 / 아군 칸 분리: 적 전술·적 진형은 위 줄, 아군 진형·시너지는 아래 줄
  if(chips.length){const mw=Math.round((VX1-VX0)-12);let cy=54+HY,tipI=-1;chips.forEach((c,i)=>c.i=i);
   for(const [lab,grp,TC,BG] of [['적',chips.filter(c=>c.col=='r'),['#7a2a18','#ffd8c8'],'rgba(54,14,8,.55)'],['아군',chips.filter(c=>c.col!='r'),['#244a96','#dbe6ff'],'rgba(8,18,46,.55)']]){if(!grp.length)continue;
    const lw=PIX.width(lab,1)+10,x0=VX0+6;let rows=1,px=x0+lw+3;for(const c of grp){const w_=PIX.width(c.c,1)+8;if(px+w_>x0+mw){rows++;px=x0+lw+3}px+=w_+3}
    ctx.fillStyle=TC[0];ctx.fillRect(x0,cy,lw,12);tx(lab,x0+5,cy+2,TC[1],'left',1,0);
    let cx=x0+lw+3,ry=cy,mx_=cx;
    for(const c of grp){const i=c.i,w_=PIX.width(c.c,1)+8;if(cx+w_>x0+mw){cx=x0+lw+3;ry+=14}
     const id='sy'+i,on=hov==id||synTip==i||(relPress&&relPress.h.id==id&&performance.now()-relPress.t>=420);if(on)tipI=i;
     const CC=c.col=='r'?['#3a1408','#7a3a1c','#5a2412','#f0a070','#ffe0d0']:c.col=='y'?['#2a1c04','#8a6a20','#5a4210','#ffd870','#fff0c0']:c.col=='b'?['#08122a','#2c4a8a','#1a2e5a','#90b0ff','#dbe6ff']:['#08180c','#2c6a3c','#1a4426','#9af0a0','#d8ffd8'];ctx.fillStyle=CC[0];ctx.fillRect(cx-1,ry-1,w_+2,14);ctx.fillStyle=on?CC[1]:CC[2];ctx.fillRect(cx,ry,w_,12);ctx.fillStyle=CC[3];ctx.fillRect(cx,ry,w_,1);ctx.fillRect(cx,ry+11,w_,1);
     if(c.rb){const tt=performance.now()/22,hu=o=>'hsl('+((tt+o)%360|0)+',90%,'+(o<0?60:62)+'%)';ctx.fillStyle='#14102a';ctx.fillRect(cx,ry,w_,12);for(let u=0;u<w_;u+=2){ctx.fillStyle=hu(u*5);ctx.fillRect(cx+u,ry,2,1);ctx.fillRect(cx+u,ry+11,2,1)}ctx.fillStyle=hu(0);ctx.fillRect(cx,ry,1,12);ctx.fillStyle=hu(w_*5);ctx.fillRect(cx+w_-1,ry,1,12);let ox=cx+4;for(const ch of c.c){tx(ch,ox,ry+2,'hsl('+(Math.floor((tt*1.5+(ox-cx)*14)/30)%12*30)+',95%,72%)','left',1,0);ox+=PIX.width(ch,1)+1}}else
     tx(c.c,cx+4,ry+2,CC[4],'left',1,0);hit(FX+cx,FY+ry,w_,12,()=>{synTip=synTip==i?-1:i;return true},id);cx+=w_+3;if(cx>mx_)mx_=cx}
    if(lab=='적'){const tc_=tutCur();if(tc_&&tc_.hl=='enemy'){ctx.save();ctx.globalAlpha=.55+.45*Math.sin(performance.now()/200);ctx.strokeStyle='#ffd040';ctx.lineWidth=2;ctx.strokeRect(x0-2,cy-2,(rows>1?mw:mx_-x0)+3,rows*14);ctx.restore()}}
    cy+=rows*14+4}
   SYA=tipI>=0?chips[tipI]:null;
   if(tipI>=0){const ls=wrapK(chips[tipI].t,Math.min(260,mw)-12),th=ls.length*12+8,tw=Math.min(260,mw);const ty=cy+2;const TB=chips[tipI].col=='r'?['#3a1408','#4a2010']:chips[tipI].col=='y'?['#2a1c04','#4a3410']:chips[tipI].col=='b'?['#08122a','#14224a']:['#08180c','#143a20'];ctx.fillStyle=TB[0];ctx.fillRect(VX0+5,ty-1,tw+2,th+2);ctx.fillStyle=TB[1];ctx.fillRect(VX0+6,ty,tw,th);ls.forEach((l,i)=>tx(l,VX0+12,ty+4+i*12,'#e8ffe8','left',1,0))}}}
if(phase=='battle'&&endless)tx('웨이브 '+endless.w,W/2,32,'#ffe890','center',1,2);else if(phase=='battle'&&wv&&wv.total>1)tx('웨이브 '+Math.min(wv.total,wv.n)+'/'+wv.total,W/2,32,'#ffe890','center',1,2);
 if(banner){banner.t+=dt;const k=banner.t;if(!banner.hold&&k>2.4)banner=null;else{ctx.globalAlpha=banner.hold?1:k>1.8?1-(k-1.8)/.6:1;const z=Math.min(1,k*5);
   if(banner.hold){const bt=H/2-134,bh=188;ctx.fillStyle='rgba(8,6,14,.66)';ctx.fillRect(0,bt,W,bh);ctx.fillStyle='#e8c060';ctx.fillRect(0,bt,W,2);ctx.fillRect(0,bt+bh-2,W,2);
    txt(banner.sub,W/2,H/2-114,22,'#ffd890');txt(banner.txt,W/2,H/2-76,36*(.7+z*.3),'#fff');
    txtH(banner.sub2,W/2,H/2-38,'#ffe890');(banner.sub5||[]).forEach((l,n)=>txtH(l,W/2,H/2-12+n*20,'#f4e6cc'));
    if(k>.5){ctx.globalAlpha=.55+.45*Math.sin(k*5);txtH('화면을 눌러 시작',W/2,H/2+44,'#fff4d8')}ctx.globalAlpha=1}
   else if(PORT&&(banner.txt=='찬스!'||banner.txt=='리치!')){ctx.globalAlpha=1}else{txt(banner.txt,W/2,H/2-22,banner.big?34:26*(.6+z*.4),banner.big?(result&&result.win?'#ffd040':'#ff6060'):'#fff');if(banner.sub)txt(banner.sub,W/2,H/2+4,10,'#ffe890');ctx.globalAlpha=1}}}
 ctx.restore();
 // 부대 터치 영역(진형 수정 중)
 if(ed)for(const q of [...pv].sort((a,b)=>a.my-b.my)){const b=squadBox(q);if(!b)continue;const top=b[2]-(q.hero?46:q.f==1?32:28),bx=Math.round(b[0]-12),bw=Math.round(b[1]-b[0])+24;hit(FX+bx,FY+Math.round(top),Math.max(bw,28),Math.round(b[3]-top)+8,()=>tapEnt(q.ent),'sq'+q.id)}
 THM.on=true;fieldButtons();drawTut();THM.on=false}
const formOf=fmOf;
// ---------- 첫 플레이 안내(3단계: 던지기·배치·전투) ----------
function infoChips(prep){const out=[];
 if(prep&&st&&st.tc){const cnt={},hn=[];let tot=0;for(const q of enemyP){if(q.hero)hn.push(q.hero.name);else{cnt[q.f]=(cnt[q.f]||0)+1;tot++}}
  const comp=Object.keys(cnt).map(f=>TYPES[f].n+' '+cnt[f]).join(' · ');
  out.push({c:'적 정보 · '+TAC[st.tc].n,col:'r',t:'적 전술: '+TAC[st.tc].n+' | 적 병력: '+(comp||'없음')+(st.w>1?' (웨이브 '+st.w+'회)':'')+(hn.length?' | 적 장수: '+hn.join(', '):'')+' | 상성표와 비교해 앞줄 병사와 진형을 정하세요'})}
 const pf=prep?(pv.length?formOf(pv):''):forms&&forms.p;if(pf&&FORMS[pf])out.push({c:'진형 '+pf,col:'b',t:'진형: '+pf+' - '+FORMS[pf].fx});
 if(!prep&&forms&&forms.e&&FORMS[forms.e])out.push({c:'적 '+forms.e,col:'r',t:'적 진형: '+forms.e+' - '+FORMS[forms.e].fx});
 return out}
// ----- 첫 플레이 단계별 안내 -----
const TUT=[
 {pg:1,ph:0,t:'짭국지 시작!',m:'주사위로 병력을 모으고 전투에서 적을 이겨요. 져도 공훈과 강화는 남아서 다음 원정이 쉬워져요.',hl:'hud'},
 {pg:1,ph:0,t:'주사위 판',m:'던진 주사위가 여기에 놓여요.\n주사위 3은 검병이고, 검병은 3명이 한 부대가 돼요.\n1 기병 · 2 극병 · 3 검병\n4 연노병 · 5 창병 · 6 궁병',hl:'tray'},
 {pg:1,ph:0,t:'던지기',m:'버튼을 눌러 주사위를 던져 보세요.',hl:'roll',act:1,hint:'던지기 버튼을 누르세요'},
 {pg:1,ph:0,t:'던지기 결과',m:'나온 눈의 병사 부대가 합류해요. 남은 주사위 수만큼 던져요.',hl:'tray',when:()=>!spinning()&&(rd.stage=='hold'||army.length>0)},
 {pg:2,ph:0,t:'병사 승급',m:'같은 병사 부대가 합쳐지면 숙련도 ★이 올라요(최대 ★3). ★이 오르면 병사 테두리와 빛이 푸른빛→금빛→붉은빛으로 변하고 더 강해져요. 병사의 모습이 바뀌는 승급은 공훈으로 강화해서 해요. 이번 스테이지부터 합치기가 열려요.',hl:'tray',setP:1,when:()=>idle()},
 {pg:2,ph:0,t:'모두 던지기',m:'여기서부터 모두 던지기가 열려요! 던지기가 번거로우면 모두 던지기로 남은 횟수를 한 번에 던져요(다시 던지기는 쓰지 않아요). 병력이 충분하면 던지기 건너뛰기로 바로 배치할 수도 있어요.',hl:'auto',when:()=>idle()},
 {pg:3,ph:0,t:'장수 등장!',m:'주사위를 2개 이상 가지고 있을 때 같은 숫자가 나오면 장수가 등장해요! 세 개가 모두 같으면 트리플로 더 강한 S급 장수가 나와요. 체험용으로 주사위 3개를 드릴게요. 던져 보세요!',hl:'roll',act:1,hint:'던지기 버튼을 누르세요',when:()=>idle()},
 {pg:3,ph:0,t:'다시 던지기',m:'마음에 안 드는 주사위를 눌러 고른 뒤 다시 던지기로 바꿀 수 있어요(횟수 제한). 마음에 들면 확정을 누르세요.',hl:'tray',when:()=>rd.stage=='hold'&&!spinning()},
 {pg:1,ph:1,t:'부대 배치',m:'부대를 눌러 고른 뒤 점선 안(아군 구역)에 끌어 놓으세요. 근접 병사는 앞쪽, 연노·궁병은 뒤쪽에 두면 안전해요.',hl:'zone'},
 {pg:2,ph:1,t:'숙련도',m:'같은 병사 부대가 합쳐지면 숙련도가 올라요. 반짝이는 테두리가 승급한 병사예요. 합쳐 둔 부대는 칸도 덜 차지하고 훨씬 강해요.',hl:'tier'},
 {pg:2,ph:1,t:'적 정보',m:'강조된 "적" 줄은 이번 적의 전술이에요. 칩을 누르면 설명이 나와요. 진형 탭에서 어떤 진형이 이 전술에 강한지 확인할 수 있어요.',hl:'enemy'},
 {pg:2,ph:1,t:'병사 상성',m:'창병>기병>궁병>검병>창병, 극병>검병, 연노병>극병 순으로 강해요(피해 +50%). 적 병사에 강한 병사를 앞에 세우세요. 주사위 판을 꾹 누르면 설명이 나와요.',hl:'hud'},
 {pg:2,ph:1,t:'진형',m:'진형 버튼을 누르면 부대가 자동 배치되고 진형 효과가 붙어요. 적의 전술에 따라 잘 맞는 진형이 달라요. 상단 적 정보 칩을 눌러 확인하세요.',hl:'form'},
 {pg:3,ph:1,t:'시너지',m:'아래 "아군" 줄은 발동 중인 시너지와 보물 효과예요. 같은 병사 부대를 3개 이상 모으거나, 근접과 원거리를 함께 쓰면 켜져요. 칩을 눌러 확인하세요.',hl:'hud'},
 {pg:3,ph:1,t:'되돌리기',m:'배치가 마음에 안 들면 되돌리기로 직전 상태로 돌아갈 수 있어요.',hl:'undo'},
 {pg:1,ph:1,t:'전투 개시',m:'배치를 완료하셨다면 전투 개시를 눌러서 전투를 진행하세요.',hl:'fight',act:1,hint:'전투 개시를 누르세요'},
 {pg:1,ph:2,t:'전투',m:'전투는 자동으로 진행돼요. 이기면 다음 스테이지로 가요. 다음 스테이지에서는 상성과 진형을 알려 드릴게요.',hl:'hud',last:1},
 {pg:3,ph:2,t:'필살',m:'전투를 잠시 멈췄어요. 아래 장수 이름(관우) 버튼을 눌러 필살기를 써 보세요! 8초간 그 부대 공격이 +30%예요. 장수마다 한 번씩 쓸 수 있으니 평소엔 위험할 때 아껴 두세요.',hl:'cmd',act:1,hint:'장수 필살 버튼을 누르세요',when:()=>cmdOK(),last:1}];
let tutI=0,tutForce=0;
const tutPg=()=>{if(endless)return 9;if(tutForce)return 0;const p=save.tutP|0;return p>=3?9:save.stage>=p?p+1:9};
function tutReplay(){save.tut=0;save.tutP=0;tutI=0;tutForce=1;try{persist()}catch(_){}}
const tutOK=()=>!(ui.lobby||banner||seq||ui.modal||ui.tab||ui.relic||ui.chest||ui.set||ui.conf||ui.help||ui.coach)&&tutPg()<9&&!spotTabPending();
function tutEnd(all){const p=tutPg(),f=tutForce;tutForce=0;save.tutP=(all||f)?3:Math.max(save.tutP|0,p);if(!f&&save.tutP>=2)save.gdP=1;if(save.tutP>=3)save.tut=1;tutI=0;try{persist()}catch(_){}}
const tutLast=c=>c.last&&(!tutForce||c===TUT[TUT.length-1]);
function tutCur(){if(!tutOK())return null;
 const P=phase=='battle'?(result?-1:2):phase!='prep'?-1:mode=='roll'?0:1,cp=tutPg();
 if(P<0){if(phase=='battle'&&result)tutEnd();return null}
 while(tutI<TUT.length&&(TUT[tutI].ph<P||(cp&&TUT[tutI].pg!=cp)))tutI++;
 while(tutI<TUT.length&&TUT[tutI].act&&TUT[tutI].ph==P&&tutDone(tutI)){tutI++;while(tutI<TUT.length&&cp&&TUT[tutI].pg!=cp)tutI++}
 if(tutI>=TUT.length){tutEnd();return null}
 const c=TUT[tutI];if(c.ph!=P||(c.when&&!c.when()))return null;return c}
const tutDone=i=>TUT[i].hl=='roll'?(rd.stage!='throw'||spinning()||rollsLeft<st.r):TUT[i].hl=='cmd'?ultHeroes().some(q=>q.ultUsed):false;
function tutNext(){tutI++;sfx('tick',6)}
const TUTID={auto:'autoall',roll:'roll',skip:'skip',abs:'absorb',form:'formcyc',undo:'undo',fight:'fightC',cmd:'cmd'},TUTP={auto:'aauto',roll:'aroll',skip:'askip',abs:'aabs',form:'aform',undo:'aundo',fight:'afight',cmd:'acmd'};
let AR={};
function tutRect(c){const h=c.hl;if(h=='tray')return{x:12,y:PORT?54:54,w:134,h:126};if(h=='zone')return{x:FX+ZX0-8,y:FY+ZY0-22,w:ZX1-ZX0+16,h:ZY1-ZY0+34};if(h=='hud'||h=='tier'||h=='enemy')return null;
 if(h=='cmd'){if(PORT)return null;const L=hits.filter(o=>/^(a?cmd|a?ult\d+)$/.test(o.id||''));if(!L.length)return null;const x0=Math.min(...L.map(o=>o.x)),y0=Math.min(...L.map(o=>o.y)),x1=Math.max(...L.map(o=>o.x+o.w)),y1=Math.max(...L.map(o=>o.y+o.h));return{x:x0,y:y0,w:x1-x0,h:y1-y0}}
 if(PORT)return null;const q=hits.find(o=>o.id==TUTID[h]);return q?{x:q.x,y:q.y,w:q.w,h:q.h}:null}
function drawTut(){const c=tutCur();if(!c)return;
 const T_=performance.now()/1000,pu=.55+.45*Math.sin(T_*5),tg=tutRect(c);
 if(tg){ctx.save();ctx.globalAlpha=pu;ctx.strokeStyle='#ffd040';ctx.lineWidth=3;ctx.strokeRect(tg.x-3,tg.y-3,tg.w+6,tg.h+6);ctx.restore()}
 tutBox(c,0)}
function tutSkipAsk(){if(tutForce){tutEnd(1);return}openModal(['모든 내용을 숙지하고 있다면 건너뛰기 하세요.','건너뛰면 이후 스테이지별 안내(진형·장수·필살·일기토·보물·공훈 등)도 모두 나오지 않아요. 도움말에서 다시 볼 수 있어요.'],'건너뛰기',()=>{tutEnd(1);save.gdSkip=1;save.gdR=1;save.gdM=1;save.gdI=1;try{persist()}catch(_){}ui.coach=null},'info','계속 보기',()=>{})}
function tutBox(c,low){if(c.setP&&!save.gdP&&!tutForce){save.gdP=1;try{persist()}catch(_){}}
 const TL_=TUT.filter(x=>tutForce||x.pg==c.pg),n=TL_.length,msg=c.m,K=PORT?1.5:1,bw=Math.min(PORT?520:320,VX1-VX0-16),bx=(low?CVW/2:FX+(VX0+VX1)/2)-bw/2,rw=PORT?96:62,ln=wrapK(msg,(bw-16)/K).slice(0,PORT?6:5),hint=c.hint?1:0,lh=Math.round(13*K),bsc=PORT?1.5:1;
 const bh=PORT?Math.max(84,50+ln.length*lh+(hint?24:4)):Math.max(59,27+ln.length*13+(hint||!c.act?18:6)),by=low?AB.ay+AB.ah+4:PORT?(c.hl=='tier'?FY+4:FY+H-bh-4):c.ph==2?FY+H-74-bh:c.hl=='enemy'?FY+100:FY+32;
 bev(ctx,bx,by,bw,bh,'#ffe9b0','#fff6d8','#a8741c','#3b2414');
 tx((TL_.indexOf(c)+1)+'/'+n+'  '+c.t,bx+8,by+(PORT?8:5),'#8a4a10','left',PORT?2.25:1,0);ln.forEach((l,i)=>tx(l,bx+8,by+(PORT?46:22)+i*lh,'#3b2414','left',bsc,0));
 btn(bx+bw-rw-4,by+4,rw,PORT?34:13,'건너뛰기','#6a5a48','#8a7a62','#3b2414',true,()=>{tutSkipAsk()},'tutSkip',null,bsc);
 if(!c.act){if(PORT)btn(bx+bw-2*rw-8,by+4,rw,34,tutLast(c)?'확인 ✓':'다음 ▶','#2f9040','#58c868','#14481e',true,()=>{tutLast(c)?tutEnd():tutNext()},'tutNext',null,bsc);else btn(bx+bw-rw-4,by+bh-19,rw,16,tutLast(c)?'확인 ✓':'다음 ▶','#2f9040','#58c868','#14481e',true,()=>{tutLast(c)?tutEnd():tutNext()},'tutNext',null,1)}
 else tx('▶ '+c.hint,bx+8,by+bh-(PORT?24:15),'#c05020','left',bsc,0)}
const formOK=()=>!!(endless||save.stage>=1||save.runs>0);
function fieldButtons(){
 const P_=PORT;
 if(!P_&&phase=='battle'&&!result&&cmdOK()){const hs=ultHeroes(),n=hs.length,bw=Math.min(76,Math.floor((W-16)/Math.max(1,n))-4),x0=FX+W/2-(n*(bw+4)-4)/2;hs.forEach((q,i)=>{const used=q.ultUsed,act=q.ultT>0,lab=(n<=2?q.hero.name+' 필살':q.hero.name)+(used?(act?'…':' 완료'):'!');btn(Math.round(x0+i*(bw+4)),FY+H-46,bw,20,lab,used?'#4d3a34':'#c05020',used?'#665048':'#f08040',used?'#2e221e':'#702808',!used,()=>doUlt(q),i==0?'cmd':'ult'+i)})}
 if(!P_&&storyIchiAvail()){if(SPC&&SPC.k=='ichi')spotBox(FX+W/2-39,FY+H-27,78,26);btn(FX+W/2-36,FY+H-24,72,20,'일기토','#b02838','#e8586a','#601018',true,openStoryIchi,'ichi')}
 if(!P_){const bw=28,bh=13,px=FX+VX1-30,py=FY+4;
 btn(px-bw-4,py,bw,bh,'X'+speed,'#3a4a50','#5a7078','#1c2a30',true,()=>{speed=speed==1?2:speed==2?3:1},'speed',null,1);
 if(phase=='prep'&&!seq)btn(px-2*bw-8-6,py,30,bh,'로비','#5a6a8a','#8a9ac0','#2a2a3a',true,()=>{ui.lobby={t:0}},'tolobby',null,1);
 btn(px,py,26,bh,'설정','#3a4a50','#5a7078','#1c2a30',true,setOpen,'mute',null,1)}
 if(P_)return;
 if(editing()&&army.length>0){const pu=Math.sin(Date.now()/260)*.5+.5;btn(FX+W/2-30,FY+4,112,20,'전투 개시!',pu>.5?'#2f9040':'#247834','#58c868','#14481e',true,()=>tryFight(),'fightC')}
 if(editing())btn(FX+W-54,FY+H-22,50,17,'자동','#855836','#b07a4e','#3b2414',true,()=>{autoPlace();selE=null},'auto')
 if(editing()){const cur=formOf(pv);btn(FX+4,FY+H-22,56,17,'되돌리기','#5a6a8a','#8a9ac0','#2a2a3a',uHist.length>0,uUndo,'undo');{const names=Object.keys(FORMS),lv=cur?(save.formLv[cur]||0):0;btn(FX+VX0+4,FY+4,150,15,'진형: '+(cur?cur+(lv?' Lv'+lv:''):'없음')+(formOK()?' (눌러서 변경)':''),cur?'#2f7a3c':'#4a5a7a',cur?'#58c868':'#7a8ab0',cur?'#14481e':'#222c44',formOK(),()=>{let i=names.indexOf(cur),k=0;do{i=(i+1)%names.length;k++}while(army.length<FMIN[names[i]]&&k<9);applyForm(names[i])},'formcyc')}}}
// ---------- 하단 대기 부대 ----------
const ABBR=['','기병','극병','검병','연노','창병','궁병'];
function drawBench(){
 const ents=army,n=ents.length,step=Math.min(48,Math.floor(594/Math.max(n,12))),cw=step-2;
 for(let i=0;i<12||i<n;i++){const x=162+i*step,y=419,b=ents[i];
  if(!b){bev(ctx,x,y,cw,20,'#3b2414','#26160c','#855836','#140e0a');continue}
  const on=b===selE;
  bev(ctx,x,y,cw,20,on?'#6a5420':'#244878',on?'#f0c040':'#5898e8',on?'#3a2c10':'#142848',b.hero?'#f0c040':'#10141c');
  let ix=x+15;
  if(b.hero){ctx.drawImage(PS['w'+b.f],x+3,y+3);tx('H',x+3,y+12,'#ffd040','left',1)}
  else{const ic=iconT(evoOf(b.f),b.f),k=Math.min(1,16/ic.height,12/ic.width);const w_=Math.round(ic.width*k),h_=Math.round(ic.height*k);ctx.drawImage(ic,x+2+Math.round((12-w_)/2),y+2+(16-h_),w_,h_);}
  if(cw>=36)tx(b.hero?b.hero.name.split(' ')[0].slice(0,5):TYPES[b.f].n.slice(0,2),ix,y+4,b.hero?'#ffd040':'#fff','left',1,0);
  hit(x,y,cw,20,()=>tapEnt(b),'b'+i)}}
function drawBenchP(){const ents=army,n=ents.length,cols=6,rows=Math.max(2,Math.ceil(n/cols)),gw=4,w=Math.floor((596-12-gw*(cols-1))/cols),h=Math.floor((BNH-gw)/2);
 for(let i=0;i<cols*2;i++){const x=6+(i%cols)*(w+gw),y=BNY+Math.floor(i/cols)*(h+gw),b=ents[i];
  if(!b){bev(ctx,x,y,w,h,'#3b2414','#26160c','#855836','#140e0a');continue}
  const on=b===selE;bev(ctx,x,y,w,h,on?'#6a5420':'#244878',on?'#f0c040':'#5898e8',on?'#3a2c10':'#142848',b.hero?'#f0c040':'#10141c');
  if(b.hero){ctx.drawImage(PS['w'+b.f],x+4,y+Math.round((h-PS['w'+b.f].height*1.5)/2),PS['w'+b.f].width*1.5,PS['w'+b.f].height*1.5)}
  else{const ic=iconT(evoOf(b.f),b.f),k=Math.min(2,(h-6)/ic.height,30/ic.width),w_=Math.round(ic.width*k),h_=Math.round(ic.height*k);ctx.drawImage(ic,x+4,y+Math.round((h-h_)/2),w_,h_)}
  tx(b.hero?b.hero.name.split(' ')[0].slice(0,4):TYPES[b.f].n.slice(0,2),x+w-6,y+Math.round(h/2)-7,b.hero?'#ffd040':'#fff','right',2,0);
  hitN(x,y,w,h,()=>tapEnt(b),'b'+i)}}
// ---------- 탭·팝업 ----------
const TABS=[['UNIT','tab_UNIT'],['SHOP','tab_SHOP'],['STAGE','tab_BAG'],['RELIC','tab_REL'],['FORM','tab_DEF'],['CODEX','tab_DEX']];
const TABN={UNIT:'부대',SHOP:'강화',STAGE:'기록',RELIC:'보물',FORM:'진형',CODEX:'도감'};
PS.tab_DEX=PS.helmet;
function drawTabs(){
 if(!PORT)TABS.filter(t=>tabOn(t[0])).forEach(([id,ic],i)=>{const act=ui.tab==id,x=act?764:769,y=58+i*38,w=act?30:25;bev(ctx,x,y,w,34,act?'#8c643c':'#5c4028',act?'#d4a474':'#855e3c','#382414','#140e0a');
  if(act){ctx.fillStyle='#ffd868';ctx.fillRect(x+2,y+3,2,28)}
  ctx.drawImage(PS[ic],x+(act?9:5),y+4);tx(TABN[id]||'',x+(act?18:12),y+20,act?'#fff4d8':'#e8d0a8','center',1,0);
  if(SPC&&SPC.id==id&&!act){spotBox(x-3,y-3,w+6,40);const s_='새 탭! 눌러 보세요',bw_=PIX.width(s_,1)+14,bx_=x-bw_-12,by_=y+8;ctx.fillStyle='rgba(20,12,4,.94)';ctx.fillRect(bx_,by_,bw_,18);ctx.fillStyle='#ffd040';ctx.fillRect(bx_,by_,bw_,1);ctx.fillRect(bx_,by_+17,bw_,1);ctx.fillRect(bx_,by_,1,18);ctx.fillRect(bx_+bw_-1,by_,1,18);ctx.beginPath();ctx.moveTo(bx_+bw_,by_+4);ctx.lineTo(bx_+bw_+8,by_+9);ctx.lineTo(bx_+bw_,by_+14);ctx.closePath();ctx.fill();tx(s_,bx_+7,by_+5,'#ffe890','left',1,0)}
  if(save.ux&&save.ux.nw[id]&&!act&&Math.floor(performance.now()/450)%2){ctx.fillStyle='#e03828';ctx.fillRect(x+w-8,y+1,7,7);ctx.fillStyle='#fff';ctx.fillRect(x+w-6,y+3,3,3)}
  hit(x,y,w,34,()=>{ui.tab=ui.tab==id?null:id;sfx('pop');return true},'tab'+id)});
 if(ui.tab){drawPopup();if(ui.prep)drawPrepBar()}else ui.prep=false}
// ---------- 보물 ----------
const wrapK=(str,mw)=>String(str).split('\n').flatMap(p_=>wrapK1(p_,mw));
const wrapK1=(str,mw)=>{const o=[];let c='';for(const wd of String(str).split(/(?<=[\s,·])/)){if(c&&PIX.width((c+wd).trim(),1)>mw){o.push(c.trim());c=''}if(PIX.width(wd.trim(),1)>mw){for(const ch of wd){if(c&&PIX.width(c+ch,1)>mw){o.push(c.trim());c=''}c+=ch}}else c+=wd}if(c.trim())o.push(c.trim());return o};
function relicCard(x,y,w,h,r,own,equipped,realOwn){const G=GRADE[r.g];bev(ctx,x,y,w,h,own?G.col:'#8a7a62',own?G.hi:'#a89a80',equipped?'#58c868':'#3b2414','#180c08');
 if(equipped){ctx.fillStyle='#58c868';ctx.fillRect(x+2,y+2,w-4,2);ctx.fillRect(x+2,y+h-4,w-4,2)}
 if(!own){tx('???',x+w/2,y+h/2-4,'#5a4a38','center',1,0);return}
 const big=h>100,sp=big?18:12,o0=big?16:3;if(!big)ctx.drawImage(RICON(r.id),x+3,y+2,12,12);
 if(big){ctx.fillStyle='#141c20';ctx.fillRect(x+w/2-26,y+12,52,52);ctx.fillStyle=G.hi;ctx.fillRect(x+w/2-24,y+14,48,48);ctx.fillStyle=G.col;ctx.fillRect(x+w/2-22,y+16,44,44);ctx.drawImage(RICON(r.id),x+w/2-24,y+14,48,48)}
 const ny=big?70:6;tx(r.n,x+w/2,y+ny,'#fff4d8','center',1,0);tx(G.n,x+w/2,y+ny+(big?20:13),'#ffe890','center',1,0);
 wrapK(r.d,w-10).slice(0,big?3:2).forEach((l,i)=>tx(l,x+w/2,y+ny+(big?40:26)+i*sp,'#fff4d8','center',1,0))}
function shopCard(x,y,w,h,r,own,eq){const G=GRADE[r.g],aff=save.merit>=RP[r.g]&&runIdle();
 bev(ctx,x,y,w,h,own?G.col:'#6a5a48',own?G.hi:'#8a7a62',eq?'#58c868':'#3b2414','#180c08');if(eq){ctx.fillStyle='#58c868';ctx.fillRect(x+2,y+2,w-4,2)}
 ctx.save();if(!own&&!aff)ctx.globalAlpha=.7;ctx.drawImage(RICON(r.id),x+4,y+4,24,24);ctx.restore();
 tx(r.n,x+30,y+4,own?'#fff4d8':'#d8c8a8','left',1,0);
 if(own)tx(eq?'장착 중':'보유',x+30,y+18,'#9af0a0','left',1,0);else{bev(ctx,x+30,y+16,46,13,aff?'#a8741c':'#4a3c2c',aff?'#e8b848':'#6a5a48','#2a1a0a','#140c06');tx('공훈 '+RP[r.g],x+53,y+17,aff?'#fff4c8':'#a8987a','center',1,0)}
 wrapK(r.d,w-8).slice(0,2).forEach((l,i)=>tx(l,x+w/2,y+31+i*12,own?'#fff4d8':'#bca88a','center',1,0));
}
function pickRelic(id){const u=ui.relic;if(endless&&save.slots<=save.equip.length)save.slots=save.equip.length+1;unlockRelic(id);persist();sfx('reveal');ui.relic=null;u.cb()}
function drawRelicPick(dt){const u=ui.relic;if(!u)return;
 const w=150,h=150,gap=16,x0=CX-(3*w+2*gap)/2,y0=140;
 if(!u.rl){let prev=0;u.rl=u.opts.map((id,i)=>{const g=RELIC_BY[id].g;const stop=Math.max(1.7+i*.9+(g=='L'?.9:g=='R'?.3:0),prev+.75);prev=stop;const n=Math.max(8,Math.round(11*stop/1.29)),strip=[];
   for(let k=0;k<n;k++){let r;do{r=RELICS[Math.random()*RELICS.length|0]}while(strip.length&&strip[strip.length-1]==r.id||r.id==id&&k==n-1);strip.push(r.id)}strip.push(id);return{strip,n,stop,done:false,lk:-1}});
  u.p=[];u.flash=0;u.max=prev;u.all=false;u.sh=0}
 u.t+=dt;u.flash=Math.max(0,u.flash-dt*1.4);u.sh=Math.max(0,u.sh-dt*2);
 ctx.fillStyle='rgba(0,0,0,.76)';ctx.fillRect(0,0,VW,VH);
 hit(0,0,VW,VH,()=>{if(!u.all&&u.t<u.max)u.t=u.max;return true},'relicbg');
 const shx=u.sh>0?Math.round(Math.sin(u.t*70)*5*u.sh):0;ctx.save();ctx.translate(shx,0);
 txt(u.all?'하나를 고르세요':'보물 뽑기',CX,56,24,'#ffd040');tx(u.all?'고른 보물은 이번 원정 동안 사용합니다':'화면을 누르면 바로 멈춥니다',CX,92,'#f4e6cc','center',1,1);
 const xa=.55,m=2/(1+xa),c=m*(1-xa)/2;
 u.rl.forEach((rl,i)=>{const x=x0+i*(w+gap),r=RELIC_BY[u.opts[i]],G=GRADE[r.g],xx=Math.min(1,u.t/rl.stop);
  if(!rl.done&&u.t>=rl.stop){rl.done=true;const cx=x+w/2,cy=y0+h/2,cn=r.g=='L'?110:r.g=='R'?34:10,cols=r.g=='L'?['#ffd040','#fff4a0','#ffa020','#fff']:r.g=='R'?['#8ac0ff','#bfe0ff','#fff']:['#d8c8a8','#fff'];
   for(let k=0;k<cn;k++){const a=Math.random()*6.283,sp=40+Math.random()*(r.g=='L'?260:150);u.p.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-30,l:.7+Math.random()*(r.g=='L'?1.1:.6),s:1+(Math.random()*(r.g=='L'?3:2)|0),c:cols[k%cols.length]})}
   if(r.g=='L'){u.flash=1;u.sh=.9;sfx('horn');sfx('reveal')}else if(r.g=='R'){u.sh=.25;sfx('reveal')}else sfx('pop')}
  if(!rl.done){const pos=rl.n*(xx<xa?m*xx:m*xa+c*(1-(1-(xx-xa)/(1-xa))**2)),k0=Math.floor(pos);if(k0!=rl.lk){rl.lk=k0;if(i==0||u.t<.05)sfx('tick')}
   bev(ctx,x,y0,w,h,'#2a2018','#4a3a28','#140c06','#180c08');ctx.save();ctx.beginPath();ctx.rect(x,y0,w,h);ctx.clip();
   for(let k=k0;k<=k0+1&&k<=rl.n;k++){const it=RELIC_BY[rl.strip[k]],yy=y0+(pos-k)*h;ctx.globalAlpha=.9;relicCard(x,yy,w,h,it,true,false)}ctx.restore();ctx.globalAlpha=1;
   ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x,y0,w,14);ctx.fillRect(x,y0+h-14,w,14);return}
  const te=u.t-rl.stop,k=Math.min(1,te/.25),pul=.5+.5*Math.sin(u.t*6);
  if(r.g=='L'){ctx.save();ctx.translate(x+w/2,y0+h/2);ctx.rotate(u.t*.6);ctx.globalAlpha=.45*Math.min(1,te/.4);for(let q=0;q<14;q++){ctx.rotate(6.283/14);ctx.fillStyle=q%2?'#ffd040':'#fff0a0';ctx.fillRect(-4,-170,8,120)}ctx.restore()}
  if(r.g=='R'){ctx.save();ctx.strokeStyle='rgba(138,192,255,'+(.5*(1-Math.min(1,te/.6))).toFixed(2)+')';ctx.lineWidth=4;ctx.strokeRect(x-te*50,y0-te*50,w+te*100,h+te*100);ctx.restore()}
  relicCard(x,y0-(1-k)*0,w,h,r,true,false);
  if(r.g!='C'){ctx.save();ctx.strokeStyle=r.g=='L'?'rgba(255,224,96,'+(.55+.45*pul).toFixed(2)+')':'rgba(138,192,255,'+(.4+.4*pul).toFixed(2)+')';ctx.lineWidth=r.g=='L'?3:2;ctx.strokeRect(x-2,y0-2,w+4,h+4);ctx.restore()}
  if(r.g=='L')tx('전설 보물!',x+w/2,y0-18,'#ffd040','center',2,1);else if(r.g=='R')tx('희귀 보물',x+w/2,y0-14,'#bfe0ff','center',1,1);
  if(u.all){if(save.equip.length<save.slots)tx('슬롯에 자동 장착',x+w/2,y0+h-14,'#9af0a0','center',1,0);hit(x,y0,w,h,()=>{pickRelic(u.opts[i]);return true},'rp'+i)}});
 for(let q=u.p.length-1;q>=0;q--){const a=u.p[q];a.l-=dt;if(a.l<=0){u.p.splice(q,1);continue}a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=140*dt;a.vx*=.985;ctx.globalAlpha=Math.min(1,a.l*2);ctx.fillStyle=a.c;ctx.fillRect(Math.round(a.x),Math.round(a.y),a.s,a.s)}ctx.globalAlpha=1;
 ctx.restore();
 if(u.flash>0){ctx.fillStyle='rgba(255,240,170,'+(u.flash*.6).toFixed(2)+')';ctx.fillRect(0,0,VW,VH)}
 if(!u.all&&u.rl.every(r=>r.done)&&u.t>u.max+.5)u.all=true}
const SLOTC=[0,3,6,12];
function drawPrepBar(){const x=FX+8,y=PORT?POY+4:FY+6,w=PORT?PWd:W-16;
 if(PORT){ctx.fillStyle='#4a3020';ctx.fillRect(x+2,y+2,w-4,18);tx('공훈 '+save.merit,x+w-8,y+6,'#ffd040','right',1,0);[['SHOP','강화·주사위'],['RELIC','보물·슬롯']].forEach(([id,nm],i)=>btn(x+4+i*92,y+2,88,18,nm,ui.tab==id?'#855836':'#b8a88a','#b07a4e','#3b2414',true,()=>{ui.tab=id;sfx('pop')},'pt'+id));GD.go=[x,y+PHP+6,w,38];btn(x,y+PHP+6,w,38,'원정 시작!','#2f9040','#58c868','#14481e',true,()=>{ui.prep=false;ui.tab=null;sfx('horn');save.gdM=1;persist()},'prepGo',null,2);return}
 [['SHOP','강화·주사위'],['RELIC','보물·슬롯']].forEach(([id,nm],i)=>btn(x+6+i*76,y+3,72,15,nm,ui.tab==id?'#855836':'#b8a88a','#b07a4e','#3b2414',true,()=>{ui.tab=id;sfx('pop')},'pt'+id));
 GD.go=[x+w-96,y+3,90,15];btn(x+w-96,y+3,90,15,'원정 시작!','#2f9040','#58c868','#14481e',true,()=>{ui.prep=false;ui.tab=null;sfx('horn')},'prepGo')}
function drawPopup(){const x=FX+8,y=PORT?POY+4:FY+6,w=PORT?PWd:W-16,BIG=PORT&&ui.prep,h=PORT?(BIG?PHP:PHd):H-12;
 hit(x,y,w,h,()=>true,'popup');
 bev(ctx,x,y,w,h,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 ctx.fillStyle='#4a3020';ctx.fillRect(x+2,y+2,w-4,18);ctx.fillStyle='#c49464';ctx.fillRect(x+2,y+20,w-4,1);ctx.fillStyle='#2a1a0e';ctx.fillRect(x+2,y+21,w-4,1);
 const c='#3b2414',sh='#f8eed8',tc='#fff0cc',ts='#1c120a';
 if(!ui.prep){const bw=PORT?26:22,bx=x+w-bw-3,by=y+3;bev(ctx,bx,by,bw,16,'#a8402c','#d86a50','#5a1c10','#1c0a06');ctx.fillStyle='#fff4e8';const cx=bx+Math.round(bw/2)-3,cy=by+4;for(let i=0;i<7;i++){ctx.fillRect(cx+i,cy+i,2,2);ctx.fillRect(cx+6-i,cy+i,2,2)}
  {const u=save.ux;if(u&&!save.gdSkip&&!endless&&!(u.xd&&u.xd[ui.tab])){if(popXT.id!=ui.tab)popXT={id:ui.tab,t:performance.now()};if(xHintOn())spotBox(bx-2,by-2,bw+4,20)}}
  hit(bx,by,bw,16,()=>{const u=save.ux;if(u){u.xd=u.xd||{};u.xd[ui.tab]=1;try{persist()}catch(_){}}ui.tab=null;sfx('pop');return true},'popX')}
 if(ui.tab=='UNIT'){PIX.drawText(ctx,PORT?'부대 · 상성 우세 +50% 열세 -30%':'부대',x+w/2,y+7,tc,ts,'center',1);
  {const pit=PORT?Math.min(BIG?100:46,Math.floor((h-24)/6)):46,cp=pit<44,o1=PORT?Math.max(4,Math.round(pit/2-14)):6,o2=cp?15:19,o3=cp?26:32;
  for(let f=1;f<=6;f++){const ry=y+20+(f-1)*pit;ctx.fillStyle='#d8c5a3';ctx.fillRect(x+6,ry,w-12,pit-2);ctx.drawImage(PS['w'+f],x+10,ry+Math.round((pit-2-10)/2)+2);
   tx(f+' '+TYPES[f].n+'  공격 '+Math.round(DPB*TYPES[f].iv*TYPES[f].m)+'  방어 '+Math.round((DEFB[f]||0)*100)+'  체력 '+Math.round(HPB/f),x+28,ry+o1,c,'left',1,0);if(PORT){tx(`강함 ${TYPES[BEATS[f]].n}`,x+w-12,ry+o1,'#7a4a24','right',1,0);const sk=SKN[f].map((n,i)=>'Lv'+EVL[i]+' '+n).join(' - ');tx(sk,x+28,ry+Math.round(pit/2)+3,'#2a6a3a','left',1,0);tx(`강화 ${save.up.atk[f]}단계`,x+w-12,ry+Math.round(pit/2)+3,'#5a4430','right',1,0)}
   else{tx(`${TYPES[BEATS[f]].n}에 강함`,x+28,ry+o2,'#7a4a24','left',1,0);tx(SKN[f].map((n,i)=>'Lv'+EVL[i]+' '+n).join(' - '),x+28,ry+o3,'#2a6a3a','left',1,0);
   tx(`강화 ${save.up.atk[f]}단계 (공·방·체 +${save.up.atk[f]*10}%)`,x+w-12,ry+o2,'#5a4430','right',1,0)}}}
  if(!PORT)tx('상성 우세 +50%  열세 -30%  (1이 6을 이김)',x+w/2,y+h-13,'#5a4430','center',1,0)}
 else if(ui.tab=='SHOP'){PIX.drawText(ctx,'강화 · 주사위 · 던지기 · 공훈 '+save.merit,x+w/2,y+7,tc,ts,'center',1);
  {const ry=y+22,SH_=BIG?50:32,hw=PORT?(w-16)/2:(w-20)/3;GD.dice=[x+6,ry,w-12,SH_];
   const row=(bx0,by0,wc,ic,t1,t2,costTxt,mx,on,fn,id)=>{ctx.fillStyle='#e4cf9a';ctx.fillRect(bx0,by0,wc,SH_);if(ic)ctx.drawImage(ic,bx0+4,by0+Math.round(SH_/2-5));
    tx(t1,bx0+(ic?24:8),by0+(BIG?9:6),c,'left',1,0);tx(t2,bx0+(ic?24:8),by0+(BIG?27:19),'#7a4a24','left',1,0);
    const bw=BIG?70:62,bh_=BIG?SH_-10:26,by_=BIG?5:3,bx=bx0+wc-bw-4;bev(ctx,bx,by0+by_,bw,bh_,mx?'#6a7a4a':on?'#855836':'#9a8a70',mx?'#8a9a6a':on?'#b07a4e':'#b0a088','#3b2414','#180c08');
    tx(mx?'최대':costTxt,bx+bw/2,by0+by_+Math.round(bh_/2)-3,on||mx?'#fff4d8':'#6a5a48','center',1,0);hit(bx,by0+by_,bw,bh_,()=>{fn();return true},id)};
   const nx=save.dice<3?DICEC[save.dice-1]:0,rn=save.rnd||0,rx=rn<RCOST.length?RCOST[rn]:0,rr=save.rr||0,rc=rr<RRCOST.length?RRCOST[rr]:0;
   const X1=x+6,X2=PORT?x+10+hw:x+10+hw,X3=PORT?x+6:x+14+2*hw,Y3=PORT?ry+SH_+4:ry,W3=PORT?w-12:hw;
   row(X1,ry,hw,PS.redDie,'주사위 '+save.dice+'/3개',save.dice>=3?'최대':save.dice==1?'2개: 페어 장수':'3개: 트리플 장수','공훈 '+nx,save.dice>=3,save.dice<3&&save.merit>=nx&&runIdle(),buyDice,'dice');
   row(X2,ry,hw,null,'던지는 횟수 '+(RBASE+rn)+'회',rn>=RCOST.length?'최대':'+1회 (영구 유지)','공훈 '+rx,rn>=RCOST.length,rn<RCOST.length&&save.merit>=rx&&runIdle(),buyRounds,'rounds');
   row(X3,Y3,W3,null,'다시 던지기 '+(1+rr)+'/3회',rr>=RRCOST.length?'최대':'+1회 (영구)','공훈 '+rc,rr>=RRCOST.length,rr<RRCOST.length&&save.merit>=rc&&runIdle(),buyReroll,'rerollbuy')}
  const SY_=(BIG?80:58)+(PORT?(BIG?54:36):0),RP_=PORT?Math.min(BIG?100:36,Math.floor((h-SY_-2)/6)):44,GDR_=(GD.rows=[x+6,y+SY_,w-12,6*RP_]),RH_=PORT?RP_-2:40,Q_=PORT?Math.round((RH_-34)/2):0,BH_=Math.min(BIG?40:28,RH_-4),BY_=Math.round((RH_-BH_)/2);
  for(let f=1;f<=6;f++){const ry=y+SY_+(f-1)*RP_;ctx.fillStyle='#d8c5a3';ctx.fillRect(x+6,ry,w-12,RH_);ctx.fillStyle='#b8a47c';ctx.fillRect(x+6,ry+RH_-1,w-12,1);{const ev=evoOf(f),ic=iconT(ev,f),k=Math.min(BIG?2:1.2,(RH_-4)/ic.height,40/ic.width),w_=Math.round(ic.width*k),h_=Math.round(ic.height*k);ctx.drawImage(ic,x+8+Math.round((38-w_)/2),ry+Math.round((RH_-h_)/2),w_,h_)}
   tx(tnm(f,evoOf(f)),x+48,ry+(BIG?Q_-1:9+Q_),c,'left',BIG?2:1,0);tx(`공·방·체 +${save.up.atk[f]*10}%`,x+48,ry+(BIG?Q_+27:23+Q_),'#7a4a24','left',1,0);
   {const lv=save.up.atk[f],cost=upCost('atk',f),on=lv<UPMAX&&save.merit>=cost&&runIdle(),bw=PORT?(BIG?100:92):104,bx=x+w-bw-(PORT?8:14),bs0=PORT?(BIG?x+156:x+128):x+168,bsw=PORT?9:13;
    for(let p=0;p<UPMAX;p++){const ep=EVL.includes(p+1);ctx.fillStyle=p<lv?'#e8b020':'#a8987a';ctx.fillRect(bs0+p*bsw,ry+10+Q_,bsw-2,18);ctx.fillStyle=ep?(p<lv?'#ff6a50':'#c0604a'):p<lv?'#fff0a0':'#bcac8c';ctx.fillRect(bs0+p*bsw,ry+10+Q_,bsw-2,ep?5:3);ctx.fillStyle=p<lv?'#9a6a10':'#8a7a5a';ctx.fillRect(bs0+p*bsw,ry+26+Q_,bsw-2,2)}
    tx(lv+'/'+UPMAX,bs0+UPMAX*bsw+4,ry+13+Q_,c,'left',1,0);
    if(!PORT||BIG){const ev=evoOf(f),nx=EVL.find(v=>v>lv);tx(nx?'Lv'+nx+' 승급: '+tnm(f,ev+1):'최종 승급 완료',bs0,ry+(BIG?34:32)+Q_,nx?'#2a6a3a':'#a8741c','left',1,0)}
    bev(ctx,bx,ry+BY_,bw,BH_,lv>=UPMAX?'#6a7a4a':on?'#855836':'#a89878',lv>=UPMAX?'#8a9a6a':on?'#c08a5a':'#bcac8c','#3b2414','#180c08');
    tx(lv>=UPMAX?'최대':'강화  '+cost+' 공훈',bx+bw/2,ry+BY_+Math.round((BH_-8)/2)-1,on||lv>=UPMAX?'#fff4d8':'#5a4a38','center',1,0);
    hit(bx,ry+BY_,bw,BH_,()=>{upgrade('atk',f);return true},'up'+f)}}
  if(!PORT)tx('공훈으로 강화합니다. 공격·방어·체력 +10%씩, 붉은 칸(Lv3/6/9)에서 병사가 승급 · 원정 시작 전에만 가능',x+w/2,y+h-13,'#5a4430','center',1,0)}
 else if(ui.tab=='STAGE'&&endless){drawEndShop(x,y,w,h,tc,ts)}
 else if(ui.tab=='STAGE'){PORT?PIX.drawText(ctx,'기록 · 최고 '+save.best+' · 원정 '+save.runs+'회',x+8,y+7,tc,ts,'left',1):PIX.drawText(ctx,'원정 기록 - 최고 '+save.best+'스테이지 · 원정 '+save.runs+'회',x+w/2,y+7,tc,ts,'center',1);
  const NC_=PORT?6:5,cw=(w-24)/NC_,chh=PORT?Math.min(44,Math.floor((h-22-30)/Math.ceil(STAGES.length/NC_))-3):44,nm_=PORT&&chh<42?1:0;STAGES.forEach((s_,i)=>{const cx=x+12+(i%NC_)*cw,cy=y+22+Math.floor(i/NC_)*(chh+(PORT?3:4)),cur=i==save.stage;
   const boss=/^\[BOSS\]/.test(s_.n),ok=runIdle()&&(i==0||i<=save.unlock&&BOSS.includes(i-1)),cl=cur?['#c8782a','#f0a850']:ok&&i>0?['#4a6a98','#6e8ec0']:i<save.stage?['#6a8a4a','#8aaa6a']:i<save.best?['#b4a484','#c8b898']:['#8a7a62','#a0907a'];
   bev(ctx,cx,cy,cw-4,chh,cl[0],cl[1],'#3b2414','#180c08');tx(String(i+1),cx+(PORT?4:10),cy+(PORT?2:6),'#fff4d8','left',1,0);if(boss)tx('보스',cx+cw-(PORT?6:10),cy+(PORT?2:6),'#ffd040','right',1,0);
   tx(s_.k,cx+(cw-4)/2,cy+16-nm_*2,cur?'#fff4d8':'#3b2414','center',1,0);
   tx(PORT?s_.yr+'년':'서기 '+s_.yr+'년',cx+(cw-4)/2,cy+31-nm_*5,cur?'#ffe890':'#7a4a24','center',1,0);hit(cx,cy,cw-4,chh,()=>{pickStage(i);return true},'st'+i)});
  {const c_=STAGES[save.stage];if(PORT){wrapK(c_.k+' - '+c_.ds,w-24).slice(0,1).forEach((l,i)=>tx(l,x+w/2,y+h-26,'#3b2414','center',1,0));tx('아군: '+facs(c_),x+w/2,y+h-13,'#1e6a2c','center',1,0)}else{tx(c_.k+' - '+c_.ds,x+w/2,y+h-26,'#3b2414','center',1,0);tx('아군: '+facs(c_)+(c_.ex&&c_.ex.length?' · 특별 출전 '+c_.ex.join(' '):''),x+w/2,y+h-13,'#1e6a2c','center',1,0)}}}
 else if(ui.tab=='RELIC'){PIX.drawText(ctx,'보물 · 슬롯 '+save.equip.length+'/'+save.slots+' · 공훈 '+save.merit,x+w/2,y+7,tc,ts,'center',1);
  const cw=(w-20)/6,chh=56;let tipI=null;
   const PER=PORT?(BIG?24:18):24,NPG=Math.ceil(RELICS.length/PER);relPg=Math.min(relPg,NPG-1);RELICS.forEach((r,i)=>{if(Math.floor(i/PER)!=relPg)return;const cx=x+10+(i%6)*cw,cy=y+26+Math.floor((i%PER)/6)*(chh+3),own=save.relics.includes(r.id),eq=save.equip.includes(r.id),G=GRADE[r.g],aff=save.merit>=RP[r.g]&&runIdle(),tw=cw-4;
    bev(ctx,cx,cy,tw,chh,own?G.col:'#6a5a48',own?G.hi:'#8a7a62',eq?'#58c868':'#3b2414','#180c08');if(eq){ctx.fillStyle='#58c868';ctx.fillRect(cx+2,cy+2,tw-4,2)}
    ctx.save();if(!own)ctx.globalAlpha=.4;ctx.drawImage(RICON(r.id),cx+Math.round(tw/2)-18,cy+4,36,36);ctx.restore();
    tx(r.n,cx+tw/2,cy+42,own?'#fff4d8':'#d8c8a8','center',1,0);
    if(eq)tx('장착',cx+tw-3,cy+5,'#9af0a0','right',1,0);
    if(hov=='rl'+i||(relPress&&relPress.h.id=='rl'+i&&performance.now()-relPress.t>=420))tipI=i;
    hit(cx,cy,tw,chh,()=>{if(!own){lastLog='보물은 보스 격파 보상이나 상자에서만 얻을 수 있습니다.';renderUI();sfx('tick',2);return true}
     if(phase=='battle'){lastLog='전투 중에는 보물을 바꿀 수 없습니다.';renderUI();sfx('tick',2);return true}
     if(eq)save.equip.splice(save.equip.indexOf(r.id),1);else if(save.equip.length<save.slots)save.equip.push(r.id);else{lastLog='슬롯이 가득 찼습니다. 장착을 해제하거나 슬롯을 늘리세요.';renderUI();sfx('tick',2);return true}persist();sfx('pop');return true},'rl'+i)});
   if(tipI!=null){const r=RELICS[tipI],G=GRADE[r.g],own=save.relics.includes(r.id),eq=save.equip.includes(r.id),tw=Math.min(w-20,330),tx0=x+w/2-tw/2,ty0=y+h-104;
    bev(ctx,tx0,ty0,tw,60,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');ctx.fillStyle=G.col;ctx.fillRect(tx0+4,ty0+4,40,40);ctx.drawImage(RICON(r.id),tx0+6,ty0+6,36,36);
    tx(r.n+'  ('+G.n+')',tx0+52,ty0+6,'#3b2414','left',1,0);wrapK(r.d,tw-60).slice(0,2).forEach((l,k)=>tx(l,tx0+52,ty0+20+k*12,'#5a3a1c','left',1,0));
    tx(own?(eq?'눌러서 장착 해제':'눌러서 장착'):'보스 격파·상자에서 획득',tx0+52,ty0+46,own?'#1e6a2c':'#8a4a10','left',1,0)}
  if(NPG>1){const by=y+h-38;btn(x+8,by,52,18,'◀ '+(relPg+1)+'/'+NPG,'#855836','#b07a4e','#3b2414',relPg>0,()=>{relPg--;sfx('pop')},'rpgL');btn(x+w-60,by,52,18,(relPg+1)+'/'+NPG+' ▶','#855836','#b07a4e','#3b2414',relPg<NPG-1,()=>{relPg++;sfx('pop')},'rpgR')}
  if(save.slots<4){const co=SLOTC[save.slots],bx=x+w/2-70,by=y+h-38,on=save.merit>=co&&runIdle();btn(bx,by,140,18,'슬롯 확장 '+co+' 공훈',on?'#855836':'#9a8a70','#b07a4e','#3b2414',on,()=>{if(save.merit>=co&&runIdle()){save.merit-=co;save.slots++;persist();sfx('reveal')}else sfx('tick',2)},'slot')}
  tx(PORT?'보물은 보스·상자로 획득 · 눌러서 장착':'보물은 보스 격파·상자로 얻습니다 · 주사위·보물은 패배하면 초기화 · 눌러서 장착',x+w/2,y+h-13,'#5a4430','center',1,0)}
 else if(ui.tab=='FORM'){PIX.drawText(ctx,'진형 · 적 전술: '+TAC[st.tc].n+' · 공훈 '+save.merit,x+w/2,y+7,tc,ts,'center',1);
  const cur=formOf(pv),names=Object.keys(FORMS),cw=(w-20)/2,chh=66,CO=PORT?76:104,FS={'학익진':'후면 공격 +70%','원진':'받는 피해 -10%'};
  const FPER=PORT?(h>=330?8:4):99,FNP=Math.ceil(names.length/FPER);fmPg=Math.min(fmPg,FNP-1);
  names.forEach((n,i0)=>{if(Math.floor(i0/FPER)!=fmPg)return;const i=i0%FPER,cx=x+8+(i%2)*(cw+4),cy=y+22+Math.floor(i/2)*(chh+3),on=editing(),F=FORMS[n],act=cur==n,lv=save.formLv[n]||0;
   bev(ctx,cx,cy,cw,chh,act?'#bcd8a0':on?'#d8c5a3':'#b8a88a',act?'#dcf0c0':'#ecdcb8','#a88c62','#180c08');
   for(let ll=0;ll<3;ll++)for(let cc=0;cc<3;cc++){const occ=F.mini.some(m=>m[0]==cc&&m[1]==ll),rl=occ&&(F.cells.find(z=>z[0]==cc&&z[1]==ll)||[])[2];ctx.fillStyle=occ?(rl=='R'?'#3060c0':rl=='A'?'#c08020':'#c03030'):'#a8987a';ctx.fillRect(cx+6+(2-cc)*10,cy+8+ll*10,8,8);if(occ){ctx.fillStyle=rl=='R'?'#90b0ff':rl=='A'?'#ffd080':'#ff9080';ctx.fillRect(cx+6+(2-cc)*10,cy+8+ll*10,8,2)}}
   tx(n+(act?' (적용)':''),cx+42,cy+8,'#7a2410','left',1,0);{if(army.length<FMIN[n])tx(FMIN[n]+'부대 필요',cx+cw-42,cy+9,'#8a6a40','right',1,0);const gd=Object.keys(TAC).filter(k=>TAC[k].good.includes(n)).map(k=>TS[k]).join('·'),bd=Object.keys(TAC).filter(k=>TAC[k].bad.includes(n)).map(k=>TS[k]).join('·');bev(ctx,cx+42,cy+32,15,13,'#2a8a3c','#4ab85c','#145a24','#0c2a14');tx('강',cx+49.5,cy+33,'#f4fff0','center',1,0);tx(gd||'없음',cx+61,cy+34,'#1e6a2c','left',1,0);bev(ctx,cx+42+CO,cy+32,15,13,'#b83020','#e05848','#701810','#2a0c08');tx('약',cx+42+CO+7.5,cy+33,'#fff0ec','center',1,0);tx(bd.split('·').length>=4?'대부분':bd||'없음',cx+42+CO+19,cy+34,'#9a2010','left',1,0)}
   for(let p=0;p<3;p++){ctx.fillStyle=p<lv?'#e8b020':'#8a7a5a';ctx.fillRect(cx+cw-34+p*10,cy+7,8,8)}
   wrapK(PORT&&FS[n]?FS[n]:F.fx,cw-48).slice(0,1).forEach((l,k)=>tx(l,cx+42,cy+21+k*11,'#4a3a22','left',1,0));
   const co=lv<3?FCOST[lv]:0,ok=lv<3&&save.merit>=co;btn(cx+42,cy+chh-18,cw-50,14,lv>=3?'최대 강화':'강화 공훈 '+co,lv>=3?'#6a7a4a':ok?'#855836':'#9a8a70','#b07a4e','#3b2414',ok,()=>{if(save.merit>=co&&lv<3){save.merit-=co;save.formLv[n]=lv+1;persist();sfx('reveal')}else sfx('tick',2)},'fu'+i0);
   if(on)hit(cx,cy,cw,chh-20,()=>{applyForm(n);return true},'fm'+i0)});
  if(FNP>1){const by=y+h-44;btn(x+8,by,52,18,'◀ '+(fmPg+1)+'/'+FNP,'#855836','#b07a4e','#3b2414',fmPg>0,()=>{fmPg--;sfx('pop')},'fpgL');btn(x+w-60,by,52,18,(fmPg+1)+'/'+FNP+' ▶','#855836','#b07a4e','#3b2414',fmPg<FNP-1,()=>{fmPg++;sfx('pop')},'fpgR')}
  tx(editing()?(PORT?'눌러서 자동 배치 · 강화 +30%/단계':'눌러서 부대를 자동 배치 · 강화로 진형 효과 +30%/단계(영구)'):'던지기를 마치면 진형을 쓸 수 있습니다',x+w/2,y+h-26,'#5a4430','center',1,0);
  tx(PORT?'붉은=근접 · 푸른=원거리 · 주황=아무나':'붉은 칸=근접 · 푸른 칸=원거리 · 주황=아무나 — 자리에 맞는 병사가 있어야 진형이 성립',x+w/2,y+h-13,'#5a4430','center',1,0)}
  else if(ui.tab=='CODEX'){drawCodex(x,y,w,h,tc,ts)}}
// ---------- 도감 ----------
const SILH={};function silh(cv,key){if(SILH[key])return SILH[key];const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const g=o.getContext('2d');g.drawImage(cv,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#2a2018';g.fillRect(0,0,o.width,o.height);return SILH[key]=o}
let cxTab=0,cxPage=0,cxSel=null,fmPg=0;
function cxList(k){const c=save.cx||{h:{},r:{},f:{},s:{}};
 if(k==0)return HLIST.map(h=>({id:h.name,h,on:!!c.h[h.name]})).sort((a,b)=>(b.on-a.on)||(('SAB'.indexOf(a.h.tier))-('SAB'.indexOf(b.h.tier))));
 if(k==1)return RELICS.map(r=>({id:r.id,r,on:!!c.r[r.id]}));
 if(k==2)return Object.keys(FORMS).map(n=>({id:n,fm:n,on:!!c.f[n]}));
 return[...SYNI.map(z=>({id:z.n,sy:z.n,on:!!c.s[z.n],t:z.t})),...HSYN.map(Z=>({id:Z.n,sy:Z.n,on:!!c.s[Z.n],t:Z.who.join('·')+(Z.k?' 중 '+Z.k+'명':'')+' — '+(Z.atk&&Z.hp?'공격·체력 +'+Math.round(Z.atk*100)+'%':Z.atk?'공격 +'+Math.round(Z.atk*100)+'%':'체력 +'+Math.round(Z.hp*100)+'%')+' · '+Z.h}))]}
function cxDetail(it){if(it.h)return[it.h.name+'  ('+(it.h.tier+'급')+' '+TYPES[it.h.f].n+')',it.h.desc||'',(window.heroQuote&&heroQuote(it.h.name,null))||''];
 if(it.r)return[it.r.n+'  ('+GRADE[it.r.g].n+')',it.r.d,''];if(it.fm)return[it.fm,FORMS[it.fm].d,FORMS[it.fm].fx];
 return[it.sy,it.t||'','']}
let eShopPg=0,relPg=0;
let lbConf=0,lbConfT=0;
function lobbyStory(){ui.lobby=null;if(endless){exitEndless();persist();newRun()}else openPrep()}
function lobbyEndless(){ui.lobby=null;if(!endless)startEndless(true)}
function lobbyRestart(){if(performance.now()-lbConfT>3000)lbConf=0;if(lbConf!=1){lbConf=1;lbConfT=performance.now();sfx('tick',2);return}lbConf=0;exitEndless();save.stage=save.runStart=0;resetRun();persist();ui.lobby=null;ui.tab=null;ui.modal=null;newRun()}
function lobbyWipe(){if(performance.now()-lbConfT>3000)lbConf=0;if(lbConf!=2){lbConf=2;lbConfT=performance.now();sfx('tick',2);return}window.WIPE=1;try{localStorage.removeItem('dice-formation-save')}catch(_){}location.reload()}
let bigOff=0;
function rbox(x,y,w,h,r,fill,stroke,lw){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke()}ctx.restore()}
function drawLobby(dt){const L=ui.lobby;if(!L)return;bigOff=1;try{drawLobby0(dt)}finally{bigOff=0}}
function drawLobby0(dt){const L=ui.lobby;L.t+=dt;if(lbConf&&performance.now()-lbConfT>3000)lbConf=0;
 lobbyBG(ctx,VW,VH,CX,PORT,L.t);hit(0,0,VW,VH,()=>true,'lbbg');
 const S=PORT?1.75:1.05,oy=VH/2,T=L.t;ctx.save();ctx.translate(CX,oy);ctx.scale(S,S);ctx.translate(-CX,-oy);
 const top=oy-178;txt('짭국지',CX,top+4,30,'#ffd040');tx('주사위로 병력을 모아 진형으로 싸우는 삼국지 도트 전술',CX,top+40,'#cdb98f','center',1,0);
 const bw=272,bh=40,bx=CX-bw/2;let by=top+66;const regs=[];
 const B=(lab,sub,pri,fn,id,x,w)=>{x=x==null?bx:x;w=w||bw;const pu=pri?.5+.5*Math.sin(T*3):0;rbox(x,by,w,bh,10,pri?'#40301a':'#2a1f17',pri?'rgba(236,184,64,'+(.75+.25*pu).toFixed(2)+')':'#6a5238',pri?2:1.5);
  tx(lab,x+w/2,by+8,'#fff4d8','center',1,0);tx(sub,x+w/2,by+23,pri?'#e8cf98':'#a89878','center',1,0);regs.push([x,by,w,bh,fn,id])};
 const prog=save.stage>0||save.best>0||save.runs>0;B(prog?'이어서 하기':'시작하기',prog?'스토리 모드 · 스테이지 '+(save.stage+1)+' / '+STAGES.length:'스토리 모드 · 새 원정 시작',1,lobbyStory,'lbstory');by+=bh+8;
 B('장수 대결','공훈으로 덱 편성 · 장수 진형전 + 일기토',0,()=>{ui.lobby=null;ui.duel=dOpen();sfx('horn')},'lbduel');by+=bh+8;
 B('도감','장수 능력치 · 보물 · 진형 · 시너지',0,()=>{ui.lobby=null;ui.duel=dexOpen();sfx('pop')},'lbdex');by+=bh+8;
 {const hw=(bw-8)/2;B('수성전','합비 사수 · 성벽 방어',0,sgOpenUI,'lbsiege',bx,hw);B('무제한 모드','최고 웨이브 '+(save.endBest||0),0,lobbyEndless,'lbend',bx+hw+8,hw);by+=bh+8}
 {const hw=(bw-8)/2;B('도움말','체험형 안내',0,helpOpen,'lbhelp',bx,hw);B('설정','소리 · 글씨 크기',0,setOpen,'lbset',bx+hw+8,hw);by+=bh+8}
 by+=4;{const gw=(bw-8)/2,sm=(x,w,lab,on,fn,id)=>{rbox(x,by,w,20,8,on?'#3a2418':'rgba(0,0,0,0)',on?'#e0a060':'#4a3c2c',1.5);tx(lab,x+w/2,by+6,on?'#ffb878':'#a89878','center',1,0);regs.push([x,by,w,20,fn,id])};
  if(prog){sm(bx,gw,lbConf==1?'정말? 한 번 더':'처음부터',lbConf==1,lobbyRestart,'lbrestart');sm(bx+gw+8,gw,lbConf==2?'정말 삭제? 한 번 더':'전체 초기화',lbConf==2,lobbyWipe,'lbwipe')}
  else sm(CX-gw/2,gw,lbConf==2?'정말 삭제? 한 번 더':'전체 초기화',lbConf==2,lobbyWipe,'lbwipe');
  tx(lbConf==1?'지금 원정을 버리고 1스테이지부터 (강화 유지)':lbConf==2?'모든 기록이 삭제됩니다':'처음부터는 공훈·강화 유지 · 초기화는 전부 삭제',CX,by+27,lbConf?'#ffb878':'#8a7a62','center',1,0)}
 ctx.restore();
 for(const [x,y,w,h,fn,id] of regs)hit(CX+(x-CX)*S,oy+(y-oy)*S,w*S,h*S,fn,id)}
function drawEndShop(x,y,w,h,tc,ts){
 PIX.drawText(ctx,'무제한 런 · 웨이브 '+endless.w+' · 최고 '+(save.endBest||0)+' · 공훈 '+endless.left+'/'+endless.bud+' · 장수 '+endless.hb+'/3',x+w/2,y+7,tc,ts,'center',1);
 const ups=endless.up.map((v,i)=>v?TYPES[i].n+'+'+v:'').filter(Boolean);tx('이번 런 강화: '+(ups.length?ups.join(' '):'없음 (아래 병사 강화 또는 보스 후 주사위)'),x+w/2,y+26,'#1e6a2c','center',1,0);
 {const hw=(w-22)/2,ry=y+40,fr=eFresh();
  const row=(bx0,t1,cur,costTxt,mx,on,fn,id)=>{ctx.fillStyle='#e4cf9a';ctx.fillRect(bx0,ry,hw,28);tx(t1,bx0+6,ry+4,'#3b2414','left',1,0);tx(cur,bx0+6,ry+16,'#7a4a24','left',1,0);const bw=56,bx=bx0+hw-bw-3;bev(ctx,bx,ry+3,bw,22,mx?'#6a7a4a':on?'#855836':'#9a8a70',mx?'#8a9a6a':on?'#b07a4e':'#b0a088','#3b2414','#180c08');tx(mx?'최대':costTxt,bx+bw/2,ry+8,on||mx?'#fff4d8':'#6a5a48','center',1,0);hit(bx,ry+3,bw,22,()=>{fn();return true},id)};
  row(x+8,'주사위 '+endless.dice+'/3개',endless.dice<3?'던지기 전에만 구매':'',endless.dice<3?'공훈 '+EDC[endless.dice-1]:'',endless.dice>=3,fr&&endless.dice<3&&endless.left>=EDC[endless.dice-1],eBuyDice,'edice');
  row(x+14+hw,'던지는 횟수 '+endless.rolls+'/6회',endless.rolls<6?'던지기 전에만 구매':'',endless.rolls<6?'공훈 '+ERC[endless.rolls-3]:'',endless.rolls>=6,fr&&endless.rolls<6&&endless.left>=ERC[endless.rolls-3],eBuyRolls,'erolls')}
 const list=HLIST.filter(h=>save.cx&&save.cx.h[h.name]).sort((a,b)=>(a.tier=='S'?0:1)-(b.tier=='S'?0:1)),cols=PORT?3:5,rows=PORT?3:2,per=cols*rows,pages=Math.max(1,Math.ceil(list.length/per));eShopPg=Math.min(eShopPg,pages-1);
 const hy=y+74,cw=(w-16)/cols,chh=PORT?34:32;
 if(!list.length)tx('도감에 발견한 장수가 없습니다. 장수는 주사위 페어·트리플로 얻어 발견하세요.',x+w/2,hy+10,'#5a4430','center',1,0);
 list.slice(eShopPg*per,eShopPg*per+per).forEach((hh,i)=>{const cx=x+8+(i%cols)*cw,cy=hy+Math.floor(i/cols)*(chh+3),cost=hh.tier=='S'?6:3,got=usedH.has(hh.name),on=!got&&endless.left>=cost&&endless.hb<3&&!seq;
  bev(ctx,cx,cy,cw-3,chh,got?'#6a8a4a':on?'#855836':'#9a8a70',got?'#8aaa6a':on?'#b07a4e':'#b0a088','#3b2414','#180c08');
  tx(hh.name,cx+(cw-3)/2,cy+5,on||got?'#fff4d8':'#6a5a48','center',1,0);tx(got?'출전 중':TYPES[hh.f].n+' · '+cost+'공훈',cx+(cw-3)/2,cy+18,got?'#d8f0c0':on?(hh.tier=='S'?'#ffd040':'#ffe890'):'#6a5a48','center',1,0);hit(cx,cy,cw-3,chh,()=>{eBuyHero(hh.name);return true},'eh'+i)});
 {const uy=hy+rows*(chh+3)+8,uc=PORT?3:6,uw=(w-16)/uc;tx('병사 강화 (이번 런 · 공·방·체 +10%)',x+w/2,uy,'#1e6a2c','center',1,0);
  for(let f=1;f<=6;f++){const i=f-1,cx=x+8+(i%uc)*uw,cy=uy+14+Math.floor(i/uc)*35,v=endless.up[f],mx=v>=EUPM,c=eUpCost(f),on=!mx&&endless.left>=c&&!seq&&phase=='prep';
   bev(ctx,cx,cy,uw-3,32,mx?'#6a7a4a':on?'#855836':'#9a8a70',mx?'#8a9a6a':on?'#b07a4e':'#b0a088','#3b2414','#180c08');
   tx(TYPES[f].n+' +'+v,cx+(uw-3)/2,cy+5,on||mx?'#fff4d8':'#6a5a48','center',1,0);tx(mx?'최대':'공훈 '+c,cx+(uw-3)/2,cy+18,on?'#ffe890':mx?'#d8f0c0':'#6a5a48','center',1,0);hit(cx,cy,uw-3,32,()=>{eBuyUp(f);return true},'eup'+f)}}
 if(pages>1){const py=y+h-34;btn(x+8,py,44,16,'◀','#855836','#b07a4e','#3b2414',true,()=>{eShopPg=(eShopPg+pages-1)%pages;return true},'epp');btn(x+w-52,py,44,16,'▶','#855836','#b07a4e','#3b2414',true,()=>{eShopPg=(eShopPg+1)%pages;return true},'epn');tx((eShopPg+1)+'/'+pages,x+w/2,py+4,'#5a4430','center',1,0)}
 {const bx=x+w/2-50,by2=y+h-17;bev(ctx,bx,by2-1,100,16,'#7a4a3a','#a86a58','#3b2414','#180c08');tx('무제한 런 포기',bx+50,by2+3,'#fff4d8','center',1,0);hit(bx,by2-1,100,16,()=>{if(phase=='prep'&&!seq){exitEndless();persist();ui.tab=null;newRun();ui.lobby={t:0}}return true},'eleave')}
 tx('보상 없음 · 지금까지 모은 공훈 전부를 쓸 수 있고 실제 공훈은 줄지 않아요',x+w/2,y+h-(pages>1?50:31),'#7a4a24','center',1,0)}
function drawCodex(x,y,w,h,tc,ts){const c=save.cx||{h:{},r:{},f:{},s:{},c:{}},keys=['h','r','f','s'],NM=['장수','보물','진형','시너지'];
 const cnt=k=>cxList(k).filter(i=>i.on).length;
 PIX.drawText(ctx,'도감 · '+NM[cxTab]+' '+cnt(cxTab)+'/'+cxList(cxTab).length,x+w/2,y+7,tc,ts,'center',1);
 const bw=(w-16-9)/4;NM.forEach((n,i)=>{const on=cxTab==i;btn(x+8+i*(bw+3),y+25,bw,20,n+' '+cnt(i),on?'#855836':'#b8a88a',on?'#c08a5a':'#d0c4a8','#3b2414',true,()=>{cxTab=i;cxPage=0;cxSel=null;sfx('tick')},'cxt'+i,null,1)});
 const list=cxList(cxTab),top=y+52,detH=48,area=h-52-detH-20;let cw=cxTab==3?w-16:cxTab==2?(w-20)/2:Math.max(60,Math.min(84,(w-16)/Math.floor((w-16)/70))),chh=cxTab==0?64:cxTab==1?58:cxTab==2?40:34;
 const cols=cxTab>=2?(cxTab==2?2:1):Math.floor((w-16)/cw),rows=Math.max(1,Math.floor(area/(chh+3))),per=cols*rows,np=Math.ceil(list.length/per);cxPage=Math.min(cxPage,np-1);
 list.slice(cxPage*per,cxPage*per+per).forEach((it,j)=>{const cx=x+8+(j%cols)*(cw+(cxTab==2?4:0)),cy=top+Math.floor(j/cols)*(chh+3),sel=cxSel==it.id,tw=cw-(cxTab==2?0:3);
  const G=it.h?(it.h.tier=='S'?['#b8782a','#f0b850']:it.h.tier=='B'?['#5a6a5a','#8a9a8a']:['#3a6aa8','#6a9ad8']):it.r?[GRADE[it.r.g].col,GRADE[it.r.g].hi]:['#8a7a62','#b4a484'];
  bev(ctx,cx,cy,tw,chh,it.on?G[0]:'#6a5a48',it.on?G[1]:'#8a7a62',sel?'#ffd040':'#3b2414','#180c08');
  if(it.h){const S=heroSprite(it.h.f,it.h.name),fr=S.a.idle[0];if(window.lookSprite)for(const kk in S.v)lookSprite(S.v[kk]);const sc=Math.min(1,(chh-18)/fr[3],(tw-8)/fr[2]),dw=Math.round(fr[2]*sc),dh=Math.round(fr[3]*sc),src=it.on?S.v.h:silh(S.v.h,it.id);ctx.drawImage(src,fr[0],fr[1],fr[2],fr[3],cx+Math.round((tw-dw)/2),cy+3+Math.round((chh-18-dh)/2),dw,dh);tx(it.on?it.h.name:'???',cx+tw/2,cy+chh-13,it.on?'#fff4d8':'#a8987a','center',1,0)}
  else if(it.r){const ic=RICON(it.r.id);ctx.save();if(!it.on)ctx.globalAlpha=.35;ctx.drawImage(ic,cx+Math.round(tw/2)-18,cy+3,36,36);ctx.restore();tx(it.on?it.r.n:'???',cx+tw/2,cy+41,it.on?'#fff4d8':'#a8987a','center',1,0)}
  else if(it.fm){const F=FORMS[it.fm];for(let ll=0;ll<3;ll++)for(let c2=0;c2<3;c2++){const occ=F.mini.some(m=>m[0]==c2&&m[1]==ll),rl=occ&&(F.cells.find(z=>z[0]==c2&&z[1]==ll)||[])[2];ctx.fillStyle=occ?(it.on?(rl=='R'?'#3060c0':rl=='A'?'#c08020':'#c03030'):'#6a5a48'):'#a8987a';ctx.fillRect(cx+6+(2-c2)*9,cy+5+ll*10,7,7)}tx(it.on?it.fm:'???',cx+40,cy+8,it.on?'#7a2410':'#a8987a','left',1,0);if(it.on)tx(FS_[it.fm]||'',cx+40,cy+22,'#4a3a22','left',1,0)}
  else{tx(it.on?it.sy:'???',cx+8,cy+10,it.on?'#fff4d8':'#a8987a','left',1,0)}
  hit(cx,cy,tw,chh,()=>{cxSel=cxSel==it.id?null:it.id;sfx('tick');return true},'cx'+j)});
 if(np>1){btn(x+8,y+h-20,40,16,'<','#855836','#b07a4e','#3b2414',cxPage>0,()=>{cxPage--;cxSel=null},'cxL');btn(x+w-48,y+h-20,40,16,'>','#855836','#b07a4e','#3b2414',cxPage<np-1,()=>{cxPage++;cxSel=null},'cxR');tx((cxPage+1)+'/'+np,x+w/2,y+h-17,'#5a4430','center',1,0)}
 const it=list.find(i=>i.id==cxSel),bt=y+h-detH-22;bev(ctx,x+8,bt,w-16,detH,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 if(it&&it.on){const d=cxDetail(it);tx(d[0],x+14,bt+4,'#7a2410','left',1,0);wrapK(d[1],w-32).slice(0,2).forEach((l,i)=>tx(l,x+14,bt+17+i*11,'#3b2414','left',1,0));if(d[2])tx(d[2].slice(0,40),x+14,bt+detH-12,'#5a4430','left',1,0)}
 else tx(it?'아직 만나지 못했습니다':'눌러서 설명을 보세요 · 수집 보상: 공훈',x+w/2,bt+18,'#8a7a62','center',1,0)}
const FS_={'방진':'앞줄 받는 피해 -20%','학익진':'후면 공격 +70%','어린진':'선두 공격 +30%','원진':'받는 피해 -10%','장사진':'뒤쪽 피해 -15%','안행진':'원거리 +15%','종대':'중앙 줄 +20%'};
const FN={H:'한군',C:'반동탁 연합',Y:'원소군',W:'위',S:'촉',O:'오'};
function facs(s){return[...s.al].map(t=>FN[t]).join('·')}
// ---------- 모달 ----------
function drawModal(dt){const m=ui.modal;if(!m)return;m.t+=dt;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,VW,VH);
 const S=PORT?1.7:1,w=240,L0=m.lines.filter(Boolean),lines=L0.flatMap((l,i)=>i==0?[l]:wrapK(l,w-24)),h=48+lines.length*14+26+(m.btn3?24:0),x=CX-w/2,y=(VH/S-h)/2|0,oy=VH/2;
 ctx.save();ctx.translate(CX,oy);ctx.scale(S,S);ctx.translate(-CX,-oy);const dy=Math.round(oy-VH/2/S*0)+0,Y=Math.round(oy-h/2);
 bev(ctx,x,Y,w,h,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 lines.forEach((s,i)=>{if(i==0)txt(s,CX,Y+18,22,m.kind=='win'?'#e08a10':'#c03030');else tx(s,CX,Y+34+i*14,'#3b2414','center',1,0)});
 const bw=m.btn2?112:110,bx=m.btn2?CX-bw-4:CX-bw/2,by=Y+h-26-(m.btn3?24:0);bev(ctx,bx,by,bw,18,'#247834','#58c868','#14481e','#101810');tx(m.btn,bx+bw/2,by+4,'#f4ffe8','center',1,0);
 if(m.btn2){bev(ctx,CX+4,by,bw,18,'#2a5a98','#5a90d0','#143058','#101018');tx(m.btn2,CX+4+bw/2,by+4,'#f0f6ff','center',1,0)}
 if(m.btn3){bev(ctx,CX-bw-4,by+24,bw*2+8,18,'#5a4a40','#8a7a70','#2a1e18','#100804');tx(m.btn3,CX,by+28,'#fff4d8','center',1,0)}
 ctx.restore();
 if(m.btn3)hit(CX+(-bw-4)*S,oy+(by+24-oy)*S,(bw*2+8)*S,18*S,()=>{const cb=m.cb3;ui.modal=null;cb()},'modal3');
 hit(CX+(bx-CX)*S,oy+(by-oy)*S,bw*S,18*S,()=>{const cb=m.cb;ui.modal=null;cb()},'modal');
 if(m.btn2)hit(CX+(4)*S,oy+(by-oy)*S,bw*S,18*S,()=>{const cb=m.cb2;ui.modal=null;cb()},'modal2')}
// ---------- 장수 컷신 ----------
function drawSeq(t){const s=seq;
 if(s.phase=='hype'){const tr=s.queue.some(q=>q.tr),k=Math.min(1,s.pt/.25);ctx.fillStyle=tr?'rgba(40,0,0,.62)':'rgba(0,0,8,.5)';ctx.fillRect(0,0,VW,VH);
  if(tr){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle='#ff4020';for(let i=0;i<14;i++){const a=i/14*6.283+t*2;ctx.beginPath();ctx.moveTo(VW/2,VH/2);ctx.lineTo(VW/2+Math.cos(a)*900,VH/2+Math.sin(a)*900);ctx.lineTo(VW/2+Math.cos(a+.12)*900,VH/2+Math.sin(a+.12)*900);ctx.fill()}ctx.restore()}
  txt(tr?'트리플!!':'페어!',VW/2+(tr?Math.round((Math.random()-.5)*6):0),VH/2+10,Math.round((tr?44:30)+k*(tr?34:20)),tr?'#ff5a30':'#ffd040')}
 if(s.phase=='sil'&&s.cur){const B=csBox(s.cur,.5),u=clamp01(s.pt/1.3);ctx.save();csSpot(s.cur,u,t,B);txt(TYPES[s.cur.f].n+' 장수가 나타난다...',VW/2,VH-34,22,'#ffe0a0');if(s.pt>1.35)csFlash((s.pt-1.35)*3);ctx.restore()}
 if(s.phase=='pick'&&s.cur)drawPickSeq(s,t);
 if(s.phase=='hero'&&s.cur)drawHeroSeq(s,t)}
// ---------- 메인 렌더 ----------
function renderLand(t,dt){
 ctx.setTransform(SC,0,0,SC,0,0);ctx.imageSmoothingEnabled=false;hits.length=0;
 ctx.drawImage(shellBg,0,0);
 if(!PORT)drawTop();drawTray(t);drawTParts(dt);
 THM.on=false;renderField(t,dt);THM.on=true;
 if(!PORT)tx((/^\[BOSS\]/.test(st.n)?'보스 ':'')+st.k+(endless?'':' ('+st.yr+')'),CX,38,'#3b2414','center',1,0);
 if(!PORT)drawBench();drawTabs()}
function renderOver(t,dt){
 THM.on=false;if(seq&&!seq.hp)drawSeq(t);THM.on=true;uxCheck();promoUpd();tabGuide();drawModal(dt);drawRelicPick(dt);drawLobby(dt);drawHelp(dt);if(seq&&seq.hp){THM.on=false;drawSeq(t);THM.on=true}drawDuel(dt);drawCoach(dt);drawConf(dt);drawSet(dt);drawPromo(dt);drawUx(dt);if(ui.chest)drawChestSeq(ui.chest,dt);drawSiege(dt);musTick(...musScene());THM.on=false}
// ---------- 세로·와이드 레이아웃 ----------
const TABL=[['UNIT','tab_UNIT',0,0,1],['SHOP','tab_SHOP',1,0,1],['STAGE','tab_BAG',0,1,1],['RELIC','tab_REL',1,1,1],['FORM','tab_DEF',0,2,2],['CODEX','tab_DEX',1,2,1]];
// 확대창: 보이는 가로 범위 [a,b]에 맞춰 배치 구역·진영 열 위치를 조정(가로 화면은 원래 값)
function setCam(a,b){VX0=a;VX1=b;if(a<=0&&b>=596){ZX0=28;PX[0]=228;PX[1]=148;PX[2]=68;EX[0]=368;EX[1]=448;EX[2]=528}
 else{ZX0=a+14;PX[2]=ZX0+20;PX[1]=PX[2]+72;PX[0]=PX[1]+72;EX[2]=b-28;EX[1]=EX[2]-72;EX[0]=EX[1]-72}}
function bakeLayout(){
 const c=document.createElement('canvas');c.width=screen.width;c.height=screen.height;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(SC,0,0,SC,0,0);
 const on0=THM.on;THM.on=true;wood(g,0,0,CVW,CVH);
 if(!PORT){HY=0;setCam(0,596);const ox=Math.floor((CVW-800)/2);REG=[{dx:ox,dy:0,dw:800,dh:450,sx:0,sy:0,k:1}];LP=null;
  g.fillStyle='#140e0a';g.fillRect(ox-3,0,3,CVH);g.fillRect(ox+800,0,3,CVH)}
 else{HY=18;const kt=1,sw=Math.round(596/kt),k=596/sw,Fh=Math.round(356*k);setCam(Math.max(0,Math.round(292-sw/2)),Math.max(0,Math.round(292-sw/2))+sw);
  const bh0=Math.round(198*1.9),ex0=CVH-(54+Fh+2+4+56+4+50+4+bh0+6),fe=Math.max(0,Math.min(Math.round(Fh*.46),ex0-16)),Fd=Fh+fe,ky=Fd/356,gg=Math.max(0,Math.min(30,Math.floor((ex0-fe)/6)));BNH=0;
  const fy=54,ty=fy+Fd+2,ay=ty+4+gg,ah=56,th=50,cy=ay+ah+4+gg,tby=CVH-6-th,shH=tby-4-cy;
  const R=(dx,dy,sx,sy,sw,sh,k)=>({dx,dy,dw:sw*k,dh:sh*k,sx,sy,k});
  BNY=ty;AB={ay,ah,tby,th,cy};HUDR={x:4,y:cy-2,w:588,h:shH+4};REGZ={dx:0,dy:fy,dw:596,dh:Fd,sx:FX+VX0,sy:FY,k,ky};
  const kS=596/PWd;PHd=Math.floor(shH/kS);PH0=PHd;REGS={dx:0,dy:cy,dw:596,dh:PHd*kS,sx:FX+8,sy:POY+4,k:kS};PHP=Math.max(PHd,Math.min(780,Math.floor((tby-4-58)/kS)-46));REGP={dx:0,dy:58,dw:596,dh:(PHP+46)*kS,sx:FX+8,sy:POY+4,k:kS};
  const bh=Math.round(198*1.9),cyc=cy+Math.max(0,Math.round((shH-bh)/2));
  REGC=[R(4,cyc,6,48,146,198,1.9)];IB={x:290,y:cyc-2,w:300,h:bh+4};REG=[REGZ,...REGC];LP={};
  bev(g,0,0,CVW,52,'#2a3b42','#47606a','#192428','#11181c');g.fillStyle='#11181c';g.fillRect(0,26,CVW,1);g.fillStyle='#47606a';g.fillRect(0,27,CVW,1);
  g.fillStyle='#140e0a';g.fillRect(0,52,CVW,2);g.fillRect(0,fy+Fd,CVW,2);
  for(const q of REGC){bev(g,q.dx-2,q.dy-2,q.dw+4,q.dh+4,'#5c3c24','#855836','#382212','#140e0a')}}
 bgP=c;THM.on=on0}
function drawTopP(){
 const sc=2;let x=6;const ic=(im,x,y)=>ctx.drawImage(im,x,y,im.width*2,im.height*2);
 if(SPC&&SPC.k=='merit')spotBox(3,2,150,32);hitN(3,2,150,32,()=>{meritSeen();return true},'meritHud');
 const seg=(im,lab,v,col)=>{ic(im,x,5);x+=im.width*2+4;tx(lab,x,9,col||'#f8e6b8','left',sc);x+=PIX.width(lab,sc)+6;tx(String(v),x,7,col||'#f8e6b8','left',3);x+=PIX.width(String(v),3)+16};
 seg(PS.coin,'공훈',endless?endless.left:save.merit,'#ffd040');seg(PS.helmet,'부대',army.length);seg(PS.redDie,'주사위',st.d);
 tx('라운드',x,9,'#f8e6b8','left',sc);x+=PIX.width('라운드',sc)+6;tx((mode=='roll'?Math.min(st.r,st.r-rollsLeft+1):st.r)+'/'+st.r,x,7,'#f8e6b8','left',3);
 if(endless){tx('무제한 런 · 웨이브 '+endless.w+' · 최고 '+(save.endBest||0),6,31,'#f8e6b8','left',2);return}
 tx((save.stage+1)+'/'+STAGES.length+'  '+(/^\[BOSS\]/.test(st.n)?'보스 ':'')+st.k+' ('+st.yr+')',6,31,'#f8e6b8','left',2);
 {const a=(save.stage+1)+'/'+STAGES.length+'  '+(/^\[BOSS\]/.test(st.n)?'보스 ':'')+st.k+' ('+st.yr+')',ex=nextBossTxt(),ax=6+PIX.width(a,2)+8;if(ax+PIX.width(ex,1)<CVW-150)tx(ex,ax,34,'#ff9a80','left',1,0)}
 }
function topBtnsP(){const y=28,h=22,B=(x,w,l,f,hi,lo,fn,id)=>{bev(ctx,x,y,w,h,f,hi,lo,'#180c08');tx(l,x+w/2,y+4,'#fff4d8','center',2);hitN(x,y,w,h,()=>{fn();return true},id)};
 let x=CVW-6;x-=44;B(x,44,'설정','#3a4a50','#5a7078','#1c2a30',setOpen,'mute');x-=44;B(x,40,'X'+speed,'#3a4a50','#5a7078','#1c2a30',()=>{speed=speed==1?2:speed==2?3:1},'speed');
 if(phase=='prep'&&!seq){x-=48;B(x,44,'로비','#5a6a8a','#8a9ac0','#2a2a3a',()=>{ui.lobby={t:0}},'tolobby')}}
function drawBattleHud(){const R=HUDR;if(!R)return;bev(ctx,R.x,R.y,R.w,R.h,'#14222e','#0a1218','#4a6676','#0a0e12');
 let a=0,am=1,b=0,bm=1;const cnt={p:{},e:{}},tot={p:{},e:{}},hs={p:[],e:[]};
 for(const q of squads){const al=q.figs.filter(f=>!f.dead&&!f.gone&&!q.rout).length,hp=q.figs.reduce((x,f)=>x+(f.dead||f.gone?0:f.hp),0),mx=q.figs.reduce((x,f)=>x+(f.max||0),0)||1;
  if(q.side=='p'){a+=hp;am+=q.hpMax}else{b+=hp;bm+=q.hpMax}
  if(q.hero)hs[q.side].push({n:q.hero.name,r:clamp(hp/mx,0,1),dead:!q.figs.some(f=>!f.dead&&!f.gone),f:q.f});
  else{cnt[q.side][q.f]=(cnt[q.side][q.f]||0)+al;tot[q.side][q.f]=(tot[q.side][q.f]||0)+q.figs.length}}
 const x0=R.x+10,bw=R.w-132;let y=R.y+10;
 const bar=(lab,v,col,yy)=>{tx(lab,x0,yy+1,col=='#4a7ee0'?'#9ac0ff':'#ff9a90','left',2,0);ctx.fillStyle='#000';ctx.fillRect(x0+56,yy,bw,20);ctx.fillStyle=col;ctx.fillRect(x0+58,yy+2,Math.round((bw-4)*clamp(v,0,1)),16);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x0+58,yy+2,Math.round((bw-4)*clamp(v,0,1)),3);tx(Math.round(clamp(v,0,1)*100)+'%',x0+56+bw+6,yy+2,'#e4eef6','left',2,0)};
 bar('아군',a/am,'#4a7ee0',y);bar('적군',b/bm,'#d84a4a',y+28);
 if(endless)tx('웨이브 '+endless.w,R.x+R.w-10,y+58,'#ffe890','right',2,0);else if(wv&&wv.total>1)tx('웨이브 '+Math.min(wv.total,wv.n)+'/'+wv.total,R.x+R.w-10,y+58,'#ffe890','right',2,0);
 y+=80;ctx.fillStyle='#4a6676';ctx.fillRect(R.x+6,y-6,R.w-12,1);
 for(const [side,lab,col] of [['p','아군','#9ac0ff'],['e','적군','#ff9a90']]){tx(lab,x0,y+3,col,'left',2,0);for(let f=1;f<=6;f++){const xx=R.x+66+(f-1)*86;ctx.drawImage(PS['w'+f],0,0,10,10,xx,y,22,22);const c=cnt[side][f]||0,t_=tot[side][f]||0;tx(t_?c+'/'+t_:'-',xx+26,y+3,!t_?'#5a6a74':c?'#e4eef6':'#7a5a5a','left',2,0)}y+=32}
 y+=4;ctx.fillStyle='#4a6676';ctx.fillRect(R.x+6,y-4,R.w-12,1);
 const rowH=30,cap=Math.max(1,Math.floor((R.y+R.h-8-y)/rowH));let k=0;
 for(const side of['p','e']){for(const h of hs[side]){const col=k%2,row=k>>1;if(row>=cap)break;const xx=R.x+10+col*292,yy=y+row*rowH;
   tx(h.n,xx,yy+2,h.dead?'#6a6a6a':side=='p'?'#ffd040':'#ff9a90','left',2,0);ctx.fillStyle='#000';ctx.fillRect(xx+80,yy+3,130,16);ctx.fillStyle=h.dead?'#444':side=='p'?'#58c868':'#d84a4a';ctx.fillRect(xx+82,yy+5,Math.round(126*h.r),12);if(h.dead)tx('전사',xx+216,yy+3,'#8a8a8a','left',1,0);k++}}
 if(!k)tx('장수 없음',R.x+R.w/2,y+8,'#6a7a84','center',2,0)
 {const by=R.y+R.h-58;ctx.fillStyle='#4a6676';ctx.fillRect(R.x+6,by-8,R.w-12,1);tx('상성 (화살표 = 이김)',R.x+10,by,'#cdb98f','left',2,0);for(let f=1;f<=6;f++){const xx=R.x+12+(f-1)*96;ctx.drawImage(PS['w'+f],0,0,10,10,xx,by+26,20,20);tx('>',xx+26,by+29,'#ffd040','left',2,0);ctx.drawImage(PS['w'+BEATS[f]],0,0,10,10,xx+46,by+26,20,20)}}}
function drawInfoP(){if(!IB||ui.tab)return;if(phase!='prep'&&HUDR){drawBattleHud();return}const{x,y,w,h}=IB;bev(ctx,x,y,w,h,'#14222e','#0a1218','#4a6676','#0a0e12');
 if((relPress&&relPress.h.id=='dh'&&performance.now()-relPress.t>=420)||(!MOB&&hov=='dh')){tx('병사 상성',x+8,y+8,'#ffd040','left',2,0);
  const NT={1:'후열 궁병 사냥, 창병 정면은 위험',2:'두꺼운 방어, 검병을 막아 세움',3:'창병을 파고듦, 승급하면 방패병',4:'극병 갑옷을 뚫음, 천적 없음',5:'긴 창으로 기병을 저지',6:'곡사 지원, 검병을 압도'};
  for(let f=1;f<=6;f++){const lo=LOSERS(f),yy=y+34+(f-1)*52;ctx.drawImage(PS['w'+f],x+8,yy,20,20);
   tx(f+'기 '+TYPES[f].n+'  방어 '+Math.round((DEFB[f]||0)*100)+'%',x+34,yy,'#f0e8c8','left',1,0);tx('강함 '+TYPES[BEATS[f]].n+'  ·  약함 '+(lo.length?lo.map(k=>TYPES[k].n).join('·'):'없음'),x+34,yy+13,'#9ac8e8','left',1,0);tx(NT[f],x+34,yy+26,'#d8c8a8','left',1,0)}
  tx('상성 우세 +50% / 열세 -30% 피해',x+8,y+h-34,'#ffe890','left',1,0);tx('주사위 눈 = 병사 수 (1기병 ~ 6궁병)',x+8,y+h-20,'#ffe890','left',1,0);return}
 const mw=w-16,sc=2,out=[];for(const para of String(lastLog||'').split('\n')){let cur='';for(const ch of para){if(PIX.width(cur+ch,sc)>mw){out.push(cur);cur=ch}else cur+=ch}out.push(cur)}
 const lh=24,n=5;out.slice(-n).forEach((l,i)=>tx(l,x+8,y+8+i*lh,'#f0e8c8','left',sc,0));
 const ay=y+8+Math.max(2,Math.min(n,out.length))*lh+8;ctx.fillStyle='#4a6676';ctx.fillRect(x+6,ay-4,w-12,1);tx('부대 '+army.length,x+8,ay,'#ffd040','left',2,0);
 const ent=[...army].sort((a,b)=>(b.hero?1:0)-(a.hero?1:0)||(b.tier||0)-(a.tier||0)),rh=30,cap=Math.max(1,Math.floor((y+h-24-(ay+22))/rh));
 ent.slice(0,ent.length>cap?cap-1:cap).forEach((e,i)=>{const cy=ay+22+i*rh;ctx.drawImage(PS['w'+e.f],x+8,cy+1,24,24);
  tx(e.hero?e.hero.name:tnm(e.f,evoOf(e.f)),x+40,cy+1,e.hero?'#ffd040':'#e4eef6','left',2,0);tx(e.hero?(e.hero.tier+'급'):'x'+e.n,x+w-10,cy+3,e.hero?'#ffd040':'#9ac8e8','right',2,0)});
 if(ent.length>cap)tx('외 '+(ent.length-cap+1)+'부대',x+44,ay+22+(cap-1)*rh+9,'#8aa4b4','left',1,0);
 if(!army.length)tx('아직 부대가 없습니다',x+8,ay+22,'#6a8696','left',1,0);
 tx('주사위 판을 꾹 누르면 병사 상성 설명',x+w/2,y+h-14,'#6a8696','center',1,0)}
function drawTabsP(){const L=AB,gp=3,TL=TABL.filter(t=>tabOn(t[0])),w=Math.floor((596-12-gp*(TL.length-1))/TL.length),y=L.tby,h=L.th;
 TL.forEach(([id,icn],i)=>{const act=ui.tab==id,x=6+i*(w+gp);
  bev(ctx,x,y,w,h,act?'#8c643c':'#5c4028',act?'#d4a474':'#855e3c','#382414','#140e0a');
  if(act){ctx.fillStyle='#ffd868';ctx.fillRect(x+3,y+3,w-6,3)}
  const im=PS[icn],iw=im.width*2,lw=PIX.width(TABN[id],2),tw=iw+4+lw,x0=x+Math.round((w-tw)/2);
  ctx.drawImage(im,x0,y+Math.round((h-im.height*2)/2),iw,im.height*2);tx(TABN[id],x0+iw+4,y+Math.round(h/2)-11,act?'#fff4d8':'#e8d0a8','left',2);
  if(SPC&&SPC.id==id&&!act){spotBox(x-3,y-3,w+6,h+6);const s_='새 탭! 눌러 보세요',bw_=PIX.width(s_,2)+20,bx_=Math.max(4,Math.min(CVW-bw_-4,x+w/2-bw_/2)),by_=y-34;ctx.fillStyle='rgba(20,12,4,.94)';ctx.fillRect(bx_,by_,bw_,28);ctx.fillStyle='#ffd040';ctx.fillRect(bx_,by_,bw_,2);ctx.fillRect(bx_,by_+26,bw_,2);ctx.fillRect(bx_,by_,2,28);ctx.fillRect(bx_+bw_-2,by_,2,28);const ax_=Math.round(x+w/2);ctx.beginPath();ctx.moveTo(ax_-8,by_+28);ctx.lineTo(ax_+8,by_+28);ctx.lineTo(ax_,by_+38);ctx.closePath();ctx.fill();tx(s_,bx_+10,by_+7,'#ffe890','left',2,0)}
  if(save.ux&&save.ux.nw[id]&&!act&&Math.floor(performance.now()/450)%2){ctx.fillStyle='#e03828';ctx.fillRect(x+w-12,y+2,9,9);ctx.fillStyle='#fff';ctx.fillRect(x+w-9,y+4,3,5)}
  hitN(x,y,w,h,()=>{ui.tab=ui.tab==id?null:id;sfx('pop');return true},'tab'+id)})}
// 하단 고정 행동 바: 던지기 / 배치(진형·자동·전투 개시) / 전투(필살)
function drawActionP(){const L=AB,y=L.ay,h=L.ah;
 const B=(x,w,label,fill,hi,lo,on,fn,id,sc)=>{bev(ctx,x,y,w,h,on?fill:'#4d3a34',on?hi:'#665048',on?lo:'#2e221e','#180c08');tx(label,x+w/2,y+h/2-(sc==3?10:7),on?'#fff4d8':'#a89088','center',sc||2);hitN(x,y,w,h,()=>{if(on)fn();return true},id);AR[id]=[x,w]};
 AR={};
 if(phase=='prep'&&!seq){
  if(mode=='roll'){if(rd.stage=='hold'){const okc=freeDice()>0&&rd.rr>0;B(6,330,'다시 던지기 ('+rd.rr+')','#b87a18','#e8b048','#684408',okc&&!spinning(),roll,'aroll',3);B(342,248,'확정 ✓','#2f9a44','#6ae07c','#0e4a1a',!spinning(),confirmRoll,'askip',2)}
   else{B(6,214,autoRoll?'자동 던지기':spinning()||rd.stage=='rr'?'던지는 중':'주사위 던지기','#b83828','#e86854','#681c14',canRoll()&&!autoRoll,roll,'aroll',3);B(226,196,autoRoll?'중지':'모두 던지기','#7a4a2a','#b07a4e','#3b2414',autoRoll||canAuto(),autoStart,'aauto',2);B(428,160,'건너뛰기','#5a5048','#80746a','#2a221c',idle()&&!autoRoll,skipRoll,'askip',2)}}
  else if(mode=='edit'&&!ui.modal){
   if(army.length>0){const cur=formOf(pv),names=Object.keys(FORMS),lv=cur?(save.formLv[cur]||0):0,pu=Math.sin(Date.now()/260)*.5+.5;
    B(6,150,cur?'진형 '+cur+(lv?' L'+lv:''):'진형 선택',cur?'#2f7a3c':'#4a5a7a',cur?'#58c868':'#7a8ab0',cur?'#14481e':'#222c44',formOK(),()=>{let i=names.indexOf(cur),k=0;do{i=(i+1)%names.length;k++}while(army.length<FMIN[names[i]]&&k<9);applyForm(names[i])},'aform',2);
    B(162,90,'자동','#855836','#b07a4e','#3b2414',true,()=>{autoPlace();selE=null},'aauto',2);B(258,112,'되돌리기','#5a6a8a','#8a9ac0','#2a2a3a',uHist.length>0,uUndo,'aundo',2);
    B(376,214,'전투 개시!',pu>.5?'#2f9040':'#247834','#58c868','#14481e',true,()=>tryFight(),'afight',3)}
   else tx('부대가 없습니다. 던져서 병력을 모으세요',CVW/2,y+h/2-7,'#f4e6cc','center',2)}}
 else if(phase=='battle'&&!result&&cmdOK()){const hs=ultHeroes(),n=hs.length,avail=storyIchiAvail()?286:584,bw=Math.floor((avail-(n-1)*6)/Math.max(1,n));hs.forEach((q,i)=>{const used=q.ultUsed,act=q.ultT>0,lab=(n<=1?q.hero.name+' 필살':q.hero.name)+(used?(act?'…':' 완료'):'!');B(6+i*(bw+6),bw,lab,used?'#4d3a34':'#c05020',used?'#665048':'#f08040',used?'#2e221e':'#702808',!used,()=>doUlt(q),i==0?'acmd':'ault'+i,n>=3?2:3)})}
 if(phase=='battle'&&!result&&storyIchiAvail()){B(298,292,'일기토','#b02838','#e8586a','#601018',true,openStoryIchi,'aichi',3);if(SPC&&SPC.k=='ichi'&&AR.aichi)spotBox(AR.aichi[0]-3,y-3,AR.aichi[1]+6,h+6)}
 {const c=tutCur();const r=c&&AR[TUTP[c.hl]];if(r){ctx.save();ctx.globalAlpha=.55+.45*Math.sin(performance.now()/1000*5);ctx.strokeStyle='#ffd040';ctx.lineWidth=3;ctx.strokeRect(r[0]-3,y-3,r[1]+6,h+6);ctx.restore()}}}
function render(t,dt){THM.on=true;
 if(!OFF){ctx.setTransform(SC,0,0,SC,0,0);renderLand(t,dt);renderOver(t,dt);return}
 if(PORT&&REGZ){PHd=PH0;REG=ui.tab?(ui.prep&&REGP?[REGP]:[REGS,REGZ]):(phase!='prep'?[REGZ]:[REGZ,...REGC])}ctx=offCtx;renderLand(t,dt);ctx=mainCtx;
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(bgP,0,0);ctx.setTransform(SC,0,0,SC,0,0);
 for(const g of REG)ctx.drawImage(off,g.sx*SC,g.sy*SC,g.dw/g.k*SC,g.dh/(g.ky||g.k)*SC,g.dx,g.dy,g.dw,g.dh);
 if(PORT){THM.on=true;drawTopP();topBtnsP();drawTabsP();if(!(ui.prep&&ui.tab))drawActionP();drawInfoP();}
 VW=CVW;VH=CVH;CX=CVW/2;renderOver(t,dt);VW=800;VH=450;CX=FX+W/2}
// ---------- 루프 ----------
let last=performance.now(),acc=0,T=0;
let fEma=1/60;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;fEma+=(dt-fEma)*.05;window.__lowq=fEma>1/42;
 hsCD-=dt;if(hitStop>0)hitStop-=dt;else if((phase=='battle'||phase=='end')&&!ui.duel&&!(phase=='battle'&&(tutCur()||(SPC&&SPC.k=='ichi')))){acc+=dt*speed;let n=0;while(acc>=1/60&&n<40){step(1/60);acc-=1/60;n++}if(n>=40)acc=0}
 autoTick(dt);updReels(autoRoll?dt*2:dt);if(seq)updSeq(dt);
 if(deferBanner&&!ui.tab&&!ui.lobby&&!ui.modal&&!ui.relic&&!ui.chest){banner=deferBanner;deferBanner=null}
 render(T,dt);requestAnimationFrame(loop)}
function init(){LREADY=true;setInit();uxInit();fit();Object.assign(SP,buildSprites());SPT[1]=SP;buildIcons();bakeShell();startStage();ui.lobby={t:0};THM.on=true;requestAnimationFrame(loop)}
init();
window.__dbg={confirmRoll,toggleHold,doReroll,get rd(){return rd},get st(){return st},get mode(){return mode},get phase(){return phase},get army(){return army},roll,goPlace,autoPlace,fight,get rollsLeft(){return rollsLeft},get seq(){return seq},reels,get ui(){return ui},hits,get selE(){return selE},get pv(){return pv}};
