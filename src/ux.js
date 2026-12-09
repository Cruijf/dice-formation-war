// ===== UX: 탭 단계적 공개 · 상황 팁 · 패배 요약 =====
const UXN={SHOP:'강화',RELIC:'보물',STAGE:'기록',FORM:'진형',CODEX:'도감'};
const UXD={SHOP:'공훈으로 병사를 강화해요',RELIC:'보물을 장착해 능력을 높여요',STAGE:'원정 기록과 보스 지름길',FORM:'진형 효과와 적 전술을 봐요',CODEX:'만난 장수·보물이 기록돼요'};
function uxInit(){if(save.gdR==null)save.gdR=((save.relics&&save.relics.length)||save.best>=4||save.runs>0)?1:0;if(save.tutP==null)save.tutP=save.tut?3:0;if(!save.ux){const old=save.best||save.runs||save.merit||save.unlock||(save.relics&&save.relics.length)||save.tut;save.ux=old?{all:1,nw:{}}:{nw:{}}}if(!save.ux.nw)save.ux.nw={}}
const tabOn=id=>id=='UNIT'||endless||!save.ux||!!save.ux.all||!!save.ux[id];
let uxToast=null;
function uxCond(id){switch(id){
 case'SHOP':return save.merit>0||save.runs>0;
 case'RELIC':return save.relics.length>0||save.equip.length>0||save.runs>0;
 case'FORM':return(mode=='edit'&&phase=='prep')||save.runs>0;
 case'STAGE':return save.runs>0||save.unlock>0;
 case'CODEX':return save.runs>0||army.some(e=>e.hero&&!e.hero.guest)}return false}
function uxCheck(){if(!save.ux||save.ux.all||ui.lobby||endless)return;
 const nu=[];for(const id in UXN)if(!save.ux[id]&&uxCond(id)){save.ux[id]=1;save.ux.nw[id]=1;nu.push(id)}
 if(nu.length){try{persist()}catch(_){}sfx('chime');uxToast={t:0,txt:nu.length==1?'새 탭 · '+UXN[nu[0]]+' — '+UXD[nu[0]]:'새 탭 열림 · '+nu.map(i=>UXN[i]).join(' · ')}}
 if(ui.tab&&save.ux.nw[ui.tab]){delete save.ux.nw[ui.tab];try{persist()}catch(_){}}}
// 준비 화면 한 줄 팁 (첫 원정들에서만, 설정에서 끌 수 있음)
// 첫 공훈·새 탭 강조: 해당 위치를 깜빡이는 테두리로 알려줌 (건너뛰기 선택 시 전부 생략)
let SPC=null,spT=0;
function spotBox(x,y,w,h){const a=.55+.45*Math.sin(performance.now()/130);ctx.save();ctx.strokeStyle='rgba(255,220,80,'+a.toFixed(2)+')';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);ctx.strokeStyle='rgba(20,10,0,.8)';ctx.lineWidth=1;ctx.strokeRect(x-2,y-2,w+4,h+4);ctx.restore()}
function spotCur(){if(save.gdSkip||endless||ui.lobby||!save.ux||seq||ui.modal||ui.relic||ui.chest||ui.set||ui.conf||ui.help||ui.coach||ui.duel||tutCur())return null;
 if(phase=='battle'&&!save.gdI&&storyIchiAvail())return{k:'ichi',txt:'반짝이는 일기토 버튼을 눌러 보세요'};
 if(phase!='prep'||banner)return null;
 if(save.merit>0&&!(save.sp&&save.sp.merit))return{k:'merit',txt:'공훈은 왼쪽 위에 표시돼요'};
 for(const id in UXN)if(save.ux.nw[id]&&tabOn(id)&&ui.tab!=id)return{k:'tab',id,txt:'새 탭 \''+UXN[id]+'\'을(를) 눌러 보세요'};return null}
