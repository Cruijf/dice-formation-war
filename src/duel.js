// ===== 장수 대결 (샘플): 장수 5 vs 5 대칭 진형전 + 일기토 =====
// 진형 6종(상성 삼각), 전술 3종, 장수 시너지(HSYN·진영), 병사 상성, 기력 궁극기, 일기토(강공·기습·방어·필살)
const DFORM={
 '방진':{c:[[0,1],[0,0],[0,2],[1,1],[2,1]],d:'전열 3명 받는 피해 -15%',fx:(u,i)=>u.col==0?{tk:.85}:{}},
 '학익진':{c:[[1,1],[0,0],[0,2],[2,0],[2,2]],d:'양 날개 4명 공격 +27%',fx:(u,i)=>i>0?{atk:1.27}:{}},
 '어린진':{c:[[0,1],[1,0],[1,2],[2,0],[2,2]],d:'선두 공격 +60%',fx:(u,i)=>i==0?{atk:1.6}:{}},
 '원진':{c:[[1,1],[0,1],[1,0],[1,2],[2,1]],d:'전원 받는 피해 -15%, 공격 -5%',fx:()=>({tk:.85,atk:.95})},
 '안행진':{c:[[0,0],[0,1],[1,1],[1,2],[2,2]],d:'원거리 공격 +18%, 전원 속도 +8%',fx:u=>({spd:1.08,atk:TYPES[u.f].range?1.18:1})},
 '종대':{c:[[0,1],[1,1],[2,1],[1,0],[1,2]],d:'중앙 줄 3명 공격 +22%',fx:(u,i)=>i<3?{atk:1.22}:{}}};
const DFN=Object.keys(DFORM);
const DFBEAT={'어린진':'방진','방진':'학익진','학익진':'어린진','원진':'종대','종대':'안행진','안행진':'원진'};
const DTAC={'균형':{atk:1.02,tk:.98,spd:1,d:'공격 +2%, 받는 피해 -2%'},'공세':{atk:1.13,tk:1.12,spd:1.05,d:'공격 +13%, 받는 피해 +12%'},'수세':{atk:.94,tk:.88,spd:.97,d:'받는 피해 -12%, 공격 -6%'}};
const DTN=Object.keys(DTAC);
const DUN={'여포':'방천화극 난무','관우':'청룡언월참','장비':'장판교 대갈','조운':'일기당천','마초':'서량 철기돌격','제갈량':'팔진도','주유':'적벽 화공','사마의':'공성계','장료':'소요진 돌파','조조':'치세의 간웅','허저':'호치의 괴력','손책':'소패왕 돌진','손견':'강동의 맹호','손권':'강동 수성','육손':'이릉 화공','여몽':'백의도강','태사자':'신궁의 화살','감녕':'백기 야습','황충':'정군산 일사','강유':'구벌중원','유비':'인덕의 일갈','곽가':'십승십패','가후':'독계','순욱':'왕좌의 계','등애':'음평 기습','하후돈':'독안 맹격','하후연':'신속 궁참','황개':'고육 화계','노숙':'강동 외교','방통':'연환계','동탁':'폭정의 일격','장각':'황건 천벌','원소':'사세삼공','문추':'맹장 돌진','안량':'백마 맹공','맹획':'남만 대진','위연':'자오곡 기습','공손찬':'백마의종'};
const DSK={1:'질풍 돌격',2:'철벽 강타',3:'연환 참격',4:'연노 속사',5:'일렬 관통',6:'화살 비'};
const DST={g:'강공',t:'기습',d:'방어',u:'필살'};
const DSTD={g:'힘으로 눌러 기습을 이김',t:'허를 찔러 방어를 이김',d:'받아쳐 강공을 이김',u:'기력 100 · 강공·기습 무조건 적중'};
const DCNT={g:'d',t:'g',d:'t'};
const DBASE={S:{hp:3000,atk:116},A:{hp:2100,atk:82},B:{hp:1700,atk:66}};
const DHM={'여포':[1.2,1.35],'관우':[1.05,1.1],'장비':[1.1,1.05],'조운':[1.02,1.08],'마초':[.95,1.1],'손책':[.95,1.1],'제갈량':[.92,1.06],'사마의':[1.05,1],'장료':[1.04,1.06],'동탁':[1.12,1.02],'황충':[1.02,1.16],'원소':[1.12,1.14],'장각':[1.12,1.14],'유비':[1.08,1.1],'황보숭':[1.1,1.1],'손견':[1.06,1.08],'원담':[1.08,1.08],'주치':[1.06,1.06],'허저':[1.08,.98],'주유':[.92,1.05]}; // 네임드 S급 개별 능력 보정 [체력,공격]
const DTR={S:0,A:1,B:2},dTn=h=>h.tier=='S'||h.tier=='B'?h.tier:'A';
const DTB={1:{hp:.92,atk:1.15,spd:1.18},2:{hp:1.14,atk:.9,spd:.88},3:{hp:1,atk:1.05,spd:1},4:{hp:.82,atk:1.1,spd:.95},5:{hp:1.1,atk:.98,spd:.98},6:{hp:.84,atk:1.1,spd:1.02}};
const DPS={guard:.3,buff:.5,rage:.2,aoe:.3,pierce:.28,first:26}; // 장수 고유 스킬 계수(대결용)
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
function dMk(h,side){const T=dTn(h),b=DBASE[T],t=DTB[h.f],m=DHM[h.name]||[1,1];return{h,name:h.name,f:h.f,tier:T,side,hpB:b.hp*t.hp*m[0],atkB:b.atk*t.atk*m[1],spdB:t.spd,df:DEFB[h.f]||0,sk:h.sk,sv:+h.val||0,ph:Math.random()*4}}
function dAssign(side,form){ // 진형 칸 배정: 전열은 근접, 후열은 원거리 우선
 const F=DFORM[form],rest=[...side.us].sort((a,b)=>b.hpB*b.atkB-a.hpB*a.atkB);
 F.c.forEach((c,i)=>{if(!rest.length)return;let bi=0,bs=-1e9;rest.forEach((u,j)=>{const mel=!!TYPES[u.f].mel,want=c[0]==0?(mel?2:0):c[0]==2?(mel?0:2):1,s=want*1e6+(i<2?u.hpB*u.atkB:0)-j;if(s>bs){bs=s;bi=j}});const u=rest.splice(bi,1)[0];u.col=c[0];u.row=c[1];u.slot=i})}
function dNew(keep){
 const d=keep||{};d.t=0;d.scope=d.scope||'전체';d.phase='setup';d.bt=0;d.fl=[];d.fx=[];d.pj=[];d.pt=[];d.freeze=0;d.bgk=d.bgk||DBGK[Math.floor(Math.random()*DBGK.length)];d.log=[];d.ich=null;d.ban=null;d.spd=d.spd||1;d.win=null;d.chT=12+Math.random()*14;d.usedP=false;d.usedE=false;d.shake=0;
 if(!d.hP){d.hP=dAutoDeck(DBUD,new Set(),'전체');d.fP=DFN[Math.floor(Math.random()*6)];d.tP='균형'}
 if(!d.hE){d.hE=dAutoDeck(DBUD,new Set(d.hP.map(h=>h.name)),'전체');d.fE=DFN[Math.floor(Math.random()*6)];d.tE=DTN[Math.floor(Math.random()*3)]}
 d.fP=d.fP||DFN[0];d.tP=d.tP||'균형';
 dBuild(d);return d}
function dBuild(d){
 d.P={side:'p',us:d.hP.map(h=>dMk(h,'p')),form:d.fP,tac:d.tP,mor:null};d.E={side:'e',us:d.hE.map(h=>dMk(h,'e')),form:d.fE,tac:d.tE,mor:null};
 for(const S of[d.P,d.E]){S.syn=dSyn(S.us.map(u=>u.h));dAssign(S,S.form)}
 const m=dMatch(d.P.form,d.E.form);d.mu=m;
 for(const[S,sg]of[[d.P,m],[d.E,-m]]){const T=DTAC[S.tac];for(const u of S.us){const f=DFORM[S.form].fx(u,u.slot)||{};
  u.hpMax=u.hpB*S.syn.hp;u.hp=u.hpMax;u.atk=u.atkB;u.am=S.syn.atk*T.atk*(f.atk||1)*(sg>0?1.08:sg<0?.94:1);u.tk=T.tk*(f.tk||1)*(sg>0?.94:sg<0?1.06:1);u.spd=u.spdB*T.spd*(f.spd||1);
  u.g=Math.random()*.8;u.rage=0;u.dead=false;u.fade=1;u.at=0;u.fl=0;u.stun=0}
  for(const g of S.us){const v=g.sv;if(g.sk=='guard')for(const u of S.us)u.tk*=1-v*DPS.guard;else if(g.sk=='buff')for(const u of S.us)if(u.f==g.f)u.am*=1+v*DPS.buff}
  for(const u of S.us){const v=u.sv;u.rv=u.sk=='rage'?v*DPS.rage:0;u.spl=u.sk=='aoe'?Math.min(.7,v*DPS.aoe):0;u.prc=u.sk=='pierce'?v*DPS.pierce:0;if(u.sk=='first')u.rage=Math.min(70,v*DPS.first);u.pw=dPw(u)}S.gd=S.us.some(u=>u.sk=='guard');for(const u of S.us)u.gd=S.gd}d.started=0}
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
function dDmg(a,v,mult){const d=ui.duel;let x=a.atk*a.am*mult*(.88+Math.random()*.24)*(1+(a.rv||0)*(1-a.hp/a.hpMax));if(BEATS[a.f]==v.f)x*=1.2;else if(BEATS[v.f]==a.f)x*=.9;
 const mor=dMy(a).mor,vm=dMy(v).mor;if(mor&&mor.atk)x*=1+mor.atk;x*=(1-v.df)*v.tk;if(vm&&vm.tk)x*=1+vm.tk;return Math.max(1,Math.round(x))}
const DBGN={'steppe':'초원','dusk':'황혼','castle':'성채','river':'강변','camp':'진영','desert':'사막','grassfire':'화공'},DBGK=Object.keys(DBGN),DBGC={};
function dBg(w,h,k){const key=w+'x'+h+k+'v2';if(DBGC[key])return DBGC[key];const o=THM.on;THM.on=false;let c=null;try{const hf=.18,Hs=Math.round((1-hf)*h/.63),cut=Math.round(.37*Hs-hf*h),sc=THM.soften(mkScene(w,Hs,2,23,k)),cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(sc,0,-cut);c=(window.lookBg||(x=>x))(cv)}catch(e){c=null}THM.on=o;return DBGC[key]=c}
const dFxAdd=(d,o)=>d.fx.push(Object.assign({t:0,T:.4},o));
function dBurst(d,x,y,n,cols,sp){d.pt=d.pt||[];for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.4+Math.random())*sp;d.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.35,g:300,t:0,life:.3+Math.random()*.35,c:cols[i%cols.length],s:2+(Math.random()<.3?1:0)})}}
const dBody=(v,L)=>{const[x,y]=dPos(v,L);return[x,y-L.z*22]};
function dHurt(a,v,mult,tag){const d=ui.duel,L=d.L,n=dDmg(a,v,mult);if(v.dead)return 0;v.hp-=n;v.fl=.18;v.rage=Math.min(100,v.rage+9);const[x,y]=dPos(v,L),[bx,by]=dBody(v,L),big=mult>=1.3;
 d.fl.push({x,y:y-L.z*40,t:0,s:'-'+n,c:v.side=='p'?'#ff8a70':'#ffe070',sz:big?2:1,j:Math.random()*2});
 dBurst(d,bx,by,big?14:7,['#ffffff','#ffe070','#ff9a40'],big?190:130);
 dFxAdd(d,{k:'slash',x:bx,y:by,a:a.side=='p'?-.5:Math.PI+.5,R:L.z*(big?34:24),c:big?'#ffd060':'#ffffff',T:big?.34:.24});
 if(big){dFxAdd(d,{k:'ring',x,y,r0:6,r1:L.z*42,c:'#ffe8b0',T:.4});d.freeze=Math.max(d.freeze||0,tag=='crit'?.05:.07);d.shake=Math.max(d.shake,tag=='crit'?3:5)}
 if(v.gd&&mult<1.3){const sx=x+(v.side=='p'?L.z*10:-L.z*10);dFxAdd(d,{k:'ring',x:sx,y:by,r0:3,r1:L.z*14,c:'#78b8ff',T:.25})}
 sfx('hit');
 if(v.hp<=0){v.hp=0;v.dead=true;d.fl.push({x,y:y-L.z*58,t:0,s:'전사',c:'#fff',sz:2});dBurst(d,bx,by,22,['#ffffff','#c8b8a0','#8a7a68'],210);d.log.push(v.name+' 전사!');for(let i=0;i<10;i++)d.pt.push({x:bx+(Math.random()-.5)*L.z*18,y:by+L.z*10,vx:(Math.random()-.5)*20,vy:-60-Math.random()*60,g:-20,t:0,life:.8+Math.random()*.5,c:i%2?'#e8f4ff':'#a8d0ff',s:3});sfx('die')}return n}
