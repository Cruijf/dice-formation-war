// ===== 영웅 대결 (샘플): 영웅 5 vs 5 대칭 진형전 + 일기토 =====
// 진형 6종(상성 삼각), 전술 3종, 영웅 시너지(HSYN·진영), 병종 상성, 기력 궁극기, 일기토(강공·기습·방어·필살)
const DFORM={
 '방진':{c:[[0,1],[0,0],[0,2],[1,1],[2,1]],d:'전열 3명 받는 피해 -25%',fx:(u,i)=>u.col==0?{tk:.75}:{}},
 '학익진':{c:[[1,1],[0,0],[0,2],[2,0],[2,2]],d:'양 날개 4명 공격 +22%',fx:(u,i)=>i>0?{atk:1.22}:{}},
 '어린진':{c:[[0,1],[1,0],[1,2],[2,0],[2,2]],d:'선두 공격 +40%, 받는 피해 +10%',fx:(u,i)=>i==0?{atk:1.4,tk:1.1}:{}},
 '원진':{c:[[1,1],[0,1],[1,0],[1,2],[2,1]],d:'전원 받는 피해 -15%, 공격 -5%',fx:()=>({tk:.85,atk:.95})},
 '안행진':{c:[[0,0],[0,1],[1,1],[1,2],[2,2]],d:'원거리 공격 +28%, 전원 속도 +8%',fx:u=>({spd:1.08,atk:TYPES[u.f].range?1.28:1})},
 '종대':{c:[[0,1],[1,1],[2,1],[1,0],[1,2]],d:'중앙 줄 3명 공격 +22%',fx:(u,i)=>i<3?{atk:1.22}:{}}};
const DFN=Object.keys(DFORM);
const DFBEAT={'어린진':'방진','방진':'학익진','학익진':'어린진','원진':'종대','종대':'안행진','안행진':'원진'};
const DTAC={'균형':{atk:1,tk:1,spd:1,d:'기본 전술'},'공세':{atk:1.15,tk:1.12,spd:1.05,d:'공격 +15%, 받는 피해 +12%'},'수세':{atk:.92,tk:.82,spd:.97,d:'받는 피해 -18%, 공격 -8%'}};
const DTN=Object.keys(DTAC);
const DSK={1:'질풍 돌격',2:'철벽 강타',3:'연환 참격',4:'연노 속사',5:'일렬 관통',6:'화살 비'};
const DST={g:'강공',t:'기습',d:'방어',u:'필살'};
const DSTD={g:'힘으로 눌러 기습을 이김',t:'허를 찔러 방어를 이김',d:'받아쳐 강공을 이김',u:'기력 100 · 강공·기습 무조건 적중'};
const DCNT={g:'d',t:'g',d:'t'};
const DBASE={S:{hp:2900,atk:112},A:{hp:2100,atk:82}};
const DTB={1:{hp:.92,atk:1.12,spd:1.18},2:{hp:1.28,atk:.9,spd:.88},3:{hp:1,atk:1.05,spd:1},4:{hp:.82,atk:1.1,spd:.95},5:{hp:1.1,atk:.98,spd:.98},6:{hp:.8,atk:1.08,spd:1.02}};
const dprim=h=>h.tags[h.tags.length-1];
function dHS(f,name){const S=heroSprite(f,name);if(!S._l){S._l=1;if(window.lookSprite)for(const k in S.v)lookSprite(S.v[k])}return S}
const DSCOPE={'전체':null,'위':['W'],'촉':['S'],'오':['O'],'군웅':['Y','D','N','C','H']},DSCN=Object.keys(DSCOPE);
function dPick(n,ban,scope){ // 같은 진영 위주 + 역사 시너지 조 + 랜덤으로 n명
 const SC=DSCOPE[scope||'전체'],pool=[...HLIST,...XLIST].filter(h=>!ban.has(h.name)&&(!SC||SC.includes(dprim(h)))),out=[],ok=h=>!out.includes(h)&&!ban.has(h.name)&&(h.tier!='S'||out.filter(x=>x.tier=='S').length<2);
 const wp=a=>{let t=0;for(const h of a)t+=h.w||30;let r=Math.random()*t;for(const h of a){r-=h.w||30;if(r<=0)return h}return a[0]};
 if(Math.random()<.6){const zs=HSYN.filter(z=>z.who.filter(w=>pool.some(h=>h.name==w)).length>=2);if(zs.length){const z=zs[Math.floor(Math.random()*zs.length)];for(const w of z.who){const h=pool.find(x=>x.name==w);if(h&&out.length<n&&ok(h))out.push(h)}}}
 const facs=SC||['W','S','O','Y','D'],f=facs[Math.floor(Math.random()*facs.length)];
 const fp=pool.filter(h=>dprim(h)==f&&ok(h));while(out.length<3&&fp.length){const h=wp(fp.filter(ok));if(!h)break;out.push(h)}
 let g=0;while(out.length<n&&g++<200){const h=wp(pool.filter(ok));if(h)out.push(h)}
 out.forEach(h=>ban.add(h.name));return out}
function dSyn(hs){const out=[];let atk=1,hp=1;const cnt={};for(const h of hs){const f=dprim(h);cnt[f]=(cnt[f]||0)+1}
 for(const f in cnt)if(cnt[f]>=2){const m=1+.08*(cnt[f]-1);atk*=m;out.push({n:FACN[f]+'×'+cnt[f],t:'공격 +'+Math.round((m-1)*100)+'%'})}
 const names=hs.map(h=>h.name);for(const Z of HSYN){if(Z.who.filter(n=>names.includes(n)).length<(Z.k||Z.who.length))continue;const pa=Z.atk||0,ph=Z.hp||0;atk*=1+pa;hp*=1+ph;out.push({n:Z.n,t:(pa&&ph?'공격·체력':pa?'공격':'체력')+' +'+Math.round((pa||ph)*100)+'%'})}
 return{atk,hp,list:out}}
