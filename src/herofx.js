// herofx.js — S급(트리플) 영웅 고유 스킬 이펙트. 영웅 이름 → 테마(색·형태). 코드 도트 드로잉(이미지 없음).
(()=>{
const PAL={
 fire:['#6a1406','#e8481c','#ffb040','#fff0b8'],jade:['#0a3c24','#1ea860','#78f0a0','#eafff0'],wind:['#1c4a78','#58a8e0','#b8ecff','#ffffff'],
 bolt:['#2c1060','#8858e0','#ffe860','#ffffff'],sun:['#7a4a06','#e8a818','#ffe070','#fff8d8'],shadow:['#241040','#6a3a9a','#b080e0','#f4e8ff'],
 water:['#0c2468','#2860d0','#60b0ff','#e0f4ff'],blood:['#500c06','#c82818','#ff7048','#ffd8c0'],steel:['#343c50','#8890a8','#d0d8e8','#ffffff']};
// 테마: [팔레트, 광역(aoe) 형태, 관통/일격 형태]
const TH={
 '하후돈':['blood','claw','slash'],'곽가':['shadow','swirl','slash'],'태사자':['wind','rain','slash'],'감녕':['water','wave','slash'],'황개':['fire','flame','slash'],'노숙':['water','rays','slash'],'방통':['wind','swirl','slash'],'동탁':['blood','quake','claw'],'장각':['bolt','bolt','slash'],'문추':['steel','quake','slash'],'안량':['steel','claw','slash'],'맹획':['blood','quake','claw'],
 '여포':['fire','flame','slash'],'관우':['jade','dragon','slash'],'장비':['bolt','bolt','claw'],'조운':['wind','swirl','slash'],'마초':['wind','swirl','claw'],
 '제갈량':['wind','swirl','slash'],'주유':['fire','flame','slash'],'육손':['fire','flame','slash'],'조조':['shadow','rift','slash'],'유비':['jade','rays','slash'],
 '손책':['sun','rays','slash'],'손권':['water','wave','slash'],'손견':['blood','claw','claw'],'허저':['steel','quake','claw'],'위연':['blood','quake','slash'],
 '장료':['steel','rift','slash'],'여몽':['water','wave','slash'],'강유':['water','star','slash'],'가후':['shadow','rift','slash'],'사마의':['shadow','swirl','slash'],
 '사마소':['shadow','rift','slash'],'서황':['steel','quake','slash'],'하후연':['blood','rain','slash'],'황충':['sun','rain','slash'],'종회':['water','star','slash'],
 '등애':['steel','swirl','slash'],'조창':['sun','rays','claw'],'공손찬':['wind','swirl','slash'],'원소':['sun','rays','slash'],'순욱':['jade','swirl','slash']};
window.HFX={PAL,TH};
const sk=window.skFx=[];
function pal(name){const t=TH[name];return PAL[t?t[0]:'sun']}
window.heroSkill=function(kind,name,x,y,face,R){const t=TH[name];if(!t)return;sk.push({k:kind=='aoe'?t[1]:t[2],pal:PAL[t[0]],x,y,face:face||1,R:R||70,t:0,T:kind=='aoe'?.9:.45,seed:Math.random()*100,name})};
function H(s){const v=Math.sin(s*12.9898)*43758.5453;return v-Math.floor(v)}
window.drawSkFx=function(dt,ctx,P){for(let i=sk.length-1;i>=0;i--){const f=sk[i];f.t+=dt;if(f.t>f.T){sk.splice(i,1);continue}
 const e=P(f.x,f.y),X=Math.round(e[0]),Y=Math.round(e[1]),k=f.t/f.T,C=f.pal,fa=Math.min(1,(1-k)*2),R=f.R*1.25,px=(x,y,w,h,c,a)=>{ctx.globalAlpha=a==null?fa:a;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 switch(f.k){
 case 'flame':{ // 불기둥: 반경 위 여러 불꽃 기둥이 솟았다 사라짐
  for(let n=0;n<20;n++){const a=n/20*6.283+f.seed,r=R*(.3+.7*H(n+f.seed)),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5,hh=(22+H(n*3+f.seed)*30)*Math.sin(Math.min(1,k*1.4)*3.14)*(1-k*.3);
   for(let y=0;y<hh;y+=2){const w=Math.max(2,Math.round(9*(1-y/hh)+2)),c=y<hh*.3?C[3]:y<hh*.6?C[2]:C[1];px(bx-w/2+Math.sin(y*.5+f.t*20+n)*1.2,by-y,w,2,c)}}
  ctx.globalAlpha=fa*.5;ctx.strokeStyle=C[2];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,R*Math.min(1,k*3),R*.5*Math.min(1,k*3),0,0,7);ctx.stroke();break}
 case 'dragon':{ // 청룡: 사인파 몸통이 원을 그리며 퍼짐
  const L=30;for(let n=0;n<L;n++){const a=k*9-n*.17+f.seed,r=R*(.25+.75*Math.min(1,k*2))*(1-n/L*.25),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5-Math.sin(n*.5+f.t*12)*3-4;
   const s=Math.max(3,Math.round(11*(1-n/L)));px(bx-s/2,by-s/2,s,s,n==0?C[3]:n%4<2?C[1]:C[2]);if(n==0){px(bx+1,by-3,2,2,'#ff4020');px(bx-4,by-4,2,3,C[2])}}
  ctx.globalAlpha=fa*.6;ctx.strokeStyle=C[2];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,R*Math.min(1,k*2.5),R*.5*Math.min(1,k*2.5),0,0,7);ctx.stroke();break}
 case 'bolt':{ // 벼락: 하늘에서 지그재그 번개가 반경 안에 내리침
  if(f.t<.08){ctx.globalAlpha=.35*(1-f.t/.08);ctx.fillStyle='#fff';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)}
  for(let n=0;n<6;n++){const st=n*.08,kt=k*f.T;if(kt<st||kt>st+.34)continue;const a=H(n+f.seed)*6.283,r=R*.8*H(n*7+f.seed),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5,top=by-120;let cx=bx+(H(n)-.5)*16;
   for(let s=0;s<13;s++){const y0=top+(by-top)*s/13,y1=top+(by-top)*(s+1)/13,nx=s<12?bx+(H(n*9+s+f.seed)-.5)*16:bx;px(cx-1,y0,3,y1-y0+1,C[3],1);px(cx,y0,1,y1-y0+1,C[2],1);cx=nx}
   ctx.globalAlpha=.8*(1-(kt-st)/.34);ctx.fillStyle=C[2];ctx.beginPath();ctx.ellipse(bx,by,10,5,0,0,7);ctx.fill()}
  ctx.globalAlpha=fa*.5;ctx.strokeStyle=C[1];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,R*Math.min(1,k*3),R*.5*Math.min(1,k*3),0,0,7);ctx.stroke();break}
 case 'swirl':{ // 회오리: 반경 내 나선 입자
  for(let n=0;n<44;n++){const q=n/44,a=q*18+k*14+f.seed,r=R*q*Math.min(1,k*2.5+.2),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5-q*30*Math.sin(Math.min(1,k*1.5)*3.14);px(bx,by,n%3?3:4,n%3?3:4,n%5==0?C[3]:n%2?C[2]:C[1],fa*(.4+.6*q))}
  ctx.globalAlpha=fa*.5;ctx.strokeStyle=C[3];ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,R*Math.min(1,k*3),R*.5*Math.min(1,k*3),0,0,7);ctx.stroke();break}
 case 'rays':{ // 광휘: 방사형 빛줄기와 십자 광
  const n=14,rr=R*Math.min(1,k*2.2)*1.1;for(let j=0;j<n;j++){const a=j/n*6.283+f.seed+(j%2?k:-k)*.4,len=rr*(j%2?.75:1);ctx.globalAlpha=fa*.8;ctx.strokeStyle=j%2?C[2]:C[3];ctx.lineWidth=j%2?1:2;ctx.beginPath();ctx.moveTo(X+Math.cos(a)*6,Y+Math.sin(a)*3);ctx.lineTo(X+Math.cos(a)*len,Y+Math.sin(a)*len*.5);ctx.stroke()}
  px(X-1,Y-26*(1-k)-6,3,18,C[3]);px(X-8,Y-12*(1-k)-1,17,2,C[3]);break}
 case 'rift':{ // 균열: 땅이 갈라지며 어둠이 솟음
  for(let n=0;n<7;n++){const a=n/7*6.283+f.seed;let cx=X,cy=Y;const len=R*Math.min(1,k*2.5);for(let s=0;s<14;s++){const t=s/13,nx=X+Math.cos(a+Math.sin(s*2+n)*.35)*len*t,ny=Y+Math.sin(a+Math.sin(s*2+n)*.35)*len*t*.5;px(nx,ny,2,2,s%3?C[2]:C[3],fa);cx=nx;cy=ny}}
  for(let n=0;n<24;n++){const a=H(n+f.seed)*6.283,r=R*.8*H(n*5+f.seed),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5-k*34*H(n);px(bx,by,2,5+H(n)*5|0,n%2?C[1]:C[2],fa*.9)}
  ctx.globalAlpha=fa*.6;ctx.strokeStyle=C[1];ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(X,Y,R*Math.min(1,k*2.5),R*.5*Math.min(1,k*2.5),0,0,7);ctx.stroke();break}
 case 'wave':{ // 물결: 겹겹이 퍼지는 파도 고리와 물방울
  for(let r=0;r<3;r++){const kk=k*1.3-r*.2;if(kk<0||kk>1)continue;ctx.globalAlpha=(1-kk)*.9;ctx.strokeStyle=r==1?C[3]:C[2];ctx.lineWidth=3-r*.6;ctx.beginPath();ctx.ellipse(X,Y,R*kk,R*.5*kk,0,0,7);ctx.stroke()}
  for(let n=0;n<26;n++){const a=n/26*6.283+f.seed,r=R*Math.min(1,k*1.6)*(.5+.5*H(n)),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5-Math.sin(k*3.14)*(10+H(n+3)*18);px(bx,by,2,2,n%2?C[3]:C[2],fa)}break}
 case 'claw':{ // 발톱/격타: 3줄 사선 + 충격
  const fc=f.face||1;for(let n=0;n<3;n++){const o=(n-1)*7,kk=Math.min(1,k*3-n*.12);if(kk<=0)continue;for(let s=0;s<=18*kk;s++){const bx=X+fc*(-10+s*1.1)+o*.3,by=Y-24+s*1.5+o;px(bx,by,3,2,n==1?C[3]:C[2],fa);px(bx+1,by+1,1,1,C[0],fa)}}
  if(k<.3){ctx.globalAlpha=(.3-k)/.3;ctx.strokeStyle=C[3];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X+fc*8,Y-8,6+k*60,3+k*30,0,0,7);ctx.stroke()}break}
 case 'quake':{ // 지진: 땅이 솟는 파편 + 충격 고리
  for(let r=0;r<2;r++){const kk=k*1.2-r*.18;if(kk<0||kk>1)continue;ctx.globalAlpha=1-kk;ctx.strokeStyle=r?C[3]:C[2];ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(X,Y,R*kk,R*.5*kk,0,0,7);ctx.stroke()}
  for(let n=0;n<22;n++){const a=n/22*6.283+f.seed,r=R*Math.min(1,k*1.5)*(.3+.7*H(n)),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5-Math.sin(k*3.14)*(8+H(n+9)*26),s=2+(n%3);px(bx,by,s,s,n%2?C[1]:C[2],fa)}break}
 case 'star':{ // 별: 북두 별무리가 떨어지며 폭발
  for(let n=0;n<9;n++){const st=n*.07,kk=Math.max(0,Math.min(1,(k*f.T-st)/.3));if(kk<=0||kk>=1)continue;const a=H(n+f.seed)*6.283,r=R*.8*H(n*3+f.seed),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5,ty=by-90*(1-kk);px(bx-2,ty,5,5,C[3],1);for(let t=1;t<9;t++)px(bx-1+t*.6,ty-t*3,2,2,C[2],1-t/7)}
  ctx.globalAlpha=fa*.7;ctx.strokeStyle=C[2];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,R*Math.min(1,k*2),R*.5*Math.min(1,k*2),0,0,7);ctx.stroke();break}
 case 'rain':{ // 화살비: 하늘에서 빗발치는 화살
  for(let n=0;n<26;n++){const st=H(n+f.seed)*.45,kk=Math.max(0,Math.min(1,(k*f.T-st)/.28));if(kk<=0||kk>=1)continue;const a=H(n*7+f.seed)*6.283,r=R*.95*H(n*3+f.seed),bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r*.5,ty=by-110*(1-kk);ctx.globalAlpha=1;ctx.strokeStyle=C[2];ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(bx,ty);ctx.lineTo(bx-3,ty-12);ctx.stroke();px(bx-1,ty,2,2,C[3],1)}
  ctx.globalAlpha=fa*.4;ctx.strokeStyle=C[2];ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,R,R*.5,0,0,7);ctx.stroke();break}
 default:{ // slash: 초승달 베기
  const fc=f.face||1,sw=Math.min(1,k*2.6);for(let s=0;s<=26*sw;s++){const t=s/26,a=-1.3+t*2.6,bx=X+fc*(Math.cos(a)*38+10),by=Y-16+Math.sin(a)*28;const w=Math.round(9*(1-Math.abs(t-.5)*1.4)+2);px(bx,by-w/2,w,w,t>.6?C[3]:t>.3?C[2]:C[1],fa)}
  for(let n=0;n<8;n++){const a=-1+n*.3;px(X+fc*(Math.cos(a)*(30+k*14)+8),Y-14+Math.sin(a)*(24+k*10),2,2,C[3],fa)}}
 }
 ctx.globalAlpha=1}}
})();