function dTgtMelee(u,foes){const front=Math.min(...foes.map(f=>f.col)),c=foes.filter(f=>f.col==front);c.sort((a,b)=>Math.abs(a.row-u.row)-Math.abs(b.row-u.row)||a.hp-b.hp);return c[0]}
const dLow=a=>[...a].sort((x,y)=>x.hp/x.hpMax-y.hp/y.hpMax)[0];
function dBeam(a,v,col,dl){const L=ui.duel.L,[x0,y0]=dPos(a,L),[x1,y1]=dPos(v,L);ui.duel.pj.push({x0,y0:y0-L.z*28+(dl?(Math.random()-.5)*L.z*14:0),x1,y1:y1-L.z*28,t:-(dl||0),col});dFxAdd(ui.duel,{k:'ring',x:x0+(a.side=='p'?L.z*14:-L.z*14),y:y0-L.z*28,r0:3,r1:14,c:col,T:.22})}
function dAct(u){const d=ui.duel,F=dFoe(u),foes=dAl(F);if(!foes.length)return;u.at=.5;const rg=TYPES[u.f].range,L=d.L,face=u.side=='p'?1:-1;
 if(u.rage>=100){u.rage=0;const S=u.tier=='S'?1.25:1,th=window.HFX&&HFX.TH[u.name];d.ban={t:1.5,txt:u.name+'  '+(DUN[u.name]||DSK[u.f]),c:u.tier=='S'?'#ffd040':'#ffe8b0',side:u.side,u};sfx('boom');d.shake=u.tier=='S'?9:5;d.freeze=.1;
  dFxAdd(d,{k:'flash',c:u.side=='p'?'120,170,255':'255,150,110',T:.35});
  const[ux,uy]=dBody(u,L),sk=(kind,t,R)=>{if(th&&window.heroSkill){const[x,y]=t.length?[t[0],t[1]]:[0,0];heroSkill(kind,u.name,x,y,face,R)}};
  switch(u.f){
   case 1:{const t=dLow(foes.filter(f=>f.col==Math.max(...foes.map(x=>x.col)))),[tx_,ty_]=dBody(t,L);dFxAdd(d,{k:'streak',x0:ux,y0:uy,x1:tx_,y1:ty_,c:'#ffe8b0',w:L.z*10,T:.4});dFxAdd(d,{k:'ring',x:tx_,y:ty_+L.z*20,r0:8,r1:L.z*56,c:'#ffd060',T:.5});sk('s',[tx_,ty_],L.z*40);dHurt(u,t,2.1*S);break}
   case 2:{const t=dTgtMelee(u,foes),[tx_,ty_]=dBody(t,L);dFxAdd(d,{k:'ring',x:tx_,y:ty_+L.z*20,r0:8,r1:L.z*70,c:'#c8d8ff',T:.55});dFxAdd(d,{k:'crack',x:tx_,y:ty_+L.z*22,R:L.z*46,T:.7});sk('s',[tx_,ty_],L.z*40);dHurt(u,t,2*S);if(!t.dead){t.stun=1;t.g=0;d.fl.push({x:dPos(t,L)[0],y:dPos(t,L)[1]-L.z*70,t:0,s:'기절',c:'#a8e0ff',sz:2})}break}
   case 3:{const f=Math.min(...foes.map(x=>x.col)),tg=foes.filter(x=>x.col==f).slice(0,2);if(tg.length<2){const t=dLow(foes);if(!tg.includes(t))tg.push(t)}tg.forEach(t=>{const[tx_,ty_]=dBody(t,L);for(let k=0;k<3;k++)dFxAdd(d,{k:'slash',x:tx_,y:ty_,a:-.9+k*.9+(face<0?Math.PI:0),R:L.z*36,c:k==1?'#ffd060':'#ffffff',T:.3+k*.08,d:k*.1});sk('s',[tx_,ty_],L.z*40);dHurt(u,t,1.4*S)});break}
   case 4:for(let i=0;i<4;i++){const al=dAl(F);if(!al.length)break;const t=al[Math.floor(Math.random()*al.length)];dBeam(u,t,'#f8e8a0');dHurt(u,t,.66*S)}break;
   case 5:{const t=dTgtMelee(u,foes),row=foes.filter(x=>x.row==t.row),[,ty_]=dBody(t,L);dFxAdd(d,{k:'streak',x0:ux,y0:ty_,x1:face>0?L.W:0,y1:ty_,c:'#bfe0ff',w:L.z*8,T:.5});row.forEach(x=>{const[tx_,ty2]=dBody(x,L);dFxAdd(d,{k:'ring',x:tx_,y:ty2+L.z*20,r0:6,r1:L.z*40,c:'#bfe0ff',T:.4})});sk('s',dBody(t,L),L.z*40);row.forEach(x=>dHurt(u,x,1.3*S));break}
   case 6:{let cx=0,cy=0;foes.forEach(t=>{const[tx_,ty_]=dBody(t,L);cx+=tx_;cy+=ty_;for(let k=0;k<6;k++)dFxAdd(d,{k:'rain',x:tx_+(k-3)*L.z*5,y:ty_+L.z*22,d:k*.05+Math.random()*.12,T:.5});dBeam(u,t,'#ff9a40');dHurt(u,t,.7*S)});if(th&&window.heroSkill)heroSkill('aoe',u.name,cx/foes.length,cy/foes.length,face,L.z*70);break}}
  return}
 let t;if(rg)t=dLow(foes);else if(u.f==1&&Math.random()<.4)t=dLow(foes.filter(f=>f.col==Math.max(...foes.map(x=>x.col))));else t=dTgtMelee(u,foes);
 const crit=Math.random()<.08;dAtkFx(u,t,crit);dHurt(u,t,crit?1.5:1,crit?'crit':'');u.rage=Math.min(100,u.rage+14);
 if(u.spl>0){const o=dAl(F).filter(x=>x!=t);if(o.length){const x=o[Math.floor(Math.random()*o.length)],[bx,by]=dBody(x,d.L),[ax,ay]=dBody(t,d.L);dFxAdd(d,{k:'streak',x0:ax,y0:ay,x1:bx,y1:by,c:'#ffd060',w:d.L.z*3,T:.3});dFxAdd(d,{k:'ring',x:bx,y:by+d.L.z*20,r0:4,r1:d.L.z*30,c:'#ffd060',T:.35,d:.08});dHurt(u,x,u.spl)}}
 if(u.prc>0){const o=dAl(F).filter(x=>x!=t&&x.row==t.row&&x.col>t.col);if(o.length){const[ax,ay]=dBody(t,d.L),[bx,by]=dBody(o[0],d.L);dFxAdd(d,{k:'streak',x0:ax,y0:ay,x1:bx+(bx>ax?60:-60),y1:by,c:'#bfe0ff',w:d.L.z*5,T:.35});dHurt(u,o[0],u.prc)}}}
function dAtkFx(u,t,crit){const d=ui.duel,L=d.L,z=L.z,[ux,uy]=dBody(u,L),[tx_,ty_]=dBody(t,L),face=u.side=='p'?1:-1,col=crit?'#ffd040':'#ffffff';
 switch(u.f){
  case 1:dFxAdd(d,{k:'streak',x0:ux,y0:uy+z*10,x1:tx_,y1:ty_+z*10,c:'#f0e0c0',w:z*7,T:.28});dBurst(d,ux,uy+z*22,6,['#c8b898','#a89878'],90);break;
  case 2:dFxAdd(d,{k:'ring',x:tx_,y:ty_+z*20,r0:6,r1:z*34,c:'#c8d8ff',T:.3});dFxAdd(d,{k:'crack',x:tx_,y:ty_+z*22,R:z*22,T:.4});break;
  case 3:dFxAdd(d,{k:'slash',x:tx_,y:ty_,a:-.7+(face<0?Math.PI:0),R:z*26,c:col,T:.22});dFxAdd(d,{k:'slash',x:tx_,y:ty_,a:.7+(face<0?Math.PI:0),R:z*26,c:'#ffd060',T:.22,d:.07});break;
  case 4:for(let i=0;i<3;i++)dBeam(u,t,'#f8e8a0',i*.06);break;
  case 5:dFxAdd(d,{k:'streak',x0:ux,y0:uy,x1:tx_+face*z*6,y1:ty_,c:'#bfe0ff',w:z*4,T:.22});dFxAdd(d,{k:'ring',x:tx_,y:ty_,r0:2,r1:z*16,c:'#ffffff',T:.2});break;
  default:dBeam(u,t,'#f8e8a0')}
 if(crit){const L2=d.fl;L2.push({x:tx_,y:ty_-z*34,t:0,s:'치명타!',c:'#ffd040',sz:2});}}
function dEnd(win,txt){const d=ui.duel;if(d.phase=='end')return;d.phase='end';d.win=win;d.endTxt=txt;sfx(win>0?'win':win<0?'lose':'tick')}
function dStartFx(d){d.started=1;const L=d.L;d.fl.push({x:L.W/2,y:L.fy+L.fh*.42,t:0,s:'대결 개시!',c:'#ffe070',big:1});d.shake=Math.max(d.shake,4);
 for(const S of[d.P,d.E])for(const u of S.us){const[x,y]=dPos(u,L);if(u.sk=='first'){dFxAdd(d,{k:'ring',x,y:y+2,r0:6,r1:L.z*40,c:'#ffd060',T:.6});d.fl.push({x,y:y-L.z*56,t:0,s:'기세!',c:'#ffd060',sz:1})}
  else if(u.sk=='buff'){dFxAdd(d,{k:'ring',x,y:y+2,r0:6,r1:L.z*34,c:'#78f0a0',T:.6});d.fl.push({x,y:y-L.z*56,t:0,s:'사기!',c:'#9af0b0',sz:1})}
  else if(u.sk=='guard'){dFxAdd(d,{k:'ring',x,y:y+2,r0:6,r1:L.z*34,c:'#78b8ff',T:.6});d.fl.push({x,y:y-L.z*56,t:0,s:'방진!',c:'#9ac8ff',sz:1})}}}
function dUpdate(dt){const d=ui.duel;d.bt+=dt;if(!d.started)dStartFx(d);
 for(const S of[d.P,d.E]){if(S.mor){S.mor.t-=dt;if(S.mor.t<=0)S.mor=null}for(const u of S.us){u.at=Math.max(0,u.at-dt);u.fl=Math.max(0,u.fl-dt);if(u.dead){u.fade=Math.max(0,u.fade-dt*1.4);continue}
  u.g+=dt*u.spd*.42;if(u.g>=1){u.g=0;if(u.stun>0){u.stun--}else{dAct(u);if(d.ich||d.phase=='end')return}}}}
 const pa=dAl(d.P),ea=dAl(d.E);if(!pa.length||!ea.length)return dEnd(pa.length?1:-1,pa.length?'적 전멸':'아군 전멸');
 if(d.bt>110){const hp=S=>S.us.reduce((a,u)=>a+(u.dead?0:u.hp),0)/S.us.reduce((a,u)=>a+u.hpMax,0),a=hp(d.P),b=hp(d.E);return dEnd(a>b?1:a<b?-1:0,'시간 종료 · 남은 체력 '+Math.round(a*100)+'% : '+Math.round(b*100)+'%')}
 if(!d.usedE&&d.bt>=d.chT&&pa.length&&ea.length>0){d.usedE=true;const c=ea.sort((x,y)=>y.atk*y.am*y.hp-x.atk*x.am*x.hp)[0];d.ich={st:'offer',by:'e',a:null,b:c,t:0}}}