function dMk(h,side){const b=DBASE[h.tier=='S'?'S':'A'],t=DTB[h.f];return{h,name:h.name,f:h.f,tier:h.tier=='S'?'S':'A',side,hpB:b.hp*t.hp,atkB:b.atk*t.atk,spdB:t.spd,df:DEFB[h.f]||0,ph:Math.random()*4}}
function dAssign(side,form){ // 진형 칸 배정: 전열은 근접, 후열은 원거리 우선
 const F=DFORM[form],rest=[...side.us].sort((a,b)=>b.hpB*b.atkB-a.hpB*a.atkB);
 F.c.forEach((c,i)=>{let bi=0,bs=-1e9;rest.forEach((u,j)=>{const mel=!!TYPES[u.f].mel,want=c[0]==0?(mel?2:0):c[0]==2?(mel?0:2):1,s=want*1e6+(i<2?u.hpB*u.atkB:0)-j;if(s>bs){bs=s;bi=j}});const u=rest.splice(bi,1)[0];u.col=c[0];u.row=c[1];u.slot=i})}
function dNew(keep){
 const d=keep||{};d.t=0;d.scope=d.scope||'전체';d.phase='setup';d.bt=0;d.fl=[];d.fx=[];d.pj=[];d.log=[];d.ich=null;d.ban=null;d.spd=d.spd||1;d.win=null;d.chT=12+Math.random()*14;d.usedP=false;d.usedE=false;d.shake=0;
 if(!d.hP){const ban=new Set();d.hP=dPick(5,ban,d.scope);d.hE=dPick(5,ban,d.scope);d.fP=DFN[Math.floor(Math.random()*6)];d.fE=DFN[Math.floor(Math.random()*6)];d.tP='균형';d.tE=DTN[Math.floor(Math.random()*3)]}
 dBuild(d);return d}
function dBuild(d){
 d.P={side:'p',us:d.hP.map(h=>dMk(h,'p')),form:d.fP,tac:d.tP,mor:null};d.E={side:'e',us:d.hE.map(h=>dMk(h,'e')),form:d.fE,tac:d.tE,mor:null};
 for(const S of[d.P,d.E]){S.syn=dSyn(S.us.map(u=>u.h));dAssign(S,S.form)}
 const m=dMatch(d.P.form,d.E.form);d.mu=m;
 for(const[S,sg]of[[d.P,m],[d.E,-m]]){const T=DTAC[S.tac];for(const u of S.us){const f=DFORM[S.form].fx(u,u.slot)||{};
  u.hpMax=u.hpB*S.syn.hp;u.hp=u.hpMax;u.atk=u.atkB;u.am=S.syn.atk*T.atk*(f.atk||1)*(sg>0?1.08:sg<0?.94:1);u.tk=T.tk*(f.tk||1)*(sg>0?.94:sg<0?1.06:1);u.spd=u.spdB*T.spd*(f.spd||1);
  u.pw=dPw(u);u.g=Math.random()*.4;u.rage=0;u.dead=false;u.fade=1;u.at=0;u.fl=0;u.stun=0}}}
function dMatch(a,b){return DFBEAT[a]==b?1:DFBEAT[b]==a?-1:0}
const dAl=S=>S.us.filter(u=>!u.dead);
const dPw=u=>Math.round(Math.sqrt(u.hpMax*u.atk*u.am/(u.tk*(1-u.df))));
const dSide=S=>S.us.reduce((a,u)=>a+(u.dead?0:u.pw),0);
const dFoe=u=>u.side=='p'?ui.duel.E:ui.duel.P;
const dMy=u=>u.side=='p'?ui.duel.P:ui.duel.E;
// ---- 배치 좌표 ----
function dLay(){const P=PORT,W=VW,H=VH,hd=P?46:30,bh=P?50:32,gap=P?8:5;let fh=P?Math.min(H-hd-330,Math.round(W*1.2)):H-hd-132;fh=Math.max(fh,200);
 const fy=hd,py=fy+fh+gap,px=(W/2-12)/3,rp=fh*(P?.27:.29),z=Math.min(px/46,rp/62,2.4);return{P,W,H,hd,bh,gap,fy,fh,py,ts:P?2:1,px,rp,z}}
function dPos(u,L){const c=u.col,x=u.side=='p'?L.W/2-12-L.px*(c+.5):L.W/2+12+L.px*(c+.5),y=L.fy+L.fh*(L.P?.30+.27*u.row:.31+.29*u.row);return[x,y]}
function dDmg(a,v,mult){const d=ui.duel;let x=a.atk*a.am*mult*(.92+Math.random()*.16);if(BEATS[a.f]==v.f)x*=1.2;else if(BEATS[v.f]==a.f)x*=.9;
 const mor=dMy(a).mor,vm=dMy(v).mor;if(mor&&mor.atk)x*=1+mor.atk;x*=(1-v.df)*v.tk;if(vm&&vm.tk)x*=1+vm.tk;return Math.max(1,Math.round(x))}
function dHurt(a,v,mult,tag){const d=ui.duel,L=d.L,n=dDmg(a,v,mult);if(v.dead)return 0;v.hp-=n;v.fl=.18;v.rage=Math.min(100,v.rage+9);const[x,y]=dPos(v,L);
 d.fl.push({x,y:y-L.z*40,t:0,s:'-'+n,c:v.side=='p'?'#ff8a70':'#ffe070'});d.fx.push({x,y:y-L.z*22,t:0,k:'hit'});sfx('hit');
 if(v.hp<=0){v.hp=0;v.dead=true;d.fl.push({x,y:y-L.z*58,t:0,s:'전사',c:'#fff'});d.log.push(v.name+' 전사!');sfx('die')}return n}
