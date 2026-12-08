// ---------- 도움말(체험형) + 첫 공훈 가이드 ----------
const HP_W=340,HP_H=440;
const HP_MENU=[['주사위 굴리기','눈의 수 = 병사 수, 눈마다 병종이 달라요'],['영웅 뽑기','같은 눈이 나오면? 페어·트리플 체험'],['병종 상성','눌러서 강한 상대·약한 상대 확인'],['진형','진형마다 다른 배치와 효과'],['공훈 상점','가상 공훈으로 직접 사 보기']];
const HP_NT={1:'우회 돌격으로 후열 궁병을 노림',2:'느리지만 두꺼운 방어, 전열 버팀',3:'균형 잡힌 근접 전열',4:'직선 사격, 창병 방패에 막힘',5:'긴 창으로 기병을 저지, 방어 높음',6:'곡사로 후열 지원, 방어 없음'};
function helpOpen(){ui.lobby=null;ui.help={t:0,pg:-1,d:{}};sfx('pop')}
function helpClose(){ui.help=null;ui.lobby={t:0};sfx('pop')}
function hpGlow(x,y,s,kind,t,i){const q=s/2;ctx.save();const pu=.5+.5*Math.sin(t*7);
 if(kind=='tri'){const gr=ctx.createLinearGradient(x-q,y-q,x+q,y+q);for(let k=0;k<=6;k++)gr.addColorStop(k/6,'hsl('+Math.round((k*60+t*320)%360)+',100%,62%)');ctx.shadowColor='hsl('+Math.round((t*320)%360)+',100%,60%)';ctx.shadowBlur=16;ctx.strokeStyle=gr;ctx.lineWidth=4;ctx.strokeRect(x-q-3,y-q-3,s+6,s+6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.fillStyle='hsla('+Math.round((t*200+i*80)%360)+',100%,60%,'+(.14+.1*pu).toFixed(2)+')';ctx.fillRect(x-q,y-q,s,s);
  for(let k=0;k<7;k++){const a=t*2.2+k*.9+i,rr=q*1.18+Math.sin(t*5+k)*3,sx=x+Math.cos(a)*rr,sy=y+Math.sin(a)*rr,tw=.5+.5*Math.sin(t*10+k*2);ctx.fillStyle='hsla('+Math.round((k*50+t*300)%360)+',100%,75%,'+tw.toFixed(2)+')';ctx.fillRect(Math.round(sx)-1,Math.round(sy)-3,2,6);ctx.fillRect(Math.round(sx)-3,Math.round(sy)-1,6,2)}}
 else{ctx.shadowColor='#fff';ctx.shadowBlur=12+8*pu;ctx.strokeStyle='rgba(255,255,255,'+(.75+.25*pu).toFixed(2)+')';ctx.lineWidth=3;ctx.strokeRect(x-q-3,y-q-3,s+6,s+6);ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,'+(.1+.1*pu).toFixed(2)+')';ctx.fillRect(x-q,y-q,s,s)}
 ctx.restore()}
function hpHero(f,name,cx,by,z,a){const S=heroSprite(f,name),fr=S.a.idle[0];ctx.save();ctx.globalAlpha=a;ctx.imageSmoothingEnabled=false;ctx.drawImage(S.v.h,fr[0],fr[1],fr[2],fr[3],Math.round(cx-fr[4]*z),Math.round(by-fr[5]*z),fr[2]*z,fr[3]*z);ctx.restore()}
function hpLines(s,w){return wrapK(s,w)}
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
  if(pg==0){ // 주사위 굴리기
   const rolling=D.rt>0;if(rolling){D.rt-=dt;if(D.rt<=0){D.rt=0;D.army=D.army||[];D.army.push(D.v);if(D.army.length>6)D.army.shift();sfx('pop')}}
   const bx=HP_W/2-40,by=50;ctx.fillStyle='#2e6a44';ctx.fillRect(bx-30,by-8,140,100);ctx.strokeStyle='#14301e';ctx.lineWidth=2;ctx.strokeRect(bx-30,by-8,140,100);
   const fv=rolling?1+Math.floor(T*14)%6:(D.v||0);
   if(fv){const o=rolling?Math.sin(T*30)*3:0;ctx.drawImage(dieTex(fv,64),Math.round(bx+8+o),Math.round(by+4+(rolling?Math.abs(Math.sin(T*18))*-10:0)))}else tx('?',bx+40,by+30,'#4c8a60','center',4,0);
   B(HP_W/2-70,160,140,34,rolling?'굴리는 중...':'주사위 굴리기','#b83828','#e86854','#681c14',()=>{D.v=1+Math.floor(Math.random()*6);D.rt=.9;D.army=D.army||[];sfx('roll')},'hproll',2,!rolling);
   if(D.v&&!rolling){const ic=ICON[D.v],k=Math.min(3,Math.floor(40/ic.height)||1);ctx.drawImage(ic,HP_W/2-70,206+Math.round((40-ic.height*k)/2),ic.width*k,ic.height*k);tx(D.v+'이 나왔다!',HP_W/2-30,210,'#ffd040','left',1);tx(TYPES[D.v].n+' '+D.v+'기 합류',HP_W/2-30,226,'#fff4d8','left',1)}
   tx('내 병력',14,262,'#cdb98f','left',1,0);
   (D.army||[]).forEach((v,i)=>{const x=14+i*52,ic=ICON[v];bev(ctx,x,278,48,44,'#3a2c24','#5a4638','#1a100a','#100804');const k=Math.min(2,Math.floor(26/ic.height)||1);ctx.drawImage(ic,x+4,282+Math.round((26-ic.height*k)/2),ic.width*k,ic.height*k);tx('x'+v,x+30,284,'#f8e688','left',1,0);tx(TYPES[v].n,x+24,308,'#fff','center',1,0)});
   hpLines('눈의 수만큼 병사가 모여요. 눈 1=기병, 2=극병, 3=검병, 4=연노병, 5=창병, 6=궁병. 주사위는 원정 중 정해진 횟수만큼 굴려요.',HP_W-28).forEach((l,i)=>tx(l,14,340+i*13,'#f0e8c8','left',1,0))}
  else if(pg==1){ // 영웅 뽑기
   const mk=n=>()=>{const v=1+Math.floor(Math.random()*6),pl=heroPool(v,n==3?'S':'A',st);D.n=n;D.v=v;D.t0=T;D.h=pl&&pl.length?pl[Math.floor(Math.random()*pl.length)]:null;D.rt=.9;sfx('roll')};
   B(14,40,150,28,'페어 체험 (2개)','#2c7a38','#58c868','#14481e',mk(2),'hp2',1);B(176,40,150,28,'트리플 체험 (3개)','#8a2a38','#c85868','#601018',mk(3),'hp3',1);
   ctx.fillStyle='#2e6a44';ctx.fillRect(14,78,HP_W-28,110);ctx.strokeStyle='#14301e';ctx.lineWidth=2;ctx.strokeRect(14,78,HP_W-28,110);
   if(D.n){const n=D.n,el=T-D.t0,rolling=el<D.rt,gap=n==2?90:80,s=56;
    for(let i=0;i<n;i++){const x=HP_W/2+(i-(n-1)/2)*gap,y=133,fv=rolling?1+Math.floor((T*12+i*2))%6:D.v;ctx.drawImage(dieTex(fv,s),Math.round(x-s/2),Math.round(y-s/2+(rolling?-Math.abs(Math.sin(T*16+i))*8:0)));if(!rolling)hpGlow(x,y,s,n==3?'tri':'pair',T,i)}
    if(!rolling&&D.h){const a=Math.min(1,(el-D.rt)/.5),cx=HP_W/2,by=312;
     ctx.save();ctx.globalAlpha=a;tx((n==3?'트리플! S급':'페어! A급')+' 영웅 등장!',cx,198,n==3?'#ff9a60':'#ffd040','center',2);ctx.restore();
     hpHero(D.v,D.h[0],cx,by,2,a);ctx.save();ctx.globalAlpha=a;tx(D.h[0],cx,by+8,'#fff8c0','center',2);tx(D.h[4]||'',cx,by+30,'#ffe8a0','center',1,0);ctx.restore()}
    else if(rolling)tx('굴리는 중...',HP_W/2,200,'#ffe0a0','center',1)}
   else tx('아래 버튼을 눌러 보세요',HP_W/2,128,'#4c8a60','center',1,0);
   hpLines('같은 눈이 2개면 페어(A급), 3개면 트리플(S급) 영웅이 나와요. 페어는 후보 영웅들이 애원하는 룰렛으로 정해지고, 영웅은 병사 부대 대신 합류하며 병사보다 훨씬 강해요. 영웅을 얻을 수 없으면 병사 부대로 합류해요. 주사위가 많을수록 확률이 올라가요.',HP_W-28).forEach((l,i)=>tx(l,14,370+i*13,'#f0e8c8','left',1,0))}
  else if(pg==2){ // 상성
   const sel=D.sel||0,win=sel?BEATS[sel]:0,lose=sel?LOSERS(sel):[];
   for(let f=1;f<=6;f++){const x=8+((f-1)%3)*110,y=40+(((f-1)/3)|0)*72,on=sel==f,col=on?'#ffd040':f==win?'#58c868':lose.includes(f)?'#e05848':'#5a4638';
    bev(ctx,x,y,104,64,'#3a2c24','#5a4638',col,'#100804');ctx.strokeStyle=col;ctx.lineWidth=on||f==win||lose.includes(f)?3:1;ctx.strokeRect(x+1,y+1,102,62);
    const ic=ICON[f],k=Math.min(3,Math.floor(34/ic.height)||1);ctx.drawImage(ic,x+8,y+6+Math.round((34-ic.height*k)/2),ic.width*k,ic.height*k);tx(f+'기',x+66,y+8,'#f8e688','center',1);tx(TYPES[f].n,x+52,y+44,'#fff','center',1);
    if(sel&&f==win)tx('약점',x+88,y+8,'#9af0a0','center',1,0);if(sel&&lose.includes(f))tx('천적',x+88,y+8,'#ff9a90','center',1,0);hp_(x,y,104,64,()=>{D.sel=f;sfx('pop');return true},'hps'+f)}
   if(sel){tx(sel+'기 '+TYPES[sel].n,HP_W/2,190,'#ffd040','center',2);tx(HP_NT[sel],HP_W/2,214,'#d8c8a8','center',1,0);
    tx('강함: '+TYPES[win].n+'  (피해 +50%)',HP_W/2,240,'#9af0a0','center',1);tx('약함: '+TYPES[lose].n+'  (피해 -30%)',HP_W/2,260,'#ff9a90','center',1)}
   else tx('병종을 눌러 보세요',HP_W/2,200,'#cdb98f','center',1);
   hpLines('1이 6을 이기고, 2는 1을, 3은 2를…처럼 돌고 도는 상성이에요. 적 병종을 보고 이기는 병종을 앞에 세우세요.',HP_W-28).forEach((l,i)=>tx(l,14,300+i*13,'#f0e8c8','left',1,0))}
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
