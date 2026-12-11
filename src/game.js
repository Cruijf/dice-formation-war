'use strict';
let VW=800,VH=450,ZX0=28,VX0=0,VX1=596;const W=596,H=356,FX=164,FY=46,ZX1=268,ZY0=156,ZY1=340,PX=[228,148,68],EX=[368,448,528],LY=[188,248,308],HPB=400,DPB=10,MAXN=6,EHK=.5,TIERN=['천','가죽','구리','철'],MAT4=['cloth','leather','bronze','iron'];
const HC=Math.ceil(W/12),HR=Math.ceil(H/12);
const TYPES={
 1:{n:'기병',iv:1.1,sp:50,reach:9,mel:1,m:2.4},2:{n:'극병',iv:1.5,sp:22,reach:15,mel:1,m:2.4},3:{n:'검병',iv:.8,sp:28,reach:8,mel:1,m:2.4},
 4:{n:'연노병',iv:.9,sp:22,range:80,m:1.2},5:{n:'창병',iv:1.3,sp:22,reach:13,mel:1,m:2.4},6:{n:'궁병',iv:1.6,sp:22,range:125,m:1.2}};
const BEATS={1:6,2:3,3:5,4:2,5:1,6:3};// 기병>궁병 극병>검병 검병>창병 연노>극병 창병>기병 궁병>검병
const LOSERS=f=>Object.keys(BEATS).filter(k=>BEATS[k]==f).map(Number);
const TNAME={1:['기병','돌격기병','중갑기병','호표기'],2:['극병','중극병','정예극병','함진영'],3:['검병','도검병','방패검병','중방패검병'],4:['연노병','강노병','중노병','선등노병'],5:['창병','장창병','중장창병','근위창병'],6:['궁병','장궁병','명궁병','신궁병']},tnm=(f,t)=>TNAME[f][t||0],EVL=[3,6,9],evoOf=f=>{if(!promoOK())return 0;const L=endless?(endless.up[f]||0):((save.up&&save.up.atk[f])||0);return L>=EVL[2]?3:L>=EVL[1]?2:L>=EVL[0]?1:0};
let save={formLv:{},merit:0,dice:1,stage:0,runStart:0,unlock:0,best:0,runs:0,relics:[],equip:[],slots:1,rnd:0,gold:0,xp:[0,0,0,0,0,0,0],up:{atk:[0,0,0,0,0,0,0],hp:[0,0,0,0,0,0,0],def:[0,0,0,0,0,0,0]}};
try{const s=JSON.parse(localStorage.getItem('dice-formation-save'));if(s&&s.xp){save=s;if(save.gold){save.merit=(save.merit||0)+Math.floor(save.gold/10);save.gold=0}if(!save.up)save.up={atk:[0,0,0,0,0,0,0],hp:[0,0,0,0,0,0,0]};if(!save.up.def)save.up.def=[0,0,0,0,0,0,0];for(let f=0;f<7;f++){const m=Math.max(save.up.atk[f]||0,save.up.hp[f]||0,save.up.def[f]||0);save.up.atk[f]=save.up.hp[f]=save.up.def[f]=m}for(const k of['runStart','unlock','best','runs'])if(!save[k])save[k]=0;if(!save.relics)save.relics=[];if(!save.dice)save.dice=1;if(!save.rnd)save.rnd=0;if(!save.rr)save.rr=0;if(!save.merit)save.merit=0;if(!save.formLv)save.formLv={};if(!save.equip)save.equip=[];if(!save.slots)save.slots=1}}catch(e){}
const persist=()=>{try{if(window.WIPE)return;if(window.RELICS)cxSync();localStorage.setItem('dice-formation-save',JSON.stringify(endless&&endless.snap?Object.assign({},save,endless.snap):save))}catch(e){}};
// ---- 도감: 장수·보물·진형·시너지 수집 (영구 저장) ----
const CXM={h:[10,25,40,60],r:[10,20,30,39],f:[4,7],s:[5,10,20,30]};
function cxMark(k,id){const c=save.cx||(save.cx={h:{},r:{},f:{},s:{},c:{}});if(!id||c[k][id])return;c[k][id]=1;cxSync(true)}
function cxSync(){const c=save.cx||(save.cx={h:{},r:{},f:{},s:{},c:{}});for(const id of save.relics||[])c.r[id]=1;
 for(const k in CXM){const n=Object.keys(c[k]).length;CXM[k].forEach((m,i)=>{const key=k+i;if(n>=m&&!c.c[key]){c.c[key]=1;save.merit+=1;lastLog='도감 보상! 공훈 +1';try{sfx&&sfx('reveal')}catch(_){}}})}}

const DEFB={1:.05,2:.2,3:.1,4:0,5:.15,6:0},defMul=V=>(1-(DEFB[V.f]||0))/(V.side=='p'?1+.1*(endless?endless.up[V.f]:save.up.def[V.f]):1),lvOf=f=>1,lvMul=lv=>1+.08*(lv-1),$=id=>document.getElementById(id);
const SK=.2,P=(x,y)=>[x+(248-y)*SK,y],IP=(sx,sy)=>[sx-(248-sy)*SK,sy];
const bandC=x=>x>(PX[0]+PX[1])/2?0:x>(PX[1]+PX[2])/2?1:2,bandL=y=>y<ZY0+61?0:y<ZY0+123?1:2,SEP=34;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
// ===== 소리 =====
let AC=null,muted=false,lastS={},bgmV=1,sfxV=1;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume();return AC}
// ===== BGM: 장면별 루프 + 크로스페이드 =====
const MUS={buf:{},loading:{},cur:null,src:null,gain:null,master:null,vol:.3};
function musLoad(n){if(MUS.buf[n]||MUS.loading[n]||!window.OST||!OST[n])return;const a=ac();if(!a)return;MUS.loading[n]=1;const b=atob(OST[n]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 const ok=buf=>{MUS.buf[n]=buf;delete MUS.loading[n]},ng=()=>{delete MUS.loading[n];MUS.buf[n]=null};try{const p=a.decodeAudioData(u.buffer,ok,ng);if(p&&p.catch)p.catch(()=>{})}catch(e){ng()}}
function musTick(name,duck){if(!AC)return;const a=AC;if(!MUS.master){MUS.master=a.createGain();MUS.master.gain.value=0;MUS.master.connect(a.destination)}
 const tv=bgmV*MUS.vol*(duck==null?1:duck);MUS.master.gain.setTargetAtTime(tv,a.currentTime,.2);
 if(name&&name!==MUS.cur){const b=MUS.buf[name];if(b===undefined){musLoad(name);return}if(b===null){return}
  const now=a.currentTime,g=a.createGain();g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+1.4);const s=a.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);g.connect(MUS.master);s.start(0);
  if(MUS.gain){const og=MUS.gain,os=MUS.src;og.gain.cancelScheduledValues(now);og.gain.setValueAtTime(og.gain.value,now);og.gain.linearRampToValueAtTime(0,now+1.2);setTimeout(()=>{try{os.stop()}catch(e){}},1500)}
  MUS.cur=name;MUS.gain=g;MUS.src=s}}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
function tone(f,d,type,v,f2,delay){if(!sfxV)return;v=(v||.06)*sfxV;const a=ac();if(!a)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}
let NB=null;
function noise(d,v,fq,type,delay){if(!sfxV)return;v=(v||.08)*sfxV;const a=ac();if(!a)return;if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
 const t=a.currentTime+(delay||0),s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;fl.type=type||'bandpass';fl.frequency.value=fq||1500;g.gain.setValueAtTime(v||.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+d)}
const GAP={hit:45,arrow:70,die:60,clash:90};
function sfx(n,x){const now=performance.now();if(lastS[n]&&now-lastS[n]<(GAP[n]||0))return;lastS[n]=now;
 if(sfxV&&typeof MOB!=='undefined'&&MOB&&navigator.vibrate){const V={thud:12,boom:25,reveal:35,win:[40,60,80],lose:[80,50,120],horn:30,rattle:5};if(V[n])try{navigator.vibrate(V[n])}catch(_){}}
 switch(n){
 case 'rattle':for(let i=0;i<5;i++)noise(.04,.07,rnd(1500,3500),'bandpass',i*.045);break;
 case 'thud':tone(110,.22,'sine',.25,40);noise(.12,.12,300,'lowpass');break;
 case 'reveal':tone(880,.25,'sine',.1,1320);break;
 case 'hit':noise(.05,.07,rnd(1800,3200));tone(rnd(160,240),.04,'square',.025,90);break;
 case 'clash':noise(.1,.1,4000,'highpass');tone(1200,.08,'triangle',.04,700);break;
 case 'arrow':noise(.14,.025,3500,'highpass');break;
 case 'die':noise(.08,.05,400,'lowpass');break;
 case 'drum':tone(80,.18,'sine',.3,40);break;
 case 'horn':tone(98,.9,'sawtooth',.07,110);tone(147,.9,'sawtooth',.05,165);break;
 case 'charge':for(let i=0;i<6;i++)tone(70,.1,'sine',.25,40,i*.11);break;
 case 'boom':tone(70,.5,'sawtooth',.18,25);noise(.4,.2,500,'lowpass');break;
 case 'fanfare':[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.3,'square',.07,f,i*.13));break;
 case 'win':[523,659,784,1047].forEach((f,i)=>tone(f,.4,'square',.07,f,i*.15));break;
 case 'lose':[392,330,262,196].forEach((f,i)=>tone(f,.4,'triangle',.1,f,i*.2));break;
 case 'bounce':noise(.06,.12-(x||0)*.02,rnd(500,900),'bandpass');tone(150-(x||0)*10,.07,'square',.05,80);break;
 case 'tick':tone(220+Math.min(x||0,12)*30,.03,'square',.03);break;
 case 'pop':tone(500,.08,'square',.04,900);break;}}
let hitStop=0,hsCD=0,curEff=0;let wv=null,bg,selE=null,tparts=[],tshk=0,heroFx=[],pendingFx=[];
const HB={'여포':{S:3.8,A:1.6}},HBS={8:.55};
const RBASE=4;
let GKB=.14,GM=.55,DK=2,EMK=.85,NKB=[2.4,2.2,2,1.5,1.5,1.4,1.3,1.3,1.2,1.2],NK=Array.from({length:26},(_,i)=>+((1+.035*i)*(NKB[i]||1)).toFixed(3)),TM=[1,2.3,5.3,12.2],EM=[3.318,2.402,1.341,0.62,1.969,2.395,2.56,3.103,1.755,2.496,3.799,3.918,3.607,5.48,3.593,3.471,6.328,4.698,4.06,5.794,6.07,4.855,4.772,4.1,4.997,4.857],curTag='',teamR=1,st,army=[],EID=0,pv=[],enemyP=[],squads=[],heroes=[],phase='prep',rollsLeft=0,sel=-1,speed=1,btime=0,SID=0,shk=0,seq=null,banner=null,result=null,forms={},lastLog='',parts=[],projs=[],HS={p:[],e:[]};
for(const s of['p','e'])for(let i=0;i<HC*HR;i++)HS[s].push([]);
// ===== 부대 =====
function layout(nf,f){if(nf==1)return{cols:1,sx:0,sy:0};const cols=nf<=3?nf:Math.ceil(Math.sqrt(nf*1.5));return{cols,sx:f==1?18:13,sy:f==1?16:13}}
function mkSquad(side,f,n,lv,hero,c,l,jx=0,jy=0,pos=null,eid=0,tier=0){
 const ev=hero?0:side=='p'?evoOf(f):tier;
 const q={id:++SID,side,f,n,tier,ev,sk:mkSk(f,ev),hero,c,l,lv,figs:[],dir:side=='p'?1:-1,morale:100,rout:false,tg:null,tgT:0,cavPh:0,charge:0,eng:0,form:null,aoeT:4+Math.random()*2,al:[],mx:0,my:0,wp:null};
 q.eid=eid;q.cx=pos?pos[0]:(side=='p'?PX:EX)[c]+jx;q.cy=pos?pos[1]:LY[l]+jy;const t=TYPES[f],nf=hero?1:f,tm=hero?1:(side=='p'?TM[tier]:n/f),rar=hero?(hero.w<=20?1.3:hero.w<=35?1.15:1)*(hero.name=='여포'&&side=='p'?1.3:1):1;
 q.lay=layout(nf,f);q.nf=nf;q.mdp=hero?0:120/nf;
 const emv=(endless?ENDEM(eW):EM[Math.min(save.stage,EM.length-1)]*EMK)*(1+GKB*((st&&st.gu)?st.gu.length:0)),um=side=='p'?1+.1*(endless?endless.up[f]:save.up.hp[f]):emv,ua=side=='p'?1+.1*(endless?endless.up[f]:save.up.atk[f]):emv;const hbf=(side=='e'&&hero&&HB[hero.name])?(HB[hero.name][hero.tier]||1)*(HBS[save.stage]||1):1;const gmf=(side=='p'&&hero&&hero.guest&&!endless&&save.stage<10)?GM:1;const hp=(hero?HPB*(hero.tier=='S'?6:3)*rar*(side=='e'?EHK*hbf:1)*gmf:HPB*tm*lvMul(lv))*um;
 q.dmg=(hero?DPB*t.iv*t.m*(hero.tier=='S'?4:hero.tier=='B'?2:2.5)*rar*(side=='e'?EHK*hbf:1)*gmf:DPB*t.iv*t.m*lvMul(lv)/f*tm)*ua;
 q.sp=t.sp;q.hpMax=hp;
 for(let i=0;i<nf;i++){const r=Math.floor(i/q.lay.cols),k=i%q.lay.cols;
  const fg={q,r,k,x:0,y:0,hp:hp/nf,max:hp/nf,cd:rnd(0,t.iv),face:q.dir,dead:false,gone:false,tg:null,rt:rnd(0,.3),kx:0,ky:0,flash:0,atkT:0,atkA:0,ph:eid?((eid*37+i*11)%60)/10:rnd(0,6),mv:false,first:true,chg:false,dust:0};
  const s=slot(q,fg);fg.x=s[0];fg.y=s[1];q.figs.push(fg)}
 q.al=q.figs;q.mx=q.cx;q.my=q.cy;q.hx=q.cx;q.hy=q.cy;q.regroup=false;return q}