function dTgtMelee(u,foes){const front=Math.min(...foes.map(f=>f.col)),c=foes.filter(f=>f.col==front);c.sort((a,b)=>Math.abs(a.row-u.row)-Math.abs(b.row-u.row)||a.hp-b.hp);return c[0]}
const dLow=a=>[...a].sort((x,y)=>x.hp/x.hpMax-y.hp/y.hpMax)[0];
function dBeam(a,v,col){const L=ui.duel.L,[x0,y0]=dPos(a,L),[x1,y1]=dPos(v,L);ui.duel.pj.push({x0,y0:y0-L.z*28,x1,y1:y1-L.z*28,t:0,col})}
function dAct(u){const d=ui.duel,F=dFoe(u),foes=dAl(F);if(!foes.length)return;u.at=.5;const rg=TYPES[u.f].range;
 if(u.rage>=100){u.rage=0;const S=u.tier=='S'?1.25:1;d.ban={t:1.4,txt:u.name+'  '+DSK[u.f],c:u.tier=='S'?'#ffd040':'#ffe8b0',side:u.side};sfx('boom');d.shake=u.tier=='S'?8:4;
  switch(u.f){
   case 1:{const t=dLow(foes.filter(f=>f.col==Math.max(...foes.map(x=>x.col))));dHurt(u,t,2.1*S);break}
   case 2:{const t=dTgtMelee(u,foes);dHurt(u,t,2*S);if(!t.dead){t.stun=1;t.g=0;d.fl.push({x:dPos(t,d.L)[0],y:dPos(t,d.L)[1]-d.L.z*70,t:0,s:'기절',c:'#a8e0ff'})}break}
   case 3:{const f=Math.min(...foes.map(x=>x.col));foes.filter(x=>x.col==f).slice(0,2).forEach(t=>dHurt(u,t,1.4*S));if(foes.filter(x=>x.col==f).length<2){const t=dLow(foes);dHurt(u,t,1.1*S)}break}
   case 4:for(let i=0;i<4;i++){const al=dAl(F);if(!al.length)break;const t=al[Math.floor(Math.random()*al.length)];dBeam(u,t,'#f8e8a0');dHurt(u,t,.66*S)}break;
   case 5:{const t=dTgtMelee(u,foes);foes.filter(x=>x.row==t.row).forEach(x=>dHurt(u,x,1.3*S));break}
   case 6:foes.forEach(t=>{dBeam(u,t,'#ff9a40');dHurt(u,t,.7*S)});break}
  return}
 let t;if(rg)t=dLow(foes);else if(u.f==1&&Math.random()<.4)t=dLow(foes.filter(f=>f.col==Math.max(...foes.map(x=>x.col))));else t=dTgtMelee(u,foes);
 if(rg)dBeam(u,t,'#f8e8a0');dHurt(u,t,1);u.rage=Math.min(100,u.rage+14)}
function dEnd(win,txt){const d=ui.duel;if(d.phase=='end')return;d.phase='end';d.win=win;d.endTxt=txt;sfx(win>0?'win':win<0?'lose':'tick')}
function dUpdate(dt){const d=ui.duel;d.bt+=dt;
 for(const S of[d.P,d.E]){if(S.mor){S.mor.t-=dt;if(S.mor.t<=0)S.mor=null}for(const u of S.us){u.at=Math.max(0,u.at-dt);u.fl=Math.max(0,u.fl-dt);if(u.dead){u.fade=Math.max(0,u.fade-dt*1.4);continue}
  u.g+=dt*u.spd*.42;if(u.g>=1){u.g=0;if(u.stun>0){u.stun--}else{dAct(u);if(d.ich||d.phase=='end')return}}}}
 const pa=dAl(d.P),ea=dAl(d.E);if(!pa.length||!ea.length)return dEnd(pa.length?1:-1,pa.length?'적 전멸':'아군 전멸');
 if(d.bt>110){const hp=S=>S.us.reduce((a,u)=>a+(u.dead?0:u.hp),0)/S.us.reduce((a,u)=>a+u.hpMax,0),a=hp(d.P),b=hp(d.E);return dEnd(a>b?1:a<b?-1:0,'시간 종료 · 남은 체력 '+Math.round(a*100)+'% : '+Math.round(b*100)+'%')}
 if(!d.usedE&&d.bt>=d.chT&&pa.length&&ea.length>0){d.usedE=true;const c=ea.sort((x,y)=>y.atk*y.am*y.hp-x.atk*x.am*x.hp)[0];d.ich={st:'offer',by:'e',a:null,b:c,t:0}}}
// ---- 일기토 ----
const dPow=u=>u.atk*u.am*u.hp;
function dIchiStart(by,a,b){const d=ui.duel;d.ich={st:'intro',by,a,b,t:0,A:{hp:a.hp,max:a.hpMax,rg:a.rage,w:0,h:null},B:{hp:b.hp,max:b.hpMax,rg:b.rage,w:0,h:null},rd:1,msg:'',pk:null,res:null};sfx('horn')}
function dPropose(a){const d=ui.duel;d.usedP=true;const es=dAl(d.E),b=[...es].sort((x,y)=>dPow(y)*(BEATS[y.f]==a.f?1.2:BEATS[a.f]==y.f?.85:1)-dPow(x)*(BEATS[x.f]==a.f?1.2:BEATS[a.f]==x.f?.85:1))[0],r=dPow(b)/Math.max(1,dPow(a)),p=clamp(.3+.4*r,.15,.9);
 if(Math.random()<p)dIchiStart('p',a,b);else{d.ich=null;for(const u of dAl(d.E))u.rage=Math.max(0,u.rage-35);for(const u of dAl(d.P))u.rage=Math.min(100,u.rage+10);d.log.push(b.name+'이(가) 일기토를 거절! 적 기력 -35');d.fl.push({x:d.L.W/2,y:d.L.fy+d.L.fh*.4,t:0,s:'거절!',c:'#ffe070',big:1});sfx('tick',3)}}
function dAI(me,op,h,A){const w={g:1,t:1,d:1},bias={1:'g',2:'d',3:'t',4:'t',5:'g',6:'t'};w[bias[me.f]]+=.8;
 if(h&&Math.random()<(me.tier=='S'?.5:.28))return DCNT[h];
 if(A.rg>=100&&Math.random()<.7)return'u';let r=Math.random()*(w.g+w.t+w.d);for(const k of['g','t','d']){r-=w[k];if(r<=0)return k}return'g'}
function dRound(I,ca,cb){ // 한 합 결과: [A가 입히는 피해, B가 입히는 피해, 설명]
 const bs=(x,y)=>x.atk*x.am*(.92+Math.random()*.16)*3.2*(BEATS[x.f]==y.f?1.15:BEATS[y.f]==x.f?.92:1);let da=0,db=0,tx_='';const sa=bs(I.a,I.b),sb=bs(I.b,I.a);
 const pf={g:1.9,t:1.7,d:1.4,u:2.6};
 if(ca=='u'||cb=='u'){if(ca=='u'&&cb=='u'){da=sa*1.6;db=sb*1.6;tx_='필살 격돌!'}else if(ca=='u'){if(cb=='d'){da=sa*1;db=sb*.5;tx_='필살을 막았으나 밀린다'}else{da=sa*pf.u;tx_='필살 적중!'}}else{if(ca=='d'){db=sb*1;da=sa*.5;tx_='필살을 막았으나 밀린다'}else{db=sb*pf.u;tx_='상대의 필살!'}}}
 else if(ca==cb){if(ca=='g'){da=sa;db=sb;tx_='힘과 힘의 충돌'}else if(ca=='t'){da=sa*.4;db=sb*.4;tx_='서로 허를 찌르려 스친다'}else tx_='서로 틈을 노리며 대치'}
 else if(DCNT[cb]==ca){da=sa*pf[ca]*.9;tx_=DST[ca]+'이(가) '+DST[cb]+'을(를) 제압!'} // ca 가 cb를 이김
 else{db=sb*pf[cb]*.9;tx_=DST[cb]+'이(가) '+DST[ca]+'을(를) 제압!'}
 return[Math.round(da),Math.round(db),tx_]}