// ---- 일기토 ----
const dPow=u=>u.atk*u.am*u.hp;
function dIchiStart(by,a,b){const d=ui.duel;d.ich={st:'intro',by,a,b,t:0,A:{hp:a.hp,max:a.hpMax,rg:a.rage,w:0,h:null},B:{hp:b.hp,max:b.hpMax,rg:b.rage,w:0,h:null},rd:1,msg:'',pk:null,res:null,hist:[],shk:0};sfx('horn')}
function dPropose(a){const d=ui.duel;d.usedP=true;const es=dAl(d.E),b=[...es].sort((x,y)=>dPow(y)*(BEATS[y.f]==a.f?1.2:BEATS[a.f]==y.f?.85:1)-dPow(x)*(BEATS[x.f]==a.f?1.2:BEATS[a.f]==x.f?.85:1))[0],r=dPow(b)/Math.max(1,dPow(a)),p=clamp(.3+.4*r,.15,.9);
 if(d.gd||Math.random()<p)dIchiStart('p',a,b);else{d.ich=null;for(const u of dAl(d.E))u.rage=Math.max(0,u.rage-35);for(const u of dAl(d.P))u.rage=Math.min(100,u.rage+10);d.log.push(b.name+'이(가) 일기토를 거절! 적 기력 -35');d.fl.push({x:d.L.W/2,y:d.L.fy+d.L.fh*.4,t:0,s:'거절!',c:'#ffe070',big:1});sfx('tick',3)}}
function dAI(me,op,h,A){const ks=['g','t','d'];if(A.rg>=100)ks.push('u');return ks[Math.floor(Math.random()*ks.length)]}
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
 if(da>db)I.A.w++;else if(db>da)I.B.w++;I.hist.push(da>db?'a':db>da?'b':'d');I.st='anim';I.t=0;I.fxd=0;sfx('clash')}
function dIchiEnd(){const d=ui.duel,I=d.ich,a=I.a,b=I.b;a.hp=Math.max(0,I.A.hp);b.hp=Math.max(0,I.B.hp);
 const fa=I.A.hp/I.A.max,fb=I.B.hp/I.B.max;let aw=fa>fb||(fa==fb&&I.A.w>=I.B.w);if(I.A.hp<=0&&I.B.hp>0)aw=false;if(I.B.hp<=0&&I.A.hp>0)aw=true;
 const W=aw?a:b,Lo=aw?b:a,WS=dMy(W),LS=dMy(Lo);
 if(d.gd&&Lo.side=='p'&&Lo.hp<=0)Lo.hp=Math.max(1,Math.round(Lo.hpMax*.15));if(Lo.hp<=0){Lo.dead=true;Lo.hp=0}if(W.hp<=0){W.hp=1;W.dead=false}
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
function dFlag(x,y,col,label,right,P){const w=P?86:50,h=P?28:16,pw=P?3:2;ctx.fillStyle='#2a1c10';ctx.fillRect(right?x+w:x-pw,y,pw,P?64:36);ctx.fillStyle='#e8c060';ctx.fillRect(right?x+w-1:x-pw-1,y-2,pw+2,3);
 const t=Date.now()/260;for(let i=0;i<w;i+=2){const dy=Math.round(Math.sin(t+i*.12)*(i/w)*3);ctx.fillStyle=col;ctx.fillRect(right?x+w-i-2:x+i,y+dy,2,h);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(right?x+w-i-2:x+i,y+dy,2,2)}
 tx(label,right?x+w/2:x+w/2,y+(P?5:3),'#fff','center',P?2:1,1)}
function dField(d,L,t){const{W,fy,fh,P}=L,bg=dBg(W,fh,d.bgk);
 if(bg)ctx.drawImage(bg,0,fy);else{ctx.fillStyle='#2f4a2a';ctx.fillRect(0,fy,W,fh)}
 const g1=ctx.createLinearGradient(0,0,W,0);g1.addColorStop(0,'rgba(60,110,255,.24)');g1.addColorStop(.42,'rgba(0,0,0,0)');g1.addColorStop(.58,'rgba(0,0,0,0)');g1.addColorStop(1,'rgba(255,70,50,.24)');ctx.fillStyle=g1;ctx.fillRect(0,fy,W,fh);
 const vg=ctx.createRadialGradient(W/2,fy+fh*.62,fh*.25,W/2,fy+fh*.62,W*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');ctx.fillStyle=vg;ctx.fillRect(0,fy,W,fh);
 // 중앙 대치선: 흙먼지 띠
 for(let i=0;i<18;i++){const yy=fy+fh*.34+i*(fh*.62/18),sw=Math.sin(t*2+i*.9)*4;ctx.fillStyle='rgba(255,230,180,'+(.16+.1*Math.sin(t*3+i)).toFixed(2)+')';ctx.fillRect(Math.round(W/2-1+sw),Math.round(yy),3,Math.round(fh*.62/18)-2)}
 for(const S of[d.P,d.E]){const pc=S.side=='p'?'120,180,255':'255,130,110';for(const c of DFORM[S.form].c){const[x,y]=dPos({side:S.side,col:c[0],row:c[1]},L);ctx.fillStyle='rgba('+pc+',.14)';ctx.strokeStyle='rgba('+pc+',.6)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y+2),L.px*.4,L.rp*.15,0,0,7);ctx.fill();ctx.stroke()}}
 const fw=P?86:50;dFlag(6,fy+8,'#2f62c8',d.P.form,0,P);dFlag(W-6-fw-(P?3:2),fy+8,'#c83a2a',d.E.form,1,P);
 ctx.fillStyle='#14100c';ctx.fillRect(0,fy,W,2);ctx.fillRect(0,fy+fh-2,W,2)}
function dUnit(u,L,d,t,dim){const S=dHS(u.f,u.name),[x,y]=dPos(u,L),z=L.z;let ox=0;
 if(u.at>0){const k=Math.sin((u.at/.5)*Math.PI);ox=(u.side=='p'?1:-1)*k*(TYPES[u.f].range?4:L.px*.45)}
 if(u.dead&&u.fade<=0)return;ctx.save();ctx.globalAlpha=u.dead?u.fade*.8:dim||1;
 ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(x,y,z*17,z*5,0,0,7);ctx.fill();
 if(u.rv>0&&!u.dead&&u.hp/u.hpMax<.5&&d.phase=='battle'){const k=1-u.hp/u.hpMax;ctx.globalAlpha=.25+.25*Math.sin(t*10);ctx.fillStyle='#ff4020';ctx.beginPath();ctx.ellipse(x,y,z*20,z*6,0,0,7);ctx.fill();ctx.globalAlpha=u.dead?u.fade*.8:dim||1;if(Math.random()<.45*k+.1)d.pt.push({x:x+(Math.random()-.5)*z*22,y:y-z*6,vx:(Math.random()-.5)*14,vy:-50-Math.random()*50,g:-30,t:0,life:.5+Math.random()*.3,c:Math.random()<.5?'#ff7030':'#ffc040',s:2+(Math.random()<.3?1:0)})}
 if(u.rage>=100&&!u.dead){ctx.globalAlpha=.55+.4*Math.sin(t*8);ctx.strokeStyle='#ffd040';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,z*23,z*8,0,0,7);ctx.stroke();ctx.globalAlpha=u.dead?u.fade*.8:dim||1}
 const an=u.at>0&&S.a.atk,fr=an?S.a.atk[Math.min(4,Math.floor((1-u.at/.5)*5))]:S.a.idle[Math.floor(t*4+u.ph)%4];
 ctx.translate(Math.round(x+ox),Math.round(y+(u.at>0||u.dead?0:Math.round(Math.sin(t*3+u.ph)*1))));if(u.side=='e')ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;
 const dw=fr[2]*z,dh=fr[3]*z,dx=-fr[4]*z,dy=-fr[5]*z;ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],dx,dy,dw,dh);
 if(u.fl>0){ctx.globalAlpha=Math.min(1,u.fl*4)*.8;ctx.drawImage(S.v.w,fr[0],fr[1],fr[2],fr[3],dx,dy,dw,dh)}ctx.restore()}
function dLabel(u,L){if(u.dead)return;const S=dHS(u.f,u.name),[x,y]=dPos(u,L),z=L.z;const bw=Math.round(Math.max(34,L.px*.6)),by=Math.round(L.P?y-z*(S.a.idle[0][3]+4)-8:y+18),bx=Math.round(x-bw/2);
 dBar(bx,by,bw,5,u.hp/u.hpMax,u.hp/u.hpMax>.5?'#58c868':u.hp/u.hpMax>.25?'#e0b040':'#d84a3a');dBar(bx,by+7,bw,3,u.rage/100,u.rage>=100?'#ffd040':'#4a8ad8');
 const sc=L.P?2:1,nm=u.name;if(u.tier=='S'){ctx.fillStyle='#ffd040';ctx.fillRect(bx-7,by-1,5,5)}
 const nc=u.tier=='S'?'#ffd878':'#f0e8d0',pc=u.side=='p'?'#a8d4ff':'#ffb4a4',ps=String(u.pw);
 {const pw_=L.P?Math.max(PIX.width(nm,2),PIX.width(ps,2))+10:PIX.width(nm,1)+PIX.width(ps,1)+14,ph_=L.P?52:15;ctx.fillStyle='rgba(8,5,3,.62)';ctx.fillRect(Math.round(x-pw_/2),Math.round(y+(L.P?2:2)),pw_,ph_);ctx.fillStyle=u.side=='p'?'#4a8ad8':'#d84a3a';ctx.fillRect(Math.round(x-pw_/2),Math.round(y+(L.P?2:2)),pw_,1)}
 if(L.P){dText(nm,Math.round(x),Math.round(y+4),nc,'center',sc);dText(ps,Math.round(x),Math.round(y+30),pc,'center',2)}
 else{const w1=PIX.width(nm,1),w2=PIX.width(ps,1),x0=Math.round(x-(w1+5+w2)/2);dText(nm,x0,Math.round(y+4),nc,'left',1);dText(ps,x0+w1+5,Math.round(y+4),pc,'left',1)}
 if(u.stun>0)dText('기절',Math.round(x),by-14-(L.P?0:12),'#a8e0ff','center',1)}
function dArrow(x,y,ang,col){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(ang);ctx.fillStyle='#6a4a2a';ctx.fillRect(-7,-1,12,2);ctx.fillStyle=col;ctx.fillRect(5,-2,4,4);ctx.fillStyle='#fff';ctx.fillRect(-8,-2,3,1);ctx.fillRect(-8,1,3,1);ctx.restore()}
function dFx(d,L,dt){d.pt=d.pt||[];
 for(let i=d.pj.length-1;i>=0;i--){const p=d.pj[i];p.t+=dt;if(p.t>.3){d.pj.splice(i,1);continue}if(p.t<0)continue;const at=k=>({x:p.x0+(p.x1-p.x0)*k,y:p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*18}),k=p.t/.3,c=at(k),c2=at(Math.min(1,k+.04));
  for(let j=1;j<=4;j++){const q=at(Math.max(0,k-j*.05));ctx.globalAlpha=.5-j*.1;ctx.fillStyle=p.col;ctx.fillRect(Math.round(q.x)-1,Math.round(q.y)-1,3,3)}ctx.globalAlpha=1;dArrow(c.x,c.y,Math.atan2(c2.y-c.y,c2.x-c.x),p.col)}
 for(let i=d.fx.length-1;i>=0;i--){const f=d.fx[i];f.t+=dt;if(f.t>f.T+(f.d||0)){d.fx.splice(i,1);continue}const tt=f.t-(f.d||0);if(tt<0)continue;const k=Math.min(1,tt/f.T),ek=1-(1-k)*(1-k);
  switch(f.k){
   case 'ring':ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle=f.c;ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r0+(f.r1-f.r0)*ek,(f.r0+(f.r1-f.r0)*ek)*.42,0,0,7);ctx.stroke();break;
   case 'slash':{ctx.globalAlpha=1-k;const a0=f.a-1.1+ek*.5,a1=f.a+1.1+ek*.5;ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1,5*(1-k));ctx.beginPath();ctx.arc(f.x,f.y,f.R,a0,a1);ctx.stroke();ctx.strokeStyle=f.c;ctx.lineWidth=Math.max(1,3*(1-k));ctx.beginPath();ctx.arc(f.x,f.y,f.R*.86,a0+.1,a1-.1);ctx.stroke();break}
   case 'streak':{const e=Math.min(1,k*2.5),x=f.x0+(f.x1-f.x0)*e,y=f.y0+(f.y1-f.y0)*e;ctx.globalAlpha=1-k;ctx.strokeStyle=f.c;ctx.lineWidth=f.w*(1-k)+1;ctx.beginPath();ctx.moveTo(f.x0,f.y0);ctx.lineTo(x,y);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1,f.w*.35*(1-k));ctx.beginPath();ctx.moveTo(f.x0,f.y0);ctx.lineTo(x,y);ctx.stroke();break}
   case 'rain':{const e=Math.min(1,k*2),y=f.y-90*(1-e);ctx.globalAlpha=k<.6?1:(1-k)*2.5;dArrow(f.x,y,Math.PI/2,'#ffb060');if(e>=1){ctx.globalAlpha=1-k;ctx.fillStyle='#ffe0a0';ctx.fillRect(Math.round(f.x)-3,Math.round(f.y)-1,7,3)}break}
   case 'crack':{ctx.globalAlpha=1-k*k;ctx.strokeStyle='#14100c';ctx.lineWidth=2;for(let n=0;n<7;n++){const a=n/7*6.283+.3,r=f.R*Math.min(1,k*3);ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+Math.cos(a)*r*.5+Math.sin(n*5)*4,f.y+Math.sin(a)*r*.22);ctx.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.4);ctx.stroke()}break}
   case 'flash':ctx.globalAlpha=1;ctx.fillStyle='rgba('+f.c+','+((1-k)*.32).toFixed(2)+')';ctx.fillRect(0,L.fy,L.W,L.fh);break}
  ctx.globalAlpha=1}
 for(let i=d.pt.length-1;i>=0;i--){const p=d.pt[i];p.t+=dt;if(p.t>p.life){d.pt.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}ctx.globalAlpha=1;
 if(window.drawSkFx)drawSkFx(dt,ctx,(x,y)=>[x,y]);
 for(let i=d.fl.length-1;i>=0;i--){const f=d.fl[i];f.t+=dt;const life=f.big?1.8:1.0;if(f.t>life){d.fl.splice(i,1);continue}ctx.globalAlpha=Math.min(1,(life-f.t)*3);
  if(f.big)txt(f.s,Math.round(f.x),Math.round(f.y-f.t*12),L.P?30:24,f.c,'center');else{const pop=f.t<.12?1+(.12-f.t)*6:1,sz=Math.max(1,Math.round((f.sz||1)*(L.P?2:1)*pop)),jx=Math.sin(f.t*30+(f.j||0))*(f.t<.25?3:0);dText(f.s,Math.round(f.x+jx),Math.round(f.y-Math.sin(Math.min(1,f.t*3)*3.14)*10-f.t*22),f.c,'center',sz)}ctx.globalAlpha=1}
 if(d.ban){const b=d.ban;b.t-=dt;if(b.t<=0)d.ban=null;else{const k=1-b.t/1.5,inn=Math.min(1,k*6),out=b.t<.25?b.t*4:1,bh=L.P?78:52,y=L.fy+L.fh*.1,left=b.side=='p';ctx.globalAlpha=out;
  ctx.fillStyle='rgba(10,6,4,.78)';ctx.fillRect(0,y,L.W,bh);ctx.fillStyle=left?'#4a8ad8':'#d84a3a';ctx.fillRect(0,y,L.W,3);ctx.fillRect(0,y+bh-3,L.W,3);
  for(let i=0;i<14;i++){ctx.fillStyle='rgba(255,255,255,.06)';const sx=((i*97+k*600)%(L.W+60))-30;ctx.fillRect(Math.round(left?sx:L.W-sx),y+4,24,bh-8)}
  if(b.u){const S=dHS(b.u.f,b.u.name),fr=S.a.idle[0],z=(L.P?2.3:1.9),sx=left?L.W*.1:L.W*.9,off=(1-inn)*(left?-160:160);ctx.save();ctx.translate(Math.round(sx+off),Math.round(y+bh+8));if(!left)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*z,-fr[5]*z,fr[2]*z,fr[3]*z);ctx.restore()}
  txt(b.txt,left?L.W*.58:L.W*.42,y+(L.P?20:12),L.P?26:19,b.c,'center');ctx.globalAlpha=1}}}