const slot=(q,f)=>[q.cx-q.dir*f.r*q.lay.sx,q.cy+(f.k-(q.lay.cols-1)/2)*q.lay.sy];
// ===== 무제한 런: 보상 없음, 시작 시 보유 공훈 한도 내 구매만(공훈은 실제로 차감되지 않음), 최고 웨이브만 기록 =====
let endless=null,eW=1;
const ENP={A:.8,B:.024,K:9,Q:.0012};
const ENDEM=n=>ENP.A*Math.exp(ENP.B*(n-1))*(1+ENP.Q*n*n);
const ESTAGE=Object.assign({},STAGES[1],{n:'Endless',k:'무제한 런',yr:208,ds:'끝없이 몰려오는 적군을 막아내세요',h:[],e:[],gu:[],w:1,al:'HCYWSODN',ex:[]});
const mul32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function genWave(n){
 eW=n;const R=mul32(endless.seed+n*7919),q=[],k=1+Math.floor((n-1)/ENP.K),ns=Math.min(9,4+Math.floor(n/3)),cells=[];for(let c=0;c<3;c++)for(let l=0;l<3;l++)cells.push([c,l]);
 cells.sort(()=>R()-.5);const hero=n%5==0?(n%10==0?'S':'A'):null;let hc=null;
 if(hero){hc=cells.find(x=>x[0]==1)||cells[0];cells.splice(cells.indexOf(hc),1)}
 for(let i=0;i<ns&&i<cells.length;i++){const [c,l]=cells[i],pool=c==2?[4,6,6,4,2]:c==0?[1,2,3,5,5,3]:[1,2,3,4,5,6];const f=pool[Math.floor(R()*pool.length)],cnt=Math.round(f*k),m=cnt/f,tr=m<1.6?0:m<3.4?1:m<7?2:3;
  const s=mkSquad('e',f,cnt,st.lv,null,c,l,(R()-.5)*10,(R()-.5)*8,null,0,tr);s.wave=0;q.push(s)}
 if(hero){const L=[];for(const f in HEROES)for(const e of HEROES[f][hero])L.push([+f,e[0]]);const [f,nm]=L[Math.floor(R()*L.length)];const s=mkSquad('e',f,1,st.lv,enemyHero(nm,hero),hc[0],hc[1],0,0);s.wave=0;q.push(s)}
 return q}
function endEndless(){const w=Math.max(0,endless.w-1),nb=w>(save.endBest||0);if(nb)save.endBest=w;persist();
 openModal(['무제한 런 종료','웨이브 '+endless.w+'에서 패배 (격파 '+w+')',nb?'최고 기록 갱신!':'최고 기록: '+(save.endBest||0),'보상 없음 · 공훈은 그대로입니다'],'다시 도전',()=>{exitEndless();persist();startEndless(true)},nb?'win':'lose','로비로',leaveEndless)}
// 보스 웨이브(5의 배수)를 넘기면 전투를 멈추고: 생존 부대만 남기고, 주사위를 던져 강화·합류, 진형 정비
function endlessPause(){const w=endless.w;if(w>(save.endBest||0))save.endBest=w;persist();
 {const hl=wv?wv.heal:.3;army=army.filter(b=>{const q=squads.find(s=>s.side=='p'&&s.eid==b.id);if(!q||!q.figs.some(f=>!f.dead&&!f.gone))return false;b.fh=q.figs.map(f=>(f.dead||f.gone)?0:clamp(f.hp/f.max+hl,0,1));return true})}
 dly.length=0;phase='prep';result=null;seq=null;squads=[];projs=[];parts=[];heroFx=[];pendingFx=[];tparts=[];wv=null;sel=-1;selE=null;
 endless.w=w+1;st.tc=['rush','volley','phalanx','flank','siege'][(endless.w/5|0)%5];enemyP=mkEnemy().filter(q=>!q.wave);
 endless.bonus=true;endless.chosen=null;mode='roll';st.r=2;rollsLeft=2;rrLeft=st.d>=2?1+relicMods().rr:0;rd=newRd();rdLog=[];resetReels();
 {const ex=[...save.relics],opts=[];for(let i=0;i<3;i++){const r=rollRelic(true,ex);if(r){ex.push(r.id);opts.push(r.id)}}if(opts.length)ui.relic={opts,t:0,cb:()=>{}}}
 banner={t:0,txt:'보스 웨이브 격파!',sub:'생존 '+army.length+'부대 · 주사위를 던져 강화·합류 · 다음 웨이브 '+endless.w,sub2:'적 전술: '+TAC[st.tc].n};sfx('win');
 lastLog='생존 부대는 체력 일부만 회복합니다(쓰러진 병사는 돌아오지 않음).\n주사위를 던져 병사를 강화하거나 부대를 합류시키세요.\n끝나면 진형을 정비하고 전투 개시.';rebuildPV();renderUI()}
function exitEndless(){if(window.TABN)TABN.STAGE='기록';if(endless&&endless.snap){save.relics=endless.snap.relics;save.equip=endless.snap.equip;save.slots=endless.snap.slots}endless=null}
function leaveEndless(){exitEndless();persist();newRun();ui.lobby={t:0}}
function lifeMerit(){let t=save.merit|0;for(let f=1;f<=6;f++)for(let l=0;l<(save.up.atk[f]|0);l++)t+=1+(l>>2);for(let i=0;i<(save.dice|0)-1;i++)t+=DICEC[i]||0;for(let i=0;i<(save.rnd|0);i++)t+=RCOST[i]||0;for(let i=0;i<(save.rr|0);i++)t+=RRCOST[i]||0;for(const k in save.formLv)for(let i=0;i<(save.formLv[k]|0);i++)t+=FCOST[i]||0;for(let i=1;i<(save.slots|0);i++)t+=SLOTC[i]||0;return t}
function startEndless(force){if(!force&&!runIdle()){sfx('tick',2);return}if(window.TABN)TABN.STAGE='무제한';endless={snap:{relics:[...save.relics],equip:[...save.equip],slots:save.slots},bud:lifeMerit(),left:lifeMerit(),hb:0,w:1,dice:1,rolls:3,up:[0,0,0,0,0,0,0],seed:Math.floor(Math.random()*1e9),bonus:false,chosen:null};eW=1;ui.tab='STAGE';ui.prep=false;startStage();deferBanner=banner;banner=null;lastLog='무제한 런: 지금까지 모은 공훈 '+endless.bud+' 안에서 장수·강화를 구매하고, 던지기로 더 모은 뒤 전투 개시.'}
const EDC=[3,8],ERC=[4,8,14];
const EUPM=20,eUpCost=f=>1+(endless.up[f]>>2);
function eBuyUp(f){if(!endless||phase!='prep'||seq)return;if(endless.up[f]>=EUPM){sfx('tick',2);return}const c=eUpCost(f);if(endless.left<c){sfx('tick',2);lastLog='사용 가능 공훈이 부족합니다.';renderUI();return}const e0=evoOf(f);endless.left-=c;endless.up[f]++;const e1=evoOf(f);rebuildPV();sfx('reveal');lastLog=TYPES[f].n+' 강화 +'+endless.up[f]+' (공훈 '+c+')';if(e1!=e0)promoPush(f,e0,e1);renderUI()}
function eFresh(){return endless&&phase=='prep'&&mode=='roll'&&!seq&&rollsLeft==st.r&&!reels.some(r=>r.sp)&&rd.idx==0}
function eBuyDice(){if(!endless||endless.dice>=3)return;if(!eFresh()){sfx('tick',2);lastLog='주사위는 첫 던지기 전에만 살 수 있습니다.';renderUI();return}const c=EDC[endless.dice-1];if(endless.left<c){sfx('tick',2);lastLog='사용 가능 공훈이 부족합니다.';renderUI();return}endless.left-=c;endless.dice++;st.d=endless.dice;rrLeft=st.d>=2?1+relicMods().rr:0;rd=newRd();rdLog=[];resetReels();sfx('reveal');lastLog='주사위가 '+endless.dice+'개가 되었습니다.';renderUI()}
function eBuyRolls(){if(!endless||endless.rolls>=6)return;if(!eFresh()){sfx('tick',2);lastLog='던지기 횟수는 첫 던지기 전에만 늘릴 수 있습니다.';renderUI();return}const c=ERC[endless.rolls-3];if(endless.left<c){sfx('tick',2);lastLog='사용 가능 공훈이 부족합니다.';renderUI();return}endless.left-=c;endless.rolls++;st.r=endless.rolls;rollsLeft=st.r;sfx('reveal');lastLog='던지는 횟수가 '+endless.rolls+'회가 되었습니다.';renderUI()}
function eBuyHero(nm){if(!endless||phase!='prep'||seq)return;const h=heroByName(nm);if(!h)return;const c=h.tier=='S'?6:3;if(usedH.has(nm)||army.some(a=>a.hero&&a.hero.name==nm)){sfx('tick',2);return}if(endless.hb>=3){sfx('tick',2);lastLog='장수는 최대 3명까지 구매할 수 있습니다.';renderUI();return}if(endless.left<c){sfx('tick',2);lastLog='사용 가능 공훈이 부족합니다.';renderUI();return}endless.left-=c;endless.hb++;usedH.add(nm);placeNew({f:h.f,n:1,hero:{name:h.name,w:h.w,sk:h.sk,val:h.val,desc:h.desc,tier:h.tier}});sfx('reveal');lastLog=nm+' 장수를 구매했습니다.';renderUI()}
// ===== 스테이지 =====
function startStage(){if(typeof autoRoll!='undefined')autoRoll=false;
 const S0_=endless?ESTAGE:STAGES[Math.min(save.stage,STAGES.length-1)];{const S0=S0_,D=endless?endless.dice:save.dice;st=Object.assign({},S0,{d:D,r:endless?endless.rolls:RBASE+(save.rnd||0)})}{const o_=THM.on;THM.on=false;bg=(window.sceneMood||(c=>c))((window.fieldDetail||(c=>c))((window.lookBg||(c=>c))(THM.soften(mkScene(W,H,S0_.d,save.stage+3,st.sc))),save.stage+3),save.stage+3);THM.on=o_}st.tc=endless?'rush':(TCT[save.stage]||tacticOf(st));tutDemo=null;if(!endless&&typeof tutForce!='undefined'&&!tutForce&&(save.tutP|0)==2&&save.stage==2&&heroByName('관우')){tutDemo={realD:st.d};st.d=3;st.gu=(st.gu||[]).filter(n=>n!='관우')} // 3스테이지 안내: 첫 라운드는 트리플로 관우 등장
 usedH=new Set((st.h||[]).map(x=>x[3]));mode='roll';rrLeft=st.d>=2?1+relicMods().rr+(endless?0:save.rr||0):0;rd=newRd();rdLog=[];
 army=[];rollsLeft=st.r;phase='prep';sel=-1;parts=[];projs=[];seq=null;banner=null;result=null;squads=[];heroFx=[];pendingFx=[];tparts=[];
 for(const nm of st.gu||[]){const h=heroByName(nm);if(!h)continue;usedH.add(nm);placeNew({f:h.f,n:1,hero:{name:h.name,w:h.w,sk:h.sk,val:h.val,desc:h.desc,tier:h.tier,guest:true}})}pendingFx=[];
 enemyP=mkEnemy().filter(q=>!q.wave);banner={t:0,txt:st.k,hold:1,sub:endless?'무제한 런 · 보상 없음':'서기 '+st.yr+'년',sub2:st.ds,sub5:st.ds2,sub3:endless?'사용 가능 공훈 '+endless.left+' / '+endless.bud:(st.gu&&st.gu.length?'특별 출전: '+st.gu.join(' · '):'아군: '+facs(st)),sub4:'적 전술: '+TAC[st.tc].n};if(!endless&&!save.gdF&&save.stage>=4&&!save.gdSkip){save.gdF=1;try{persist()}catch(_){}openModal(['자유 플레이!','여기서부터는 별도 안내가 없어요.','','병사 구성, 진형, 필살 타이밍까지 모두 자유예요. 마음껏 시도해 보고 나만의 방법을 찾아보세요!'],'시작하기',()=>{},'win')}
 resetReels();lastLog='주사위 던지기를 눌러 주사위를 하나씩 던지고 병력을 모으세요.';renderUI()}
const jit=(k,a)=>((Math.sin(save.stage*91.7+k*12.3+a*5.1)*43758.5)%1+1)%1;
function enemyHero(name,tier){let h=null;for(const f in HEROES)for(const t of['A','S'])for(const e of HEROES[f][t])if(e[0]==name&&!h)h={name:e[0],w:e[1],sk:e[2],val:e[3],desc:e[4],tier};
return h}
function mkEnemy(){
 if(endless)return genWave(endless.w);
 const used=new Set(),key=(c,l)=>c*3+l;
 const nW=st.w||1,wx=(w,c)=>0;
 const hs=(st.h||[]).map(([c,l,f,nm,tr])=>{used.add(key(c,l));const q=mkSquad('e',f,1,st.lv,enemyHero(nm,tr),c,l,wx(nW-1,c),0);q.wave=nW-1;return q});
 // 장수·부대가 같은 칸에 겹치지 않게 배치: 빈 칸으로 옮기고, 칸이 부족하면 같은 병사끼리 합쳐 승급(단계↑)
 const sq=[];
 for(const [c0,l0,f,n] of [...st.e].sort((a,b)=>b[3]-a[3])){
  let spot=null;if(!used.has(key(c0,l0)))spot=[c0,l0];
  else{let best=1e9;for(let c=0;c<3;c++)for(let l=0;l<3;l++)if(!used.has(key(c,l))){const d=Math.abs(c-c0)*1.3+Math.abs(l-l0);if(d<best){best=d;spot=[c,l]}}}
  if(spot){used.add(key(spot[0],spot[1]));sq.push({c:spot[0],l:spot[1],f,n})}
  else{const m=sq.filter(o=>o.f==f).sort((a,b)=>Math.abs(a.c-c0)+Math.abs(a.l-l0)-Math.abs(b.c-c0)-Math.abs(b.l-l0))[0]||sq[sq.length-1];m.n+=n}}
  const ord=sq.map((o,k)=>({o,k})).sort((a,b)=>a.o.c-b.o.c||a.o.l-b.o.l);ord.forEach((x,i)=>{x.o.w=Math.min(nW-1,Math.floor(i*nW/ord.length))});
 return hs.concat(sq.map((o,k)=>{const m=o.n/o.f,tr=m<1.6?0:m<3.4?1:m<7?2:3;const q=mkSquad('e',o.f,Math.max(o.f,Math.round(o.n*(NK[save.stage]||1))),st.lv,null,o.c,o.l,(jit(k,0)-.5)*10+wx(o.w,o.c),(jit(k,1)-.5)*8,null,0,tr);q.wave=o.w;return q}))}
