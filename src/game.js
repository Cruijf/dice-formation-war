'use strict';
const VW=576,VH=324,W=340,H=216,FX=190,FY=54,PX=[132,94,56],EX=[208,246,284],LY=[118,156,194],HPB=400,DPB=10,MAXN=6;
const HC=Math.ceil(W/12),HR=Math.ceil(H/12);
const TYPES={
 1:{n:'기병',iv:1.1,sp:50,reach:9,mel:1,m:2.4},2:{n:'극병',iv:1.5,sp:22,reach:15,mel:1,m:2.4},3:{n:'검병',iv:.8,sp:28,reach:8,mel:1,m:2.4},
 4:{n:'연노병',iv:.9,sp:22,range:72,m:1.2},5:{n:'창병',iv:1.3,sp:22,reach:13,mel:1,m:2.4},6:{n:'궁병',iv:1.6,sp:22,range:112,m:1.2}};
const BEATS={1:6,2:1,3:2,4:3,5:4,6:5};
const HEROES={
 1:{A:[['마대',45,'first',3,'첫 돌격 3배'],['방덕',35,'rage',1.5,'체력 낮을수록 강해짐'],['한수',20,'buff',.3,'아군 기병 공격 +30%']],S:[['마초',70,'pierce',1,'레인 전체 관통'],['공손찬',30,'buff',.6,'아군 기병 공격 +60%']]},
 2:{A:[['전위',45,'guard',.15,'아군 받는 피해 −15%'],['태사자',35,'first',2.5,'첫 공격 2.5배'],['감녕',20,'rage',2,'체력 낮을수록 크게 강해짐']],S:[['장료',70,'aoe',1,'5초마다 충격파'],['여포',30,'pierce',1.5,'관통, 위력 1.5배']]},
 3:{A:[['주태',45,'guard',.2,'아군 받는 피해 −20%'],['능통',35,'first',2.5,'첫 공격 2.5배'],['하후돈',20,'rage',2,'체력 낮을수록 크게 강해짐']],S:[['손책',70,'aoe',1.2,'5초마다 강타'],['관우',30,'pierce',1.5,'관통, 위력 1.5배']]},
 4:{A:[['왕평',45,'guard',.15,'아군 받는 피해 −15%'],['마충',35,'first',3,'첫 사격 3배'],['진식',20,'buff',.3,'아군 연노병 공격 +30%']],S:[['강유',70,'aoe',1,'5초마다 일제 사격'],['제갈량',30,'aoe',2,'5초마다 연노 폭우']]},
 5:{A:[['고순',45,'guard',.25,'아군 받는 피해 −25%'],['문추',35,'rage',1.5,'체력 낮을수록 강해짐'],['장합',20,'buff',.3,'아군 창병 공격 +30%']],S:[['장비',70,'aoe',1.2,'5초마다 고함'],['조운',30,'pierce',1.5,'관통, 위력 1.5배']]},
 6:{A:[['엄안',45,'rage',1.5,'체력 낮을수록 강해짐'],['정봉',35,'first',3,'첫 사격 3배'],['손상향',20,'buff',.3,'아군 궁병 공격 +30%']],S:[['하후연',70,'aoe',1,'5초마다 화살비'],['황충',30,'rage',3,'체력 낮을수록 엄청나게 강해짐']]}};
