// ===== 설정 창 · 전투 개시 확인 · 배치 되돌리기 =====
const SETL=[0,.5,1],SETN=['끔','작게','보통'];
function setInit(){if(!save.set)save.set={b:2,s:2,f:0};setApply()}
function setApply(){const S=save.set;bgmV=SETL[S.b];sfxV=SETL[S.s];muted=sfxV==0&&bgmV==0}
function setOpen(){ui.set={t:0};sfx('pop')}
function setClose(){ui.set=null;try{persist()}catch(_){}sfx('pop')}
function drawSet(dt){if(!ui.set)return;bigOff=1;try{drawSet0(dt)}finally{bigOff=0}}
function drawSet0(dt){const L=ui.set;L.t+=dt;ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'stbg');
 const S=PORT?1.7:1.15,w=250,h=204,oy=VH/2,Y=Math.round(oy-h/2);ctx.save();ctx.translate(CX,oy);ctx.scale(S,S);ctx.translate(-CX,-oy);
 const x=CX-w/2;bev(ctx,x,Y,w,h,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 txt('설정',CX,Y+16,20,'#5a3010');
 const hs=(a,b,c,d,fn,id)=>hit(CX+(a-CX)*S,oy+(b-oy)*S,c*S,d*S,fn,id);
 const row=(ry,lab,names,cur,fn,idp)=>{tx(lab,x+10,ry+7,'#3b2414','left',1,0);const n=names.length,bw=n==2?56:44,gx=x+w-8-n*(bw+3)+3;
  names.forEach((nm,i)=>{const on=i==cur,bx=gx+i*(bw+3);bev(ctx,bx,ry,bw,20,on?'#2f9a44':'#8a7a62',on?'#6ae07c':'#b0a088',on?'#0e4a1a':'#5a4a38','#180c08');tx(nm,bx+bw/2,ry+6,on?'#f4ffe8':'#f4e6cc','center',1,0);hs(bx,ry,bw,20,()=>{fn(i);return true},idp+i)})};
 row(Y+38,'배경음',SETN,save.set.b,i=>{save.set.b=i;setApply();sfx('pop')},'stb');
 row(Y+68,'효과음',SETN,save.set.s,i=>{save.set.s=i;setApply();sfx('pop')},'sts');
 row(Y+98,'글씨 크기',['보통','크게'],save.set.f,i=>{save.set.f=i;sfx('pop')},'stf');
 row(Y+126,'팁 표시',['켬','끔'],save.set.t?1:0,i=>{save.set.t=i;sfx('pop')},'stt');
 tx('글씨 크기를 키우면 일부 화면에서 글이 넘칠 수 있습니다',CX,Y+154,'#7a6648','center',1,0);
 const bw=110,bx=CX-bw/2,by=Y+h-34;bev(ctx,bx,by,bw,22,'#247834','#58c868','#14481e','#101810');tx('닫기',CX,by+7,'#f4ffe8','center',1,0);hs(bx,by,bw,22,()=>{setClose();return true},'stx');
 ctx.restore()}
// ----- 전투 개시 확인 -----
function fightWarns(){const W=[];if(!army.length)return W;if(!formOf(pv))W.push('진형이 적용되지 않았습니다');
 let n=0;for(const a of army)if(army.some(b=>b!==a&&canAbsorb(a,b)))n++;if(n)W.push('합칠 수 있는 부대가 '+n+'개 있습니다 (숙련도 상승 가능)');return W}
function tryFight(){if(phase!='prep'||seq||mode!='edit')return;const W=fightWarns();if(W.length&&!ui.conf){ui.conf={t:0,W};sfx('pop');return}ui.conf=null;fight()}
function drawConf(dt){if(!ui.conf)return;bigOff=1;try{drawConf0(dt)}finally{bigOff=0}}
function drawConf0(dt){const L=ui.conf;L.t+=dt;ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'cfbg');
 const S=PORT?1.7:1.15,w=260,W=L.W,h=86+W.length*16,oy=VH/2,Y=Math.round(oy-h/2);ctx.save();ctx.translate(CX,oy);ctx.scale(S,S);ctx.translate(-CX,-oy);
 const x=CX-w/2;bev(ctx,x,Y,w,h,'#e8d5b0','#fbf0d8','#a88c62','#1c120a');
 txt('배치 확인',CX,Y+16,18,'#c03030');
 W.forEach((s,i)=>tx('· '+s,CX,Y+38+i*16,'#3b2414','center',1,0));
 const hs=(a,b,c,d,fn,id)=>hit(CX+(a-CX)*S,oy+(b-oy)*S,c*S,d*S,fn,id),by=Y+h-28,bw=112;
 bev(ctx,CX-bw-4,by,bw,20,'#2a5a98','#5a90d0','#143058','#101018');tx('돌아가서 정리',CX-bw/2-4,by+6,'#f0f6ff','center',1,0);hs(CX-bw-4,by,bw,20,()=>{ui.conf=null;sfx('pop');return true},'cfno');
 bev(ctx,CX+4,by,bw,20,'#247834','#58c868','#14481e','#101810');tx('그대로 시작',CX+4+bw/2,by+6,'#f4ffe8','center',1,0);hs(CX+4,by,bw,20,()=>{tryFight();return true},'cfyes');
 ctx.restore()}
// ----- 배치 되돌리기 -----
let uHist=[];
function uPush(){if(mode!='edit'||phase!='prep')return;uHist.push(army.map(e=>({e,x:e.x,y:e.y,tier:e.tier||0})));if(uHist.length>30)uHist.shift()}
function uUndo(){if(!editing()||!uHist.length){sfx('tick',2);return}const s=uHist.pop();army.length=0;for(const r of s){r.e.x=r.x;r.e.y=r.y;r.e.tier=r.tier;army.push(r.e)}selE=null;sfx('pop');lastLog='배치를 되돌렸습니다.';renderUI()}