const mkMine=b=>{const q=mkSquad('p',b.f,b.f,lvOf(b.f),b.hero,bandC(b.x),bandL(b.y),0,0,[b.x,b.y],b.id,b.tier||0);if(b.fh)q.figs.forEach((f,i)=>{const r=b.fh[i];if(!r){f.dead=true;f.gone=true;f.hp=0}else f.hp=f.max*r});return q};
function rebuildPV(){pv=army.map(b=>{const q=mkMine(b);q.ent=b;return q})}
// 배치 구역 안에서 다른 부대와 겹치지 않는 가장 가까운 자리
const zc=(x,y)=>[clamp(x,ZX0,ZX1),clamp(y,ZY0,ZY1)];
function freeSpot(x,y,ign){[x,y]=zc(x,y);const ok=(px,py)=>army.every(o=>o===ign||Math.hypot(o.x-px,o.y-py)>=SEP);if(ok(x,y))return[x,y];
 for(let r=6;r<160;r+=6)for(let k=0;k<Math.max(8,Math.round(r/3));k++){const a=k/Math.max(8,Math.round(r/3))*6.283+r,p=zc(x+Math.cos(a)*r,y+Math.sin(a)*r*.8);if(ok(p[0],p[1]))return p}
 return[x,y]}
let lastBS=1e9,autoMerged=0;
function autoSpot(){let best=null,bs=-1;for(let i=0;i<50;i++){const x=rnd(ZX0,ZX1),y=rnd(ZY0,ZY1);let m=1e9;for(const o of army)m=Math.min(m,Math.hypot(o.x-x,o.y-y));if(m>bs){bs=m;best=[x,y]}}lastBS=bs;return best}
function placeNew(e){e.id=++EID;if(e.tier==null)e.tier=0;const p=autoSpot();e.x=p[0];e.y=p[1];army.push(e);if(e.hero){pendingFx.push(e);cxMark('h',e.hero.name)}
 if(!e.hero){let cur=e,o;while(o=army.find(x=>canAbsorb(cur,x))){absorb(cur,o);autoMerged++;cur=o}} // 같은 병사·같은 단계는 뽑는 즉시 합쳐 숙련도 상승
 parts.push({ring:1,x:e.x,y:e.y,r:2,dr:70,life:.45,max:.45,col:'#ffffff'});sfx('pop');rebuildPV()}
window.usedH=new Set();
function pickHero(f,tier){const list=heroPool(f,tier,st);if(!list.length)return null;let r=Math.random()*list.reduce((a,h)=>a+h[1],0);for(const h of list){if((r-=h[1])<0)return h}return list[0]}
function addUnits(f){placeNew({f,n:f,tier:0})}
// ===== 흡수: 같은 병사·같은 단계 2부대 → 한 단계 위 1부대 (천→가죽→구리→철) =====
const promoOK=()=>!!(save.gdP||save.gdSkip||endless);
const canAbsorb=(a,b)=>promoOK()&&a&&b&&a!==b&&!a.hero&&!b.hero&&a.f==b.f&&(a.tier||0)==(b.tier||0)&&(a.tier||0)<3;
function absorb(a,b){if(!canAbsorb(a,b))return false;army.splice(army.indexOf(a),1);b.tier=(b.tier||0)+1;if(selE===a||selE===b)selE=null;
 parts.push({ring:1,x:b.x,y:b.y,r:3,dr:90,life:.6,max:.6,col:'#ffe060'});for(let i=0;i<22;i++)parts.push({x:b.x+rnd(-8,8),y:b.y+rnd(-4,4),oy:-6,vx:rnd(-40,40),vy:rnd(-110,-30),g:70,life:.9,max:.9,col:i%3?'#ffe060':'#fff',sz:i%4?1:2});
 parts.push({txt:'숙련 ★',x:b.x,y:b.y,oy:-34,vy:-22,life:1.3,max:1.3,col:'#ffd040',size:10});sfx('reveal');sfx('pop');shk=Math.max(shk,3);rebuildPV();return true}
function silentAbsorb(){let again=true;while(again){again=false;for(const a of army){const b=army.find(o=>canAbsorb(a,o));if(b){absorb(a,b);again=true;break}}}}
function absorbAll(){uPush();let n=0,again=true;while(again){again=false;for(const a of army){const b=army.find(o=>canAbsorb(a,o));if(b){absorb(a,b);n++;again=true;break}}}
 lastLog=n?`${n}번 합쳤습니다! 부대는 줄고 장비는 좋아집니다.`:'합칠 수 있는 같은 병사·같은 단계 부대가 없습니다.';renderUI();return n}
// ===== 전투 =====
// ===== 승급 스킬 (병사 고유, 단계 누적: 가죽·구리·철에서 해금) — 자체 설계 =====
const SKN={1:['질풍 돌격','짓밟기','호표의 위압'],2:['갈고리 당기기','철벽','함진 돌파'],3:['방패 숙련','방패 밀치기','방패벽'],4:['속사','관통 쇠뇌','선등 일제'],5:['창벽','급소 찌르기','근위 창진'],6:['불화살','화살비','화룡 일제']};
const SKD={1:['돌격 피해 +40%, 돌격이 빨라짐','돌격이 주변 적도 타격','돌격 +, 적 사기 -20 / 단점: 받는 피해 +10%'],2:['적중 시 25% 확률로 둔화','받는 피해 -15%','5초마다 회전 베기, 받는 피해 -10% / 단점: 공격 느림'],3:['받는 피해 -10%, 원거리 피해 추가 -15%','피격 시 20% 반격, 받는 피해 -5%','원거리 피해 크게 감소(-35%) / 단점: 공격 느림'],4:['공격 속도 +25%','화살이 뒤의 적도 관통','5초마다 전 부대 일제 사격 / 단점: 받는 피해 +10%'],5:['받는 피해 -10%, 기병에게 -25%','치명타 20% (피해 x2)','주변 아군 받는 피해 -10% / 단점: 공격 느림'],6:['불화살이 화염 피해','6초마다 적에게 화살비','불화살이 폭발 / 단점: 받는 피해 +10%']};
function mkSk(f,tier){const k={iv:1,take:1,rng:1,anti:1,chgMul:2.2,chgSp:1,stomp:0,fear:0,slow:0,crit:0,counter:0,pierce:0,fire:0,burst:0,aura:0,acts:[]};const A=[];
 if(tier>=1)switch(f){case 1:k.chgMul=3.1;k.chgSp=1.15;break;case 2:k.slow=.25;break;case 3:k.take=.9;k.rng=.85;break;case 4:k.iv=.8;break;case 5:k.take=.9;k.anti=.75;break;case 6:k.fire=1}
 if(tier>=2)switch(f){case 1:k.stomp=1;break;case 2:k.take*=.85;break;case 3:k.counter=.2;k.take*=.95;break;case 4:k.pierce=1;break;case 5:k.crit=.2;break;case 6:A.push(['rain',6])}
 if(tier>=3)switch(f){case 1:k.fear=20;k.chgMul=3.8;k.take*=1.1;break;case 2:A.push(['spin',5]);k.take*=.9;k.iv*=1.1;break;case 3:k.rng=.65;k.iv*=1.15;break;case 4:A.push(['volley',5]);k.take*=1.1;break;case 5:k.aura=.1;k.iv*=1.1;break;case 6:k.burst=1;k.take*=1.1}
 k.acts=A.map(([id,cd])=>({id,cd,t:cd*(.5+Math.random()*.6)}));return k}
const dly=[];
// ---- 필살: 장수마다 전투 중 한 번씩. 그 장수 부대 사기 회복 + 8초간 공격 +30%, 즉시 필살기 ----
const ultHeroes=()=>squads.filter(q=>q.side=='p'&&q.hero&&!q.rout&&q.figs.some(f=>!f.dead&&!f.gone));
function doUlt(q){if(phase!='battle'||result||!q||q.ultUsed||!cmdOK())return;const hf=q.figs.find(f=>!f.dead&&!f.gone);if(!hf)return;
 q.ultUsed=true;q.ultT=8;q.morale=100;sfx('horn');shk=Math.max(shk,8);hitStop=Math.max(hitStop,.1);
 for(const f of q.figs)if(!f.dead&&!f.gone)parts.push({txt:'+',x:f.x,y:f.y,oy:-14,vy:-18,life:.7,max:.7,col:'#ffd040',size:7});
 popSk(q,'필살기!','#ff7040');q.aoeT=0;let n=0;
 const ul=(typeof DUN!='undefined'&&DUN[q.hero.name])||(typeof DSK!='undefined'&&DSK[q.f])||'필살기',uc=q.hero.tier=='S'?'#ffd040':'#ffe8b0';
 cutins.push({f:q.f,name:q.hero.name,txt:q.hero.name+'  '+ul,c:uc,d:0,t:1.4,T:1.4});
 parts.push({ring:1,x:hf.x,y:hf.y,r:4,dr:170,life:.6,max:.6,col:'#ffd040'});parts.push({ring:1,x:hf.x,y:hf.y,r:2,dr:110,life:.8,max:.8,col:'#ff7040'});
 for(let i=0;i<26;i++){const a=i/26*6.283,sp=60+Math.random()*90;parts.push({x:hf.x,y:hf.y-8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6,g:0,life:.6,max:.6,col:i%2?'#ffe890':'#ff8a40',sz:2})}
 for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o.dead||o.gone||n>=8)continue;if((o.x-hf.x)**2+(o.y-hf.y)**2<90*90){curTag='필살!';hurt(o,q.dmg*3.2,hf);o.kx+=hf.face*60;n++}}}
 if(window.heroSkill)heroSkill('aoe',q.hero.name,hf.x,hf.y,hf.face||1,q.hero.tier=='S'?80:64)}
function popSk(q,txt,col){parts.push({txt,x:q.mx,y:q.my,oy:-40,vy:-18,life:1.1,max:1.1,col:col||'#ffd040',size:9})}
function castSk(q,id){const es=q.side=='p'?'e':'p',al=q.al,f0=al[0];if(!f0)return;const tg=q.tg;
 if(id=='rain'){if(!tg||!tg.al.length)return;popSk(q,'화살비!','#ff9a3c');sfx('arrow');const cx=tg.mx,cy=tg.my;
  for(let i=0;i<18;i++)dly.push({t:.3+i*.045,fn:()=>{const x=cx+rnd(-34,34),y=cy+rnd(-26,26);parts.push({x,y,oy:-90,vx:0,vy:340,g:0,life:.26,max:.26,col:'#ffe890',sz:2});const v=near(es,x,y,11);if(v){hurt(v,q.dmg*.9,f0);parts.push({x,y,vx:0,vy:0,life:.2,max:.2,col:'#ff8a20',sz:2})}}})}
 else if(id=='spin'){if(!tg)return;popSk(q,'회전 베기!','#c8a0ff');sfx('clash');shk=Math.max(shk,2);for(const f of al){let n=0;parts.push({ring:1,x:f.x,y:f.y,r:4,dr:70,life:.35,max:.35,col:'#d8c0ff'});for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(n>=6)break;if(!o.dead&&!o.gone&&(o.x-f.x)**2+(o.y-f.y)**2<900){hurt(o,q.dmg*1.2,f);o.kx+=(o.x-f.x)*3;n++}}}}}
 else if(id=='wave'){if(!tg)return;popSk(q,'검기 파동!','#9ad8ff');sfx('clash');for(const f of al){for(let i=0;i<7;i++)parts.push({x:f.x+f.face*i*7,y:f.y,oy:-6,vx:f.face*60,vy:rnd(-6,6),life:.35,max:.35,col:'#d8f0ff',sz:2});
   for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o.dead||o.gone)continue;const dx=(o.x-f.x)*f.face;if(dx>0&&dx<58&&Math.abs(o.y-f.y)<10)hurt(o,q.dmg*1.5,f)}}}}
 else if(id=='volley'){if(!tg)return;popSk(q,'연노 일제!','#7ae890');sfx('arrow');for(const f of al){const t=near(es,f.x,f.y,TYPES[q.f].range*1.1);if(!t)continue;fire(f,t);dly.push({t:.14,fn:()=>{if(!f.dead&&!t.dead)fire(f,t)}})}}}
// ===== 진영 시너지 =====
const FACN={H:'한군',C:'반동탁 연합',Y:'원소군',W:'위',S:'촉',O:'오',D:'군웅',N:'남만'};
function heroFac(name){const h=HLIST.find(x=>x.name==name);if(!h)return null;const al=(st&&st.al)||'';for(const t of h.tags)if(al.includes(t))return t;return h.tags[h.tags.length-1]}
// ---- 장수 시너지: 역사 속 인연·전투 기반. who 중 k명(생략 시 전원) 출전하면 발동 ----
const HSYN=[
 {n:'도원결의',who:['유비','관우','장비'],atk:.12,hp:.12,h:'복숭아밭에서 의형제를 맺다'},
 {n:'삼고초려',who:['유비','제갈량'],atk:.1,hp:.08,h:'유비가 제갈량을 세 번 찾아가다'},
 {n:'와룡봉추',who:['제갈량','방통'],atk:.12,h:'복룡과 봉추, 천하를 얻는 두 책사'},
 {n:'오호대장군',who:['관우','장비','조운','마초','황충'],k:3,hp:.1,h:'촉한의 다섯 호랑이'},
 {n:'관씨 일가',who:['관우','관평','주창'],hp:.12,h:'관우를 따른 아들과 충신'},
 {n:'장판의 장수',who:['조운','장비'],atk:.1,h:'장판교에서 유비 가족을 지키다'},
 {n:'정군산의 계책',who:['법정','황충'],atk:.12,h:'법정의 계책으로 하후연을 베다'},
 {n:'스승과 제자',who:['제갈량','강유'],atk:.1,h:'제갈량의 뜻을 잇는 강유'},
 {n:'서량의 마씨',who:['마등','마초','마대'],atk:.12,h:'서량을 호령한 마씨 일가'},
 {n:'강동의 쌍벽',who:['손책','주유'],atk:.1,h:'강동을 평정한 두 영걸'},
 {n:'강동 삼대',who:['손견','손책','손권'],atk:.1,hp:.1,h:'강동의 기틀을 세운 3대'},
 {n:'고육지계',who:['주유','황개'],atk:.12,h:'적벽에서 불을 놓은 거짓 항복'},
 {n:'손유 동맹',who:['제갈량','주유'],atk:.08,hp:.08,h:'적벽에서 손을 잡은 오와 촉'},
 {n:'도독의 계보',who:['주유','노숙','여몽','육손'],k:3,atk:.1,h:'오의 대도독들이 이은 지략'},
 {n:'오자양장',who:['서황','장료','악진','우금','장합'],k:3,atk:.05,hp:.1,h:'조조군을 이끈 다섯 명장'},
 {n:'합비의 수호',who:['장료','악진','이전'],atk:.12,h:'합비에서 손권의 대군을 막다'},
 {n:'악래와 호치',who:['전위','허저'],hp:.15,h:'조조를 지킨 두 호위무사'},
 {n:'조조의 모사',who:['곽가','순욱','정욱','가후','사마의','순유'],k:2,atk:.08,h:'위왕을 보좌한 책사들'},
 {n:'조씨·하후씨',who:['조인','조홍','하후돈','하후연','조휴','조진','하후패'],k:3,atk:.08,hp:.05,h:'조조의 일족과 맹장'},
 {n:'사마씨의 야망',who:['사마의','사마소'],atk:.1,h:'위를 삼킨 사마씨'},
 {n:'촉 정벌',who:['등애','종회'],atk:.12,h:'촉한을 멸망시킨 두 장수'},
 {n:'함진영',who:['여포','고순'],atk:.12,h:'적진을 돌파한 함진영'},
 {n:'하북의 쌍웅',who:['안량','문추'],atk:.12,h:'원소군의 두 맹장'},
 {n:'남만 연합',who:['맹획','축융','타사대왕','올돌골'],k:2,atk:.1,h:'남만의 왕과 장수들'},
 {n:'반동탁 연합',who:['조조','원소','원술','손견','공손찬','유비'],k:3,atk:.08,h:'동탁을 치려 모인 제후들'},
 {n:'황건 토벌군',who:['황보숭','주준','노식'],k:2,hp:.1,atk:.04,h:'황건적의 난을 진압한 장수들'}];