const STAGES=[
 {n:'황건 잔당',d:1,r:3,lv:1,e:[[0,1,5,5],[2,1,6,3]]},
 {n:'산적 토벌',d:1,r:3,lv:1,e:[[0,0,3,2],[0,2,3,2],[1,1,4,4]]},
 {n:'기마 도적',d:1,r:4,lv:1,e:[[0,0,1,1],[0,2,1,1],[0,1,2,2],[2,1,6,4]]},
 {n:'창벽 (방진)',d:1,r:4,lv:2,e:[[0,0,5,5],[0,1,5,5],[0,2,5,5],[2,1,6,4]]},
 {n:'[보스] 호로관 돌파',d:1,r:5,lv:2,e:[[0,1,2,2],[1,1,2,2],[2,1,4,4],[0,0,1,1],[0,2,1,1]]},
 {n:'날개 진형 (학익진)',d:2,r:3,lv:2,e:[[0,0,3,3],[1,0,4,4],[0,2,3,3],[1,2,4,4],[2,1,6,6]]},
 {n:'경기병대',d:2,r:3,lv:3,e:[[0,0,1,1],[0,1,1,1],[0,2,1,1],[2,0,6,6],[2,2,6,6]]},
 {n:'궁수 요새',d:2,r:4,lv:3,e:[[0,0,5,5],[0,1,3,3],[0,2,5,5],[1,1,4,4],[2,0,6,6],[2,2,6,6]]},
 {n:'극병 종대',d:2,r:4,lv:3,e:[[0,1,2,4],[1,1,2,4],[2,1,2,4],[0,0,3,3],[0,2,3,3]]},
 {n:'[보스] 관도 결전',d:2,r:4,lv:4,e:[[0,0,5,5],[0,1,5,5],[0,2,5,5],[1,0,4,4],[1,1,2,4],[1,2,4,4],[2,0,6,6],[2,1,1,2],[2,2,6,6]]},
 {n:'강동 수군',d:3,r:3,lv:4,e:[[0,0,3,6],[0,1,3,6],[0,2,3,6],[1,1,4,4],[2,0,6,6],[2,2,6,6]]},
 {n:'남만 정벌',d:3,r:3,lv:5,e:[[0,0,2,4],[0,1,5,5],[0,2,2,4],[1,0,1,2],[1,2,1,2],[2,1,6,6]]},
 {n:'오장원',d:3,r:3,lv:5,e:[[0,0,5,5],[0,1,3,6],[0,2,5,5],[1,0,4,4],[1,1,4,4],[1,2,4,4],[2,1,6,6]]},
 {n:'정군산',d:3,r:3,lv:6,e:[[0,0,1,2],[0,1,2,4],[0,2,1,2],[1,1,3,6],[2,0,6,6],[2,1,6,6],[2,2,6,6]]},
 {n:'[보스] 적벽',d:3,r:4,lv:7,e:[[0,0,5,5],[0,1,2,4],[0,2,5,5],[1,0,3,6],[1,1,4,4],[1,2,3,6],[2,0,6,6],[2,1,1,3],[2,2,6,6]]}];
let save={stage:0,gold:0,xp:[0,0,0,0,0,0,0]};
try{const s=JSON.parse(localStorage.getItem('dice-formation-save'));if(s&&s.xp)save=s}catch(e){}
const persist=()=>{try{localStorage.setItem('dice-formation-save',JSON.stringify(save))}catch(e){}};
const lvOf=f=>1+Math.floor(save.xp[f]/4),lvMul=lv=>1+.08*(lv-1),$=id=>document.getElementById(id);
const SK=.2,P=(x,y)=>[x+(156-y)*SK,y],IP=(sx,sy)=>[sx-(156-sy)*SK,sy];
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
// ===== 소리 =====
let AC=null,muted=false,lastS={};
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume();return AC}
function tone(f,d,type,v,f2,delay){if(muted)return;const a=ac();if(!a)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}
let NB=null;
function noise(d,v,fq,type,delay){if(muted)return;const a=ac();if(!a)return;if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
 const t=a.currentTime+(delay||0),s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;fl.type=type||'bandpass';fl.frequency.value=fq||1500;g.gain.setValueAtTime(v||.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+d)}
const GAP={hit:45,arrow:70,die:60,clash:90};
function sfx(n,x){const now=performance.now();if(lastS[n]&&now-lastS[n]<(GAP[n]||0))return;lastS[n]=now;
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
 case 'tick':tone(220+Math.min(x||0,12)*30,.03,'square',.03);break;
 case 'pop':tone(500,.08,'square',.04,900);break;}}