// DCNT[x]=x를 이기는 수 → DCNT[cb]==ca 이면 ca가 cb를 이김
function dIchiChoose(c){const d=ui.duel,I=d.ich;if(!I||I.st!='choose')return;if(c=='u'&&I.A.rg<100)return;const cb=dAI(I.b,I.a,I.A.h,I.B);I.pk={a:c,b:cb};I.A.h=c;I.B.h=cb;
 const[da,db,tx_]=dRound(I,c,cb);I.res={da,db,tx:tx_,ca:c,cb};I.A.hp-=db;I.B.hp-=da;
 if(c=='u')I.A.rg=0;else I.A.rg=Math.min(100,I.A.rg+(da>db?15:8));if(cb=='u')I.B.rg=0;else I.B.rg=Math.min(100,I.B.rg+(db>da?15:8));
 if(da>db)I.A.w++;else if(db>da)I.B.w++;I.st='anim';I.t=0;sfx('clash')}
function dIchiEnd(){const d=ui.duel,I=d.ich,a=I.a,b=I.b;a.hp=Math.max(0,I.A.hp);b.hp=Math.max(0,I.B.hp);
 const fa=I.A.hp/I.A.max,fb=I.B.hp/I.B.max;let aw=fa>fb||(fa==fb&&I.A.w>=I.B.w);if(I.A.hp<=0&&I.B.hp>0)aw=false;if(I.B.hp<=0&&I.A.hp>0)aw=true;
 const W=aw?a:b,Lo=aw?b:a,WS=dMy(W),LS=dMy(Lo);
 if(Lo.hp<=0){Lo.dead=true;Lo.hp=0}if(W.hp<=0){W.hp=1;W.dead=false}
 W.rage=100;for(const u of dAl(LS))u.rage=Math.max(0,u.rage-30);for(const u of dAl(WS))u.rage=Math.min(100,u.rage+20);
 WS.mor={atk:Lo.dead?.2:.12,t:20};LS.mor={tk:.12,t:20};
 const wp=W.side=='p';d.log.push('일기토! '+W.name+' 승리'+(Lo.dead?' · '+Lo.name+' 전사':''));d.fl.push({x:d.L.W/2,y:d.L.fy+d.L.fh*.42,t:0,s:(wp?'일기토 승리!':'일기토 패배...'),c:wp?'#ffd040':'#ff8a70',big:1});
 d.res={W,Lo};I.st='result';I.t=0;I.aw=aw;I.W=W;I.Lo=Lo;sfx(wp?'win':'lose')}
// ---- 그리기 ----
const dBar=(x,y,w,h,f,c)=>{ctx.fillStyle='#14100c';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle='#3a2a20';ctx.fillRect(x,y,w,h);ctx.fillStyle=c;ctx.fillRect(x,y,Math.max(0,Math.round(w*clamp(f,0,1))),h)};
function dText(s,x,y,col,al,sc){tx(s,x,y,col,al||'left',sc||1,1)}
function dWrap(s,maxw,sc){const out=[];let cur='';for(const ch of String(s)){if(PIX.width(cur+ch,sc)>maxw){out.push(cur);cur=ch}else cur+=ch}if(cur)out.push(cur);return out}
function dBtn(L,i,n,label,fill,hi,lo,on,fn,id,sub){ // 하단 버튼 줄(가로는 한 줄, 세로는 최대 3개씩 줄바꿈), 아래에서부터 배치
 const per=L.P?3:n,rows=Math.ceil(n/per),row=Math.floor(i/per),inRow=Math.min(per,n-row*per),ci=i-row*per,gp=6,w=(L.W-12-(inRow-1)*gp)/inRow,x=6+ci*(w+gp),bh=L.bh,y=L.H-6-(rows-row)*(bh+gp)+gp;
 btn(Math.round(x),Math.round(y),Math.round(w),bh,label,fill,hi,lo,on,fn,id,sub,L.P?2:1)}
function dBtnTop(L,n){const per=L.P?3:n,rows=Math.ceil(n/per);return L.H-6-rows*(L.bh+6)}
function dField(d,L,t){const{W,fy,fh}=L;ctx.fillStyle='#2f4a2a';ctx.fillRect(0,fy,W,fh);
 for(let r=0;r<3;r++){ctx.fillStyle=r%2?'#355630':'#3a5e34';ctx.fillRect(0,Math.round(fy+fh*(.06+.29*r)),W,Math.round(fh*.29))}
 ctx.fillStyle='rgba(70,110,220,.10)';ctx.fillRect(0,fy,W/2,fh);ctx.fillStyle='rgba(220,80,60,.10)';ctx.fillRect(W/2,fy,W/2,fh);
 ctx.fillStyle='rgba(255,255,255,.18)';for(let y=fy+4;y<fy+fh;y+=10)ctx.fillRect(W/2-1,y,2,5);
 for(const S of[d.P,d.E])for(const c of DFORM[S.form].c){const[x,y]=dPos({side:S.side,col:c[0],row:c[1]},L);ctx.strokeStyle='rgba(255,255,255,.16)';ctx.strokeRect(Math.round(x-L.px*.4),Math.round(y-L.rp*.7),Math.round(L.px*.8),Math.round(L.rp*.8))}
 ctx.fillStyle='#14100c';ctx.fillRect(0,fy,W,2);ctx.fillRect(0,fy+fh-2,W,2)}
