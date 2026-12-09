// ===== UX: 탭 단계적 공개 · 상황 팁 · 패배 요약 =====
const UXN={SHOP:'강화',RELIC:'보물',STAGE:'기록',FORM:'진형',CODEX:'도감'};
const UXD={SHOP:'공훈으로 병사를 강화해요',RELIC:'보물을 장착해 능력을 높여요',STAGE:'원정 기록과 보스 지름길',FORM:'진형 효과와 적 전술을 봐요',CODEX:'만난 장수·보물이 기록돼요'};
function uxInit(){if(save.gdP==null)save.gdP=((save.tutP|0)>=2||save.tut||save.stage>=2||save.runs>0||save.best>=2||save.gdSkip)?1:0;if(save.gdR==null)save.gdR=((save.relics&&save.relics.length)||save.best>=4||save.runs>0)?1:0;if(save.tutP==null)save.tutP=save.tut?3:0;if(!save.ux){const old=save.best||save.runs||save.merit||save.unlock||(save.relics&&save.relics.length)||save.tut;save.ux=old?{all:1,nw:{}}:{nw:{}}}if(!save.ux.nw)save.ux.nw={};if(save.gdF==null)save.gdF=(save.best>=5||save.runs>0||save.stage>4)?1:0;if(!save.tg)save.tg=(save.ux.all||save.runs>0||save.best>=3)?{UNIT:1,SHOP:1,STAGE:1,RELIC:1,FORM:1,CODEX:1}:{}}
const tabOn=id=>id=='UNIT'||endless||!save.ux||!!save.ux.all||!!save.ux[id];
let uxToast=null;
// 탭을 처음 열 때 한 번 보여주는 탭별 안내 (건너뛰기 선택 시 생략)
const TABG={UNIT:['부대 탭','현재 가진 병사·장수 부대를 모아 볼 수 있어요.\n부대를 누르면 병사 종류, 승급 단계, 숙련도를 확인할 수 있어요.'],
 FORM:['진형 탭','진형은 부대를 어떤 모양으로 세울지 정하는 전술이에요.\n진형마다 효과가 다르고, 적의 전술에 따라 잘 맞는 진형이 달라요.\n카드를 눌러 자세히 보세요.'],
 CODEX:['도감 탭','만난 장수·보물·진형·시너지가 기록돼요.\n처음 발견할 때마다 모은 만큼 공훈 보상을 받아요.'],
 RELIC:['보물 탭','보스와 상자에서 얻은 보물을 장착해 능력을 높여요.\n슬롯 수만큼만 장착할 수 있고, 슬롯은 공훈으로 늘릴 수 있어요.'],
 STAGE:['기록 탭','지금까지의 진행과 보스 지름길을 볼 수 있어요.'],
 SHOP:['강화 탭','공훈으로 병사를 강화해요. 한 번에 공격·방어·체력이 함께 올라요.\n강화 Lv3·6·9에서 병사가 승급해 모습과 스킬이 바뀌어요.\n주사위·던지기 횟수도 여기서 늘려요(원정 시작 전에만).']};
function tabGuide(){const id=ui.tab;if(!id||!TABG[id]||save.gdSkip||endless||!save.tg||save.tg[id]||ui.modal||ui.coach||ui.relic||ui.chest||ui.lobby||ui.help||ui.set||ui.conf||ui.duel||seq||ui.promo)return;
 save.tg[id]=1;try{persist()}catch(_){}const g=TABG[id];openModal([g[0]+' 안내',...g[1].split('\n')],'확인',()=>{},'win')}
function uxCond(id){switch(id){
 case'SHOP':return save.merit>0||save.runs>0;
 case'RELIC':return save.relics.length>0||save.equip.length>0||save.runs>0;
 case'FORM':return save.stage>=1||save.runs>0;
 case'STAGE':return save.runs>0||save.unlock>0;
 case'CODEX':return save.runs>0||save.stage>=3}return false}
function uxCheck(){if(!save.ux||save.ux.all||ui.lobby||endless)return;
 const nu=[];for(const id in UXN)if(!save.ux[id]&&uxCond(id)){if(id!='SHOP'&&save.ux.SHOP&&!(save.tg&&save.tg.SHOP)&&!save.gdSkip)continue;save.ux[id]=1;save.ux.nw[id]=1;nu.push(id)}
 if(nu.length){try{persist()}catch(_){}sfx('chime');uxToast={t:0,txt:nu.length==1?'새 탭 · '+UXN[nu[0]]+' — '+UXD[nu[0]]:'새 탭 열림 · '+nu.map(i=>UXN[i]).join(' · ')}}
 if(ui.tab&&save.ux.nw[ui.tab]){delete save.ux.nw[ui.tab];try{persist()}catch(_){}}}