let bg;
let curTag='',teamR=1,st,bench=[],grid=Array(9).fill(null),pv=[],enemyP=[],squads=[],heroes=[],phase='prep',rollsLeft=0,sel=-1,speed=1,btime=0,SID=0,shk=0,seq=null,banner=null,result=null,forms={},lastLog='',bodies,parts=[],projs=[],HS={p:[],e:[]};
for(const s of['p','e'])for(let i=0;i<HC*HR;i++)HS[s].push([]);
bodies=document.createElement('canvas');bodies.width=W;bodies.height=H;const bctx=bodies.getContext('2d');
// ===== 부대 =====
function layout(nf,f){if(nf==1)return{cols:1,sx:0,sy:0};const cols=nf<=3?nf:Math.ceil(Math.sqrt(nf*1.5));return{cols,sx:f==1?18:10,sy:f==1?19:11}}
function mkSquad(side,f,n,lv,hero,c,l){
 const q={id:++SID,side,f,n,hero,c,l,lv,figs:[],dir:side=='p'?1:-1,morale:100,rout:false,tg:null,tgT:0,cavPh:0,charge:0,eng:0,form:null,aoeT:4+Math.random()*2,al:[],mx:0,my:0,wp:null};
 q.cx=(side=='p'?PX:EX)[c];q.cy=LY[l];const t=TYPES[f],nf=hero?1:n,rar=hero?(hero.w<=20?1.3:hero.w<=35?1.15:1):1;
 q.lay=layout(nf,f);q.nf=nf;q.mdp=hero?0:120/nf;
 const hp=hero?HPB*(hero.tier=='S'?6:3)*rar:HPB*n/f*lvMul(lv);
 q.dmg=hero?DPB*t.iv*t.m*(hero.tier=='S'?4:2.5)*rar:DPB*t.iv*t.m*lvMul(lv)/f;
 q.sp=t.sp;q.hpMax=hp;
 for(let i=0;i<nf;i++){const r=Math.floor(i/q.lay.cols),k=i%q.lay.cols;
  const fg={q,r,k,x:0,y:0,hp:hp/nf,max:hp/nf,cd:rnd(0,t.iv),face:q.dir,dead:false,gone:false,tg:null,rt:rnd(0,.3),kx:0,ky:0,flash:0,atkT:0,atkA:0,ph:rnd(0,6),mv:false,first:true,chg:false,dust:0};
  const s=slot(q,fg);fg.x=s[0];fg.y=s[1];q.figs.push(fg)}
 q.al=q.figs;q.mx=q.cx;q.my=q.cy;return q}
const slot=(q,f)=>[q.cx-q.dir*f.r*q.lay.sx,q.cy+(f.k-(q.lay.cols-1)/2)*q.lay.sy];
// ===== 스테이지 =====
function startStage(){
 st=STAGES[Math.min(save.stage,STAGES.length-1)];bg=mkScene(W,H,st.d,save.stage+3);bctx.clearRect(0,0,W,H);mode='roll';rd={idx:0,vals:[]};rdLog=[];
 bench=[];grid=Array(9).fill(null);rollsLeft=st.r;phase='prep';sel=-1;parts=[];projs=[];seq=null;banner=null;result=null;squads=[];
 enemyP=st.e.map(([c,l,f,n])=>mkSquad('e',f,n,st.lv,null,c,l));
 resetReels();lastLog='굴리기 버튼으로 주사위를 한 개씩 돌려 병력을 모으세요.';renderUI()}
function rebuildPV(){pv=[];grid.forEach((b,i)=>{if(b)pv.push(mkSquad('p',b.f,b.n,lvOf(b.f),b.hero,i%3,Math.floor(i/3)))})}
function pickHero(f,tier){const list=HEROES[f][tier];let r=Math.random()*list.reduce((a,h)=>a+h[1],0);for(const h of list){if((r-=h[1])<0)return h}return list[0]}
function addUnits(f,n){
 for(const b of[...grid.filter(Boolean),...bench]){if(b.hero||b.f!=f||b.n>=MAXN)continue;const add=Math.min(n,MAXN-b.n);b.n+=add;n-=add;if(!n)return}
 while(n>0){const k=Math.min(n,MAXN);bench.push({f,n:k});n-=k}}
// ===== 전투 =====
function fight(){
 if(phase!='prep'||seq||mode!='place')return;ac();
 if(!grid.some(Boolean)){lastLog='최소 1개 부대를 배치하세요.';renderUI();return}
 const mine=[];grid.forEach((b,i)=>{if(b)mine.push(mkSquad('p',b.f,b.n,lvOf(b.f),b.hero,i%3,Math.floor(i/3)))});
 const en=st.e.map(([c,l,f,n])=>mkSquad('e',f,n,st.lv,null,c,l));
 const fm=list=>{const has=(c,l)=>list.some(s=>s.c==c&&s.l==l),ln=l=>list.filter(s=>s.l==l).length;if([0,1,2].every(l=>has(0,l)))return'방진';if([0,1,2].every(c=>has(c,1)))return'종대';if(ln(0)>=2&&ln(2)>=2&&ln(1)<=1)return'학익진';return null};
 forms={p:fm(mine),e:fm(en)};mine.forEach(q=>q.form=forms.p);en.forEach(q=>q.form=forms.e);
 squads=[...mine,...en];heroes=mine.filter(q=>q.hero);projs=[];phase='battle';btime=0;result=null;
 banner={t:0,txt:'전투 개시!',sub:`${forms.p?'아군 '+forms.p:''}${forms.p&&forms.e?' · ':''}${forms.e?'적군 '+forms.e:''}`};sfx('horn');setTimeout(()=>sfx('drum'),400);shk=6;renderUI()}
