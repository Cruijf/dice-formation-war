// ---------- 도움말(체험형) + 첫 공훈 가이드 ----------
const HP_W=340,HP_H=440;
const HP_MENU=[['주사위 굴리기','눈의 수 = 병사 수, 눈마다 병종이 달라요'],['영웅 뽑기','같은 눈이 나오면? 페어·트리플 체험'],['병종 상성','눌러서 강한 상대·약한 상대 확인'],['진형','진형마다 다른 배치와 효과'],['공훈 상점','가상 공훈으로 직접 사 보기']];
const HP_NT={1:'우회 돌격으로 후열 궁병을 노림',2:'느리지만 두꺼운 방어, 전열 버팀',3:'균형 잡힌 근접 전열',4:'직선 사격, 창병 방패에 막힘',5:'긴 창으로 기병을 저지, 방어 높음',6:'곡사로 후열 지원, 방어 없음'};
function helpOpen(){ui.lobby=null;ui.help={t:0,pg:-1,d:{}};sfx('pop')}
function helpClose(){if(seq&&seq.hp)seq=null;ui.help=null;ui.lobby={t:0};sfx('pop')}
function hpGlow(x,y,s,kind,t,i){const q=s/2;ctx.save();const pu=.5+.5*Math.sin(t*7);
 if(kind=='tri'){const gr=ctx.createLinearGradient(x-q,y-q,x+q,y+q);for(let k=0;k<=6;k++)gr.addColorStop(k/6,'hsl('+Math.round((k*60+t*320)%360)+',100%,62%)');ctx.shadowColor='hsl('+Math.round((t*320)%360)+',100%,60%)';ctx.shadowBlur=16;ctx.strokeStyle=gr;ctx.lineWidth=4;ctx.strokeRect(x-q-3,y-q-3,s+6,s+6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.fillStyle='hsla('+Math.round((t*200+i*80)%360)+',100%,60%,'+(.14+.1*pu).toFixed(2)+')';ctx.fillRect(x-q,y-q,s,s);
  for(let k=0;k<7;k++){const a=t*2.2+k*.9+i,rr=q*1.18+Math.sin(t*5+k)*3,sx=x+Math.cos(a)*rr,sy=y+Math.sin(a)*rr,tw=.5+.5*Math.sin(t*10+k*2);ctx.fillStyle='hsla('+Math.round((k*50+t*300)%360)+',100%,75%,'+tw.toFixed(2)+')';ctx.fillRect(Math.round(sx)-1,Math.round(sy)-3,2,6);ctx.fillRect(Math.round(sx)-3,Math.round(sy)-1,6,2)}}
 else{ctx.shadowColor='#fff';ctx.shadowBlur=12+8*pu;ctx.strokeStyle='rgba(255,255,255,'+(.75+.25*pu).toFixed(2)+')';ctx.lineWidth=3;ctx.strokeRect(x-q-3,y-q-3,s+6,s+6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,'+(.1+.1*pu).toFixed(2)+')';ctx.fillRect(x-q,y-q,s,s)}
 ctx.restore()}
function hpHero(f,name,cx,by,z,a){const S=heroSprite(f,name),fr=S.a.idle[0];ctx.save();ctx.globalAlpha=a;ctx.imageSmoothingEnabled=false;ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],Math.round(cx-fr[4]*z),Math.round(by-fr[5]*z),fr[2]*z,fr[3]*z);ctx.restore()}
function hpLines(s,w){return wrapK(s,w)}
function hpInit(D,d){D.d=d||1;D.v=[];D.r=[];D.st='idle';D.rr=2;D.sel=[];D.army=[];D.msg='';D.hero=0}
function hpRoll(D,ix){ix.forEach((i,k)=>{D.v[i]=1+Math.floor(Math.random()*6);D.r[i]=.55+k*.3});D.st='rolling';sfx('roll')}
function hpRolled(D){if(D.d>=2&&D.rr>0){D.st='hold';D.sel=[];const c={};for(let i=0;i<D.d;i++)c[D.v[i]]=(c[D.v[i]]||0)+1;const b=Math.max(...Object.values(c));D.hero=0;D.msg=b>=D.d?(D.d>=3?'트리플':'페어')+' 완성! 이대로 확정하세요.':b>=2?'페어! 다른 눈 주사위를 눌러 다시 굴리세요.':'다시 굴릴 주사위를 눌러 고른 뒤 다시 굴리기, 마음에 들면 확정을 누르세요.'}else hpResolve(D)}
function hpResolve(D){D.st='done';D.sel=[];const c={};for(let i=0;i<D.d;i++)c[D.v[i]]=(c[D.v[i]]||0)+1;const pv=Object.keys(c).filter(v=>c[v]>=2).map(Number);D.army=D.army||[];
 if(pv.length){for(const v of pv)D.army.push({v,h:1});D.hero=1;const v=pv[0];D.msg=(c[v]>=3?'트리플! S급':'페어! A급')+' '+TYPES[v].n+' 영웅이 합류해요. 남은 주사위의 병사는 나오지 않아요. (영웅 뽑기 메뉴에서 연출을 볼 수 있어요)'}
 else{D.hero=0;for(let i=0;i<D.d;i++)D.army.push({v:D.v[i]});D.msg=D.d==1?TYPES[D.v[0]].n+' '+D.v[0]+'기 합류':'각 눈의 병종 부대가 합류해요.'}
 while(D.army.length>6)D.army.shift();sfx('reveal')}