function synergyOf(names){const cnt={},out=[],ch=[];for(const n of names){const f=heroFac(n);if(f)cnt[f]=(cnt[f]||0)+1}
 let atk=1,hp=1;for(const f in cnt)if(cnt[f]>=2){const m=1+.08*(cnt[f]-1);atk*=m;out.push(FACN[f]+' x'+cnt[f]+' 공격 +'+Math.round((m-1)*100)+'%');ch.push({c:FACN[f]+'×'+cnt[f],t:'대상: 같은 진영 장수 2명 이상일 때 아군 모든 부대(병사 포함)\n효과: 공격 +'+Math.round((m-1)*100)+'% (장수 수 -1 당 +8%)',sy:'h'})}
 for(const Z of HSYN){const k=Z.k||Z.who.length;if(Z.who.filter(n=>names.includes(n)).length<k)continue;const pa=Z.atk||0,ph=Z.hp||0;atk*=1+pa;hp*=1+ph;
  const t=Z.n+' '+(pa&&ph?'공격·체력 +'+Math.round(pa*100)+'%':pa?'공격 +'+Math.round(pa*100)+'%':'체력 +'+Math.round(ph*100)+'%');out.push(t);ch.push({c:Z.n,t:'대상: '+Z.who.join('·')+(Z.k?' 중 '+Z.k+'명':' 모두')+' 출전 시 아군 모든 부대(병사 포함)\n효과: '+t.slice(Z.n.length+1),sy:'h'})}
 return{atk,hp,txt:out,chips:ch}}
function heroSynergy(mine){const names=mine.filter(q=>q.hero).map(q=>q.hero.name),sy=synergyOf(names);
 if(sy.atk!=1||sy.hp!=1)for(const q of mine){q.dmg*=sy.atk;q.hpMax*=sy.hp;for(const f of q.figs){f.hp*=sy.hp;f.max*=sy.hp}}
 return sy}
// ---- 병사 시너지: 출전 부대의 병사 조합 보너스 (보물 '병법 죽간'으로 1.5배) ----
// 병사 시너지 3종(간소화): 집중 · 전후 협동 · 제병 합동. 보물 '병법 죽간'으로 1.5배
const SYNV={foc:.15,co:.07,all:.1};
const SYNI=[{n:'병사 집중',t:'대상: 같은 병사가 3부대 이상일 때 그 병사 전 부대\n효과: 공격 +'+Math.round(SYNV.foc*100)+'%'},{n:'전후 협동',t:'대상: 근접·원거리 병사가 함께 출전했을 때 아군 모든 부대\n효과: 공격·체력 +'+Math.round(SYNV.co*100)+'%'},{n:'제병 합동',t:'대상: 서로 다른 병사 5종 이상 출전했을 때 아군 모든 부대\n효과: 공격·체력 +'+Math.round(SYNV.all*100)+'%'}];
function unitSyn(list){const cnt={};for(const q of list)cnt[q.f]=(cnt[q.f]||0)+1;const k=(window.relicMods?1+(relicMods().syn||0):1),mods={},txt=[],names=[],chips=[],kinds=Object.keys(cnt).map(Number);
 const add=(f,t,v)=>{(mods[f]=mods[f]||{atk:0,hp:0})[t]+=v*k},pc=v=>Math.round(v*k*100),push=(n,t,d,m)=>{names.push(n);txt.push(t);chips.push({c:n,t:d,sy:'u',m:m||null})};
 const foc=kinds.filter(f=>cnt[f]>=3);if(foc.length){for(const f of foc)add(f,'atk',SYNV.foc);push('병사 집중',foc.map(f=>TYPES[f].n).join('·')+' 공격 +'+pc(SYNV.foc)+'%','대상: 같은 병사가 3부대 이상일 때 그 병사('+foc.map(f=>TYPES[f].n).join('·')+') 전 부대\n효과: 공격 +'+pc(SYNV.foc)+'%',foc)}
 if(kinds.some(f=>TYPES[f].mel)&&kinds.some(f=>!TYPES[f].mel)){for(let f=1;f<=6;f++){add(f,'atk',SYNV.co);add(f,'hp',SYNV.co)}push('전후 협동','전 병사 공격·체력 +'+pc(SYNV.co)+'%','대상: 근접(기병·극병·검병·창병)과 원거리(연노병·궁병)가 함께 출전했을 때 아군 모든 부대\n효과: 공격·체력 +'+pc(SYNV.co)+'%')}
 if(kinds.length>=5){for(let f=1;f<=6;f++){add(f,'atk',SYNV.all);add(f,'hp',SYNV.all)}push('제병 합동','전 병사 공격·체력 +'+pc(SYNV.all)+'%','대상: 서로 다른 병사 5종 이상 출전했을 때 아군 모든 부대\n효과: 공격·체력 +'+pc(SYNV.all)+'%')}
 return{mods,txt,names,chips}}
window.fmOf=list=>{const mel=s=>!!(TYPES[s.f]&&TYPES[s.f].mel),has=(c,l,r)=>list.some(s=>s.c==c&&s.l==l&&(!r||(r=='M')==mel(s))),ln=l=>list.filter(s=>s.l==l).length,M='M',R='R';
 // 진형은 위치뿐 아니라 그 자리에 맞는 병사(M 근접·R 원거리)이 있어야 성립
 if([0,1,2].every(l=>has(0,l,M)))return'방진';
 if(has(0,1,M)&&has(1,0,M)&&has(1,2,M)&&has(2,1,R)&&!has(1,1)&&!has(2,0)&&!has(2,2)&&!has(0,0)&&!has(0,2))return'원진';
 if(has(0,1,M)&&has(1,1,R)&&has(2,1))return'종대';
 if(has(0,1,M)&&has(1,0,M)&&has(1,2,M)&&has(2,0,R)&&has(2,2,R))return'어린진';
 if(ln(0)>=2&&ln(2)>=2&&ln(1)<=1){const w=list.filter(s=>s.l!=1);if(w.filter(s=>s.c<2&&mel(s)).length>=2&&w.some(s=>s.c==2&&!mel(s)))return'학익진'}
 for(const l of[0,2])if(has(0,l,M)&&has(1,l,M)&&has(2,l,R))return'장사진';
 if((has(0,0,M)&&has(1,1,M)&&has(2,2,R))||(has(0,2,M)&&has(1,1,M)&&has(2,0,R)))return'안행진';
 return null};
const TS={rush:'돌격',volley:'사격',phalanx:'창벽',flank:'우회',siege:'농성'};
const TAC={rush:{n:'기병 돌격',good:['방진','원진'],bad:['학익진','안행진','장사진']},volley:{n:'원거리 집중사격',good:['학익진','안행진'],bad:['방진','원진','장사진']},
 phalanx:{n:'밀집 창벽',good:['어린진','종대'],bad:['방진','장사진']},flank:{n:'측면 우회',good:['원진','장사진'],bad:['학익진','종대','어린진']},siege:{n:'성문 농성',good:['종대','방진'],bad:['원진','안행진','장사진']}};
function tacticOf(s){let tot=0,cav=0,rng=0,pk=0;for(const e of s.e||[]){tot+=e[3];if(e[2]==1)cav+=e[3];else if(e[2]==4||e[2]==6)rng+=e[3];else if(e[2]==2||e[2]==5)pk+=e[3]}
 for(const h of s.h||[]){tot+=3;if(h[2]==1)cav+=3;else if(h[2]==4||h[2]==6)rng+=3;else if(h[2]==2||h[2]==5)pk+=3}
 tot=tot||1;if(cav/tot>=.2)return'rush';if(rng/tot>=.3)return'volley';if(pk/tot>=.45)return'phalanx';return['gate','gate2','castle'].includes(s.sc)?'siege':'flank'}
// 스테이지별 적 전술(역사 분위기에 맞춰 고르게 배분)
const TCT=['rush','rush','rush','rush','rush','flank','rush','flank','siege','rush','volley','flank','rush','volley','flank','volley','phalanx','siege','phalanx','flank','volley','flank','phalanx','flank','siege','phalanx'];
const fvRate=(tc,f)=>{const T=TAC[tc];if(!T)return 0;return f&&T.good.includes(f)?1:(!f||T.bad.includes(f))?-1:0};
let FR=0;
let FRM=0,CMDX=0,BOSSX=0;const FL=q=>q&&q.side=='p'&&q.form&&save.formLv?1+.3*(endless?0:(save.formLv[q.form]||0))+FRM:1;
function fight(){
 if(phase!='prep'||seq||mode!='edit')return;ac();
 if(!army.length){lastLog='부대를 하나 이상 배치하세요.';renderUI();return}
 const mine=army.map(mkMine);
 const en=mkEnemy();
 const fm=fmOf;
 const US=unitSyn(mine);{const RM=relicMods();for(const q of mine){const f=q.f;let am=1+RM.atk+(RM.fatk[f]||0),hm=1+RM.hp+(RM.fhp[f]||0);if(q.hero){am+=RM.hero;hm+=RM.hero}const us=US.mods[f];if(us){am+=us.atk;hm+=us.hp}q.dmg*=am;q.hpMax*=hm;for(const g of q.figs){g.hp*=hm;g.max*=hm}if(RM.take)q.sk.take*=Math.max(.5,1-RM.take);if(RM.crit)q.sk.crit=Math.min(.45,q.sk.crit+RM.crit);if(RM.spd)q.sp*=1+RM.spd}FRM=RM.form;CMDX=RM.cmd;BOSSX=RM.boss}
 const syn=heroSynergy(mine);
 forms={p:fm(mine),e:fm(en)};if(forms.p)cxMark('f',forms.p);for(const q of en)if(q.hero)cxMark('h',q.hero.name);for(const n of US.names)cxMark('s',n);for(const t of syn.txt)for(const Z of HSYN)if(t.startsWith(Z.n+' '))cxMark('s',Z.n);FR=fvRate(st.tc,forms.p);mine.forEach(q=>q.form=forms.p);en.forEach(q=>q.form=forms.e);
 const nW=st.w||1;wv={q:[],n:1,total:endless?Infinity:nW,pend:0,t0:0,heal:.3+relicMods().heal};if(!endless)for(let w=1;w<nW;w++)wv.q.push(en.filter(q=>q.wave==w));
 squads=[...mine,...en.filter(q=>!q.wave)];heroes=mine.filter(q=>q.hero);projs=[];phase='battle';btime=0;result=null;dly.length=0;
 {const eh=en.filter(q=>q.hero).map(q=>q.hero.name);banner={t:0,txt:'전투 시작!',sub:((syn.txt.length||US.txt.length)?[...syn.txt,...US.txt].join(' · ')+' | ':'')+(nW>1?'웨이브 '+nW+'회 · ':'')+(eh.length?'적 장수 '+eh.join(', ')+' 출현':'')+`${forms.p?' 아군 '+forms.p:''}${forms.p&&forms.e?' /':''}${forms.e?' 적 '+forms.e:''}`}};sfx('horn');setTimeout(()=>sfx('drum'),400);shk=6;renderUI()}
function buildHash(){for(const s of['p','e'])for(const c of HS[s])c.length=0;
 for(const q of squads){if(q.rout)continue;for(const f of q.figs){if(f.dead||f.gone)continue;HS[q.side][clamp(f.y/12|0,0,HR-1)*HC+clamp(f.x/12|0,0,HC-1)].push(f)}}}
function near(s,x,y,R){let best=null,bd=R*R;const x0=Math.max(0,(x-R)/12|0),x1=Math.min(HC-1,(x+R)/12|0),y0=Math.max(0,(y-R)/12|0),y1=Math.min(HR-1,(y+R)/12|0);
 for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)for(const f of HS[s][yy*HC+xx]){if(f.dead||f.gone)continue;const d=(f.x-x)**2+(f.y-y)**2;if(d<bd){bd=d;best=f}}return best}