function buildHash(){for(const s of['p','e'])for(const c of HS[s])c.length=0;
 for(const q of squads)for(const f of q.figs){if(f.dead||f.gone)continue;HS[q.side][clamp(f.y/12|0,0,HR-1)*HC+clamp(f.x/12|0,0,HC-1)].push(f)}}
function near(s,x,y,R){let best=null,bd=R*R;const x0=Math.max(0,(x-R)/12|0),x1=Math.min(HC-1,(x+R)/12|0),y0=Math.max(0,(y-R)/12|0),y1=Math.min(HR-1,(y+R)/12|0);
 for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)for(const f of HS[s][yy*HC+xx]){if(f.dead||f.gone)continue;const d=(f.x-x)**2+(f.y-y)**2;if(d<bd){bd=d;best=f}}return best}
function dmgFrom(a,v,base){
 const A=a.q,V=v.q;let m=base;
 if(BEATS[A.f]==V.f)m*=1.5;if(BEATS[V.f]==A.f)m*=.7;
 if(A.form=='종대'&&A.l==1)m*=1.2;if(V.form=='방진'&&V.c==0)m*=.8;
 const ax=a.x-v.x;let rear=false;if(v.face*((a.x-v.x)+(a.y-v.y))<-1){m*=A.form=='학익진'?1.7:1.4;rear=true}else if(Math.abs(a.y-v.y)>Math.abs(ax)*1.5)m*=1.2;
 if(rear&&V.mdp)V.morale-=.35;
 for(const h of squads){if(!h.hero||h.rout)continue;const hf=h.figs[0];if(hf.dead)continue;const H_=h.hero;
  if(h.side==A.side&&H_.sk=='buff'&&h.f==A.f&&(hf.x-a.x)**2+(hf.y-a.y)**2<8100)m*=1+H_.val;
  if(h.side==V.side&&H_.sk=='guard'&&(hf.x-v.x)**2+(hf.y-v.y)**2<8100)m*=1-H_.val}
 if(A.hero){const h=A.hero;if(h.sk=='first'&&a.first)m*=h.val;if(h.sk=='rage')m*=1+h.val*(1-a.hp/a.max)}
 if(a.chg){curTag='CRASH!';m*=2.2;a.chg=false;v.kx+=a.face*70;sfx('clash');shk=Math.max(shk,2);for(let i=0;i<5;i++)parts.push({x:v.x,y:v.y,vx:rnd(-40,40),vy:rnd(-40,-5),g:60,life:.4,max:.4,col:'#d8c8a0',sz:2})}
 if(!curTag&&m/base>=2.2)curTag='CRITICAL!';a.first=false;return m}
function hurt(v,d,a){
 if(v.dead)return;v.hp-=d;v.flash=.08;
 for(let i=0;i<2;i++)parts.push({x:v.x,y:v.y-5,vx:rnd(-30,30)+(a?a.face*20:0),vy:rnd(-40,-10),g:150,life:.35,max:.35,col:'#b01818',sz:1});
 const tag=curTag;curTag='';if(tag){parts.push({txt:tag,x:v.x,y:v.y,oy:-34,vy:-22,life:.9,max:.9,col:tag=='CRASH!'?'#ffb030':'#ff5030',size:10});shk=Math.max(shk,tag=='CRASH!'?4:2);for(let i=0;i<8;i++)parts.push({x:v.x,y:v.y,oy:-12,vx:rnd(-90,90),vy:rnd(-110,-30),g:200,life:.3,max:.3,col:'#ffe060',sz:2});parts.push({ring:1,x:v.x,y:v.y,oy:-8,r:2,dr:80,life:.25,max:.25,col:'#fff'})}
 if(tag||v.q.hero||d>40)parts.push({txt:'-'+Math.round(d),x:v.x,y:v.y,oy:-22,vy:-26,life:.8,max:.8,col:v.q.hero?'#ff6060':'#fff',size:v.q.hero||tag?9:7});
 if(v.hp<=0){v.dead=true;sfx('die');const q=v.q;q.morale-=q.mdp;
  const sp=P(v.x,v.y);stamp(bctx,q,sp[0],sp[1],rnd(1.2,1.9)*(Math.random()<.5?-1:1),.9);
  bctx.fillStyle='#7a1010';bctx.globalAlpha=.7;for(let i=0;i<5;i++)bctx.fillRect(sp[0]+rnd(-6,6),sp[1]+rnd(-3,3),2,1);bctx.globalAlpha=1}}