function drawHelp(dt){const H=ui.help;if(!H)return;H.t+=dt;const T=H.t,D=H.d;
 const S=Math.min(VW/HP_W,VH/HP_H)*(PORT?.98:.96),oy=VH/2;
 ctx.fillStyle='#0e0906';ctx.fillRect(0,0,VW,VH);hit(0,0,VW,VH,()=>true,'hpbg');
 ctx.save();ctx.translate(CX,oy);ctx.scale(S,S);ctx.translate(-HP_W/2,-HP_H/2);
 const hp_=(x,y,w,h,fn,id)=>hit(CX+(x-HP_W/2)*S,oy+(y-HP_H/2)*S,w*S,h*S,fn,id);
 const B=(x,y,w,h,lab,c1,c2,c3,fn,id,sc,on)=>{on=on!==false;sc=sc||1;bev(ctx,x,y,w,h,on?c1:'#4d3a34',on?c2:'#665048',on?c3:'#2e221e','#180c08');tx(lab,x+w/2,y+Math.round(h/2)-4*sc-(sc>1?1:0),on?'#fff4d8':'#a89088','center',sc);hp_(x,y,w,h,()=>{if(on)fn();return true},id)};
 const pg=H.pg;
 tx(pg<0?'도움말':HP_MENU[pg][0],HP_W/2,10,'#ffd040','center',2);
 if(pg<0){
  tx('직접 눌러 보면서 익혀 보세요',HP_W/2,40,'#cdb98f','center',1,0);
  HP_MENU.forEach((m,i)=>{const y=62+i*60;bev(ctx,10,y,HP_W-20,52,['#2c7a38','#8a2a38','#2a5a7a','#6a4a8a','#7a4a2a'][i],['#58c868','#c85868','#5a98c0','#9a78c0','#b07a4e'][i],'#2a180c','#100804');
   tx(String(i+1)+'. '+m[0],HP_W/2,y+10,'#fff4d8','center',1);tx(m[1],HP_W/2,y+30,'#ffe8b0','center',1,0);hp_(10,y,HP_W-20,52,()=>{H.pg=i;H.d={};H.t=0;sfx('pop');return true},'hpm'+i)});
  B(HP_W/2-60,HP_H-50,120,32,'닫기','#5a4a40','#8a7a70','#2a1e18',helpClose,'hpclose',1)}
 else{
  B(8,6,52,22,'◀ 목록','#5a4a40','#8a7a70','#2a1e18',()=>{H.pg=-1;H.d={};sfx('pop')},'hpback',1);
  if(pg==0){ // 주사위 굴리기 (실제 인터페이스와 동일: 개수 선택→굴리기→눌러 고르기→다시 굴리기/확정)
   if(D.d==null)hpInit(D);
   const n=D.d,spin=D.r.some(x=>x>0);
   for(let i=0;i<3;i++)if(D.r[i]>0){D.r[i]-=dt;if(D.r[i]<=0){D.r[i]=0;sfx('pop');if(!D.r.some(x=>x>0))hpRolled(D)}}
   tx('주사위 개수',14,44,'#cdb98f','left',1,0);
   for(let k=1;k<=3;k++)B(96+(k-1)*70,36,64,22,k+'개',k==n?'#2c7a38':'#3a4a58',k==n?'#58c868':'#5a7088',k==n?'#14481e':'#1a2a38',()=>{if(spin)return;D.d=k;D.v=[];D.r=[];D.sel=[];D.st='idle';D.msg='';sfx('pop')},'hpn'+k,1);
   const by=68;ctx.fillStyle='#2e6a44';ctx.fillRect(14,by,HP_W-28,96);ctx.strokeStyle='#14301e';ctx.lineWidth=2;ctx.strokeRect(14,by,HP_W-28,96);
   for(let i=0;i<n;i++){const x=HP_W/2+(i-(n-1)/2)*76,y=by+46,r=D.r[i]>0,fv=r?1+Math.floor(T*13+i*2)%6:D.v[i],sl=D.st=='hold'&&D.sel[i];
    if(sl){ctx.fillStyle='rgba(255,208,64,.28)';ctx.fillRect(x-32,y-34,64,68);ctx.strokeStyle='#ffd040';ctx.lineWidth=2;ctx.strokeRect(x-32,y-34,64,68)}
    if(fv)ctx.drawImage(dieTex(fv,52),Math.round(x-26),Math.round(y-26+(r?-Math.abs(Math.sin(T*16+i))*8:0)));else tx('?',x,y-8,'#4c8a60','center',3,0);
    if(sl)tx('다시 굴림',x,by+80,'#ffd040','center',1,0);
    if(D.st=='hold')hp_(x-32,y-34,64,68,()=>{if(spin)return true;D.sel[i]=!D.sel[i];sfx('tick',6);return true},'hpd'+i)}
   if(D.st=='hold'){const ok=D.sel.some(Boolean)&&D.rr>0;
    B(14,172,170,32,'다시 굴리기 ('+D.rr+')','#b87a18','#e8b048','#684408',()=>{const ix=[0,1,2].slice(0,n).filter(i=>D.sel[i]);if(!ix.length||D.rr<=0)return;D.rr--;D.sel=[];hpRoll(D,ix)},'hprr',1,ok&&!spin);
    B(196,172,130,32,'확정 ✓','#2f9a44','#6ae07c','#0e4a1a',()=>{hpResolve(D)},'hpok',1,!spin)}
   else B(HP_W/2-80,172,160,32,spin?'굴리는 중...':D.st=='done'?'다음 굴림':'주사위 굴리기','#b83828','#e86854','#681c14',()=>{D.sel=[];hpRoll(D,[0,1,2].slice(0,n))},'hproll',1,!spin);
   if(D.msg)hpLines(D.msg,HP_W-28).forEach((l,i)=>tx(l,14,214+i*13,D.st=='done'&&D.hero?'#ffd040':'#9af0a0','left',1,0));
   tx('내 병력',14,252,'#cdb98f','left',1,0);B(HP_W-86,246,72,18,'처음부터','#5a4a40','#8a7a70','#2a1e18',()=>{if(spin)return;hpInit(D,D.d);sfx('pop')},'hpreset',1);
   (D.army||[]).forEach((a,i)=>{const x=14+i*52,v=a.v,ic=ICON[v];bev(ctx,x,270,48,52,a.h?'#5a4418':'#3a2c24',a.h?'#b08828':'#5a4638','#1a100a','#100804');const k=Math.min(2,Math.floor(26/ic.height)||1);ctx.drawImage(ic,x+4,274+Math.round((26-ic.height*k)/2),ic.width*k,ic.height*k);tx(a.h?'영웅':'x'+v,x+30,276,a.h?'#ffd040':'#f8e688','left',1,0);tx(TYPES[v].n,x+24,304,'#fff','center',1,0)});
   if(!(D.army||[]).length)tx('주사위를 굴려 병력을 모아 보세요',HP_W/2,296,'#8a7a62','center',1,0);
   hpLines('눈의 수 = 병사 수, 눈 1=기병·2=극병·3=검병·4=연노병·5=창병·6=궁병. 주사위가 2개 이상이면 굴린 뒤 마음에 안 드는 주사위를 눌러 고르고 다시 굴릴 수 있어요(횟수 제한). 같은 눈이 2개 이상이면 병사 대신 영웅만 합류해요. 주사위 1개는 다시 굴리기·영웅이 없어요.',HP_W-28).forEach((l,i)=>tx(l,14,334+i*13,'#f0e8c8','left',1,0))}
  else if(pg==1){ // 영웅 뽑기 (실제 컷신 재생)
   const mk=n=>()=>{if(seq)return;const v=1+Math.floor(Math.random()*6),pl=heroPool(v,n==3?'S':'A',st);D.n=n;D.v=v;D.t0=T;D.cs=0;D.done=0;D.h=pl&&pl.length?pl[Math.floor(Math.random()*pl.length)]:null;D.rt=.9;sfx('roll')};
   B(14,40,150,28,'페어 체험 (2개)','#2c7a38','#58c868','#14481e',mk(2),'hp2',1);B(176,40,150,28,'트리플 체험 (3개)','#8a2a38','#c85868','#601018',mk(3),'hp3',1);
   ctx.fillStyle='#2e6a44';ctx.fillRect(14,78,HP_W-28,110);ctx.strokeStyle='#14301e';ctx.lineWidth=2;ctx.strokeRect(14,78,HP_W-28,110);
   if(D.n){const n=D.n,el=T-D.t0,rolling=el<D.rt,gap=n==2?90:80,s=56;
    for(let i=0;i<n;i++){const x=HP_W/2+(i-(n-1)/2)*gap,y=133,fv=rolling?1+Math.floor((T*12+i*2))%6:D.v;ctx.drawImage(dieTex(fv,s),Math.round(x-s/2),Math.round(y-s/2+(rolling?-Math.abs(Math.sin(T*16+i))*8:0)));if(!rolling)hpGlow(x,y,s,n==3?'tri':'pair',T,i)}
    if(!rolling&&D.h&&!D.cs&&!D.done&&el>D.rt+.5){D.cs=1;const c={f:D.v,tier:n==3?'S':'A',h:D.h,tr:n==3};try{csPrewarm(c)}catch(_){}seq={phase:'hype',pt:0,queue:[c],hp:1};sfx('boom');shk=10}
    if(D.cs&&!seq){D.cs=0;D.done=1;D.t0=T-D.rt-.5}
    if(rolling||D.cs)tx(D.cs?'컷신 재생 중... (탭하면 넘겨요)':'굴리는 중...',HP_W/2,200,'#ffe0a0','center',1);
    else if(D.done&&D.h){const a=Math.min(1,(T-D.t0-D.rt)/.5+1),cx=HP_W/2,by=312;
     ctx.save();ctx.globalAlpha=a;tx((n==3?'트리플! S급':'페어! A급')+' 영웅 등장!',cx,198,n==3?'#ff9a60':'#ffd040','center',2);ctx.restore();
     hpHero(D.v,D.h[0],cx,by,2,a);ctx.save();ctx.globalAlpha=a;tx(D.h[0],cx,by+8,'#fff8c0','center',2);tx(D.h[4]||'',cx,by+30,'#ffe8a0','center',1,0);ctx.restore()}}
   else tx('아래 버튼을 눌러 보세요',HP_W/2,128,'#4c8a60','center',1,0);
   hpLines('같은 눈이 2개면 페어(A급), 3개면 트리플(S급) 영웅이 나와요. 실제 게임과 같은 컷신이 나오고, 페어는 후보 영웅들이 애원하는 룰렛으로 정해져요. 영웅은 병사 대신 합류하며 병사보다 훨씬 강해요. 영웅을 얻을 수 없으면 병사 부대로 합류해요.',HP_W-28).forEach((l,i)=>tx(l,14,370+i*13,'#f0e8c8','left',1,0))}
  else if(pg==2){ // 상성
   const sel=D.sel||0,win=sel?BEATS[sel]:0,lose=sel?LOSERS(sel):[],nm=a=>a.map(k=>TYPES[k].n).join('·')||'없음';
   for(let f=1;f<=6;f++){const x=8+((f-1)%3)*110,y=40+(((f-1)/3)|0)*72,on=sel==f,col=on?'#ffd040':f==win?'#58c868':lose.includes(f)?'#e05848':'#5a4638';
    bev(ctx,x,y,104,64,'#3a2c24','#5a4638',col,'#100804');ctx.strokeStyle=col;ctx.lineWidth=on||f==win||lose.includes(f)?3:1;ctx.strokeRect(x+1,y+1,102,62);
    const ic=ICON[f],k=Math.min(3,Math.floor(34/ic.height)||1);ctx.drawImage(ic,x+8,y+6+Math.round((34-ic.height*k)/2),ic.width*k,ic.height*k);tx(f+'기',x+66,y+8,'#f8e688','center',1);tx(TYPES[f].n,x+52,y+44,'#fff','center',1);
    if(sel&&f==win)tx('약점',x+88,y+8,'#9af0a0','center',1,0);if(sel&&lose.includes(f))tx('천적',x+88,y+8,'#ff9a90','center',1,0);hp_(x,y,104,64,()=>{D.sel=f;sfx('pop');return true},'hps'+f)}
   if(sel){tx(sel+'기 '+TYPES[sel].n,HP_W/2,190,'#ffd040','center',2);tx(HP_NT[sel],HP_W/2,214,'#d8c8a8','center',1,0);
    tx('강한 상대: '+nm([win])+'  (내 피해 +50%)',HP_W/2,240,'#9af0a0','center',1);tx('약한 상대: '+nm(lose)+'  (내 피해 -30%)',HP_W/2,260,'#ff9a90','center',1)}
   else tx('병종을 눌러 보세요',HP_W/2,200,'#cdb98f','center',1);
   hpLines('창병은 기병, 기병은 궁병, 궁병은 검병, 검병은 창병을 잡아요. 극병도 검병을, 연노병은 극병을 잡아요. 적 병종을 보고 이기는 병종을 앞에 세우세요. 상성이 유리하면 피해 +50%, 불리하면 -30%예요.',HP_W-28).forEach((l,i)=>tx(l,14,288+i*13,'#f0e8c8','left',1,0))}
  else if(pg==3){ // 진형
   const names=Object.keys(FORMS),sel=D.sel==null?0:D.sel;
   names.forEach((n,i)=>{const x=8+(i%4)*84,y=40+((i/4)|0)*32,on=sel==i;B(x,y,80,28,n,on?'#855836':'#3a4a58',on?'#d4a474':'#5a7088',on?'#3b2414':'#1a2a38',()=>{D.sel=i},'hpf'+i,1)});
   const n=names[sel],F=FORMS[n],gx=30,gy=124;ctx.fillStyle='#2a2018';ctx.fillRect(gx-6,gy-6,3*34+10,3*34+10);
   for(let ll=0;ll<3;ll++)for(let cc=0;cc<3;cc++){const occ=F.mini.some(m=>m[0]==cc&&m[1]==ll),rl=occ&&(F.cells.find(z=>z[0]==cc&&z[1]==ll)||[])[2],x=gx+(2-cc)*34,y=gy+ll*34;ctx.fillStyle=occ?(rl=='R'?'#3060c0':rl=='A'?'#c08020':'#c03030'):'#4a3c30';ctx.fillRect(x,y,30,30);if(occ){ctx.fillStyle=rl=='R'?'#90b0ff':rl=='A'?'#ffd080':'#ff9080';ctx.fillRect(x,y,30,4)}}
   tx('적 →',gx+3*34+2,gy+40,'#cdb98f','left',1,0);
   tx(n,214,128,'#ffd040','left',2);tx((FMIN[n]||3)+'부대 이상 필요',214,152,'#cdb98f','left',1,0);hpLines(F.fx,110).slice(0,3).forEach((l,i)=>tx(l,214,172+i*13,'#9af0a0','left',1,0));
   const gd=Object.keys(TAC).filter(k=>TAC[k].good.includes(n)).map(k=>TS[k]).join('·'),bd=Object.keys(TAC).filter(k=>TAC[k].bad.includes(n)).map(k=>TS[k]).join('·');
   tx('강함: '+(gd||'없음'),214,216,'#9af0a0','left',1,0);tx('약함: '+(bd||'없음'),214,232,'#ff9a90','left',1,0);
   tx('붉은 칸=근접  푸른 칸=원거리  주황=아무나',HP_W/2,246,'#cdb98f','center',1,0);
   hpLines('진형은 칸마다 알맞은 병종을 세울 때 효과가 나요. 적의 전술(돌격·사격·창벽·우회·농성)에 따라 강한 진형과 약한 진형이 달라요. 공훈으로 진형을 강화하면 효과가 늘어요.',HP_W-28).forEach((l,i)=>tx(l,14,290+i*13,'#f0e8c8','left',1,0))}
  else if(pg==4){ // 공훈 상점 체험
   if(D.m==null){D.m=7;D.dice=1;D.rn=0;D.up=0;D.msg='';D.sh=0}
   if(D.sh>0)D.sh-=dt;const wob=D.sh>0?Math.sin(T*50)*3:0;
   bev(ctx,HP_W/2-70+wob,36,140,30,'#4a3020','#7a5a3a','#2a180c','#100804');tx('공훈 '+D.m,HP_W/2+wob,43,'#ffd040','center',2);
   const rows=[['주사위 개수',D.dice+' / 3개',D.dice>=3?0:[3,8][D.dice-1],()=>{D.dice++},'hpr0'],['굴리는 횟수',(4+D.rn)+'회',D.rn>=4?0:[4,8,14,22][D.rn],()=>{D.rn++},'hpr1'],['기병 강화',D.up+' / 10 (공·방·체 +'+D.up*10+'%)',D.up>=10?0:1,()=>{D.up++},'hpr2']];
   rows.forEach((r,i)=>{const y=80+i*62,max=r[2]==0,ok=!max&&D.m>=r[2];bev(ctx,10,y,HP_W-20,54,'#d8c5a3','#ecdcb8','#a88c62','#180c08');
    tx(r[0],24,y+10,'#3b2414','left',1);tx(r[1],24,y+30,'#7a4a24','left',1,0);
    bev(ctx,HP_W-110,y+8,92,38,max?'#6a7a4a':ok?'#855836':'#9a8a70',max?'#8a9a6a':ok?'#b07a4e':'#b0a088','#3b2414','#180c08');tx(max?'최대':'구매 '+r[2],HP_W-64,y+22,ok||max?'#fff4d8':'#5a4a38','center',1);
    hp_(HP_W-110,y+8,92,38,()=>{if(max){sfx('tick',2);return true}if(D.m<r[2]){D.sh=.4;D.msg='공훈이 부족해요! 보스를 쓰러뜨리면 얻어요';sfx('tick',2);return true}D.m-=r[2];r[3]();D.msg=r[0]+' 구매 완료!';sfx('reveal');return true},r[4])});
   B(HP_W/2-50,270,100,24,'다시 시작','#5a4a40','#8a7a70','#2a1e18',()=>{H.d={}},'hpreset',1);
   if(D.msg)tx(D.msg,HP_W/2,302,D.msg.indexOf('부족')>=0?'#ff9a90':'#9af0a0','center',1);
   hpLines('공훈은 보스를 쓰러뜨리면 얻어요. 병종 강화와 굴리는 횟수는 패배해도 영구 유지돼요. 주사위 개수와 보물은 새 원정마다 다시 사요. 실제 구매는 원정 준비 화면에서 해요.',HP_W-28).forEach((l,i)=>tx(l,14,332+i*13,'#f0e8c8','left',1,0))}
 }
 ctx.restore()}