function dUnit(u,L,d,t,dim){const S=dHS(u.f,u.name),[x,y]=dPos(u,L),z=L.z;let ox=0;
 if(u.at>0){const k=Math.sin((u.at/.5)*Math.PI);ox=(u.side=='p'?1:-1)*k*(TYPES[u.f].range?4:L.px*.45)}
 if(u.dead&&u.fade<=0)return;ctx.save();ctx.globalAlpha=u.dead?u.fade*.8:dim||1;
 ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(x,y,z*17,z*5,0,0,7);ctx.fill();
 ctx.strokeStyle=u.side=='p'?'rgba(110,170,255,.8)':'rgba(255,110,90,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,z*19,z*6,0,0,7);ctx.stroke();
 const an=u.at>0&&S.a.atk,fr=an?S.a.atk[Math.min(4,Math.floor((1-u.at/.5)*5))]:S.a.idle[Math.floor(t*4+u.ph)%4];
 ctx.translate(Math.round(x+ox),Math.round(y));if(u.side=='e')ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;
 const dw=fr[2]*z,dh=fr[3]*z,dx=-fr[4]*z,dy=-fr[5]*z;ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],dx,dy,dw,dh);
 if(u.fl>0){ctx.globalAlpha=Math.min(1,u.fl*4)*.8;ctx.drawImage(S.v.w,fr[0],fr[1],fr[2],fr[3],dx,dy,dw,dh)}ctx.restore()}
function dLabel(u,L){if(u.dead)return;const S=dHS(u.f,u.name),[x,y]=dPos(u,L),z=L.z;const bw=Math.round(Math.max(34,L.px*.6)),by=Math.round(L.P?y-z*(S.a.idle[0][3]+4)-8:y+18),bx=Math.round(x-bw/2);
 dBar(bx,by,bw,5,u.hp/u.hpMax,u.hp/u.hpMax>.5?'#58c868':u.hp/u.hpMax>.25?'#e0b040':'#d84a3a');dBar(bx,by+7,bw,3,u.rage/100,u.rage>=100?'#ffd040':'#4a8ad8');
 const sc=L.P?2:1,nm=u.name;if(u.tier=='S'){ctx.fillStyle='#ffd040';ctx.fillRect(bx-7,by-1,5,5)}
 const nc=u.tier=='S'?'#ffd878':'#f0e8d0',pc=u.side=='p'?'#a8d4ff':'#ffb4a4',ps=String(u.pw);
 if(L.P){dText(nm,Math.round(x),Math.round(y+4),nc,'center',sc);dText(ps,Math.round(x),Math.round(y+30),pc,'center',2)}
 else{const w1=PIX.width(nm,1),w2=PIX.width(ps,1),x0=Math.round(x-(w1+5+w2)/2);dText(nm,x0,Math.round(y+4),nc,'left',1);dText(ps,x0+w1+5,Math.round(y+4),pc,'left',1)}
 if(u.stun>0)dText('기절',Math.round(x),by-14-(L.P?0:12),'#a8e0ff','center',1)}
function dFx(d,L,dt){
 for(let i=d.pj.length-1;i>=0;i--){const p=d.pj[i];p.t+=dt;if(p.t>.28){d.pj.splice(i,1);continue}const k=p.t/.28,x=p.x0+(p.x1-p.x0)*k,y=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*14;ctx.fillStyle=p.col;ctx.fillRect(Math.round(x)-2,Math.round(y)-1,5,3);ctx.fillStyle='#fff';ctx.fillRect(Math.round(x),Math.round(y),2,1)}
 for(let i=d.fx.length-1;i>=0;i--){const f=d.fx[i];f.t+=dt;if(f.t>.3){d.fx.splice(i,1);continue}const k=f.t/.3,r=6+k*16;ctx.strokeStyle='rgba(255,240,200,'+(1-k).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x-r,f.y-r);ctx.lineTo(f.x+r,f.y+r);ctx.moveTo(f.x+r,f.y-r);ctx.lineTo(f.x-r,f.y+r);ctx.stroke()}
 for(let i=d.fl.length-1;i>=0;i--){const f=d.fl[i];f.t+=dt;const life=f.big?1.8:.9;if(f.t>life){d.fl.splice(i,1);continue}ctx.globalAlpha=Math.min(1,(life-f.t)*3);
  if(f.big)txt(f.s,Math.round(f.x),Math.round(f.y-f.t*12),L.P?30:24,f.c,'center');else dText(f.s,Math.round(f.x),Math.round(f.y-f.t*28),f.c,'center',L.P?2:1);ctx.globalAlpha=1}
 if(d.ban){const b=d.ban;b.t-=dt;if(b.t<=0)d.ban=null;else{ctx.globalAlpha=Math.min(1,b.t*3);const w=Math.min(L.W-20,PIX.width(b.txt,L.P?3:2)+36),y=L.fy+L.fh*.08;ctx.fillStyle='rgba(10,6,4,.72)';ctx.fillRect(Math.round(L.W/2-w/2),y,w,L.P?42:28);txt(b.txt,L.W/2,y+(L.P?9:6),L.P?24:17,b.c,'center');ctx.globalAlpha=1}}}
function dChips(S,x,y,w,sc,L){const out=[];const F=DFORM[S.form],lh=(sc==2?25:13);let yy=y;
 dText((S.side=='p'?'아군':'적군')+' · '+S.form+' · '+S.tac,x,yy,S.side=='p'?'#9ac8ff':'#ffa090','left',sc);yy+=lh;
 for(const l of dWrap(F.d,w,sc)){dText(l,x,yy,'#d8c8a8','left',sc);yy+=lh}
 if(S.syn.list.length){for(const l of dWrap(S.syn.list.map(z=>z.n+' '+z.t).join(' · '),w,sc).slice(0,L.P?3:2)){dText(l,x,yy,'#ffe890','left',sc);yy+=lh}}else{dText('발동 시너지 없음',x,yy,'#8a7a68','left',sc);yy+=lh}
 return yy}