function dmgFrom(a,v,base){
 const A=a.q,V=v.q;let m=base;
 if(BEATS[A.f]==V.f)m*=1.5;if(BEATS[V.f]==A.f)m*=.7;curEff=BEATS[A.f]==V.f?1:BEATS[V.f]==A.f?-1:0;if(A.ultT>0&&A.side=='p')m*=1.3+CMDX;if(A.side=='p'&&V.hero&&V.side=='e')m*=1+BOSSX;
 m*=V.sk.take*defMul(V);if(A.f==1)m*=V.sk.anti;if(TYPES[A.f].range)m*=V.sk.rng;if(A.sk.crit&&Math.random()<A.sk.crit){m*=2;if(!curTag)curTag='치명타!'}
 for(const h of squads){if(h.sk&&h.sk.aura&&h.side==V.side&&h!==V&&!h.rout&&Math.hypot(h.mx-v.x,h.my-v.y)<70){m*=1-h.sk.aura;break}}
 // 장수는 진형 효과(상성 배율·진형 보너스)를 받지 않는다
 if(A.side=='p'){if(!A.hero)m*=FR>0?1.35:FR<0?.75:1}else if(!V.hero)m*=FR>0?.78:FR<0?1.3:1;
 {const fa=FL(A),fv=FL(V),ah=!A.hero,vh=!V.hero;if(ah&&A.form=='종대'&&A.l==1)m*=1+.2*fa;if(vh&&V.form=='방진'&&V.c==0)m*=Math.max(.5,1-.2*fv);if(ah&&A.form=='어린진'&&A.c==0&&A.l==1)m*=1+.3*fa;if(ah&&A.form=='안행진'&&TYPES[A.f].range)m*=1+.15*fa;if(vh&&V.form=='장사진'&&V.c>0)m*=Math.max(.6,1-.15*fv);if(vh&&V.form=='원진')m*=Math.max(.6,1-.1*fv)}
 const ax=a.x-v.x;let rear=false;if(v.face*((a.x-v.x)+(a.y-v.y))<-1){m*=A.form=='학익진'&&!A.hero?1.4+.3*FL(A):1.4;if(V.form=='원진'&&!V.hero)m*=Math.max(.6,1-.15*FL(V));rear=true}else if(Math.abs(a.y-v.y)>Math.abs(ax)*1.5)m*=1.2;
 if(rear&&V.mdp)V.morale-=.35;
 for(const h of squads){if(!h.hero||h.rout)continue;const hf=h.figs[0];if(hf.dead)continue;const H_=h.hero;
  if(h.side==A.side&&H_.sk=='buff'&&h.f==A.f&&(hf.x-a.x)**2+(hf.y-a.y)**2<8100)m*=1+H_.val;
  if(h.side==V.side&&H_.sk=='guard'&&(hf.x-v.x)**2+(hf.y-v.y)**2<8100)m*=1-H_.val}
 if(A.hero){const h=A.hero;if(h.sk=='first'&&a.first)m*=h.val;if(h.sk=='rage')m*=1+h.val*(1-a.hp/a.max)}
 if(a.chg){curTag='충돌!';m*=A.sk.chgMul;a.chg=false;v.kx+=a.face*70;if(A.sk.stomp){let n=0;for(const e of squads){if(e.side==A.side)continue;for(const o of e.figs){if(n<4&&o!==v&&!o.dead&&!o.gone&&(o.x-v.x)**2+(o.y-v.y)**2<500){hurt(o,base*.7,a);o.kx+=a.face*50;n++}}}}sfx('clash');shk=Math.max(shk,2);for(let i=0;i<5;i++)parts.push({x:v.x,y:v.y,vx:rnd(-40,40),vy:rnd(-40,-5),g:60,life:.4,max:.4,col:'#d8c8a0',sz:2})}
 if(!curTag&&m/base>=2.2)curTag='치명타!!';a.first=false;return m}
// ---- 타격 이펙트·타격 정지 ----
function slashFx(x,y,ang,len,col){parts.push({slash:1,x,y,oy:-9,a:ang,len,life:.16,max:.16,col:col||'#fff'})}
function hitFx(v,a,d,tag){
 const f=a?a.q.f:0,face=a?a.face:1,crit=!!tag&&tag!='충돌!',chg=tag=='충돌!',big=crit||chg;
 const nS=big?9:3;for(let i=0;i<nS;i++)parts.push({x:v.x,y:v.y,oy:-9,vx:rnd(-55,55)+face*25,vy:rnd(-55,-8),g:140,life:.2,max:.2,col:i%2?'#fff4c0':'#ffd060',sz:big?2:1});
 if(f==1||chg){parts.push({ring:1,x:v.x,y:v.y,oy:-7,r:2,dr:big?95:60,life:.24,max:.24,col:'#fff0b0'});for(let i=0;i<3;i++)parts.push({x:v.x,y:v.y,vx:rnd(-30,30)-face*20,vy:rnd(-20,-4),g:30,life:.4,max:.4,col:'#c8b890',sz:2})}
 else if(f==5||f==2){slashFx(v.x-face*8,v.y,face>0?0:Math.PI,big?18:13,'#e8f0ff');if(big)slashFx(v.x-face*6,v.y+3,face>0?.15:Math.PI-.15,14,'#fff')}
 else if(f==4||f==6){parts.push({star:1,x:v.x,y:v.y,oy:-9,life:.16,max:.16,col:'#fff8d0',sz:big?5:3})}
 else{const up=face>0?-.9:-Math.PI+.9;slashFx(v.x-face*5,v.y-3,up+Math.PI*0,big?16:11,'#fff');slashFx(v.x-face*5,v.y-3,face>0?.9:Math.PI-.9,big?16:11,'#ffe0a0')}
 if(big||v.q.hero){if(big&&hsCD<=0&&speed<=1){hitStop=Math.max(hitStop,chg?.06:crit?.05:.03);hsCD=1.2}if(crit||chg)shk=Math.max(shk,crit?4:3)}
}
function deathFx(v){for(let i=0;i<7;i++)parts.push({x:v.x,y:v.y,oy:-4,vx:rnd(-26,26),vy:rnd(-30,-6),g:20,life:.5,max:.5,col:i%2?'#b8b0a0':'#8c8478',sz:2});
 parts.push({x:v.x,y:v.y,oy:-14,vx:0,vy:-24,g:0,life:.6,max:.6,col:'#ffffff',sz:2});
 if(v.q.hero){if(hsCD<=0&&speed<=1){hitStop=Math.max(hitStop,.1);hsCD=1.2}shk=Math.max(shk,6);parts.push({ring:1,x:v.x,y:v.y,oy:-8,r:3,dr:130,life:.5,max:.5,col:'#ffd040'})}}
function hurt(v,d,a){
 if(v.dead)return;v.hp-=d;v.flash=curTag?.14:.09;hitFx(v,a,d,curTag);
 for(let i=0;i<2;i++)parts.push({x:v.x,y:v.y-5,vx:rnd(-30,30)+(a?a.face*20:0),vy:rnd(-40,-10),g:150,life:.35,max:.35,col:'#b01818',sz:1});
 const tag=curTag;curTag='';if(tag){parts.push({txt:tag,x:v.x,y:v.y,oy:-34,vy:-22,life:.9,max:.9,col:tag=='충돌!'?'#ffb030':'#ff5030',size:10});shk=Math.max(shk,tag=='충돌!'?4:2);for(let i=0;i<8;i++)parts.push({x:v.x,y:v.y,oy:-12,vx:rnd(-90,90),vy:rnd(-110,-30),g:200,life:.3,max:.3,col:'#ffe060',sz:2});parts.push({ring:1,x:v.x,y:v.y,oy:-8,r:2,dr:80,life:.25,max:.25,col:'#fff'})}
 {const big=tag||v.q.hero||d>40,eff=curEff;if(big||Math.random()<.5)parts.push({txt:'-'+Math.round(d),x:v.x+rnd(-5,5),y:v.y,oy:-22,vy:-26,life:big?.85:.6,max:big?.85:.6,col:v.q.hero?'#ff6060':eff>0?'#ffe060':eff<0?'#a0a8b8':'#fff',size:v.q.hero||tag?9:7})}
 if(a&&a!==v&&v.q.sk.counter&&!v.dead&&!hurt.in&&TYPES[a.q.f].mel&&Math.random()<v.q.sk.counter){hurt.in=1;hurt(a,d*.6,v);hurt.in=0}
 if(v.hp<=0){v.dead=true;sfx('die');deathFx(v);const q=v.q;q.morale-=q.mdp;
  }}
function fire(f,tg){
 const q=f.q,arc=q.f==6,tx=tg.x+rnd(-9,9)+(tg.mv?tg.q.dir*-5:0),ty=tg.y+rnd(-7,7),dist=Math.hypot(tx-f.x,ty-f.y);
 projs.push({x0:f.x,y0:f.y-6,x1:tx,y1:ty,t:0,T:Math.max(.15,dist/(arc?150:260)),arc,f,side:q.side,fire:q.sk.fire});f.face=(tx-f.x)+(ty-f.y)>0?1:-1;f.atkT=.1;f.atkA=.5;sfx('arrow')}
function updProj(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.t+=dt;if(p.t>=p.T){
  const v=near(p.side=='p'?'e':'p',p.x1,p.y1,6);
  if(v){const q=p.f.q,d=dmgFrom(p.f,v,q.dmg);hurt(v,d,p.f);
   if(q.sk.fire){v.burn=3;v.burnD=q.dmg*.35;parts.push({x:v.x,y:v.y,oy:-8,vx:0,vy:-30,life:.4,max:.4,col:'#ff8a20',sz:3})}
   if(q.sk.burst){parts.push({ring:1,x:v.x,y:v.y,r:3,dr:60,life:.35,max:.35,col:'#ff7a20'});for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o!==v&&!o.dead&&!o.gone&&(o.x-v.x)**2+(o.y-v.y)**2<420){hurt(o,d*.4,p.f);o.burn=3;o.burnD=q.dmg*.35}}}}
   if(q.sk.pierce){const o=near(v.q.side,v.x+p.f.face*9,v.y,10);if(o&&o!==v)hurt(o,d*.6,p.f)}if(q.hero){for(const o of[near(v.q.side,v.x+8,v.y,12),near(v.q.side,v.x-8,v.y,12)])if(o&&o!==v)hurt(o,d*.6,p.f)}}
  else parts.push({x:p.x1,y:p.y1,vx:0,vy:0,life:3,max:3,col:'#e8e0c0',sz:1,stick:1});
  projs.splice(i,1)}}}
function chooseTg(q){let best=null,bs=1e9;for(const e of squads){if(e.side==q.side||!e.al.length||e.rout)continue;
  let s=Math.hypot(e.mx-q.mx,e.my-q.my);if(BEATS[q.f]==e.f)s-=70;if(Math.abs(e.my-q.my)<30)s-=25;if(q.f==1&&(e.f==4||e.f==6))s-=90;if(BEATS[e.f]==q.f)s+=50;
  if(s<bs){bs=s;best=e}}return best}
let loneC={p:0,e:0};
function calcLone(){for(const s of['p','e'])loneC[s]=!squads.some(q=>q.side==s&&!q.rout&&TYPES[q.f].mel&&q.figs.some(f=>!f.dead&&!f.gone))}
const lone=q=>q.side=='e'&&loneC.e,rgOf=q=>lone(q)?26:TYPES[q.f].range;
function updSquad(q,dt){
 q.al=q.figs.filter(f=>!f.dead&&!f.gone);if(!q.al.length)return;let mx=0,my=0;for(const f of q.al){mx+=f.x;my+=f.y}q.mx=mx/q.al.length;q.my=my/q.al.length;
 const t=TYPES[q.f];
 if(!q.rout&&!q.hero&&q.morale<28){q.rout=true;parts.push({txt:'궤주!',x:q.mx,y:q.my,oy:-30,vy:-20,life:1.2,max:1.2,col:'#ffd040',size:10});
  for(const o of squads)if(o.side==q.side&&o!==q&&!o.hero&&Math.hypot(o.mx-q.mx,o.my-q.my)<110)o.morale-=14}
 if(q.rout)return;
 if(q.hold)return;
 if(q.regroup){const dx=q.hx-q.cx,dy=q.hy-q.cy,d=Math.hypot(dx,dy),v=(q.f==1?120:80)*dt;if(d>1){const k=Math.min(v,d)/d;q.cx+=dx*k;q.cy+=dy*k}return}
 for(const a of q.sk.acts){a.t-=dt;if(a.t<=0&&q.tg){a.t=a.cd;castSk(q,a.id)}}
 if(q.hero&&q.hero.tier=='S'&&q.hero.sk!='aoe'&&q.tg&&window.heroSkill&&q.figs[0]&&!q.figs[0].dead){q.pulT=(q.pulT==null?2.5:q.pulT)-dt;if(q.pulT<=0){q.pulT=6;const hf0=q.figs[0];heroSkill('aoe',q.hero.name,hf0.x,hf0.y,hf0.face||1,46)}}
 if(q.hero&&q.hero.sk=='aoe'){q.aoeT-=dt;const hf=q.figs[0];if(q.aoeT<=0&&!hf.dead&&q.tg){q.aoeT=5;sfx('boom');shk=12;if(q.hero.tier=='S'&&window.heroSkill)heroSkill('aoe',q.hero.name,hf.x,hf.y,hf.face||1,70);
   parts.push({ring:1,x:hf.x,y:hf.y,r:6,dr:140,life:.5,max:.5,col:'#ffd040'},{ring:1,x:hf.x,y:hf.y,r:2,dr:90,life:.6,max:.6,col:'#fff'});
   for(const e of squads){if(e.side==q.side)continue;for(const f of e.figs){if(f.dead||f.gone)continue;if((f.x-hf.x)**2+(f.y-hf.y)**2<4900){hurt(f,q.dmg*q.hero.val*2.5,hf);f.kx+=(f.x-hf.x)*3;f.ky+=(f.y-hf.y)*3}}}}}
 q.tgT-=dt;if(q.tgT<=0||!q.tg||!q.tg.al.length){q.tg=chooseTg(q);q.tgT=.6;if(q.tg&&q.f==1&&q.cavPh==0){const t_=q.tg;q.wp={x:t_.mx+t_.dir*32,y:clamp(t_.my<248?t_.my-52:t_.my+52,150,H-14)}}}
 let eng=0;for(const f of q.al)if(f.tg&&!f.tg.dead&&Math.hypot(f.tg.x-f.x,f.tg.y-f.y)<(t.reach||t.range)*1.4)eng++;q.eng=eng/q.al.length;
 if(q.eng>.25){q.cx+=(q.mx-q.cx)*.12;q.cy+=(q.my-q.cy)*.12;return}
 const tg=q.tg;if(!tg)return;
 let gx=tg.mx,gy=tg.my,stop=10,spd=q.sp;
 if(q.f==1){const dT=Math.hypot(tg.mx-q.cx,tg.my-q.cy);
  if(q.cavPh==0&&q.wp){if(dT<62||Math.hypot(q.wp.x-q.cx,q.wp.y-q.cy)<16)q.cavPh=1;else{gx=q.wp.x;gy=q.wp.y;spd*=1.25}}
  if(q.cavPh==1&&dT<95&&!q.charge){q.charge=1;sfx('charge');if(q.sk.fear&&q.tg){q.tg.morale-=q.sk.fear;popSk(q,'공포!','#ff6040')}for(const f of q.al)f.chg=true}
  if(q.charge)spd*=2.1*q.sk.chgSp}
 else if(t.range){stop=rgOf(q)*.8;if(q.side=='p'&&near('e',q.cx,q.cy,32)){gx=q.cx-q.dir*36;gy=q.cy;stop=0;spd*=.9}}
 const dx=gx-q.cx,dy=gy-q.cy,d=Math.hypot(dx,dy);if(d>stop){q.cx+=dx/d*spd*dt;q.cy+=dy/d*spd*dt}
 q.cx=clamp(q.cx,16,W-16);q.cy=clamp(q.cy,150,H-12)}