// 준비 화면 한 줄 팁 (첫 원정들에서만, 설정에서 끌 수 있음)
// 첫 공훈·새 탭 강조: 해당 위치를 깜빡이는 테두리로 알려줌 (건너뛰기 선택 시 전부 생략)
let SPC=null,spT=0;
function meritSeen(){if(SPC&&SPC.k=='merit'){save.sp=save.sp||{};save.sp.merit=1;try{persist()}catch(_){}sfx('pop');return true}return false}
function spotBox(x,y,w,h){const a=.55+.45*Math.sin(performance.now()/130);ctx.save();ctx.strokeStyle='rgba(255,220,80,'+a.toFixed(2)+')';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);ctx.strokeStyle='rgba(20,10,0,.8)';ctx.lineWidth=1;ctx.strokeRect(x-2,y-2,w+4,h+4);ctx.restore()}
function spotTabPending(){return!!(!save.gdSkip&&!endless&&save.ux&&!save.ux.all&&Object.keys(save.ux.nw).some(id=>save.ux.nw[id]&&tabOn(id)&&ui.tab!=id))}
function spotCur(){if(save.gdSkip||endless||ui.lobby||!save.ux||seq||ui.modal||ui.relic||ui.chest||ui.set||ui.conf||ui.help||ui.coach||ui.duel)return null;
 if(phase=='battle'&&!save.gdI&&storyIchiAvail())return{k:'ichi',txt:'전투를 멈췄어요. 반짝이는 일기토 버튼을 눌러 보세요'};
 if(phase!='prep'||banner)return null;
 if(save.merit>0&&!(save.sp&&save.sp.merit))return{k:'merit',txt:'공훈은 왼쪽 위에 표시돼요. 공훈을 눌러 보세요'};
 for(const id in UXN)if(save.ux.nw[id]&&tabOn(id)&&ui.tab!=id)return{k:'tab',id,txt:'새 탭 \''+UXN[id]+'\'을(를) 눌러 보세요'};return null}
function uxTip(){if(save.gdSkip||!save.tut||endless||save.runs>=3||(save.set&&save.set.t))return null;
 const cnt={};let tot=0;for(const q of enemyP)if(!q.hero){cnt[q.f]=(cnt[q.f]||0)+q.n;tot+=q.n}
 let E=0,m=0;for(const f in cnt)if(cnt[f]>m){m=cnt[f];E=+f}
 if(mode=='edit')return null;
 if(E&&m>=tot*.5)return'적은 '+TYPES[E].n+' 위주예요 · '+LOSERS(E).map(f=>TYPES[f].n).join('·')+'이 잘 맞아요';
 return null}
function drawUx(dt){bigOff=1;try{
 let ty=PORT?AB.ay-26:FY+H-38;let s=null,col='#ffe890';
 if(uxToast){uxToast.t+=dt;if(uxToast.t>4.5)uxToast=null;else s=uxToast.txt}
 SPC=spotCur();
 if(!s&&xHintOn()){s='다 봤으면 오른쪽 위 X를 눌러 닫으세요';col='#ffe890'}
 if(!s&&SPC){s=SPC.txt;col='#ffe890';if(!PORT&&SPC.k=='ichi')ty=FY+H-72}
 if(!s&&phase=='prep'&&!seq&&!banner&&!ui.lobby&&!ui.modal&&!ui.tab&&!ui.relic&&!ui.chest&&!ui.set&&!ui.conf&&!ui.help&&!ui.coach&&!tutCur()){const t=uxTip();if(t){s='팁 · '+t;col='#f4e6cc'}}
 if(!s)return;const sc=PORT?2:1,hh=PORT?22:15,w=Math.min(VW-12,PIX.width(s,sc)+16),G_=(!PORT&&OFF&&REG&&REG[0])||null,mx=PORT?CX:G_?G_.dx+(FX+W/2-G_.sx)*G_.k:FX+W/2,x=mx-w/2;if(G_)ty=Math.round(G_.dy+(ty-G_.sy)*G_.k);
 ctx.fillStyle='rgba(10,6,4,.72)';ctx.fillRect(Math.round(x),ty,Math.round(w),hh);ctx.fillStyle=uxToast?'#d4a040':'#6a5a42';ctx.fillRect(Math.round(x),ty+hh-1,Math.round(w),1);
 tx(s,mx,ty+(PORT?4:3),col,'center',sc,0)}finally{bigOff=0}}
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