function drawDuel(dt){const d=ui.duel;if(!d)return;const L=d.L=dLay(),t=d.t+=dt,P=L.P,sc=L.ts;
 if(d.story){const L2=Object.assign({},L,{fy:P?50:10});L2.fh=P?VH-50-(L.bh*2+22):VH-10-(L.bh+16);d.L=L2;if(!d.ich){dStoryEnd(d);return}
  ctx.fillStyle='rgba(6,3,2,.88)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dubg');dIchi(d,L2,dt,sc);dFx(d,L2,dt);return}
 ctx.fillStyle='rgb(14,9,6)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dubg');
 if(d.phase=='battle'&&!d.ich){let n=Math.min(40,Math.round(dt*60*d.spd));for(let i=0;i<n&&!d.ich&&d.phase=='battle';i++)dUpdate(1/60)}
 // 머리글
 ctx.fillStyle='#241810';ctx.fillRect(0,0,VW,L.hd);dText('영웅 대결 (샘플)',8,P?12:9,'#ffd040','left',P?2:1);
 const mu=d.mu,mt=mu>0?'진형 상성 우세':mu<0?'진형 상성 열세':'진형 상성 동등';dText(mt,VW-8,P?14:9,mu>0?'#8af0a0':mu<0?'#ff9a88':'#cdb98f','right',P?2:1);
 dField(d,L,t);
 const sh=d.shake>.3?Math.round((Math.random()-.5)*d.shake):0;d.shake*=.85;ctx.save();ctx.translate(sh,0);
 const all=[...d.P.us,...d.E.us].sort((a,b)=>dPos(a,L)[1]-dPos(b,L)[1]);for(const u of all)dUnit(u,L,d,t,d.ich&&d.ich.st!='offer'?.35:1);if(!d.ich||d.ich.st=='offer')for(const u of all)dLabel(u,L);
 dFx(d,L,dt);ctx.restore();
 if(!d.ich)dPanel(d,L,t,sc);else dIchi(d,L,dt,sc);
 if(d.phase=='end'&&!d.ich){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,L.fy,VW,L.fh);txt(d.win>0?'승리!':d.win<0?'패배...':'무승부',VW/2,L.fy+L.fh*.34,P?44:34,d.win>0?'#ffd040':d.win<0?'#ff8a70':'#e8e0c8','center');dText(d.endTxt,VW/2,L.fy+L.fh*.34+(P?64:48),'#f0e8d0','center',sc)}}
const lh_=sc=>sc==2?25:13;
function dPanel(d,L,t,sc){const{W,py,P}=L,half=W/2-12,bt=dBtnTop(L,6);let yy;
 if(d.phase=='setup'){yy=Math.max(dChips(d.P,8,py+2,half,sc,L),dChips(d.E,W/2+8,py+2,half,sc,L));
  const mid=W/2;{const a=dSide(d.P),b=dSide(d.E),ty=Math.min(bt-(P?44:26),yy+4),bw=Math.min(W*.7,P?520:420);dText('전투력  '+a+'  :  '+b,mid,ty,'#ffe890','center',sc);const bx=Math.round(mid-bw/2),by=ty+lh_(sc)+2;ctx.fillStyle='#14100c';ctx.fillRect(bx-1,by-1,bw+2,7);ctx.fillStyle='#e05a4a';ctx.fillRect(bx,by,bw,5);ctx.fillStyle='#4a8ae0';ctx.fillRect(bx,by,Math.round(bw*a/Math.max(1,a+b)),5);ctx.fillStyle='#fff';ctx.fillRect(Math.round(mid)-1,by-2,2,9)}
  if(sc==1||!P)dText('상성  어린진>방진>학익진>어린진 · 원진>종대>안행진>원진',mid,Math.min(bt-(P?44:26),yy+4)+lh_(sc)+12,'#8a7a68','center',1);
  const nb=6;dBtn(L,0,nb,'진형: '+d.fP,'#2f7a3c','#58c868','#14481e',true,()=>{d.fP=DFN[(DFN.indexOf(d.fP)+1)%6];dBuild(d);sfx('pop')},'dufm');
  dBtn(L,1,nb,'전술: '+d.tP,'#a8602a','#e09a50','#5a3010',true,()=>{d.tP=DTN[(DTN.indexOf(d.tP)+1)%3];dBuild(d);sfx('pop')},'dutc');
  dBtn(L,2,nb,'범위: '+d.scope,'#6a4a8a','#9a78c0','#34204e',true,()=>{d.scope=DSCN[(DSCN.indexOf(d.scope)+1)%DSCN.length];d.hP=null;dNew(d);sfx('rattle')},'duscope');
  dBtn(L,3,nb,'다시 뽑기','#4a6a8a','#7a9ac0','#22304a',true,()=>{d.hP=null;dNew(d);sfx('rattle')},'dure');
  dBtn(L,4,nb,'대결 시작!','#b83828','#e86854','#681c14',true,()=>{d.phase='battle';d.bt=0;sfx('horn')},'dugo');
  dBtn(L,5,nb,'나가기','#5a4a40','#8a7a70','#2a1e18',true,()=>{ui.duel=null;ui.lobby={t:0}},'duexit')}
 else if(d.phase=='battle'){const hp=S=>Math.round(S.us.reduce((a,u)=>a+(u.dead?0:u.hp),0)/S.us.reduce((a,u)=>a+u.hpMax,0)*100);
  dText('아군 '+dAl(d.P).length+'명 · 전투력 '+dSide(d.P)+' · 체력 '+hp(d.P)+'%',8,py+2,'#9ac8ff','left',sc);dText('적군 '+dAl(d.E).length+'명 · 전투력 '+dSide(d.E)+' · 체력 '+hp(d.E)+'%',W-8,py+2,'#ffa090','right',sc);
  const lh=sc==2?25:13;d.log.slice(-(P?5:3)).forEach((l,i)=>dText(l,W/2,py+2+lh*(i+1)+(P?4:0),'#e8dcc0','center',sc));
  if(d.P.mor)dText('사기 고양 '+Math.ceil(d.P.mor.t)+'초',8,py+2+lh,'#8af0a0','left',sc);if(d.E.mor)dText('적 사기 고양 '+Math.ceil(d.E.mor.t)+'초',W-8,py+2+lh,'#ff9a88','right',sc);
  const can=!d.usedP&&dAl(d.P).length>0;
  dBtn(L,0,3,d.usedP?'일기토 신청함':'일기토 신청',can?'#b02838':'#4d3a34','#e8586a','#601018',can,()=>{d.ich={st:'pick',by:'p',a:null,b:null,t:0}},'duich');
  dBtn(L,1,3,'배속 x'+d.spd,'#3a4a50','#5a7078','#1c2a30',true,()=>{d.spd=d.spd==1?2:d.spd==2?3:1},'duspd');
  dBtn(L,2,3,'포기','#5a4a40','#8a7a70','#2a1e18',true,()=>{dEnd(-1,'항복')},'duquit')}
 else{dBtn(L,0,3,'다시 뽑아 대결','#4a6a8a','#7a9ac0','#22304a',true,()=>{d.hP=null;dNew(d)},'dure');dBtn(L,1,3,'같은 팀 재대결','#2f7a3c','#58c868','#14481e',true,()=>{dNew(d);d.phase='battle'},'dure2');dBtn(L,2,3,'나가기','#5a4a40','#8a7a70','#2a1e18',true,()=>{ui.duel=null;ui.lobby={t:0}},'duexit');
  d.log.slice(-4).forEach((l,i)=>dText(l,W/2,py+2+(sc==2?25:13)*i,'#e8dcc0','center',sc))}}