// ---------- 첫 공훈 가이드(원정 준비 화면) ----------
window.GD=window.GD||{};
function coachOpen(){if(save.gdM||ui.coach)return;ui.coach={step:0,t:0}}
const CO_STEPS=[['① 공훈 상점','공훈은 보스를 쓰러뜨리면 얻는 영구 재화예요. 주사위를 늘리면 페어·트리플 영웅이 나올 확률이 올라가요.','dice'],['② 병종 강화','강화 한 번에 공격·방어·체력이 함께 +10% 올라요. 한 번 올리면 패배해도 유지돼요.','rows'],['③ 원정 시작','준비가 끝나면 이 버튼으로 출발! 공훈이 모자라면 일단 시작해도 괜찮아요. 로비의 도움말에서 체험도 해 볼 수 있어요.','go']];
function coachScr(r){const ox=(!PORT&&OFF)?Math.floor((CVW-800)/2):0;if(PORT&&REGP)return[REGP.dx+(r[0]-REGP.sx)*REGP.k,REGP.dy+(r[1]-REGP.sy)*REGP.k,r[2]*REGP.k,r[3]*REGP.k];return[r[0]+ox,r[1],r[2],r[3]]}
function coachEnd(){ui.coach=null;save.gdM=1;try{persist()}catch(_){}sfx('pop')}
function coachTap(px,py){const C=ui.coach;if(!C)return;if(px>=VW-78&&px<=VW-6&&py>=6&&py<=32){coachEnd();return}if(C.t<.25)return;C.step++;C.t=0;sfx('tick',6);if(C.step>=CO_STEPS.length)coachEnd();else if(C.step==1)ui.tab='SHOP'}
function drawCoach(dt){const C=ui.coach;if(!C)return;if(!ui.tab||!ui.prep){ui.coach=null;return}C.t+=dt;if(ui.tab!='SHOP')ui.tab='SHOP';
 const st_=CO_STEPS[C.step],r=GD[st_[2]];if(!r)return;const[x,y,w,h]=coachScr(r),pad=4;
 ctx.save();ctx.fillStyle='rgba(6,4,10,.78)';ctx.beginPath();ctx.rect(0,0,VW,VH);ctx.rect(x-pad,y-pad,w+pad*2,h+pad*2);ctx.fill('evenodd');
 ctx.strokeStyle='rgba(255,208,64,'+(.6+.4*Math.sin(C.t*6)).toFixed(2)+')';ctx.lineWidth=3;ctx.strokeRect(x-pad,y-pad,w+pad*2,h+pad*2);
 const bw=Math.min(VW-24,PORT?420:360),lines=wrapK(st_[1],(bw-24)/(PORT?1.6:1.3)),sc=PORT?1.6:1.3,bh=Math.round((34+lines.length*13)*sc),bx=Math.round(VW/2-bw/2);
 let by=y+h+pad+14;if(by+bh>VH-10)by=Math.max(10,y-pad-14-bh);
 bev(ctx,bx,by,bw,bh,'#ffe9b0','#fff6d8','#a8741c','#3b2414');ctx.save();ctx.translate(bx,by);ctx.scale(sc,sc);
 tx(st_[0],10,7,'#8a4a10','left',1,0);lines.forEach((l,i)=>tx(l,10,24+i*13,'#3b2414','left',1,0));tx((C.step+1)+'/'+CO_STEPS.length+'  화면을 눌러 '+(C.step==CO_STEPS.length-1?'끝내기':'다음'),bw/sc-10,bh/sc-14,'#7a4a24','right',1,0);ctx.restore();
 const sw=70,sx2=VW-sw-8,sy2=8;bev(ctx,sx2,sy2,sw,22,'#5a4a40','#8a7a70','#2a1e18','#100804');tx('건너뛰기',sx2+sw/2,sy2+8,'#fff4d8','center',1,0);
 ctx.restore()}