function dChips(S,x,y,w,sc,L){const out=[];const F=DFORM[S.form],lh=(sc==2?25:13);let yy=y;
 dText((S.side=='p'?'아군':'적군')+' · '+S.form+' · '+S.tac,x,yy,S.side=='p'?'#9ac8ff':'#ffa090','left',sc);yy+=lh;
 for(const l of dWrap(F.d,w,sc)){dText(l,x,yy,'#d8c8a8','left',sc);yy+=lh}
 if(S.syn.list.length){for(const l of dWrap(S.syn.list.map(z=>z.n+' '+z.t).join(' · '),w,sc).slice(0,L.P?3:2)){dText(l,x,yy,'#ffe890','left',sc);yy+=lh}}else{dText('발동 시너지 없음',x,yy,'#8a7a68','left',sc);yy+=lh}
 return yy}
// ---- 첫 일기토 체험 안내(차단형 말풍선) ----
function dGuide(d,L,dt){if(!d.gd||!d.ich)return;const I=d.ich;
 if(!d.gdBox){let b=null;
  if(!d.gdA){d.gdA=1;b=['일기토란?','보스전에서는 장수끼리 1:1로 겨루는 일기토를 신청할 수 있어요.\n이기면 아군 전체의 사기가 오르고, 지면 사기가 떨어져요.\n이번 첫 체험은 져도 장수가 전사하지 않으니 편하게 해 보세요!\n\n나갈 장수를 눌러 고르세요.']}
  else if(I.st=='choose'&&!d.gdC&&I.t>.15){d.gdC=1;b=['행동 고르기 (가위바위보)','강공은 기습을, 기습은 방어를, 방어는 강공을 이겨요.\n상대가 무엇을 낼지 예상해서 아래 버튼을 고르세요.\n최대 5합을 겨루고, 먼저 체력을 깎거나 남은 체력이 많은 쪽이 이겨요.\n(오른쪽 위 \'상성 도움말\'로 다시 볼 수 있어요)']}
  else if(I.st=='choose'&&!d.gdU&&I.A.rg>=100&&I.t>.15){d.gdU=1;b=['기력 가득! 필살기','파란 기력 게이지가 가득 차면 필살을 쓸 수 있어요.\n필살은 강공·기습을 이기지만, 방어에는 막혀 밀려요.']}
  else if(I.st=='result'&&!d.gdR){d.gdR=1;d.gdDone=1;b=['일기토 종료','일기토가 끝났어요! 이긴 쪽은 사기가 오르고 진 쪽은 받는 피해가 늘어요.\n보스전마다 한 번 신청할 수 있으니 장수가 있을 땐 꼭 활용해 보세요.\n\n전투 재개를 눌러 돌아가세요.']}
  if(b)d.gdBox={t:b[0],m:b[1]}}
 const B=d.gdBox;if(!B)return;const P=L.P,S=P?1.7:1.2,w=Math.min(VW-24,(P?400:330)*S),lines=[];for(const seg of B.m.split('\n'))if(seg==='')lines.push('');else for(const l of wrapK(seg,(w/S)-20))lines.push(l);
 const h=Math.round((46+lines.length*13)*S+34),x=Math.round(VW/2-w/2),y=Math.round(Math.max(8,VH/2-h/2));
 ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dugdbg');
 bev(ctx,x,y,w,h,'#ffe9b0','#fff6d8','#a8741c','#3b2414');ctx.save();ctx.translate(x,y);ctx.scale(S,S);
 tx(B.t,10,8,'#8a4a10','left',1,0);lines.forEach((l,i)=>tx(l,10,26+i*13,'#3b2414','left',1,0));ctx.restore();
 const bw=Math.round(80*S),bh=Math.round(18*S),bx=Math.round(x+w/2-bw/2),by=y+h-bh-8;
 btn(bx,by,bw,bh,'확인','#2f9040','#58c868','#14481e',true,()=>{d.gdBox=null;sfx('pop');return true},'dugd',null,P?2:1.5)}
function drawDuel(dt){const d=ui.duel;if(!d)return;const L=d.L=dLay(),t=d.t+=dt,P=L.P,sc=L.ts;
 if(d.story){const L2=Object.assign({},L,{fy:P?50:10});L2.fh=P?VH-50-(L.bh*2+22):VH-10-(L.bh+16);d.L=L2;if(!d.ich){dStoryEnd(d);return}
  ctx.fillStyle='rgba(6,3,2,.88)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dubg');{const I=d.ich;I.shk=(I.shk||0)*.85;const sx_=I.shk>.4?(Math.random()-.5)*I.shk:0;ctx.save();ctx.translate(sx_,0);dIchi(d,L2,dt,sc);dFx(d,L2,dt);ctx.restore()}dGuide(d,L2,dt);return}
 if(d.phase=='deck'){drawDeck(d,dt);return}
 if(d.phase=='dex'){drawDex(d,dt);return}
 ctx.fillStyle='rgb(14,9,6)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dubg');
 if(d.freeze>0)d.freeze-=dt;else if(d.phase=='battle'&&!d.ich){let n=Math.min(40,Math.round(dt*60*d.spd));for(let i=0;i<n&&!d.ich&&d.phase=='battle';i++)dUpdate(1/60)}
 // 머리글
 ctx.fillStyle='#241810';ctx.fillRect(0,0,VW,L.hd);dText('장수 대결 (샘플)',8,P?12:9,'#ffd040','left',P?2:1);
 const mu=d.mu,mt=mu>0?'진형 상성 우세':mu<0?'진형 상성 열세':'진형 상성 동등';dText(mt,VW-8,P?14:9,mu>0?'#8af0a0':mu<0?'#ff9a88':'#cdb98f','right',P?2:1);
 dField(d,L,t);
 const sh=d.shake>.3?Math.round((Math.random()-.5)*d.shake):0;d.shake*=.85;ctx.save();ctx.translate(sh,0);
 const all=[...d.P.us,...d.E.us].sort((a,b)=>dPos(a,L)[1]-dPos(b,L)[1]);for(const u of all)dUnit(u,L,d,t,d.ich&&d.ich.st!='offer'?.35:1);if(!d.ich||d.ich.st=='offer')for(const u of all)dLabel(u,L);
 if(!d.ich)dFx(d,L,dt);ctx.restore();
 if(!d.ich)dPanel(d,L,t,sc);else{const I=d.ich;I.shk=(I.shk||0)*.85;const sx_=I.shk>.4?(Math.random()-.5)*I.shk:0,sy_=I.shk>.4?(Math.random()-.5)*I.shk:0;ctx.save();ctx.translate(sx_,sy_);dIchi(d,L,dt,sc);if(d.ich)dFx(d,L,dt);ctx.restore()}
 if(d.phase=='end'&&d.win&&!d.ich){const W_=d.win>0?d.P:d.E;if(Math.random()<.5){const u=dAl(W_)[Math.floor(Math.random()*dAl(W_).length)];if(u){const[x,y]=dPos(u,L);d.pt.push({x:x+(Math.random()-.5)*20,y:y-L.z*30,vx:(Math.random()-.5)*60,vy:-110-Math.random()*60,g:260,t:0,life:.9+Math.random()*.5,c:['#ffd040','#ff8a70','#8ad0ff','#ffffff'][Math.floor(Math.random()*4)],s:3})}}}
 if(d.phase=='end'&&!d.ich){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,L.fy,VW,L.fh);txt(d.win>0?'승리!':d.win<0?'패배...':'무승부',VW/2,L.fy+L.fh*.34,P?44:34,d.win>0?'#ffd040':d.win<0?'#ff8a70':'#e8e0c8','center');dText(d.endTxt,VW/2,L.fy+L.fh*.34+(P?64:48),'#f0e8d0','center',sc)}}