function dBigHero(u,x,y,z,flip,t,act,lunge){const S=dHS(u.f,u.name),fr=act&&S.a.atk?S.a.atk[Math.min(4,Math.floor(act*5))]:S.a.idle[Math.floor(t*4)%4];ctx.save();ctx.translate(Math.round(x+lunge),Math.round(y));if(flip)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,0,z*18,z*5,0,0,7);ctx.fill();ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*z,-fr[5]*z,fr[2]*z,fr[3]*z);ctx.restore()}
function dIchi(d,L,dt,sc){const I=d.ich,{W,fy,py,P}=L,fh=P?dBtnTop(L,4)-fy-6:L.fh;I.t+=dt;const cx=W/2;
 ctx.fillStyle='rgba(8,4,2,.8)';ctx.fillRect(0,fy,W,fh);
 const lh=sc==2?25:13;
 if(I.st=='offer'){const b=I.b;txt('적장의 일기토 신청!',cx,fy+fh*.1,P?26:20,'#ff8a70','center');dBigHero(b,cx+W*.2,fy+fh*.72,Math.min(L.z*1.6,P?3.2:2.6),true,d.t,0,0);
  dText(b.name+'  ('+TYPES[b.f].n+(b.tier=='S'?' · S급':' · A급')+')',cx,fy+fh*.2,'#f0e8d0','center',sc);dText('수락하면 아군 영웅 한 명이 나가 겨룹니다. 이기면 사기 상승, 지면 전사할 수 있습니다.',cx,fy+fh*.2+lh+4,'#cdb98f','center',sc);
  dText('거절하면 아군 기력 -30',cx,fy+fh*.2+lh*2+8,'#ffc080','center',sc);
  dBtn(L,0,2,'수락','#2f7a3c','#58c868','#14481e',true,()=>{I.st='pick'},'duyes');dBtn(L,1,2,'거절','#5a4a40','#8a7a70','#2a1e18',true,()=>{d.ich=null;for(const u of dAl(d.P))u.rage=Math.max(0,u.rage-30);d.log.push('일기토를 거절했다 · 아군 기력 -30');sfx('tick',3)},'duno');return}
 if(I.st=='pick'){const als=dAl(d.P);txt(I.by=='p'?'일기토 — 나갈 영웅을 고르세요':'일기토 수락 — 나갈 영웅을 고르세요',cx,fy+fh*.08,P?22:17,'#ffd040','center');
  if(I.by=='e')dText('상대: '+I.b.name,cx,fy+fh*.08+(P?34:26),'#ffa090','center',sc);
  const n=als.length,cw=Math.min(P?190:150,(W-16)/n),gx=(W-cw*n)/2,ch=Math.min(fh*.6,P?300:210),cy=fy+fh*.22;
  als.forEach((u,i)=>{const x=gx+i*cw,hf=u.hp/u.hpMax;bev(ctx,Math.round(x+3),Math.round(cy),Math.round(cw-6),Math.round(ch),'#2a1c14','#5a4030','#14100c','#0a0604');
   dBigHero(u,x+cw/2,cy+ch*.66,Math.min((cw-14)/46,ch*.5/52),false,d.t+i,0,0);dText(u.name,Math.round(x+cw/2),Math.round(cy+ch*.7),u.tier=='S'?'#ffd878':'#f0e8d0','center',sc);
   dBar(Math.round(x+cw/2-cw*.35),Math.round(cy+ch*.7+lh+3),Math.round(cw*.7),5,hf,hf>.5?'#58c868':hf>.25?'#e0b040':'#d84a3a');dText('체력 '+Math.round(hf*100)+'%',Math.round(x+cw/2),Math.round(cy+ch*.7+lh+10),'#cdb98f','center',1);dText('전투력 '+u.pw,Math.round(x+cw/2),Math.round(cy+ch*.7+lh+24),'#ffe890','center',1);
   hit(Math.round(x+3),Math.round(cy),Math.round(cw-6),Math.round(ch),()=>{if(I.by=='p')dPropose(u);else dIchiStart('e',u,I.b);sfx('pop');return true},'dupk'+i)});
  if(I.by=='p')dBtn(L,0,1,'취소','#5a4a40','#8a7a70','#2a1e18',true,()=>{d.ich=null},'duback');return}
 // 대결 장면
 const a=I.a,b=I.b,z=Math.min(P?3.4:2.7,W*.3/46),by=fy+fh*.74;let la=0,lb=0,ac=0;
 if(I.st=='anim'){const k=Math.min(1,I.t/.9),sw=Math.sin(Math.min(1,k*1.2)*Math.PI);la=sw*W*.14;lb=-la;ac=k<1?k:0}
 dBigHero(a,cx-W*.26,by,z,false,d.t,ac,la);dBigHero(b,cx+W*.26,by,z,true,d.t,ac,lb);
 txt('일기토',cx,fy+fh*.03+(P?16:14),P?30:22,'#ffd040','center');
 const bw=Math.min(W*.4,P?250:200);
 for(const[U,S,x,col]of[[a,I.A,cx-W*.26,'#9ac8ff'],[b,I.B,cx+W*.26,'#ffa090']]){dText(U.name,Math.round(x),Math.round(fy+fh*.03+(P?42:32)),col,'center',sc);const f=Math.max(0,S.hp)/S.max;dBar(Math.round(x-bw/2),Math.round(fy+fh*.03+(P?42:32)+lh+2),Math.round(bw),8,f,f>.5?'#58c868':f>.25?'#e0b040':'#d84a3a');
  dBar(Math.round(x-bw/2),Math.round(fy+fh*.03+(P?42:32)+lh+13),Math.round(bw),4,S.rg/100,S.rg>=100?'#ffd040':'#4a8ad8');dText('체력 '+Math.max(0,Math.round(f*100))+'%',Math.round(x),Math.round(fy+fh*.03+(P?42:32)+lh+20),'#cdb98f','center',1);dText('전투력 '+U.pw,Math.round(x),Math.round(fy+fh*.03+(P?42:32)+lh+34),'#ffe890','center',1)}
 dText('제 '+Math.min(5,I.rd)+' 합 / 5   (승 '+I.A.w+' : '+I.B.w+')',cx,fy+fh*.03+(P?42:32)+lh*2+(P?44:40),'#f0e8d0','center',sc);
 if(I.res&&(I.st=='anim'||I.st=='choose')){const r=I.res;dText(DST[r.ca]+' vs '+DST[r.cb]+'  —  '+r.tx,cx,fy+fh*.5,'#ffe890','center',sc);if(I.st=='anim'&&I.t>.45){const dd=I.t-.45;ctx.globalAlpha=Math.max(0,1-dd*.8);if(r.db>0)dText('-'+r.db,Math.round(cx-W*.26),Math.round(by-L.z*60-dd*20),'#ff8a70','center',P?3:2);if(r.da>0)dText('-'+r.da,Math.round(cx+W*.26),Math.round(by-L.z*60-dd*20),'#ffe070','center',P?3:2);ctx.globalAlpha=1}}
 if(I.st=='intro'){ctx.globalAlpha=Math.min(1,I.t*2);txt(a.name+'  VS  '+b.name,cx,fy+fh*.5,P?26:20,'#fff','center');ctx.globalAlpha=1;if(I.t>1.3){I.st='choose';I.t=0}return}
 if(I.st=='anim'&&I.t>1.5){const end=I.A.hp<=0||I.B.hp<=0||I.rd>=5;if(end)dIchiEnd();else{I.rd++;I.st='choose';I.t=0}return}
 if(I.st=='result'){const W_=I.W,pw=W_.side=='p';txt((pw?'아군 ':'적군 ')+W_.name+' 승리!',cx,fy+fh*.5,P?28:22,pw?'#ffd040':'#ff8a70','center');dText(I.Lo.dead?I.Lo.name+' 전사 · 승자 측 사기 상승(20초)':'패자 측 받는 피해 증가 · 승자 측 사기 상승(20초)',cx,fy+fh*.5+(P?42:30),'#e8dcc0','center',sc);
  dBtn(L,0,1,'전투 재개','#2f7a3c','#58c868','#14481e',true,()=>{d.ich=null;if(!d.story&&(!dAl(d.P).length||!dAl(d.E).length))dUpdate(0)},'dugo2');return}
 if(I.st=='choose'){dText('행동을 고르세요  —  강공 > 기습 > 방어 > 강공',cx,fy+fh*.5+(P?0:0),'#cdb98f','center',sc);
  const ks=['g','t','d','u'],cl={g:['#b83828','#e86854','#681c14'],t:['#6a4a9a','#9a7ac8','#34204e'],d:['#2a6a98','#5a9ad0','#143a58'],u:['#b88818','#f8d048','#684c08']};
  ks.forEach((k,i)=>{const on=k!='u'||I.A.rg>=100;dBtn(L,i,4,DST[k],cl[k][0],cl[k][1],cl[k][2],on,()=>dIchiChoose(k),'duk'+k,P?null:DSTD[k])});
  if(P)dText(DSTD.g+' · '+DSTD.t+' · '+DSTD.d,cx,Math.round(dBtnTop(L,4)-lh*2-8),'#8a7a68','center',1)}}