function updFig(f,dt){
 if(f.dead||f.gone)return;const q=f.q,t=TYPES[q.f];f.mv=false;if(q.hold){f.flash-=dt;return}
 if(f.kx||f.ky){f.x+=f.kx*dt;f.y+=f.ky*dt;f.kx*=.88;f.ky*=.88;if(Math.abs(f.kx)<1)f.kx=0;if(Math.abs(f.ky)<1)f.ky=0}
 f.cd-=dt;f.flash-=dt;f.atkT-=dt;f.atkA-=dt;if(f.slow>0)f.slow-=dt;
 if(f.burn>0){f.burn-=dt;f.bt=(f.bt||0)+dt;if(f.bt>=.5){f.bt=0;hurt(f,f.burnD*.5,null);if(f.dead)return}if(Math.random()<dt*14)parts.push({x:f.x,y:f.y,oy:-9,vx:rnd(-8,8),vy:rnd(-34,-14),g:0,life:.35,max:.35,col:Math.random()<.5?'#ff8a20':'#ffd040',sz:2})}
 const mv=(px,py,sp,stop)=>{const dx=px-f.x,dy=py-f.y,d=Math.hypot(dx,dy);if(d>stop){const k=Math.min(sp*dt*(f.slow>0?.5:1),d-stop)/d;f.x+=dx*k;f.y+=dy*k;f.mv=true;if(Math.abs(dx+dy)>.4)f.face=(dx+dy)>0?1:-1}return d};
 if(q.rout){mv(f.x-q.dir*60,f.y,t.sp*1.6,0);if(f.x<10||f.x>W-10)f.gone=true;return}
 if(q.regroup){f.tg=null;f.adv=null}else{f.rt-=dt;if(f.rt<=0){f.rt=.2+Math.random()*.2;const es=q.side=='p'?'e':'p';f.tg=near(es,f.x,f.y,t.mel?(f.chg?70:38):t.range);f.adv=!f.tg&&(t.range||q.eng>.05)?near(es,f.x,f.y,t.range?t.range*1.8:90):null}}
 if(f.tg&&(f.tg.dead||f.tg.gone))f.tg=null;
 const tg=f.tg,spd=t.sp*(f.chg?2.1:1);
 if(tg&&t.mel){const d=Math.hypot(tg.x-f.x,tg.y-f.y),reach=t.reach+(q.hero?4:0);
  if(d>reach)mv(tg.x,tg.y,spd*1.15,reach*.8);
  else{f.face=(tg.x-f.x)+(tg.y-f.y)>0?1:-1;if(f.cd<=0){f.cd=t.iv*q.sk.iv*rnd(.9,1.15);f.atkT=.14;f.atkA=.42;const dm=dmgFrom(f,tg,q.dmg);hurt(tg,dm,f);sfx(Math.random()<.2?'clash':'hit');if(q.sk.slow&&Math.random()<q.sk.slow)tg.slow=2.5;
    if(q.hero){let n=0;for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o===tg||o.dead||o.gone)continue;if(n<5&&(o.x-tg.x)**2+(o.y-tg.y)**2<324){hurt(o,dm*.7,f);n++}}}
     if(q.hero.sk=='pierce'){if(q.hero.tier=='S'&&window.heroSkill&&(q.fxT||0)<btime){q.fxT=btime+1.1;heroSkill('pierce',q.hero.name,f.x,f.y,f.face||1)}for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o.dead||o.gone||o===tg)continue;if(Math.abs(o.y-tg.y)<9&&(o.x-f.x)*f.face>0&&(o.x-f.x)*f.face<46){hurt(o,dm*.8,f);o.kx+=f.face*40}}}}}}}}
 else if(tg&&t.range&&Math.hypot(tg.x-f.x,tg.y-f.y)<=rgOf(q)){f.face=(tg.x-f.x)+(tg.y-f.y)>0?1:-1;if(f.cd<=0){f.cd=t.iv*q.sk.iv*rnd(.9,1.2);fire(f,tg)}}
 else{const ne=f.adv&&!f.adv.dead&&!f.adv.gone?f.adv:null;
  if(ne)mv(ne.x,ne.y,t.sp*1.1,t.range?rgOf(q)*.82:t.reach*.8);else{const s=slot(q,f);mv(s[0],s[1],t.sp*(q.regroup?3.2:1.3),1.2);if(!f.mv&&q.regroup)f.face=q.dir}}
 if(f.chg&&f.mv&&(f.dust-=dt)<=0){f.dust=.07;parts.push({x:f.x-f.face*4,y:f.y,vx:-f.face*10,vy:rnd(-12,-4),g:0,life:.45,max:.45,col:'#c8b890',sz:2})}
 if(f.chg&&!q.charge)f.chg=false}
function separate(){const R=8.5;for(const sd of['p','e'])for(let yy=0;yy<HR;yy++)for(let xx=0;xx<HC;xx++){const c=HS[sd][yy*HC+xx];if(!c.length)continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const y2=yy+dy,x2=xx+dx;if(y2<0||y2>=HR||x2<0||x2>=HC)continue;const c2=HS[sd][y2*HC+x2];
   for(const a of c)for(const b of c2){if(a===b)continue;const ex=a.x-b.x,ey=a.y-b.y,d2=ex*ex+ey*ey;if(d2<R*R&&d2>.01){const d=Math.sqrt(d2),p=(R-d)*.3;a.x+=ex/d*p;a.y+=ey/d*p}}}}}
function step(dt){
 for(const q of squads)if(q.ultT>0)q.ultT-=dt;
 btime+=dt;buildHash();for(let i=dly.length-1;i>=0;i--){dly[i].t-=dt;if(dly[i].t<=0){const d_=dly.splice(i,1)[0];d_.fn()}}
 for(const q of squads)updSquad(q,dt);
 calcLone();for(const q of squads)for(const f of q.figs)updFig(f,dt);
 separate();for(const q of squads)for(const f of q.figs){if(f.dead||f.gone)continue;if(f.y<150)f.y=150;else if(f.y>H-6)f.y=H-6;if(!q.rout){if(f.x<4)f.x=4;else if(f.x>W-8)f.x=W-8}}updProj(dt);
 if(!result){const live=s=>squads.some(q=>q.side==s&&!q.rout&&q.figs.some(f=>!f.dead&&!f.gone));
  const P=live('p'),E=live('e');
  if(wv&&wv.pend){}else if(P&&!E&&endless&&endless.w%5==0){endlessPause()}else if(P&&!E&&wv&&wv.n<wv.total){if(endless){squads=squads.filter(q=>q.side=='p'||q.figs.some(f=>!f.dead&&!f.gone));if(endless.w>(save.endBest||0)){save.endBest=endless.w;persist()}endless.w++;wv.q[wv.n-1]=genWave(endless.w)}wv.pend=1;for(const q of squads)if(q.side=='p'&&!q.rout)q.regroup=true;const nx=wv.n+1;banner={t:0,txt:endless?'웨이브 '+endless.w:'웨이브 '+nx+'/'+wv.total,sub:endless?(wv.q[wv.n-1].some(q=>q.hero)?'적 장수가 나타납니다!':'적이 몰려옵니다!'):nx==wv.total&&(st.h||[]).length?'적 장수가 나타납니다!':'적이 몰려옵니다!'};sfx('horn');shk=Math.max(shk,4);
   for(const q of squads)if(q.side=='p'&&!q.rout)for(const f of q.figs)if(!f.dead&&!f.gone){f.hp=Math.min(f.max,f.hp+f.max*wv.heal);parts.push({txt:'+',x:f.x,y:f.y,oy:-14,vy:-18,life:.8,max:.8,col:'#60ff80',size:8})}
   for(const q of wv.q[wv.n-1]){q.form=forms.e;q.hold=true;squads.push(q)}wv.n++;
   dly.push({t:3.2,fn:()=>{for(const q of squads){q.regroup=false;q.hold=false}wv.pend=0;wv.t0=btime}})}
  else if(!P||!E||btime-(wv?wv.t0:0)>150){let win=!E;if(P&&E){const r=s=>squads.filter(q=>q.side==s).reduce((a,q)=>a+q.figs.reduce((b,f)=>b+(f.dead||f.gone?0:f.hp),0)/q.hpMax,0);win=r('p')>r('e')}
   result={win,t:0};banner={t:0,txt:win?'승리!':'패배...',sub:'',big:1};sfx(win?'win':'lose')}}
 else{result.t+=dt;if(result.t>2.2&&phase=='battle'){phase='end';endBattle(result.win)}}}
const TEAM={p:'#4a7ee0',e:'#d84a4a',h:'#f0c040'};
const SP={};
// ===== 주사위 릴 =====
let mode='roll',rd=null,rdLog=[];
let rrLeft=0;
function newRd(){return{idx:0,vals:[],stage:'throw',rr:rrLeft,hold:[],queue:[],auto:0}}
rd=newRd();
const reels=[0,1,2].map(i=>({i,val:0,sp:null,glow:0,dx:null}));
// ----- 3D 주사위 물리(트레이 바닥에서 던져 튕기며 굴러 멈춘다) -----
const PI=Math.PI,M3={
 mul:(a,b)=>{const o=Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o},
 rx:a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c]},ry:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,1,0,-s,0,c]},
 ax:(x,y,z,a)=>{const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]},
 T:a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]],
 lerp:(a,b,k)=>{const o=a.map((v,i)=>v+(b[i]-v)*k);let r0=o.slice(0,3),r1=o.slice(3,6);const n=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return v.map(x=>x/l)};
  r0=n(r0);const d=r0[0]*r1[0]+r0[1]*r1[1]+r0[2]*r1[2];r1=n(r1.map((x,i)=>x-d*r0[i]));
  return[...r0,...r1,r0[1]*r1[2]-r0[2]*r1[1],r0[2]*r1[0]-r0[0]*r1[2],r0[0]*r1[1]-r0[1]*r1[0]]}};
const I3=[1,0,0,0,1,0,0,0,1],FROT={1:I3,6:M3.rx(PI),2:M3.ry(-PI/2),5:M3.ry(PI/2),3:M3.rx(PI/2),4:M3.rx(-PI/2)};
const FLOOR={x:14,y:56,w:130,h:124},DSZ={1:38,2:30,3:27};
const SLOTS={1:[[79,118]],2:[[47,118],[111,118]],3:[[47,90],[111,90],[79,148]]};
const GR=700,BH=[38,17,7,2.5];
// 던지기 패턴: z0 높이, bh 튕김 높이, 시작점(fx,fy 0~1 바닥 비율), pe 이동 곡선, la/lf 좌우 흔들림, orb 소용돌이, spin 회전 수, ax 회전축 고정
const PATS=[
 {n:'toss',z0:[62,78],bh:BH,sx:'top',pe:1.5,spin:[3,5]},
 {n:'high',z0:[130,165],bh:[62,27,11,4],sx:'top',pe:1.3,spin:[5,7]},
 {n:'skid',z0:[22,30],bh:[9,5,2.6,1.2],sx:'far',pe:1.0,spin:[5,7],ax:[0,1,0]},
 {n:'side',z0:[40,50],bh:[24,12,6,2.5],sx:'side',pe:1.25,spin:[4,6],ax:[1,0,.2]},
  {n:'drop',z0:[150,175],bh:[15,6.5,2.8,1],sx:'above',pe:1,spin:[1,2]}];
let lastPat=-1;
function resetReels(){for(const r of reels){r.sp=null;r.val=0;r.glow=0;r.dx=null}}
function roll(){
 if(phase!='prep'||mode!='roll'||seq||reels.some(r=>r.sp)||(banner&&banner.hold))return;
 if(deferBanner){deferBanner=null;ui.tab=null}
 if(rd.stage=='hold'){doReroll();return}
 if(rd.stage!='throw'||rollsLeft<=0)return;ac();throwDie(rd.idx,false)}
function throwDie(i,isRR){
 let v=1+Math.floor(Math.random()*6);const r=reels[i],d=st.d;
 if(tutDemo&&!isRR)v=2;
 if(typeof tutForce!='undefined'&&!tutForce&&d==1&&(save.tutP|0)==1&&save.stage==1&&!endless){const sq=army.filter(x=>!x.hero);if(sq.length==1&&rollsLeft==st.r-1)v=sq[0].f} // 2스테이지 숙련도 안내: 두 번째 던지기는 같은 눈
 if(i==0&&!isRR){rdLog=[];for(const x of reels){x.val=0;x.dx=null}}
 let reach=false,mv=0,tT=0;
 const last=isRR?rd.queue.length==0:i==d-1,oth=reels.filter((x,j)=>j!=i).slice(0,d-1).map(x=>x.val);
 if(last&&d>=2&&oth.every(x=>x&&x==oth[0])){reach=true;mv=oth[0];if(d==2){tT=rnd(1.3,2.3);banner={t:0,txt:'찬스!',sub:'같은 눈이면 장수!'}}else{tT=rnd(2.2,3.4);banner={t:0,txt:'리치!',sub:'같은 눈이면 장수!'};sfx('boom')}}
 const tg=SLOTS[d][i];let pi_;do{pi_=Math.floor(Math.random()*PATS.length)}while(pi_==lastPat&&PATS.length>1);lastPat=pi_;if(isRR&&reach)pi_=0;const PT=PATS[pi_];
 const z0=rnd(PT.z0[0],PT.z0[1]),bh=PT.bh,segs=[Math.sqrt(2*z0/GR)];for(const h of bh)segs.push(2*Math.sqrt(2*h/GR));
 const Tf=segs.reduce((a,b)=>a+b,0),ang=rnd(0,PI*2),FX1=FLOOR.x+20,FX2=FLOOR.x+FLOOR.w-20;
 let sx=clamp(tg[0]+rnd(-34,34),FX1,FX2),sy=FLOOR.y-6;
 if(PT.sx=='far'){sx=tg[0]<FLOOR.x+FLOOR.w/2?FX2:FX1;sx=Math.random()<.5?sx:(sx==FX1?FX2:FX1);sy=FLOOR.y+FLOOR.h*rnd(.1,.9)}
 else if(PT.sx=='side'){const L=Math.random()<.5;sx=L?FX1-6:FX2+6;sy=FLOOR.y+FLOOR.h*rnd(.15,.5)}
 else if(PT.sx=='above'){sx=tg[0]+rnd(-6,6);sy=tg[1]-4}
 else{const sg=Math.random()<.5?-1:1;sx=clamp(tg[0]+sg*rnd(38,62),FX1,FX2);if(Math.abs(sx-tg[0])<30)sx=clamp(tg[0]-sg*rnd(38,62),FX1,FX2)}
 const tdx=tg[0]-sx,tdy=tg[1]-sy,TL=Math.hypot(tdx,tdy)||1,roll=PT.n!='drop';
 const ax=roll?[-tdy/TL,tdx/TL,rnd(-.15,.15)]:[Math.cos(ang),Math.sin(ang),rnd(-.6,.6)];
 r.sp={t:0,v,reach,mv,tT,ph:'fly',segs,bh,Tf,z0,sx,sy,tx:tg[0],ty:tg[1],pe:PT.pe,la:PT.la||0,lf:PT.lf||0,orb:PT.orb||0,lph:rnd(0,6),
  tv:Math.random()<.5?0:2,tamp:rnd(.85,1.25),tfq:rnd(6,10),axis:ax,TH:roll?Math.max(PI*2*(PT.spin[0]*.5),TL/(DSZ[d]*.32))+rnd(0,PI):PI*2*(PT.spin[0]+Math.floor(rnd(0,PT.spin[1]-PT.spin[0]+1)))+rnd(0,PI),seg:0,hb:0,t2:0,phi:0,Rfin:FROT[reach?mv:v]};
 r.val=0;r.dx={x:r.sp.sx,y:r.sp.sy,z:z0,R:M3.mul(M3.ax(...r.sp.axis,r.sp.TH),r.sp.Rfin),sz:DSZ[d],tilt:.5};
 sfx('rattle')}