function fire(f,tg){
 const q=f.q,arc=q.f==6,tx=tg.x+rnd(-9,9)+(tg.mv?tg.q.dir*-5:0),ty=tg.y+rnd(-7,7),dist=Math.hypot(tx-f.x,ty-f.y);
 projs.push({x0:f.x,y0:f.y-6,x1:tx,y1:ty,t:0,T:Math.max(.15,dist/(arc?150:260)),arc,f,side:q.side});f.face=(tx-f.x)+(ty-f.y)>0?1:-1;f.atkT=.1;f.atkA=.5;sfx('arrow')}
function updProj(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.t+=dt;if(p.t>=p.T){
  const v=near(p.side=='p'?'e':'p',p.x1,p.y1,6);
  if(v){const q=p.f.q,d=dmgFrom(p.f,v,q.dmg);hurt(v,d,p.f);if(q.hero){for(const o of[near(v.q.side,v.x+8,v.y,12),near(v.q.side,v.x-8,v.y,12)])if(o&&o!==v)hurt(o,d*.6,p.f)}}
  else parts.push({x:p.x1,y:p.y1,vx:0,vy:0,life:3,max:3,col:'#e8e0c0',sz:1,stick:1});
  projs.splice(i,1)}}}
function chooseTg(q){let best=null,bs=1e9;for(const e of squads){if(e.side==q.side||!e.al.length)continue;
  let s=Math.hypot(e.mx-q.mx,e.my-q.my);if(BEATS[q.f]==e.f)s-=70;if(Math.abs(e.my-q.my)<30)s-=25;if(q.f==1&&(e.f==4||e.f==6))s-=90;if(BEATS[e.f]==q.f)s+=50;
  if(s<bs){bs=s;best=e}}return best}
function updSquad(q,dt){
 q.al=q.figs.filter(f=>!f.dead&&!f.gone);if(!q.al.length)return;let mx=0,my=0;for(const f of q.al){mx+=f.x;my+=f.y}q.mx=mx/q.al.length;q.my=my/q.al.length;
 const t=TYPES[q.f];
 if(!q.rout&&!q.hero&&q.morale<28){q.rout=true;parts.push({txt:'궤주!',x:q.mx,y:q.my,oy:-30,vy:-20,life:1.2,max:1.2,col:'#ffd040',size:10});
  for(const o of squads)if(o.side==q.side&&o!==q&&!o.hero&&Math.hypot(o.mx-q.mx,o.my-q.my)<110)o.morale-=14}
 if(q.rout)return;
 if(q.hero&&q.hero.sk=='aoe'){q.aoeT-=dt;const hf=q.figs[0];if(q.aoeT<=0&&!hf.dead&&q.tg){q.aoeT=5;sfx('boom');shk=12;
   parts.push({ring:1,x:hf.x,y:hf.y,r:6,dr:140,life:.5,max:.5,col:'#ffd040'},{ring:1,x:hf.x,y:hf.y,r:2,dr:90,life:.6,max:.6,col:'#fff'});
   for(const e of squads){if(e.side==q.side)continue;for(const f of e.figs){if(f.dead||f.gone)continue;if((f.x-hf.x)**2+(f.y-hf.y)**2<4900){hurt(f,q.dmg*q.hero.val*2.5,hf);f.kx+=(f.x-hf.x)*3;f.ky+=(f.y-hf.y)*3}}}}}
 q.tgT-=dt;if(q.tgT<=0||!q.tg||!q.tg.al.length){q.tg=chooseTg(q);q.tgT=.6;if(q.tg&&q.f==1&&q.cavPh==0){const t_=q.tg;q.wp={x:t_.mx+t_.dir*32,y:clamp(t_.my<156?t_.my-44:t_.my+44,98,H-10)}}}
 let eng=0;for(const f of q.al)if(f.tg&&!f.tg.dead&&Math.hypot(f.tg.x-f.x,f.tg.y-f.y)<(t.reach||t.range)*1.4)eng++;q.eng=eng/q.al.length;
 if(q.eng>.25){q.cx+=(q.mx-q.cx)*.12;q.cy+=(q.my-q.cy)*.12;return}
 const tg=q.tg;if(!tg)return;
 let gx=tg.mx,gy=tg.my,stop=10,spd=q.sp;
 if(q.f==1){const dT=Math.hypot(tg.mx-q.cx,tg.my-q.cy);
  if(q.cavPh==0&&q.wp){if(dT<62||Math.hypot(q.wp.x-q.cx,q.wp.y-q.cy)<16)q.cavPh=1;else{gx=q.wp.x;gy=q.wp.y;spd*=1.25}}
  if(q.cavPh==1&&dT<95&&!q.charge){q.charge=1;sfx('charge');for(const f of q.al)f.chg=true}
  if(q.charge)spd*=2.1}
 else if(t.range){stop=t.range*.8;if(near(q.side=='p'?'e':'p',q.cx,q.cy,32)){gx=q.cx-q.dir*36;gy=q.cy;stop=0;spd*=.9}}
 const dx=gx-q.cx,dy=gy-q.cy,d=Math.hypot(dx,dy);if(d>stop){q.cx+=dx/d*spd*dt;q.cy+=dy/d*spd*dt}
 q.cx=clamp(q.cx,16,W-16);q.cy=clamp(q.cy,98,H-10)}