// ===== 스토리 보스전 일기토 =====
const dSqH=side=>squads.filter(q=>q.side==side&&q.hero&&q.figs.some(f=>!f.dead&&!f.gone));
function storyIchiAvail(){return phase=='battle'&&!result&&!endless&&!st.ichUsed&&/^\[BOSS\]/.test(st.n)&&!ui.duel&&dSqH('p').length>0&&dSqH('e').length>0}
function dFromSq(q,side){const he=heroByName(q.hero.name)||{name:q.hero.name,f:q.f,tier:q.hero.tier,tags:'D',w:30},u=dMk(he,side),m=side=='e'?1+.04*Math.min(25,save.stage):1;
 const mx=q.figs.reduce((a,f)=>a+f.max,0)||1,cur=q.figs.reduce((a,f)=>a+(f.dead||f.gone?0:f.hp),0);
 u.hpMax=u.hpB*m;u.atk=u.atkB*m;u.am=1;u.tk=1;u.spd=u.spdB;u.hp=Math.max(1,u.hpMax*cur/mx);u.rage=60;u.dead=false;u.sq=q;u.pw=dPw(u);return u}
function openStoryIchi(){if(!storyIchiAvail())return;const ps=dSqH('p').map(q=>dFromSq(q,'p')),es=dSqH('e').map(q=>dFromSq(q,'e'));
 ui.duel={story:1,t:0,phase:'battle',P:{side:'p',us:ps,mor:null},E:{side:'e',us:es,mor:null},fl:[],fx:[],pj:[],log:[],ich:{st:'pick',by:'p',a:null,b:null,t:0},usedP:false,usedE:true,spd:1,mu:0,bt:0,shake:0,ban:null};sfx('horn')}
function dSqHp(q,fr){for(const f of q.figs)if(!f.dead&&!f.gone)f.hp=Math.max(1,Math.round(f.max*fr))}
function dStoryEnd(d){ui.duel=null;if(d.usedP)st.ichUsed=true;const R=d.res;
 if(!R){if(d.usedP){for(const q of squads)if(q.side=='e')q.dmg*=.92;banner={t:0,txt:'일기토 거절!',sub:'적군 사기 저하'}}return}
 const{W,Lo}=R,ws=W.side,lq=Lo.sq,wq=W.sq;
 if(Lo.dead){for(const f of lq.figs)if(!f.dead&&!f.gone){f.hp=0;f.dead=true;if(window.deathFx)deathFx(f)}}else dSqHp(lq,Lo.hp/Lo.hpMax);
 dSqHp(wq,W.hp/W.hpMax);for(const q of squads)if(q.side==ws)q.dmg*=Lo.dead?1.2:1.12;else q.dmg*=.94;
 banner={t:0,txt:ws=='p'?'일기토 승리!':'일기토 패배...',sub:W.name+' 승'+(Lo.dead?' · '+Lo.name+' 전사':'')+' · '+(ws=='p'?'아군':'적군')+' 사기 상승',big:0};sfx(ws=='p'?'win':'lose')}