function bounceFx(r,k){const dx=r.dx;sfx('bounce',k);tshk=Math.max(tshk,[4,2.5,1.5,1][k]||1);
 for(let n=0;n<(k==0?10:5);n++)tparts.push({x:dx.x,y:dx.y+dx.sz*.3,vx:rnd(-50,50),vy:rnd(-40,-8),g:120,life:.35,max:.35,col:n%2?'#d8c898':'#a89870'});
 tparts.push({ring:1,x:dx.x,y:dx.y+dx.sz*.35,r:3,dr:50,life:.3,max:.3})}
function updReels(dt){if(rd&&rd.stage=='fin'&&!reels.some(r=>r.sp)){rd.fin-=dt;if(rd.fin<=0){rd.stage='fin2';endRound()}}if(rd&&rd.auto>0){rd.auto-=dt;if(rd.auto<=0&&rd.queue.length&&!reels.some(r=>r.sp))throwDie(rd.queue.shift(),true)}for(const r of reels){const s=r.sp;if(!s){r.glow=Math.max(0,r.glow-dt);continue}const dx=r.dx;
 if(s.ph=='fly'){s.t+=dt;const u=Math.min(1,s.t/s.Tf);
  let t=s.t,k=0,acc=0;while(k<s.segs.length&&t>acc+s.segs[k]){acc+=s.segs[k];k++}
  if(k!=s.seg&&s.t<s.Tf){s.seg=k;bounceFx(r,k-1)}
  let z=0;if(s.t<s.Tf){if(k==0)z=Math.max(0,s.z0-.5*GR*t*t);else{const tt=t-acc,T=s.segs[k],h=s.bh[k-1];z=h*4*(tt/T)*(1-tt/T)}}
  const e=1-Math.pow(1-u,s.pe),fa=1-u;let ox=0,oy=0;if(s.la){ox=Math.sin(s.t*s.lf+s.lph)*s.la*fa}if(s.orb){ox=Math.cos(s.t*10+s.lph)*s.orb*fa;oy=Math.sin(s.t*10+s.lph)*s.orb*.6*fa}
  dx.x=clamp(s.sx+(s.tx-s.sx)*e+ox,FLOOR.x+8,FLOOR.x+FLOOR.w-8);dx.y=clamp(s.sy+(s.ty-s.sy)*e+oy,FLOOR.y-8,FLOOR.y+FLOOR.h-6);dx.z=z;dx.tilt=Math.min(.55,z/10)*(1-.0*u);
  const th=s.TH*Math.pow(1-u,1.6);dx.R=M3.mul(M3.ax(...s.axis,th),s.Rfin);
  if(s.t>=s.Tf){dx.z=0;dx.R=s.Rfin;bounceFx(r,4);if(s.reach){s.ph='teeter';s.t2=0;sfx('drum')}else{fin(r)}}}
 else if(s.ph=='teeter'){s.t2+=dt;const k=Math.min(1,s.t2/s.tT),ok=s.v==s.mv,t2=s.t2,tv=s.tv;
  let A=(.18+.42*Math.min(1,k*1.6))*s.tamp;if(ok&&k>.8)A*=Math.max(0,1-(k-.8)/.2);
  let Rr,zk=1.6;
  if(tv==0){s.phi=A*Math.sin(t2*s.tfq+k*6);Rr=M3.rx(s.phi)}
  else if(tv==1){s.phi=A*Math.sin(t2*s.tfq*.75);Rr=M3.ax(0,1,0,s.phi)}
  else if(tv==2){const a=A*Math.sin(t2*s.tfq),b=A*.35*Math.cos(t2*s.tfq*.62);s.phi=a;Rr=M3.mul(M3.ax(1,0,0,a),M3.ax(0,0,1,b))}
  else if(tv==3){const bu=.35+.65*k;s.phi=A*bu*Math.sin(t2*s.tfq*.45)*1.5;Rr=M3.ax(.7,.7,0,s.phi);zk=7}
  else if(tv==4){const sn=Math.sin(t2*s.tfq*1.4);s.phi=A*Math.sign(sn)*Math.sqrt(Math.abs(sn));Rr=M3.rx(s.phi);zk=8}
  else{const a=A*Math.sin(t2*s.tfq*.9),b=A*.5*Math.sin(t2*s.tfq*1.9+1);s.phi=a;Rr=M3.mul(M3.ax(0,0,1,b),M3.ax(1,0,0,a));zk=6}
  dx.R=M3.mul(Rr,s.Rfin);dx.z=Math.abs(s.phi)*zk;dx.tilt=Math.min(.55,dx.z/10);
  if(tv==3||tv==5){dx.x=s.tx+Math.sin(t2*s.tfq*.4)*3*(1-k);dx.y=s.ty+Math.cos(t2*s.tfq*.3)*2*(1-k)}
  if(s.t2-s.hb>.5){s.hb=s.t2;sfx('drum')}
  if(s.t2%.25<dt)sfx('tick',8);
  if(s.t2>=s.tT){dx.x=s.tx;dx.y=s.ty;if(ok){dx.R=s.Rfin;dx.z=0;fin(r)}else{s.ph='tip';s.t2=0;s.R0=dx.R;s.R1=FROT[s.v];s.TH2=PI*.5;s.axis=[rnd(-1,1),rnd(-1,1),0]}}}
 else if(s.ph=='tip'){s.t2+=dt;const u=Math.min(1,s.t2/.6),spin=M3.mul(M3.ax(...s.axis,s.TH2*Math.pow(1-u,1.4)),s.R1);
  dx.R=M3.lerp(s.R0,spin,Math.min(1,u*4));dx.z=5*Math.sin(Math.PI*Math.min(1,u*1.15));dx.tilt=.5*Math.min(1,dx.z/8);
  if(u>=1){dx.R=s.R1;dx.z=0;bounceFx(r,1);fin(r)}}}}
function fin(r){const s=r.sp,dx=r.dx;dx.z=0;dx.tilt=0;dx.R=FROT[s.v];dx.x=s.tx;dx.y=s.ty;r.sp=null;onStop(r.i,s.v)}
function onStop(i,v){const r=reels[i];r.val=v;r.glow=1;rd.vals[i]=v;sfx('thud');sfx('reveal');shk=Math.max(shk,4);
 if(rd.stage=='rr'){if(rd.queue.length)rd.auto=.5;else enterHold();return}
 rd.idx++;if(rd.idx>=st.d)enterHold()}
function enterHold(){const d=st.d;
 const c0={};for(let i=0;i<d;i++)c0[reels[i].val]=(c0[reels[i].val]||0)+1;const best0=d>=2?Math.max(...Object.values(c0)):0;
 if(d>=2&&best0>=2&&(best0>=d||rd.rr<=0)){rd.stage='fin';rd.fin=1.5;rd.auto=0;sfx(best0>=3?'reveal':'chime');lastLog=(best0>=3?'트리플':'페어')+' 완성!';return}
 if(d>=2&&rd.rr>0){rd.stage='hold';rd.hold=[];rd.auto=0;const c={};for(let i=0;i<d;i++)c[reels[i].val]=(c[reels[i].val]||0)+1;
  const best=Math.max(...Object.values(c));lastLog=(best>=d?(d>=3?'트리플':'페어')+' 완성! 이대로 확정하세요.':best>=2?'페어! 다른 눈 주사위를 눌러 다시 던지세요.':'다시 던질 주사위를 누르세요.')+'\n다시 던지기는 스테이지당 1회'}
 else endRound()}
function toggleHold(i){if(rd.stage!='hold'||reels.some(r=>r.sp))return;rd.hold[i]=!rd.hold[i];sfx('tick',6)}
function doReroll(){if(rd.stage!='hold'||reels.some(r=>r.sp))return;
 const ix=[];for(let i=0;i<st.d;i++)if(rd.hold[i])ix.push(i);
 if(!ix.length){sfx('tick',2);lastLog='먼저 다시 던질 주사위를 선택하세요.';return}
 if(rd.rr<=0){sfx('tick',2);return}rd.rr--;rrLeft=rd.rr
 rd.stage='rr';rd.queue=ix;ac();throwDie(rd.queue.shift(),true)}
function confirmRoll(){if(rd.stage!='hold'||reels.some(r=>r.sp))return;endRound()}
function endRound(){if(endless&&endless.bonus&&!endless.chosen){const vals=reels.slice(0,st.d).map(r=>r.val);rd.stage='done';openModal(['주사위 결과',vals.map(v=>TYPES[v].n).join(' · '),'이 던지기를 어떻게 쓸까요?','강화: 해당 병사 공·방·체 +10% (이번 런)','합류: 해당 병사 부대가 합류'],'병사 강화',()=>{endless.chosen='up';endRound()},'pick','부대 합류',()=>{endless.chosen='join';endRound()});return}
 endRound0()}
let PAIRSQ=0,tutDemo=null,cutins=[];
function endRound0(){rd.stage='done';const vals=reels.slice(0,st.d).map(r=>r.val);rdLog=[];const pc={};vals.forEach(v=>pc[v]=(pc[v]||0)+1);const pcN=Object.assign({},pc),seen={},skipSq=v=>{if(PAIRSQ==1)return false;if(PAIRSQ==0)return Object.values(pcN).some(c=>c>=2);if(pcN[v]<2)return false;seen[v]=(seen[v]||0)+1;return seen[v]>1};
 for(const v of vals){if(endless&&endless.chosen=='up'){const e0=evoOf(v);endless.up[v]++;promoPush(v,e0,evoOf(v));rdLog.push(`${TYPES[v].n} 강화 +${endless.up[v]}`)}else if(skipSq(v)){save.xp[v]++;rdLog.push(`${TYPES[v].n} 장수 합류 던지기(병사 없음)`)}else{save.xp[v]++;addUnits(v);rdLog.push(`${TYPES[v].n} ${v}기 합류`)}}
 const cnt={};vals.forEach(v=>cnt[v]=(cnt[v]||0)+1);const q=[],fb=[];let nA=army.filter(a=>a.hero&&a.hero.tier=='A'&&!a.hero.guest).length,nB=army.filter(a=>a.hero&&a.hero.tier=='B'&&!a.hero.guest).length;
 for(const v in cnt)if(cnt[v]>=2){if(cnt[v]<3&&nB<4&&Math.random()<.4){const hb=pickHero(+v,'B');if(hb){usedH.add(hb[0]);nB++;q.push({f:+v,tier:'B',h:hb,tr:false,direct:1,ent:{f:+v,n:1,hero:{name:hb[0],w:hb[1],sk:hb[2],val:hb[3],desc:hb[4],tier:'B'}}});rdLog.push('페어! B급 장수 '+hb[0]);continue}}let tier=cnt[v]>=3?'S':'A';if(tier=='A'&&nA>=3){rdLog.push('페어 장수는 스테이지당 3명까지');fb.push(+v);continue}let h=pickHero(+v,tier);if(tutDemo&&cnt[v]>=3){const hb=heroByName('관우');if(hb&&!usedH.has('관우'))h=[hb.name,hb.w,hb.sk,hb.val,hb.desc]}if(!h){rdLog.push('장수 후보가 모두 출전 중입니다');fb.push(+v);continue}usedH.add(h[0]);const act=(HLIST.find(x=>x.name==h[0])||{}).st||tier;
  if(act=='B'){nB++;q.push({f:+v,tier:'B',h,tr:false,direct:1,ent:{f:+v,n:1,hero:{name:h[0],w:h[1],sk:h[2],val:h[3],desc:h[4],tier:'B'}}});rdLog.push((cnt[v]>=3?'트리플':'페어')+'! B급 장수 '+h[0]);continue}
  const trp=act=='S'&&cnt[v]>=3;tier=act;if(tier=='A')nA++;const ent={f:+v,n:1,hero:{name:h[0],w:h[1],sk:h[2],val:h[3],desc:h[4],tier}};
  q.push({f:+v,tier,h,tr:trp,ent});rdLog.push(`${cnt[v]>=3?'트리플':'페어'}! ${tier}급 장수 ${h[0]}`)}
 if(PAIRSQ==0&&!(endless&&endless.chosen=='up'))for(const v of fb)for(let i=0;i<cnt[v];i++){addUnits(v);rdLog.push(`${TYPES[v].n} ${v}기 합류`)}
 if(autoMerged){rdLog.push('같은 병사가 합쳐져 숙련도 ★이 올랐어요'+(autoMerged>1?' ('+autoMerged+'회)':''));autoMerged=0}
 lastLog=rdLog.join('\n');persist();
 if(q.length){for(const it of q)if(!it.direct)csPrewarm(it);seq={phase:'hype',pt:0,queue:q};sfx('boom');shk=14;reels.forEach(r=>{if(cnt[r.val]>=2)r.glow=3})}else afterRound()}