const lh_=sc=>sc==2?25:13;
function dPanel(d,L,t,sc){const{W,py,P}=L,half=W/2-12,bt=dBtnTop(L,7);let yy;
 if(d.phase=='setup'){yy=Math.max(dChips(d.P,8,py+2,half,sc,L),dChips(d.E,W/2+8,py+2,half,sc,L));
  const mid=W/2;{const a=dSide(d.P),b=dSide(d.E),ty=Math.min(bt-(P?44:26),yy+4),bw=Math.min(W*.7,P?520:420);dText('전투력  '+a+'  :  '+b,mid,ty,'#ffe890','center',sc);const bx=Math.round(mid-bw/2),by=ty+lh_(sc)+2;ctx.fillStyle='#14100c';ctx.fillRect(bx-1,by-1,bw+2,7);ctx.fillStyle='#e05a4a';ctx.fillRect(bx,by,bw,5);ctx.fillStyle='#4a8ae0';ctx.fillRect(bx,by,Math.round(bw*a/Math.max(1,a+b)),5);ctx.fillStyle='#fff';ctx.fillRect(Math.round(mid)-1,by-2,2,9)}
  if(sc==1||!P)dText('상성  어린진>방진>학익진>어린진 · 원진>종대>안행진>원진',mid,Math.min(bt-(P?44:26),yy+4)+lh_(sc)+12,'#8a7a68','center',1);
  const nb=7;dBtn(L,0,nb,'진형: '+d.fP,'#2f7a3c','#58c868','#14481e',true,()=>{d.fP=DFN[(DFN.indexOf(d.fP)+1)%6];dBuild(d);sfx('pop')},'dufm');
  dBtn(L,1,nb,'전술: '+d.tP,'#a8602a','#e09a50','#5a3010',true,()=>{d.tP=DTN[(DTN.indexOf(d.tP)+1)%3];dBuild(d);sfx('pop')},'dutc');
  dBtn(L,2,nb,'덱 편성','#6a4a8a','#9a78c0','#34204e',true,()=>{d.dk=d.hP.slice();d.phase='deck';sfx('pop')},'duscope');
  dBtn(L,3,nb,'전장: '+DBGN[d.bgk],'#2a6a6a','#58a8a8','#144040',true,()=>{d.bgk=DBGK[(DBGK.indexOf(d.bgk)+1)%DBGK.length];sfx('pop')},'dubg2');
  dBtn(L,4,nb,'적 재편성','#4a6a8a','#7a9ac0','#22304a',true,()=>{d.hE=null;dNew(d);sfx('rattle')},'dure');
  dBtn(L,5,nb,'대결 시작!','#b83828','#e86854','#681c14',true,()=>{d.phase='battle';d.bt=0;sfx('horn')},'dugo');
  dBtn(L,6,nb,'나가기','#5a4a40','#8a7a70','#2a1e18',true,()=>{ui.duel=null;ui.lobby={t:0}},'duexit')}
 else if(d.phase=='battle'){const hp=S=>Math.round(S.us.reduce((a,u)=>a+(u.dead?0:u.hp),0)/S.us.reduce((a,u)=>a+u.hpMax,0)*100);
  const lh=sc==2?25:13;
  if(P){const row=(S,x,al,c,nm)=>{dText(nm+' '+dAl(S).length+'명',x,py+2,c,al,sc);dText('전투력 '+dSide(S),x,py+2+lh,'#ffe890',al,sc);dText('체력 '+hp(S)+'%',x,py+2+lh*2,c,al,sc);if(S.mor)dText('사기 고양 '+Math.ceil(S.mor.t)+'초',x,py+2+lh*3,'#8af0a0',al,sc)};row(d.P,8,'left','#9ac8ff','아군');row(d.E,W-8,'right','#ffa090','적군');
   d.log.slice(-4).forEach((l,i)=>dText(l,W/2,py+2+lh*(i+4)+8,'#e8dcc0','center',sc))}
  else{dText('아군 '+dAl(d.P).length+'명 · 전투력 '+dSide(d.P)+' · 체력 '+hp(d.P)+'%',8,py+2,'#9ac8ff','left',sc);dText('적군 '+dAl(d.E).length+'명 · 전투력 '+dSide(d.E)+' · 체력 '+hp(d.E)+'%',W-8,py+2,'#ffa090','right',sc);
   d.log.slice(-3).forEach((l,i)=>dText(l,W/2,py+2+lh*(i+1),'#e8dcc0','center',sc));
   if(d.P.mor)dText('사기 고양 '+Math.ceil(d.P.mor.t)+'초',8,py+2+lh,'#8af0a0','left',sc);if(d.E.mor)dText('적 사기 고양 '+Math.ceil(d.E.mor.t)+'초',W-8,py+2+lh,'#ff9a88','right',sc)}
  const can=!d.usedP&&dAl(d.P).length>0;
  dBtn(L,0,3,d.usedP?'일기토 신청함':'일기토 신청',can?'#b02838':'#4d3a34','#e8586a','#601018',can,()=>{d.ich={st:'pick',by:'p',a:null,b:null,t:0}},'duich');
  dBtn(L,1,3,'배속 x'+d.spd,'#3a4a50','#5a7078','#1c2a30',true,()=>{d.spd=d.spd==1?2:d.spd==2?3:1},'duspd');
  dBtn(L,2,3,'포기','#5a4a40','#8a7a70','#2a1e18',true,()=>{dEnd(-1,'항복')},'duquit')}
 else{dBtn(L,0,4,'새 적과 대결','#4a6a8a','#7a9ac0','#22304a',true,()=>{d.hE=null;dNew(d)},'dure');dBtn(L,1,4,'같은 적 재대결','#2f7a3c','#58c868','#14481e',true,()=>{dNew(d);d.phase='battle'},'dure2');dBtn(L,2,4,'덱 편성','#6a4a8a','#9a78c0','#34204e',true,()=>{d.dk=d.hP.slice();d.phase='deck'},'dudk');dBtn(L,3,4,'나가기','#5a4a40','#8a7a70','#2a1e18',true,()=>{ui.duel=null;ui.lobby={t:0}},'duexit2');
  d.log.slice(-4).forEach((l,i)=>dText(l,W/2,py+2+(sc==2?25:13)*i,'#e8dcc0','center',sc))}}
function dBigHero(u,x,y,z,flip,t,act,lunge){const S=dHS(u.f,u.name),fr=act&&S.a.atk?S.a.atk[Math.min(4,Math.floor(act*5))]:S.a.idle[Math.floor(t*4)%4];ctx.save();ctx.translate(Math.round(x+lunge),Math.round(y));if(flip)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,0,z*18,z*5,0,0,7);ctx.fill();ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],-fr[4]*z,-fr[5]*z,fr[2]*z,fr[3]*z);ctx.restore()}
const DSC={g:'#e86854',t:'#9a7ac8',d:'#5a9ad0',u:'#f8d048'};
function dIcon(k,x,y,s,glow){const col=DSC[k];ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);
 if(glow){ctx.globalAlpha=.45+.35*Math.sin(Date.now()/80);ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.fill();ctx.globalAlpha=1}
 ctx.fillStyle='rgba(10,6,4,.9)';ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();
 if(k=='g'){ctx.fillStyle='#e8eef8';ctx.fillRect(-1,-11,3,15);ctx.fillRect(0,-12,1,2);ctx.fillStyle=col;ctx.fillRect(-6,3,13,3);ctx.fillStyle='#8a5a2a';ctx.fillRect(-1,6,3,5)}
 else if(k=='t'){ctx.strokeStyle='#e8d8ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(8,8);ctx.moveTo(8,-8);ctx.lineTo(-8,8);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(9,4);ctx.stroke()}
 else if(k=='d'){ctx.fillStyle='#b8e0ff';ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(9,-9);ctx.lineTo(9,2);ctx.lineTo(0,11);ctx.lineTo(-9,2);ctx.closePath();ctx.fill();ctx.fillStyle='#2a5a98';ctx.fillRect(-1,-7,3,14);ctx.fillRect(-6,-3,13,3)}
 else{ctx.fillStyle='#ffd040';ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?4:12,a=i/10*6.283-1.57;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.fillStyle='#fff8d0';ctx.fillRect(-1,-1,3,3)}
 ctx.restore()}
function dIchi(d,L,dt,sc){const I=d.ich,{W,fy,py,P}=L,fh=P?dBtnTop(L,4)-fy-6:L.fh;I.t+=dt;const cx=W/2;
 ctx.fillStyle='rgba(8,4,2,.8)';ctx.fillRect(0,fy,W,fh);
 const lh=sc==2?25:13;
 if(I.st=='offer'){const b=I.b;txt('적장의 일기토 신청!',cx,fy+fh*.1,P?26:20,'#ff8a70','center');dBigHero(b,cx+W*.2,fy+fh*.72,Math.min(L.z*1.6,P?3.2:2.6),true,d.t,0,0);
  dText(b.name+'  ('+TYPES[b.f].n+(' · '+b.tier+'급')+')',cx,fy+fh*.2,'#f0e8d0','center',sc);dText('수락하면 아군 장수 한 명이 나가 겨룹니다. 이기면 사기 상승, 지면 전사할 수 있습니다.',cx,fy+fh*.2+lh+4,'#cdb98f','center',sc);
  dText('거절하면 아군 기력 -30',cx,fy+fh*.2+lh*2+8,'#ffc080','center',sc);
  dBtn(L,0,2,'수락','#2f7a3c','#58c868','#14481e',true,()=>{I.st='pick'},'duyes');dBtn(L,1,2,'거절','#5a4a40','#8a7a70','#2a1e18',true,()=>{d.ich=null;for(const u of dAl(d.P))u.rage=Math.max(0,u.rage-30);d.log.push('일기토를 거절했다 · 아군 기력 -30');sfx('tick',3)},'duno');return}
 if(I.st=='pick'){const als=dAl(d.P);txt(I.by=='p'?'일기토 — 나갈 장수를 고르세요':'일기토 수락 — 나갈 장수를 고르세요',cx,fy+fh*.08,P?22:17,'#ffd040','center');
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
 {const gr=ctx.createRadialGradient(cx,by-z*20,10,cx,by-z*20,W*.55);gr.addColorStop(0,'rgba(255,220,150,.24)');gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(0,fy,W,fh);
  ctx.strokeStyle='rgba(255,220,150,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,by,W*.4,fh*.09,0,0,7);ctx.stroke();ctx.strokeStyle='rgba(255,220,150,.16)';ctx.beginPath();ctx.ellipse(cx,by,W*.35,fh*.07,0,0,7);ctx.stroke();
  if(I.st=='anim'&&I.t<.9){ctx.lineWidth=2;for(let n=0;n<26;n++){const an=n/26*6.283+.2,r0=W*.08+((I.t*520+n*37)%(W*.3)),r1=r0+W*.07;ctx.strokeStyle='rgba(255,240,200,'+(.35*(1-I.t/.9)).toFixed(2)+')';ctx.beginPath();ctx.moveTo(cx+Math.cos(an)*r0,by-z*24+Math.sin(an)*r0*.45);ctx.lineTo(cx+Math.cos(an)*r1,by-z*24+Math.sin(an)*r1*.45);ctx.stroke()}}}
 if(I.st=='anim'&&I.t>=.45&&!I.fxd&&I.res){I.fxd=1;const r=I.res,hit_=(x,big,col)=>{const y=by-z*24;dFxAdd(d,{k:'slash',x,y,a:x<cx?-.5:Math.PI+.5,R:z*30,c:col,T:.34});dFxAdd(d,{k:'ring',x,y:by,r0:6,r1:z*46,c:col,T:.45});dBurst(d,x,y,big?24:12,['#ffffff','#ffe070',col],big?230:150)};
  const ax=cx-W*.26,bx_=cx+W*.26,bg_=r.ca=='u'||r.cb=='u'||Math.max(r.da,r.db)>I.B.max*.25;if(r.db>0)hit_(ax,bg_,'#ff8a70');if(r.da>0)hit_(bx_,bg_,'#ffd060');I.shk=r.ca=='u'||r.cb=='u'?12:7;sfx('boom')}
 dBigHero(a,cx-W*.26,by,z,false,d.t,ac,la);dBigHero(b,cx+W*.26,by,z,true,d.t,ac,lb);
 txt('일기토',cx,fy+fh*.03+(P?16:14),P?30:22,'#ffd040','center');
 const bw=Math.min(W*.4,P?250:200);
 for(const[U,S,x,col]of[[a,I.A,cx-W*.26,'#9ac8ff'],[b,I.B,cx+W*.26,'#ffa090']]){dText(U.name,Math.round(x),Math.round(fy+fh*.03+(P?42:32)),col,'center',sc);const f=Math.max(0,S.hp)/S.max;dBar(Math.round(x-bw/2),Math.round(fy+fh*.03+(P?42:32)+lh+2),Math.round(bw),8,f,f>.5?'#58c868':f>.25?'#e0b040':'#d84a3a');
  dBar(Math.round(x-bw/2),Math.round(fy+fh*.03+(P?42:32)+lh+13),Math.round(bw),4,S.rg/100,S.rg>=100?'#ffd040':'#4a8ad8');dText('체력 '+Math.max(0,Math.round(f*100))+'%',Math.round(x),Math.round(fy+fh*.03+(P?42:32)+lh+20),'#cdb98f','center',1);dText('전투력 '+U.pw,Math.round(x),Math.round(fy+fh*.03+(P?42:32)+lh+34),'#ffe890','center',1)}
 {const py_=Math.round(fy+fh*.03+(P?42:32)+lh*2+(P?42:36));dText('제 '+Math.min(5,I.rd)+' 합',cx-(P?60:48),py_-(P?2:0),'#f0e8d0','center',sc);for(let i=0;i<5;i++){const h=I.hist[i],c=h=='a'?'#4a8ad8':h=='b'?'#d84a3a':h=='d'?'#9a9a9a':null,px_=cx+(P?10:0)+i*(P?26:18)-(P?0:0);ctx.fillStyle='#14100c';ctx.beginPath();ctx.arc(px_+(P?18:10),py_+(P?10:6),P?10:7,0,7);ctx.fill();if(c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(px_+(P?18:10),py_+(P?10:6),P?7:5,0,7);ctx.fill()}else if(i==I.rd-1&&I.st!='result'){ctx.strokeStyle='#ffd040';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px_+(P?18:10),py_+(P?10:6),P?7:5,0,7);ctx.stroke()}}}
 if(I.res&&(I.st=='anim'||(I.st=='choose'&&I.t<.01))&&I.pk){const k=Math.min(1,I.t*7),sz=(P?1.9:1.5)*(k<1?k*1.2:1+Math.max(0,.3-(I.t-.14))*.5),r=I.res,imp=I.t>.45;dIcon(I.pk.a,cx-W*.1,by-z*16,sz,imp&&r.da>r.db);dIcon(I.pk.b,cx+W*.1,by-z*16,sz,imp&&r.db>r.da);if(!imp)dText('VS',cx,Math.round(by-z*16-6),'#ffd040','center',P?2:1)}
 if(I.res&&(I.st=='anim'||I.st=='choose')){const r=I.res;dText(DST[r.ca]+' vs '+DST[r.cb]+'  —  '+r.tx,cx,fy+fh*.44,'#ffe890','center',sc);if(I.st=='anim'&&I.t>.45){const dd=I.t-.45;ctx.globalAlpha=Math.max(0,1-dd*.8);if(r.db>0)dText('-'+r.db,Math.round(cx-W*.26),Math.round(by-L.z*60-dd*20),'#ff8a70','center',P?3:2);if(r.da>0)dText('-'+r.da,Math.round(cx+W*.26),Math.round(by-L.z*60-dd*20),'#ffe070','center',P?3:2);ctx.globalAlpha=1}}
 if(I.st=='intro'){ctx.globalAlpha=Math.min(1,I.t*2);txt(a.name+'  VS  '+b.name,cx,fy+fh*.5,P?26:20,'#fff','center');ctx.globalAlpha=1;if(I.t>1.3){I.st='choose';I.t=0}return}
 if(I.st=='anim'&&I.t>1.5){const end=I.A.hp<=0||I.B.hp<=0||I.rd>=5;if(end)dIchiEnd();else{I.rd++;I.st='choose';I.t=0}return}
 if(I.st=='result'){const W_=I.W,pw=W_.side=='p';txt((pw?'아군 ':'적군 ')+W_.name+' 승리!',cx,fy+fh*.5,P?28:22,pw?'#ffd040':'#ff8a70','center');dText(I.Lo.dead?I.Lo.name+' 전사 · 승자 측 사기 상승(20초)':'패자 측 받는 피해 증가 · 승자 측 사기 상승(20초)',cx,fy+fh*.5+(P?42:30),'#e8dcc0','center',sc);
  dBtn(L,0,1,'전투 재개','#2f7a3c','#58c868','#14481e',true,()=>{d.ich=null;if(!d.story&&(!dAl(d.P).length||!dAl(d.E).length))dUpdate(0)},'dugo2');return}
 if(I.st=='choose'){dText('행동을 고르세요',cx,fy+fh*.5+(P?0:0),'#cdb98f','center',sc);
  const ks=['g','t','d','u'],cl={g:['#b83828','#e86854','#681c14'],t:['#6a4a9a','#9a7ac8','#34204e'],d:['#2a6a98','#5a9ad0','#143a58'],u:['#b88818','#f8d048','#684c08']};
  ks.forEach((k,i)=>{const on=k!='u'||I.A.rg>=100;dBtn(L,i,4,DST[k],cl[k][0],cl[k][1],cl[k][2],on,()=>dIchiChoose(k),'duk'+k,null)});
  {const hw=P?120:84,hh=P?32:22;btn(Math.round(W-hw-6),Math.round(fy+4),hw,hh,'상성 도움말','#3a4a50','#5a7078','#1c2a30',true,()=>{I.help=1;sfx('pop')},'duhelp',null,1)}
  if(I.help)dIchiHelp(L,fy,fh,sc,P,I)}}