function updFig(f,dt){
 if(f.dead||f.gone)return;const q=f.q,t=TYPES[q.f];f.mv=false;
 if(f.kx||f.ky){f.x+=f.kx*dt;f.y+=f.ky*dt;f.kx*=.88;f.ky*=.88;if(Math.abs(f.kx)<1)f.kx=0;if(Math.abs(f.ky)<1)f.ky=0}
 f.cd-=dt;f.flash-=dt;f.atkT-=dt;f.atkA-=dt;
 const mv=(px,py,sp,stop)=>{const dx=px-f.x,dy=py-f.y,d=Math.hypot(dx,dy);if(d>stop){const k=Math.min(sp*dt,d-stop)/d;f.x+=dx*k;f.y+=dy*k;f.mv=true;if(Math.abs(dx+dy)>.4)f.face=(dx+dy)>0?1:-1}return d};
 if(q.rout){mv(f.x-q.dir*60,f.y,t.sp*1.6,0);if(f.x<10||f.x>W-10)f.gone=true;return}
 f.rt-=dt;if(f.rt<=0){f.rt=.2+Math.random()*.2;f.tg=near(q.side=='p'?'e':'p',f.x,f.y,t.mel?(f.chg?70:38):t.range)}
 if(f.tg&&(f.tg.dead||f.tg.gone))f.tg=null;
 const tg=f.tg,spd=t.sp*(f.chg?2.1:1);
 if(tg&&t.mel){const d=Math.hypot(tg.x-f.x,tg.y-f.y),reach=t.reach+(q.hero?4:0);
  if(d>reach)mv(tg.x,tg.y,spd*1.15,reach*.8);
  else{f.face=(tg.x-f.x)+(tg.y-f.y)>0?1:-1;if(f.cd<=0){f.cd=t.iv*rnd(.9,1.15);f.atkT=.14;f.atkA=.42;const dm=dmgFrom(f,tg,q.dmg);hurt(tg,dm,f);sfx(Math.random()<.2?'clash':'hit');
    if(q.hero){let n=0;for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o===tg||o.dead||o.gone)continue;if(n<5&&(o.x-tg.x)**2+(o.y-tg.y)**2<324){hurt(o,dm*.7,f);n++}}}
     if(q.hero.sk=='pierce'){for(const e of squads){if(e.side==q.side)continue;for(const o of e.figs){if(o.dead||o.gone||o===tg)continue;if(Math.abs(o.y-tg.y)<9&&(o.x-f.x)*f.face>0&&(o.x-f.x)*f.face<46){hurt(o,dm*.8,f);o.kx+=f.face*40}}}}}}}}
 else if(tg&&t.range&&Math.hypot(tg.x-f.x,tg.y-f.y)<=t.range){f.face=(tg.x-f.x)+(tg.y-f.y)>0?1:-1;if(f.cd<=0){f.cd=t.iv*rnd(.9,1.2);fire(f,tg)}}
 else{const s=slot(q,f);mv(s[0],s[1],t.sp*1.3,1.2)}
 if(f.chg&&f.mv&&(f.dust-=dt)<=0){f.dust=.07;parts.push({x:f.x-f.face*4,y:f.y,vx:-f.face*10,vy:rnd(-12,-4),g:0,life:.45,max:.45,col:'#c8b890',sz:2})}
 if(f.chg&&!q.charge)f.chg=false}