function afterRound(){if(endless)endless.chosen=null;if(tutDemo){st.d=tutDemo.realD;rrLeft=st.d>=2?1+relicMods().rr+(save.rr||0):0;tutDemo=null;resetReels()}rollsLeft--;rd=newRd();if(rollsLeft<=0)goPlace()}
function goPlace(){if(mode=='edit')return;mode='edit';uHist=[];sel=-1;selE=null;banner={t:0,txt:'진형 배치!',sub:'부대를 끌어 위치를 바꾸세요'};sfx('horn');lastLog='마우스나 터치로 부대를\n배치 구역에 끌어 놓고\n전투 개시를 누르세요.'}
function csNext(s){s.wait=false;s.go=false;const c=s.queue.shift();if(c.direct){dropHero(c);sfx('pop');if(s.queue.length)csNext(s);else{seq=null;if(!s.hp){fireHeroFx();afterRound()}}return}if(c.tr){s.phase='hero';s.cur=c;s.pt=0;s.fl={};s.sfxA=0}else if(csPool(c).length<=1){s.phase='sil';s.cur=c;s.pt=0;s.fl={};s.sfxA=0;sfx('charge')}else csStartPick(s,c)}
function updSeq(dt){const s=seq;s.pt+=dt;
 if(s.phase=='hype'&&s.pt>.8){csNext(s);shk=10}
 else if(s.phase=='sil'&&s.pt>1.6){s.phase='hero';s.pt=0;s.fl={};s.sfxA=0;shk=8}
 else if(s.phase=='pick'&&s.pt>s.pickDur){s.pt=s.pickDur;s.wait=true;if(s.go){s.phase='hero';s.pt=0;s.fl={};s.sfxA=0;s.wait=false;s.go=false}}
 else if(s.phase=='hero'&&s.pt>csDuration(s.cur)){s.pt=csDuration(s.cur);s.wait=true;if(s.go){s.wait=false;s.go=false;dropHero(s.cur);if(s.queue.length){csNext(s)}else{seq=null;if(!s.hp){fireHeroFx();afterRound()}}}}}
function dropHero(c){if(c&&c.ent&&!c.ent.dropped){c.ent.dropped=1;placeNew(c.ent);fireHeroFx()}}
function fireHeroFx(){for(const e of pendingFx)if(army.includes(e))heroFx.push({x:e.x,y:e.y,t:0,name:e.hero.name});pendingFx=[]}
function autoPlace(){
 uPush();
 const list=[...army].sort((a,b)=>((b.hero?100:0)+TM[b.tier||0]*10)-((a.hero?100:0)+TM[a.tier||0]*10)),slots=[];
 for(let l=0;l<3;l++)slots.push([PX[0],LY[l]]);for(let l=0;l<3;l++)slots.push([PX[1],LY[l]]);for(let l=0;l<3;l++)slots.push([PX[2],LY[l]]);
 const take=pred=>{const k=list.findIndex(pred);return k<0?null:list.splice(k,1)[0]},put=(e,s)=>{if(e){e.x=s[0]+rnd(-5,5);e.y=s[1]+rnd(-5,5)}};
 for(let l=0;l<3;l++){const ef=st.e.filter(s=>s[1]==l).sort((a,b)=>a[0]-b[0])[0],want=ef?Object.keys(BEATS).find(k=>BEATS[k]==ef[2]):null;
  put(want&&take(x=>x.f==+want&&TYPES[x.f].mel)||take(x=>TYPES[x.f].mel)||take(()=>true),slots[l])}
 for(let l=0;l<3;l++)put(take(x=>x.f==4)||take(()=>true),slots[3+l]);
 for(let l=0;l<3;l++)put(take(x=>x.f==6)||take(()=>true),slots[6+l]);
 for(const e of list){const p=freeSpot(rnd(ZX0,ZX1),rnd(ZY0,ZY1),e);e.x=p[0];e.y=p[1]}
 selE=null;renderUI()}
// ===== 진형 샘플: 보유 부대를 진형 유형에 맞춰 자동 배치 =====
// 셀=[열(0전·1중·2후), 줄(0위·1중·2아래), 선호 M근접/R원거리/A무엇이든]
const FORMS={
 '방진':{d:'앞줄 3칸을 근접 부대로 채우고 뒤에서 원거리 지원',fx:'앞줄 받는 피해 -20%',cells:[[0,0,'M'],[0,1,'M'],[0,2,'M'],[1,1,'R'],[1,0,'R'],[1,2,'R'],[2,1,'A'],[2,0,'A'],[2,2,'A']],mini:[[0,0],[0,1],[0,2],[1,1],[2,1]]},
 '학익진':{d:'양 날개에 병력을 모으고 중앙은 한 칸만',fx:'후면 공격 +70% (기본 +40%)',cells:[[0,0,'M'],[0,2,'M'],[1,0,'M'],[1,2,'M'],[2,1,'R',1],[2,0,'R'],[2,2,'R']],mini:[[0,0],[1,0],[0,2],[1,2],[2,1]]},
 '어린진':{d:'선두 한 부대를 내세운 삼각 대형',fx:'선두 부대 공격 +30%',cells:[[0,1,'M',1],[1,0,'M'],[1,2,'M'],[2,0,'R'],[2,1,'R'],[2,2,'R']],mini:[[0,1],[1,0],[1,2],[2,0],[2,1],[2,2]]},
 '원진':{d:'사방을 감싸는 방어 대형',fx:'받는 피해 -10%, 후면 피해 -15%',cells:[[0,1,'M'],[1,0,'M'],[1,2,'M'],[2,1,'R']],mini:[[0,1],[1,0],[1,2],[2,1]]},
 '장사진':{d:'한 줄로 길게 늘어선 행군 대형',fx:'뒤쪽 부대 받는 피해 -15%',cells:[[0,2,'M'],[1,2,'M'],[2,2,'R']],mini:[[0,2],[1,2],[2,2]]},
 '안행진':{d:'기러기처럼 비스듬히 늘어선 대형',fx:'원거리 부대 공격 +15%',cells:[[0,0,'M'],[1,1,'M'],[2,2,'R']],mini:[[0,0],[1,1],[2,2]]},
 '종대':{d:'중앙 줄을 앞뒤로 세우고 나머지는 측면에',fx:'중앙 줄 공격력 +20%',cells:[[0,1,'M'],[1,1,'R'],[2,1,'A'],[1,0,'M'],[1,2,'M'],[2,0,'R'],[2,2,'R']],mini:[[0,1],[1,1],[2,1],[1,0],[1,2]]}};
const CELLO={1:[[0,0]],2:[[0,-17],[0,17]],3:[[-18,-17],[18,-17],[0,17]],4:[[-18,-17],[18,-17],[-18,17],[18,17]]};
const FMIN={'방진':3,'학익진':4,'어린진':6,'원진':4,'장사진':3,'안행진':3,'종대':3};
function applyForm(name){
 const F=FORMS[name];if(!F||!army.length)return;uPush();if(army.length<(FMIN[name]||0)){lastLog=name+'은(는) 부대 '+FMIN[name]+'개 이상 필요합니다.';sfx('tick',2);renderUI();return}const M=e=>!!(TYPES[e.f].mel),pw=e=>(e.hero?100:0)+TM[e.tier||0]*10+e.n;
 const rest=[...army].sort((a,b)=>pw(b)-pw(a)),cellMem=F.cells.map(()=>[]);
 const take=k=>{const i=rest.findIndex(e=>k=='A'||(k=='M')==M(e));return i<0?null:rest.splice(i,1)[0]};
 F.cells.forEach((c,i)=>{const e=take(c[2])||(rest.length?rest.shift():null);if(e)cellMem[i].push(e)});
 let guard=0;while(rest.length&&guard++<60){const e=rest.shift(),cap=i=>F.cells[i][3]||4,ok=i=>cellMem[i].length<cap(i),all=F.cells.map((c,i)=>i).filter(ok),pref=all.filter(i=>(F.cells[i][2]=='M')==M(e)||F.cells[i][2]=='A'),pool=pref.length?pref:all;if(!pool.length){const p=freeSpot(rnd(ZX0,ZX1),rnd(ZY0,ZY1),e);e.x=p[0];e.y=p[1];continue}cellMem[pool.sort((a,b)=>cellMem[a].length-cellMem[b].length||a-b)[0]].push(e)}
 F.cells.forEach((c,i)=>{const m=cellMem[i],L=CELLO[Math.min(4,m.length)]||[];m.forEach((e,k)=>{const o=L[k]||[0,0];e.x=clamp(PX[c[0]]+o[0],ZX0,ZX1);e.y=clamp(LY[c[1]]+o[1],ZY0,ZY1)})});
 selE=null;lastLog=(fmOf(army.map(mkMine))==name?'진형 '+name+' 완료. 끌어서 미세 조정하세요.':name+' 배치함 — 근접(M)/원거리(R) 병사가 모자라 진형 효과는 없습니다.');renderUI()}
const BOSS=[3,10,15,22,25],MR=[1,1,1,1,1];
const FCOST=[3,6,10];
function resetRun(){chestDry=0;save.dice=1;save.relics=[];save.equip=[]}
function unlockRelic(id){if(save.relics.includes(id))return false;save.relics.push(id);if(save.equip.length<save.slots)save.equip.push(id);return true}
let chestDry=0;
// 상자 등장: 기본 18%, 적 장수 출현 스테이지 +12%, 4연속 미등장 시 다음 승리에 보장
function chestRoll(){const p=.18+((st&&st.h&&st.h.length)?.12:0);const hit=chestDry>=4||Math.random()<p;chestDry=hit?0:chestDry+1;return hit}
function chestLoot(s){const r=Math.random();let o;
 if(r<.5){const rl=rollRelic(false,[]);if(rl&&!save.relics.includes(rl.id)){unlockRelic(rl.id);o={kind:'relic',id:rl.id,tier:rl.g}}else{const c=1;save.merit+=c;o={kind:'gold',amt:c,dup:rl?rl.n:null,tier:'g'}}}
 else if(r<.82){const c=1;save.merit+=c;o={kind:'gold',amt:c,tier:'g'}}
 else{const f=1+Math.floor(Math.random()*6);if(save.up.atk[f]<UPMAX){const e0=evoOf(f);save.up.atk[f]++;save.up.hp[f]++;save.up.def[f]++;promoPush(f,e0,evoOf(f));o={kind:'xp',f,amt:1,tier:'g'}}else{save.merit+=1;o={kind:'gold',amt:1,tier:'g',dup:TYPES[f].n+' 강화 최대'}}}
 return o}
function endBattle(win){
 if(endless){endEndless();return}
 const s=save.stage,boss=BOSS.includes(s),RM=relicMods(),gm=1+RM.gold;
 if(win){const reward=(boss?Math.max(1,Math.round(3*gm)):0);save.merit+=reward;let mer=boss?MR[BOSS.indexOf(s)]:0;if(boss){save.unlock=Math.max(save.unlock,s+1)}save.best=Math.max(save.best,s+1);
  if(s>=STAGES.length-1){save.runs++;save.stage=save.runStart=0;resetRun();persist();openModal(['원정 완료!','모든 스테이지 클리어','공훈 +'+reward,'주사위·보물은 초기화됩니다'],'처음부터 시작',newRun,'win','로비로',()=>{newRun();ui.lobby={t:0}})}
  else{save.stage++;const loot=boss?null:((save.gdR||s>=2)&&chestRoll())?chestLoot(s):null;persist();
   const opts=[];if(boss){const ex=[...save.relics];for(let i=0;i<3;i++){const r=rollRelic(true,ex);if(r){ex.push(r.id);opts.push(r.id)}}}
   const toLobby=()=>{startStage();ui.lobby={t:0}},ask=()=>openModal(['스테이지 클리어!','다음: '+(STAGES[Math.min(save.stage,STAGES.length-1)].k)+' ('+(save.stage+1)+'/'+STAGES.length+')','','다음 스테이지로 가거나 로비로 나갑니다'],'다음 스테이지',startStage,'win','로비로',toLobby);
   const ask0=ask,gdRel=()=>openModal(['보물 안내','새 보물은 빈 슬롯에 자동으로 장착돼요.','','보물 탭에서 장착·해제를 바꿀 수 있고,\n효과는 위쪽 "아군" 칩에서 확인해요.\n보물은 이번 원정 동안 유지돼요.'],'확인',ask0,'win');
   const ask2=()=>{if(!save.gdR){save.gdR=1;persist();gdRel()}else ask0()};
   const lines=['승리!',st.k+' 클리어',(reward?'공훈 +'+reward+' (보스 격파)':''),boss?'보스 격파! 이번 원정용 보물을 하나 고르세요':'',loot?'전리품 상자를 획득했습니다!':'',''];
   const gdPre=()=>openModal(['보물 안내','보스를 쓰러뜨리면 보물 3개 중 1개를 고를 수 있어요.','','등급이 높을수록 강해요. 고른 보물은 자동 장착돼요.\n이번 원정 동안 유지되고, 효과는 위쪽 "아군" 칩에서 확인해요.\n보물 탭에서 장착을 바꿀 수도 있어요.'],'보물 고르기',()=>{save.gdR=1;persist();ui.relic={opts,t:0,cb:ask0}},'win');
   if(opts.length)openModal(lines,'보물 선택',()=>{if(!save.gdR&&!save.gdSkip)gdPre();else ui.relic={opts,t:0,cb:ask2}},'win');
   else if(loot)openModal(lines,'상자 열기',()=>openChest(loot,loot.kind=='relic'?ask2:ask),'win');
   else openModal(lines,'다음 스테이지',startStage,'win','로비로',toLobby)}}
 else{save.best=Math.max(save.best,s+1);const dtp=defeatTips();persist();
  const again=()=>startStage(),restart=()=>{save.runs++;save.stage=save.runStart=0;resetRun();persist();newRun()};
  openModal(['원정 실패',st.k+' ('+(s+1)+'스테이지)에서 패배',...dtp,'다시하기로 같은 스테이지에 다시 도전하거나, 처음부터 시작할 수 있어요. 처음부터 시작하면 주사위·보물이 초기화되고 공훈·강화는 유지돼요.'],'다시하기',again,'lose','처음부터 시작',restart,'로비로',()=>{startStage();ui.lobby={t:0}})}}