function uxTip(){if(save.gdSkip||!save.tut||endless||save.runs>=3||(save.set&&save.set.t))return null;
 const cnt={};let tot=0;for(const q of enemyP)if(!q.hero){cnt[q.f]=(cnt[q.f]||0)+q.n;tot+=q.n}
 let E=0,m=0;for(const f in cnt)if(cnt[f]>m){m=cnt[f];E=+f}
 if(mode=='edit')return null;
 if(E&&m>=tot*.5)return'적은 '+TYPES[E].n+' 위주예요 · '+LOSERS(E).map(f=>TYPES[f].n).join('·')+'이 잘 맞아요';
 return null}
function drawUx(dt){bigOff=1;try{
 const ty=PORT?AB.ay-26:FY+H-38;let s=null,col='#ffe890';
 if(uxToast){uxToast.t+=dt;if(uxToast.t>4.5)uxToast=null;else s=uxToast.txt}
 SPC=spotCur();if(SPC&&SPC.k=='merit'){spT+=dt;if(spT>7){spT=0;save.sp=save.sp||{};save.sp.merit=1;try{persist()}catch(_){}SPC=null}}else spT=0;
 if(!s&&SPC){s=SPC.txt;col='#ffe890'}
 if(!s&&phase=='prep'&&!seq&&!banner&&!ui.lobby&&!ui.modal&&!ui.tab&&!ui.relic&&!ui.chest&&!ui.set&&!ui.conf&&!ui.help&&!ui.coach&&!tutCur()){const t=uxTip();if(t){s='팁 · '+t;col='#f4e6cc'}}
 if(!s)return;const sc=PORT?2:1,hh=PORT?22:15,w=Math.min(VW-12,PIX.width(s,sc)+16),x=CX-w/2;
 ctx.fillStyle='rgba(10,6,4,.72)';ctx.fillRect(Math.round(x),ty,Math.round(w),hh);ctx.fillStyle=uxToast?'#d4a040':'#6a5a42';ctx.fillRect(Math.round(x),ty+hh-1,Math.round(w),1);
 tx(s,CX,ty+(PORT?4:3),col,'center',sc,0)}finally{bigOff=0}}
// 패배 요약: 원인 한 줄 + 완곡한 방향 제안
function defeatTips(){const T=['이런 방향은 어떨까요?'];
 const ec={};let et=0;for(const q of squads)if(q.side=='e'&&!q.hero){ec[q.f]=(ec[q.f]||0)+q.n;et+=q.n}
 let E=0,m=0;for(const f in ec)if(ec[f]>m){m=ec[f];E=+f}
 if(E&&m>=et*.4)T.push('· 적 '+TYPES[E].n+' 위주 → '+LOSERS(E).map(f=>TYPES[f].n).join('·')+' 비중 늘리기');
 if(!(forms&&forms.p)&&army.length>=3)T.push('· 진형을 적용해 배치 정리하기');
 const mc={};for(const a of army)if(!a.hero)mc[a.f]=(mc[a.f]||0)+a.n;let top=0,tm=0;for(const f in mc)if(mc[f]>tm){tm=mc[f];top=+f}
 const mer=save.merit;
 if(save.dice<3&&mer>=DICEC[Math.max(0,save.dice-1)])T.push('· 공훈 '+mer+': 주사위 늘리기');
 else if((save.rnd||0)<RCOST.length&&mer>=RCOST[save.rnd||0])T.push('· 공훈 '+mer+': 던지는 횟수 늘리기');
 else if(top&&save.up.atk[top]<UPMAX&&mer>=1+(save.up.atk[top]>>2))T.push('· 공훈 '+mer+': '+tnm(top,evoOf(top))+' 강화');
 else T.push(mer>0?'· 공훈이 더 모이면 병사 강화하기':'· 보스를 쓰러뜨려 공훈 모으기');
 return T.slice(0,4)}

// 아군 칸에 장착한 보물 효과 칩
function relicChips(){return(save.equip||[]).map(id=>RELIC_BY[id]).filter(Boolean).map(r=>({c:r.n,col:'y',rb:r.g=='L'?1:0,t:r.n+' ('+GRADE[r.g].n+') - '+r.d}))}