function separate(){for(const s of['p','e'])for(let i=0;i<HS[s].length;i++){const c=HS[s][i];if(c.length<2)continue;
  for(const a of c)for(const b of c){if(a===b)continue;const dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;if(d2<20&&d2>.01){const d=Math.sqrt(d2),p=(4.5-d)*.25;a.x+=dx/d*p;a.y+=dy/d*p}}}}
function step(dt){
 btime+=dt;buildHash();
 for(const q of squads)updSquad(q,dt);
 for(const q of squads)for(const f of q.figs)updFig(f,dt);
 separate();updProj(dt);
 if(!result){const live=s=>squads.some(q=>q.side==s&&q.figs.some(f=>!f.dead&&!f.gone));
  const P=live('p'),E=live('e');
  if(!P||!E||btime>150){let win=!E;if(P&&E){const r=s=>squads.filter(q=>q.side==s).reduce((a,q)=>a+q.figs.reduce((b,f)=>b+(f.dead||f.gone?0:f.hp),0)/q.hpMax,0);win=r('p')>r('e')}
   result={win,t:0};banner={t:0,txt:win?'승리!':'패배…',sub:'',big:1};sfx(win?'win':'lose')}}
 else{result.t+=dt;if(result.t>2.2&&phase=='battle'){phase='end';endBattle(result.win)}}}
// ===== 스프라이트 도장(시체) =====
const TEAM={p:'#4a7ee0',e:'#d84a4a',h:'#f0c040'};
const SP={};
function stamp(g,q,x,y,rot,al){const S=SP[q.f],k=q.hero?1.5:1,fr=S.a.idle[0];g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=al;
 g.drawImage(S.v[q.side=='p'?'p':'e'],fr[0],fr[1],fr[2],fr[3],-fr[4]*k,-fr[5]*k*.6,fr[2]*k,fr[3]*k);g.restore()}
// ===== 주사위 릴 =====
let mode='roll',rd={idx:0,vals:[]},rdLog=[];
const VM=12;
const reels=[0,1,2].map(i=>({i,pos:0,val:0,sp:null,seed:i*7+3,ov:{},glow:0,spd:0}));
const symAt=(r,c)=>{if(r.ov[c]!=null)return r.ov[c];let h=Math.imul(c+r.seed*131,2654435761)>>>0;h=(h^(h>>>15))>>>0;h=Math.imul(h,2246822519)>>>0;h=(h^(h>>>13))>>>0;return 1+h%6};
function resetReels(){for(const r of reels){r.sp=null;r.val=0;r.ov={};r.glow=0;r.pos=0}}
function roll(){
 if(phase!='prep'||mode!='roll'||seq||rollsLeft<=0||reels.some(r=>r.sp))return;ac();
 const i=rd.idx,v=1+Math.floor(Math.random()*6),r=reels[i],d=st.d;
 if(i==0){rdLog=[];for(const x of reels){x.val=0;x.ov={}}}
 let tA=.9,tB=1.1,pw=3,reach=false,mv=0;
 if(d==2&&i==1){reach=true;mv=rd.vals[0];tA=1.1;tB=2.3;pw=4;banner={t:0,txt:'찬스!',sub:'같은 눈이면 영웅!'}}
 else if(d==3&&i==2&&rd.vals[0]==rd.vals[1]){reach=true;mv=rd.vals[0];tA=1.3;tB=3.4;pw=4;banner={t:0,txt:'리치!',sub:'같은 눈이 나오면 영웅!'};sfx('boom')}
 r.ov={};r.sp={t:0,p0:r.pos,tA,tB,pw,v,reach,mv,pA:null,D:0,lastF:Math.floor(r.pos),hb:0};
 sfx('rattle')}
function updReels(dt){for(const r of reels){const s=r.sp;if(!s){r.glow=Math.max(0,r.glow-dt);continue}
 s.t+=dt;let pos,sp;
 if(s.t<s.tA){pos=s.p0+VM*s.t;sp=VM}else{
  if(s.pA===null){s.pA=s.p0+VM*s.tA;s.D=Math.round(s.pA+VM*s.tB/s.pw)-s.pA;s.Tn=s.pA+s.D;r.ov[s.Tn]=s.v;if(s.reach&&s.v!=s.mv)r.ov[s.Tn-1]=s.mv}
  const u=Math.min(1,(s.t-s.tA)/s.tB);pos=s.pA+s.D*(1-Math.pow(1-u,s.pw));sp=s.D*s.pw*Math.pow(1-u,s.pw-1)/s.tB;
  if(u>=1){r.pos=s.Tn;r.sp=null;r.spd=0;onStop(r.i,s.v);continue}}
 r.pos=pos;r.spd=sp;const f=Math.floor(pos);if(f!=s.lastF){s.lastF=f;sfx('tick',sp)}
 if(s.reach&&s.t-s.hb>.5){s.hb=s.t;sfx('drum')}}}