function dIchiHelp(L,fy,fh,sc,P,I){const W=L.W,lh=sc==2?25:13,px=Math.round(W*.05),pw=W-px*2,py=fy+4,ph=fh-8;
 ctx.fillStyle='rgba(6,3,2,.92)';ctx.fillRect(0,fy,W,fh);bev(ctx,px,py,pw,ph,'#2a1c14','#8a6a40','#14100c','#0a0604');
 txt('일기토 상성 — 가위바위보처럼',W/2,py+(P?18:12),P?22:16,'#ffd040','center');
 const rows=[['g','t','힘으로 눌러 이긴다'],['t','d','허를 찔러 이긴다'],['d','g','받아쳐서 이긴다']],top=py+(P?64:42),rh=Math.min(P?116:58,(ph-(P?64:42)-lh*5-12)/3),s_=P?1.25:.85;
 rows.forEach(([a,b,t],i)=>{const yy=top+i*rh+rh*.42,x1=px+pw*.17,x2=px+pw*.83;dIcon(a,x1,yy,s_);dIcon(b,x2,yy,s_);
  dText(DST[a],Math.round(x1),Math.round(yy+14*s_+6),DSC[a],'center',sc);dText(DST[b],Math.round(x2),Math.round(yy+14*s_+6),DSC[b],'center',sc);
  const ax=x1+22*s_+10,bx=x2-22*s_-10;ctx.strokeStyle='#e8d8a8';ctx.fillStyle='#e8d8a8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax,yy);ctx.lineTo(bx-8,yy);ctx.stroke();ctx.beginPath();ctx.moveTo(bx,yy);ctx.lineTo(bx-12,yy-7);ctx.lineTo(bx-12,yy+7);ctx.closePath();ctx.fill();
  dText(t,Math.round(W/2),Math.round(yy-(P?30:20)),'#ffe890','center',sc)});
 let y=top+3*rh+4;const notes=['같은 수끼리 — 강공: 서로 부딪혀 피해 · 기습: 서로 빗나감 · 방어: 대치','필살(기력 100): 강공·기습은 무조건 이기고, 방어에는 막혀 밀립니다'];
 for(const n of notes)for(const l of dWrap(n,pw-16,sc)){dText(l,Math.round(W/2),Math.round(y),'#cdb98f','center',sc);y+=lh}
 dText('아무 곳이나 누르면 닫힙니다',Math.round(W/2),Math.round(py+ph-lh-2),'#8a7a68','center',sc);
 hit(0,0,VW,VH,()=>{I.help=0;sfx('pop');return true},'duhelpx')}

// ===== 덱 편성: 공훈 예산 안에서 장수 선택 =====
let DBUD=30,DCB=6; // 예산(공훈). 장수 비용은 시뮬(장수 교체 시 승패 차이)로 산정: A급 기준 4, S급 ×1.45, 병사·스킬 보정
const DBF={1:1.1,2:1.1,3:1,4:1.03,5:1.05,6:1};
const DSKM={guard:v=>1.12+.42*v,buff:v=>1+.3*v,aoe:v=>.9+.08*v,first:v=>1+.017*v,rage:v=>1+.04*v,pierce:v=>1+.06*v};
let DCA=1.5,DCS=1.85,DCBF=.8; // 비용 = 장수당 기본료 + 능력치 비례(S급 DCS배, B급 DCBF배)
function dCost(h){if(h._c)return h._c;const f=DSKM[h.sk],m=DHM[h.name]||[1,1],M=(DBF[h.f]||1)*(h.tier=='S'?DCS:h.tier=='B'?DCBF:1)*Math.sqrt(m[0]*m[1])*(f?f(+h.val||0):1);return h._c=Math.max(2,Math.round(DCA+(DCB-DCA)*M))}
const dSkTxt=h=>{const v=+h.val||0,P_=Math.round;switch(h.sk){case'guard':return'아군 전원 받는 피해 -'+(v*DPS.guard*100).toFixed(1).replace('.0','')+'%';case'buff':return TYPES[h.f].n+' 아군 공격 +'+P_(v*DPS.buff*100)+'%';case'first':return'시작 기력 '+Math.min(70,P_(v*DPS.first));
 case'rage':return'체력 낮을수록 공격 최대 +'+P_(v*DPS.rage*100)+'%';case'aoe':return'공격 시 다른 적에게 '+P_(Math.min(.7,v*DPS.aoe)*100)+'% 추가';default:return'공격 시 뒤 열 적에게 '+P_(v*DPS.pierce*100)+'% 관통'}};
const dPwH=h=>{const u=dMk(h,'p');return Math.round(Math.sqrt(u.hpB*u.atkB/(1-u.df)))};
const dAllH=()=>[...HLIST,...XLIST];
function dAutoDeck(bud,ban,scope){const SC=DSCOPE[scope||'전체'],pool=dAllH().filter(h=>!ban.has(h.name)&&(!SC||SC.includes(dprim(h)))),facs=SC||['W','S','O','Y','D'];let best=null,bs=-1;
 for(let t=0;t<40;t++){const out=[],f=facs[Math.floor(Math.random()*facs.length)];let rem=bud;
  if(Math.random()<.4){const zs=HSYN.filter(z=>z.who.map(w=>pool.find(h=>h.name==w)).filter(Boolean).length>=2);if(zs.length){const z=zs[Math.floor(Math.random()*zs.length)];for(const w of z.who){const h=pool.find(x=>x.name==w);if(h&&out.length<5&&dCost(h)<=rem&&(h.tier!='S'||out.filter(x=>x.tier=='S').length<2)){out.push(h);rem-=dCost(h)}}}}
  while(out.length<5){const c=pool.filter(h=>!out.includes(h)&&dCost(h)<=rem&&(h.tier!='S'||out.filter(x=>x.tier=='S').length<2));if(!c.length)break;
   const wt=h=>(h.w||30)*(dprim(h)==f?3:1);let tt=0;for(const h of c)tt+=wt(h);let r=Math.random()*tt,pk=c[0];for(const h of c){r-=wt(h);if(r<=0){pk=h;break}}out.push(pk);rem-=dCost(pk)}
  const sc=(bud-rem)*10+out.length+Math.random();if(sc>bs){bs=sc;best=out}}
 best.forEach(h=>ban.add(h.name));return best}
(function(){const PF={W:['shadow','steel'],S:['jade','wind'],O:['water','fire'],Y:['sun','steel'],D:['blood','bolt'],C:['steel','wind'],H:['sun','steel'],N:['blood','jade']},K={1:['swirl','slash'],2:['quake','claw'],3:['rift','slash'],4:['star','slash'],5:['rays','slash'],6:['rain','slash']};
 if(window.HFX)for(const h of dAllH()){if(HFX.TH[h.name])continue;const f=PF[dprim(h)]||PF.D,k=K[h.f];HFX.TH[h.name]=[f[h.f%2],k[0],k[1]]}})();
function dOpen(){const d={t:0,dk:[],dkF:'전체',dkT:0,dkP:0,spd:1};d.phase='deck';d.bgk=DBGK[Math.floor(Math.random()*DBGK.length)];return d}
const DSORT=['등급순','코스트순','전투력순','이름순'];
function dDeckList(d){const SC=DSCOPE[d.dkF],q=(d.dkQ||'').trim(),m=d.dkS||0;const nm=(a,b)=>a.name.localeCompare(b.name,'ko');
 return dAllH().filter(h=>(!SC||SC.includes(dprim(h)))&&(!d.dkT||h.f==d.dkT)&&(!q||h.name.includes(q))).sort(m==1?(a,b)=>dCost(b)-dCost(a)||nm(a,b):m==2?(a,b)=>dPwH(b)-dPwH(a)||nm(a,b):m==3?nm:(a,b)=>(DTR[a.tier]||0)-(DTR[b.tier]||0)||dCost(b)-dCost(a)||nm(a,b))}
let dqIn=null;
function dqOpen(d){if(!dqIn){dqIn=document.createElement('input');dqIn.type='text';dqIn.autocomplete='off';dqIn.style.cssText='position:fixed;left:50%;top:40%;width:160px;opacity:0;z-index:1;font-size:16px;transform:translateX(-50%)';dqIn.addEventListener('input',()=>{const D=window._dqd;if(D){D.dkQ=dqIn.value.trim();D.dkP=0}});dqIn.addEventListener('keydown',e=>{if(e.key=='Enter')dqIn.blur()});document.body.appendChild(dqIn)}window._dqd=d;dqIn.value=d.dkQ||'';try{dqIn.focus()}catch(_){}}
window.addEventListener('click',()=>{if(window._dqWant){const d=window._dqWant;window._dqWant=null;dqOpen(d)}});
function dDetStats(h){const t=dTn(h),b=DBASE[t],m=DTB[h.f],k=DHM[h.name]||[1,1];return{hp:Math.round(b.hp*m.hp*k[0]),atk:Math.round(b.atk*m.atk*k[1])}}
function drawDeckDet(d,L){const{W,H,P}=L,sc=P?2:1,lh=P?25:14,h=d.det;if(!h)return;const inD=d.dk.includes(h),c=dCost(h),rem=DBUD-d.dk.reduce((a,x)=>a+dCost(x),0),can=inD||(d.dk.length<5&&c<=rem),stt=dDetStats(h);
 ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>{d.det=null;return true},'dudetbg');
 const pw=W-20,ph=P?Math.min(H-40,620):Math.min(H-16,300),px=10,py=Math.round((H-ph)/2);
 bev(ctx,px,py,pw,ph,'#2a1c14',h.tier=='S'?'#8a6a28':'#5a4030','#14100c','#0a0604');hit(px,py,pw,ph,()=>true,'dudetp');
 const th=P?170:120;dThumb(h,px+(P?pw/2:70),py+(P?th+20:th+8),th);
 let tx0=P?px+14:px+150,y=P?py+th+34:py+14,tw=P?pw-28:pw-164;
 dText(h.name,tx0+(P?tw/2:0),y,h.tier=='S'?'#ffd878':'#f0e8d0',P?'center':'left',P?3:2);y+=P?40:26;
 dText(h.tier+'급 · '+TYPES[h.f].n+' · 코스트 '+c+' · 전투력 '+dPwH(h),tx0+(P?tw/2:0),y,'#9ac8ff',P?'center':'left',sc);y+=lh+4;
 dText('체력 '+stt.hp+' · 공격 '+stt.atk,tx0+(P?tw/2:0),y,'#d8c8a8',P?'center':'left',sc);y+=lh+6;
 dText('고유 스킬',tx0,y,'#ffd040','left',sc);y+=lh;for(const l of dWrap(dSkTxt(h),tw,sc).slice(0,4)){dText(l,tx0,y,'#f0e8d0','left',sc);y+=lh}
 y+=4;dText('궁극기 '+(DUN[h.name]||DSK[h.f]),tx0,y,'#ff9a60','left',sc);y+=lh;
 for(const l of dWrap('분노가 가득 차면 발동. 같은 병사 상성 규칙이 적용돼요.',tw,sc).slice(0,2)){dText(l,tx0,y,'#bca888','left',sc);y+=lh}
 const bw=(pw-30)/2,by=py+ph-(P?58:38),bh=P?48:30;
 btn(px+10,by,bw,bh,inD?'편성 해제':'편성하기',can?(inD?'#6a4a2a':'#2f7a3c'):'#3a3028',can?(inD?'#a07a4a':'#58c868'):'#5a5048','#14100c',can,()=>{if(inD)d.dk.splice(d.dk.indexOf(h),1);else d.dk.push(h);sfx('pop');d.det=null},'dudetok',null,sc);
 btn(px+20+bw,by,bw,bh,'닫기','#5a4a40','#8a7a70','#2a1e18',true,()=>{d.det=null;sfx('pop')},'dudetx',null,sc)}

function dThumb(h,x,y,hh){const S=dHS(h.f,h.name),fr=S.a.idle[0],z=hh/fr[3];ctx.save();ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y,fr[2]*z*.4,fr[2]*z*.1,0,0,7);ctx.fill();
 ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],Math.round(x-fr[4]*z),Math.round(y-fr[5]*z),Math.round(fr[2]*z),Math.round(fr[3]*z));ctx.restore()}
function dCoin(x,y,c,sc,over){const r=sc==2?17:13;ctx.fillStyle=over?'#7a2a24':'#e0b030';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle=over?'#c85848':'#fff0a0';ctx.lineWidth=2;ctx.stroke();tx(String(c),x,y-(sc==2?7:6),over?'#ffd8d0':'#2a1808','center',2,0)}
function drawDeck(d,dt){const L=dLay(),{W,H,P}=L,sc=P?2:1,lh=P?25:13,hd=L.hd,gp=6;
 ctx.fillStyle='rgb(20,13,9)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dubg');
 ctx.fillStyle='#241810';ctx.fillRect(0,0,W,hd);dText('덱 편성',8,P?12:9,'#ffd040','left',sc);
 const used=d.dk.reduce((a,h)=>a+dCost(h),0),rem=DBUD-used;dText('공훈 '+used+' / '+DBUD,W-8,P?12:9,rem<=2?'#ffb070':'#ffe890','right',sc);
 const sw=(W-12-4*gp)/5,sh=P?140:88,sy=hd+6;
 for(let i=0;i<5;i++){const x=6+i*(sw+gp),h=d.dk[i];bev(ctx,Math.round(x),sy,Math.round(sw),sh,'#2a1c14',h?(h.tier=='S'?'#8a6a28':'#5a4030'):'#3a2a20','#14100c','#0a0604');
  if(h){dThumb(h,x+sw/2,sy+sh*(P?.66:.62),sh*(P?.5:.46));dText(h.name,Math.round(x+sw/2),Math.round(sy+sh-lh-(P?4:3)),h.tier=='S'?'#ffd878':'#f0e8d0','center',sc);dCoin(Math.round(x+(P?20:14)),Math.round(sy+(P?20:14)),dCost(h),sc);
   hit(Math.round(x),sy,Math.round(sw),sh,()=>{d.dk.splice(i,1);sfx('pop');return true},'duds'+i)}
  else dText('빈 자리',Math.round(x+sw/2),Math.round(sy+sh/2-(P?8:4)),'#6a5a48','center',sc)}
 let y=sy+sh+6;const bw=W-12;ctx.fillStyle='#14100c';ctx.fillRect(6,y,bw,P?12:8);ctx.fillStyle=rem<=2?'#e08a40':'#58b8d8';ctx.fillRect(7,y+1,Math.max(0,Math.round((bw-2)*used/DBUD)),P?10:6);y+=(P?12:8)+5;
 {const syn=dSyn(d.dk),tx_=d.dk.length?(syn.list.length?'시너지  '+syn.list.map(z=>z.n+' '+z.t).join(' · '):'발동 시너지 없음')+'   ·   전투력 '+d.dk.reduce((a,h)=>a+dPwH(h),0):'장수를 눌러 덱에 넣으세요 (최대 5명)';
  for(const l of dWrap(tx_,W-12,sc).slice(0,P?2:1)){dText(l,6,y,syn.list.length?'#ffe890':'#bca888','left',sc);y+=lh}}y+=3;
 // 필터
 const chip=(x,w,h,lb,on,fn,id)=>btn(Math.round(x),Math.round(y),Math.round(w),h,lb,on?'#b88818':'#3a3028',on?'#f8d048':'#6a5a48',on?'#684c08':'#1c1610',true,fn,id,null,sc);
 const ch_=P?34:20,FT=['전체',...[1,2,3,4,5,6].map(f=>TYPES[f].n)];
 if(P){let n=DSCN.length,w=(W-12-(n-1)*gp)/n;DSCN.forEach((k,i)=>chip(6+i*(w+gp),w,ch_,k,d.dkF==k,()=>{d.dkF=k;d.dkP=0;sfx('pop')},'dufl'+i));y+=ch_+gp;n=7;w=(W-12-(n-1)*gp)/n;FT.forEach((k,i)=>chip(6+i*(w+gp),w,ch_,k,d.dkT==i,()=>{d.dkT=i;d.dkP=0;sfx('pop')},'dutp'+i));y+=ch_+gp}
 else{const n=DSCN.length+7,w=(W-12-(n-1)*gp)/n;DSCN.forEach((k,i)=>chip(6+i*(w+gp),w,ch_,k,d.dkF==k,()=>{d.dkF=k;d.dkP=0;sfx('pop')},'dufl'+i));FT.forEach((k,i)=>chip(6+(DSCN.length+i)*(w+gp),w,ch_,k,d.dkT==i,()=>{d.dkT=i;d.dkP=0;sfx('pop')},'dutp'+i));y+=ch_+gp}
 {const w1=Math.round((W-12-gp*2)*.34),w3=Math.round((W-12-gp*2)*.14),w2=W-12-gp*2-w1-w3;chip(6,w1,ch_,'정렬: '+DSORT[d.dkS||0],false,()=>{d.dkS=((d.dkS||0)+1)%DSORT.length;d.dkP=0;sfx('pop')},'dusort');chip(6+w1+gp,w2,ch_,d.dkQ?'검색: '+d.dkQ:'이름 검색',!!d.dkQ,()=>{window._dqWant=d;sfx('pop')},'dusrch');chip(6+w1+w2+2*gp,w3,ch_,'X',false,()=>{d.dkQ='';if(dqIn)dqIn.value='';d.dkP=0;sfx('pop')},'dusclr');y+=ch_+gp}
 // 카드 격자
 const list=dDeckList(d),cols=P?2:W>=1000?5:4,cw=(W-12-(cols-1)*gp)/cols,nb=4,top=dBtnTop(L,nb),nav=P?36:24,gb=top-nav-gp-2,cmin=P?106:58,rows=Math.max(1,Math.floor((gb-y+gp)/(cmin+gp))),chh=Math.min(P?150:100,Math.floor((gb-y+gp)/rows)-gp),per=cols*rows,pages=Math.max(1,Math.ceil(list.length/per));d.dkP=Math.min(d.dkP,pages-1);
 list.slice(d.dkP*per,d.dkP*per+per).forEach((h,i)=>{const cx=6+(i%cols)*(cw+gp),cy=y+Math.floor(i/cols)*(chh+gp),inD=d.dk.includes(h),c=dCost(h),ok=!inD&&d.dk.length<5&&c<=rem,S=h.tier=='S';
  bev(ctx,Math.round(cx),Math.round(cy),Math.round(cw),chh,inD?'#1c3a24':ok?'#2a1c14':'#1c1612',S?'#8a6a28':'#5a4030','#14100c','#0a0604');
  ctx.save();ctx.globalAlpha=ok||inD?1:.45;const tw=P?62:46,y1=P?17:9,y2=P?42:22,y3=P?44:35,st=P?25:13;dThumb(h,cx+tw/2+2,cy+chh-(P?10:7),chh-(P?18:12));
  dText(h.name,Math.round(cx+tw+2),Math.round(cy+y1),S?'#ffd878':h.tier=='B'?'#a8b8a0':'#f0e8d0','left',sc);if(S){ctx.fillStyle='#ffd040';ctx.fillRect(Math.round(cx+tw-3),Math.round(cy+y1-3),5,5)}
  if(P)dText(TYPES[h.f].n,Math.round(cx+tw+2+PIX.width(h.name,2)+8),Math.round(cy+y1+4),'#9ac8ff','left',1);else dText(TYPES[h.f].n+(' · '+h.tier+'급')+' · 전투력 '+dPwH(h),Math.round(cx+tw+2),Math.round(cy+y2),'#9ac8ff','left',1);
  {let yy=cy+y3;for(const l of dWrap(dSkTxt(h),cw-tw-8,sc).slice(0,P?2:2)){dText(l,Math.round(cx+tw+2),Math.round(yy),'#d8c8a8','left',sc);yy+=st}}
  if(P&&inD)dText('편성됨',Math.round(cx+cw-72),Math.round(cy+chh-20),'#8af0a0','right',1);
  ctx.restore();dCoin(Math.round(cx+cw-(P?22:16)),Math.round(cy+(P?22:16)),c,sc,!inD&&c>rem);if(inD&&!P)dText('편성됨',Math.round(cx+cw-48),Math.round(cy+chh-16),'#8af0a0','right',1);
  hit(Math.round(cx),Math.round(cy),Math.round(cw),chh,()=>{if(inD){d.dk.splice(d.dk.indexOf(h),1);sfx('pop')}else if(ok){d.dk.push(h);sfx('pop')}else sfx('tick');return true},'duc'+i);
  {const dx_=Math.round(cx+cw-(P?64:44)),dy_=Math.round(cy+chh-(P?28:20));bev(ctx,dx_,dy_,P?58:40,P?22:14,'#2a4a5a','#5a8aa0','#14262e','#0a1216');dText('상세',dx_+(P?29:20),dy_+(P?5:3),'#cfe8ff','center',1);hit(dx_,dy_,P?58:40,P?22:14,()=>{d.det=h;sfx('pop');return true},'dudet'+i)}});
 {const ny=Math.round(gb+gp),nw=P?130:96;btn(6,ny,nw,nav,'이전',d.dkP>0?'#3a4a50':'#2a2a2a','#5a7078','#1c2a30',d.dkP>0,()=>{d.dkP--;sfx('pop')},'dupg0',null,sc);dText((d.dkP+1)+' / '+pages+'  ('+list.length+'명)',Math.round(W/2),ny+Math.round(nav/2)-(P?10:5),'#cdb98f','center',sc);btn(W-6-nw,ny,nw,nav,'다음','#3a4a50','#5a7078','#1c2a30',d.dkP<pages-1,()=>{d.dkP++;sfx('pop')},'dupg1',null,sc)}
 dBtn(L,0,nb,'랜덤 편성','#4a6a8a','#7a9ac0','#22304a',true,()=>{d.dk=dAutoDeck(DBUD,new Set(),'전체');sfx('rattle')},'dudr');
 dBtn(L,1,nb,'비우기','#6a4a2a','#a07a4a','#34200e',d.dk.length>0,()=>{d.dk=[];sfx('pop')},'dudc');
 dBtn(L,2,nb,'편성 완료!','#b83828','#e86854','#681c14',d.dk.length>0,()=>{d.hP=d.dk.slice();d.hE=null;d.fP=d.fP||DFN[Math.floor(Math.random()*6)];dNew(d);sfx('horn')},'dudok');
 dBtn(L,3,nb,'나가기','#5a4a40','#8a7a70','#2a1e18',true,()=>{ui.duel=null;ui.lobby={t:0}},'dudx');
 drawDeckDet(d,L)}