function onStop(i,v){const r=reels[i];r.val=v;r.glow=1;rd.vals.push(v);sfx('thud');sfx('reveal');shk=Math.max(shk,4);
 save.xp[v]++;addUnits(v,v);persist();rdLog.push(`${TYPES[v].n} ${v}기 합류`);lastLog=rdLog.join('\n');
 rd.idx++;if(rd.idx>=st.d)endRound()}
function endRound(){const cnt={};rd.vals.forEach(v=>cnt[v]=(cnt[v]||0)+1);const q=[];
 for(const v in cnt)if(cnt[v]>=2){const tier=cnt[v]>=3?'S':'A',h=pickHero(+v,tier);bench.push({f:+v,n:1,hero:{name:h[0],w:h[1],sk:h[2],val:h[3],desc:h[4],tier}});
  q.push({f:+v,tier,h,tr:cnt[v]>=3});rdLog.push(`${tier=='S'?'트리플':'페어'}! ${tier}급 영웅 ${h[0]}`)}
 lastLog=rdLog.join('\n');persist();
 if(q.length){seq={phase:'hype',pt:0,queue:q};sfx('boom');shk=14;reels.forEach(r=>{if(cnt[r.val]>=2)r.glow=3})}else afterRound()}
function afterRound(){rollsLeft--;rd={idx:0,vals:[]};if(rollsLeft<=0)goPlace()}
function goPlace(){if(mode=='place')return;mode='place';sel=-1;banner={t:0,txt:'진형 배치!',sub:'병력을 고른 뒤 칸을 눌러 배치하세요'};sfx('horn');lastLog='아래 대기 부대를 고르고 왼쪽 칸에 배치하세요.'}
function updSeq(dt){const s=seq;s.pt+=dt;
 if(s.phase=='hype'&&s.pt>1.1){s.phase='hero';s.pt=0;s.cur=s.queue.shift();sfx('fanfare');shk=10}
 else if(s.phase=='hero'&&s.pt>(s.cur.tr?3:2.3)){if(s.queue.length){s.cur=s.queue.shift();s.pt=0;sfx('fanfare')}else{seq=null;afterRound()}}}
function autoPlace(){
 for(let i=0;i<9;i++)if(grid[i]){bench.push(grid[i]);grid[i]=null}
 const score=b=>(b.hero?100:0)+b.n/b.f*10;bench.sort((a,b)=>score(b)-score(a));
 const take=pred=>{const k=bench.findIndex(pred);return k<0?null:bench.splice(k,1)[0]};
 for(let l=0;l<3;l++){const ef=st.e.filter(s=>s[1]==l).sort((a,b)=>a[0]-b[0])[0],want=ef?Object.keys(BEATS).find(k=>BEATS[k]==ef[2]):null;
  const b=want&&take(x=>x.f==+want&&TYPES[x.f].mel)||take(x=>TYPES[x.f].mel)||take(()=>true);if(b)grid[l*3]=b}
 for(let l=0;l<3;l++){const b=take(x=>x.f==4)||take(()=>true);if(b)grid[l*3+1]=b}
 for(let l=0;l<3;l++){const b=take(x=>x.f==6)||take(()=>true);if(b)grid[l*3+2]=b}
 renderUI()}
function endBattle(win){
 const reward=win?30+10*save.stage:10;save.gold+=reward;
 if(win){const last=save.stage>=STAGES.length-1;if(!last)save.stage++;persist();
  openModal(['VICTORY!',st.n+' 클리어','금 +'+reward,STAGES[save.stage].d>st.d?'주사위 '+STAGES[save.stage].d+'개 해금!':'',last?'모든 스테이지 클리어!':''],'다음 스테이지',startStage,'win')}
 else{persist();openModal(['DEFEAT','금 +'+reward,'배치와 상성을 바꿔 재도전하세요.','병력은 새로 굴립니다.'],'재도전',startStage,'lose')}}