// ===== 도감(로비): 장수 대결 능력치 + 스토리 도감 =====
function dexOpen(){const d=dOpen();d.phase='dex';d.dxT=0;d.dxSel=null;cxTab=1;cxSel=null;cxPage=0;return d}
function drawDex(d,dt){const L=dLay(),{W,H,P}=L,sc=P?2:1,lh=P?25:13,hd=L.hd,gp=6;
 ctx.fillStyle='rgb(20,13,9)';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'dubg');
 ctx.fillStyle='#241810';ctx.fillRect(0,0,W,hd);dText('도감',8,P?12:9,'#ffd040','left',sc);
 {const bw=P?150:100,bh=hd-8,tabs=['장수 능력치','스토리 도감'];tabs.forEach((n,i)=>{const on=d.dxT==i;btn(Math.round(W-6-(2-i)*(bw+4)+4),4,bw,bh,n,on?'#b88818':'#3a3028',on?'#f8d048':'#6a5a48',on?'#684c08':'#1c1610',true,()=>{d.dxT=i;sfx('pop')},'dudxt'+i,null,P?1:1)})}
 const ex=()=>{ui.duel=null;ui.lobby={t:0}};
 if(d.dxT==1){const px=6,py=hd+6,pw=W-12,ph=H-hd-12-(L.bh+8);bev(ctx,px,py,pw,ph,'#d8c49a','#eadcb8','#a88c62','#1c120a');drawCodex(px,py,pw,ph,'#3b2414','#f8eed8');dBtn(L,0,1,'나가기','#5a4a40','#8a7a70','#2a1e18',true,ex,'duexit3');return}
 let y=hd+6;const chip=(x,w,h,lb,on,fn,id)=>btn(Math.round(x),Math.round(y),Math.round(w),h,lb,on?'#b88818':'#3a3028',on?'#f8d048':'#6a5a48',on?'#684c08':'#1c1610',true,fn,id,null,sc);
 const ch_=P?34:20,FT=['전체',...[1,2,3,4,5,6].map(f=>TYPES[f].n)];
 if(P){let n=DSCN.length,w=(W-12-(n-1)*gp)/n;DSCN.forEach((k,i)=>chip(6+i*(w+gp),w,ch_,k,d.dkF==k,()=>{d.dkF=k;d.dkP=0;sfx('pop')},'dufl'+i));y+=ch_+gp;n=7;w=(W-12-(n-1)*gp)/n;FT.forEach((k,i)=>chip(6+i*(w+gp),w,ch_,k,d.dkT==i,()=>{d.dkT=i;d.dkP=0;sfx('pop')},'dutp'+i));y+=ch_+gp}
 else{const n=DSCN.length+7,w=(W-12-(n-1)*gp)/n;DSCN.forEach((k,i)=>chip(6+i*(w+gp),w,ch_,k,d.dkF==k,()=>{d.dkF=k;d.dkP=0;sfx('pop')},'dufl'+i));FT.forEach((k,i)=>chip(6+(DSCN.length+i)*(w+gp),w,ch_,k,d.dkT==i,()=>{d.dkT=i;d.dkP=0;sfx('pop')},'dutp'+i));y+=ch_+gp}
 const list=dDeckList(d),cols=P?2:W>=1000?5:4,cw=(W-12-(cols-1)*gp)/cols,top=dBtnTop(L,1),nav=P?36:24,detH=P?228:100,dy=top-detH-gp,gb=dy-nav-gp-2,cmin=P?100:50,rows=Math.max(1,Math.floor((gb-y+gp)/(cmin+gp))),chh=Math.min(P?130:80,Math.floor((gb-y+gp)/rows)-gp),per=cols*rows,pages=Math.max(1,Math.ceil(list.length/per));d.dkP=Math.min(d.dkP||0,pages-1);
 list.slice(d.dkP*per,d.dkP*per+per).forEach((h,i)=>{const cx=6+(i%cols)*(cw+gp),cy=y+Math.floor(i/cols)*(chh+gp),sel=d.dxSel==h.name,S=h.tier=='S';
  bev(ctx,Math.round(cx),Math.round(cy),Math.round(cw),chh,'#2a1c14',sel?'#ffd040':S?'#8a6a28':'#5a4030','#14100c','#0a0604');
  const tw=P?62:44,y1=P?17:9,st=P?25:13;dThumb(h,cx+tw/2+2,cy+chh-(P?10:7),chh-(P?18:12));
  dText(h.name,Math.round(cx+tw+2),Math.round(cy+y1),S?'#ffd878':h.tier=='B'?'#a8b8a0':'#f0e8d0','left',sc);if(S){ctx.fillStyle='#ffd040';ctx.fillRect(Math.round(cx+tw-3),Math.round(cy+y1-3),5,5)}
  dText(TYPES[h.f].n+(' · '+h.tier+'급'),Math.round(cx+tw+2),Math.round(cy+y1+(P?st+4:16)),'#9ac8ff','left',1);dText('전투력 '+dPwH(h),Math.round(cx+tw+2),Math.round(cy+chh-(P?14:10)),'#cdb98f','left',1);
  dCoin(Math.round(cx+cw-(P?22:16)),Math.round(cy+(P?22:16)),dCost(h),sc);
  hit(Math.round(cx),Math.round(cy),Math.round(cw),chh,()=>{d.dxSel=d.dxSel==h.name?null:h.name;sfx('tick');return true},'duc'+i)});
 {const ny=Math.round(gb+gp),nw=P?130:96;btn(6,ny,nw,nav,'이전',d.dkP>0?'#3a4a50':'#2a2a2a','#5a7078','#1c2a30',d.dkP>0,()=>{d.dkP--;sfx('pop')},'dupg0',null,sc);dText((d.dkP+1)+' / '+pages+'  ('+list.length+'명)',Math.round(W/2),ny+Math.round(nav/2)-(P?10:5),'#cdb98f','center',sc);btn(W-6-nw,ny,nw,nav,'다음','#3a4a50','#5a7078','#1c2a30',d.dkP<pages-1,()=>{d.dkP++;sfx('pop')},'dupg1',null,sc)}
 // 상세
 bev(ctx,6,dy,W-12,detH,'#241810','#5a4030','#14100c','#0a0604');const h=dDeckList(d).find(x=>x.name==d.dxSel)||dAllH().find(x=>x.name==d.dxSel);
 if(!h)dText('장수를 눌러 대결 능력치를 확인하세요 · 비용은 덱 편성 예산(공훈 '+DBUD+') 기준',Math.round(W/2),Math.round(dy+detH/2-(P?10:5)),'#8a7a68','center',sc);
 else{const u=dMk(h,'p'),S=h.tier=='S',fn=[...h.tags].map(t=>FACN[t]).filter(Boolean).join('·'),zs=HSYN.filter(z=>z.who.includes(h.name)).map(z=>z.n);let yy=dy+(P?14:7);const x0=14,mw=W-28;
  const row=(t,c)=>{for(const l of dWrap(t,mw,sc)){if(yy>dy+detH-lh+4)return;dText(l,x0,yy,c||'#e8dcc0','left',sc);yy+=lh}};
  row(h.name+'  ·  '+h.tier+'급'+' '+TYPES[h.f].n+(TYPES[h.f].range?'(원거리)':'(근접)')+(fn?'  ·  '+fn:''),S?'#ffd878':h.tier=='B'?'#a8b8a0':'#f0e8d0');
  row('체력 '+Math.round(u.hpB)+'  공격 '+Math.round(u.atkB)+'  방어 '+Math.round(u.df*100)+'%  속도 '+u.spdB.toFixed(2),'#cdb98f');
  row('전투력 '+dPwH(h)+'  ·  편성 비용 '+dCost(h),'#ffe890');
  row('대결 스킬  '+dSkTxt(h),'#a8e0b0');row('궁극기  '+DSK[h.f]+(S?' (S급 위력 +25%)':''),'#ffb890');
  if(zs.length)row('역사 시너지  '+zs.join(' · '),'#ffe890');
  if(h.desc)row('스토리 모드  '+h.desc,'#9a8a78')}
 dBtn(L,0,1,'나가기','#5a4a40','#8a7a70','#2a1e18',true,ex,'duexit3')}

// ===== 스토리 보스전 일기토 =====
const dSqH=side=>squads.filter(q=>q.side==side&&q.hero&&q.figs.some(f=>!f.dead&&!f.gone));
function storyIchiAvail(){return phase=='battle'&&!result&&!endless&&!st.ichUsed&&/^\[BOSS\]/.test(st.n)&&!ui.duel&&dSqH('p').length>0&&dSqH('e').length>0}
function dFromSq(q,side){const he=heroByName(q.hero.name)||{name:q.hero.name,f:q.f,tier:q.hero.tier,tags:'D',w:30},u=dMk(he,side),m=side=='e'?1+.04*Math.min(25,save.stage):1;
 const mx=q.figs.reduce((a,f)=>a+f.max,0)||1,cur=q.figs.reduce((a,f)=>a+(f.dead||f.gone?0:f.hp),0);
 u.hpMax=u.hpB*m;u.atk=u.atkB*m;u.am=1;u.tk=1;u.spd=u.spdB;u.hp=Math.max(1,u.hpMax*cur/mx);u.rage=60;u.dead=false;u.sq=q;u.pw=dPw(u);return u}
function openStoryIchi(){if(!storyIchiAvail())return;const ps=dSqH('p').map(q=>dFromSq(q,'p')),es=dSqH('e').map(q=>dFromSq(q,'e'));
 ui.duel={story:1,gd:(!save.gdI&&!save.gdSkip)?1:0,t:0,phase:'battle',P:{side:'p',us:ps,mor:null},E:{side:'e',us:es,mor:null},fl:[],fx:[],pj:[],pt:[],freeze:0,log:[],ich:{st:'pick',by:'p',a:null,b:null,t:0},usedP:false,usedE:true,spd:1,mu:0,bt:0,shake:0,ban:null};sfx('horn')}
function dSqHp(q,fr){for(const f of q.figs)if(!f.dead&&!f.gone)f.hp=Math.max(1,Math.round(f.max*fr))}
function dStoryEnd(d){ui.duel=null;if(d.gd&&(d.res||d.gdDone)){save.gdI=1;try{persist()}catch(_){}}if(d.usedP)st.ichUsed=true;const R=d.res;
 if(!R){if(d.usedP){for(const q of squads)if(q.side=='e')q.dmg*=.92;banner={t:0,txt:'일기토 거절!',sub:'적군 사기 저하'}}return}
 const{W,Lo}=R,ws=W.side,lq=Lo.sq,wq=W.sq;
 if(Lo.dead){for(const f of lq.figs)if(!f.dead&&!f.gone){f.hp=0;f.dead=true;if(window.deathFx)deathFx(f)}}else dSqHp(lq,Lo.hp/Lo.hpMax);
 dSqHp(wq,W.hp/W.hpMax);for(const q of squads)if(q.side==ws)q.dmg*=Lo.dead?1.2:1.12;else q.dmg*=.94;
 banner={t:0,txt:ws=='p'?'일기토 승리!':'일기토 패배...',sub:W.name+' 승'+(Lo.dead?' · '+Lo.name+' 전사':'')+' · '+(ws=='p'?'아군':'적군')+' 사기 상승',big:0};sfx(ws=='p'?'win':'lose')}
