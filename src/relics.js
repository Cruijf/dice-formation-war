// relics.js — 삼국지 보물. 보스·상자에서 얻으며, 슬롯 수만큼 장착한다.
// 효과 e: atk/hp 전체 증가율, fatk/fhp 병사별, hero 장수 공격·체력, heal 웨이브 사이 추가 회복, gold 공훈 증가율, rr 다시 던지기 +n
(()=>{
const R=[
 ['qinggang','청강검','C','검병 공격 +15%',{fatk:{3:.15}}],['chitu','적토마','C','기병 공격 +15%',{fatk:{1:.15}}],['qinglong','청룡언월도','C','극병 공격 +15%',{fatk:{2:.15}}],
 ['zhangba','장팔사모','C','창병 공격 +15%',{fatk:{5:.15}}],['zhuge','제갈연노','C','연노병 공격 +15%',{fatk:{4:.15}}],['tiegong','철태궁','C','궁병 공격 +15%',{fatk:{6:.15}}],
 ['tiejia','철갑','C','전체 체력 +6%',{hp:.06}],['junyang','군량 수레','C','공훈 +10%',{gold:.1}],
 ['tianma','천리마','R','기병 공격 +20%, 체력 +10%',{fatk:{1:.2},fhp:{1:.1}}],['fangtian','방천화극','R','극병 공격 +20%, 체력 +10%',{fatk:{2:.2},fhp:{2:.1}}],['qixing','칠성보검','R','검병 공격 +20%, 체력 +10%',{fatk:{3:.2},fhp:{3:.1}}],
 ['yuanrong','원융노','R','연노병 공격 +20%, 체력 +10%',{fatk:{4:.2},fhp:{4:.1}}],['dengjia','등갑 방패','R','창병 체력 +25%, 공격 +10%',{fhp:{5:.25},fatk:{5:.1}}],['shengong','신궁','L','궁병 공격 +35%, 체력 +10%',{fatk:{6:.35},fhp:{6:.1}}],
 ['binfa','병법 죽간','R','병사 시너지 효과 1.5배',{syn:.5}],
 ['yitian','의천검','R','전체 공격 +8%',{atk:.08}],['qinggangjia','청강갑','R','전체 체력 +10%',{hp:.1}],['sunzi','손자병법','R','다시 던지기 +1회',{rr:1}],
 ['baiyu','백우선','R','웨이브 사이 회복 +20%',{heal:.2}],['dunjia','둔갑천서','R','장수 공격·체력 +15%',{hero:.15}],
 ['yuxi','옥새','L','공훈 +30%, 전체 공격 +5%',{gold:.3,atk:.05}],['heshi','화씨벽','L','장수 공격·체력 +30%',{hero:.3}],
 ['wuhu','오호기','L','전체 공격 +12%, 체력 +8%',{atk:.12,hp:.08}],['taiping','태평요술','L','다시 던지기 +1회, 장수 +15%',{rr:1,hero:.15}],
 ['longdan','용담창','C','창병 체력 +15%, 공격 +8%',{fhp:{5:.15},fatk:{5:.08}}],['jueying','절영','C','전체 이동 속도 +10%',{spd:.1}],
 ['mujia','목갑','C','받는 피해 -5%',{take:.05}],['tielli','철질려','C','치명타 확률 +6%',{crit:.06}],
 ['bagua','팔괘진도','R','진형 효과 +50%',{form:.5}],['mengde','맹덕신서','R','필살 효과 +20%',{cmd:.2}],
 ['gudingdao','고정도','R','치명타 확률 +12%',{crit:.12}],['xuanwu','현무갑','R','받는 피해 -10%',{take:.1}],
 ['zhanma','참마도','R','적 장수에게 피해 +25%',{boss:.25}],['muniu','목우유마','R','이동 속도 +10%, 웨이브 회복 +10%',{spd:.1,heal:.1}],
 ['sanlue','삼략','R','장수 +10%, 병사 시너지 +25%',{hero:.1,syn:.25}],['shuanggu','쌍고검','R','검병·극병 공격 +12%',{fatk:{3:.12,2:.12}}],
 ['bingfu','병부','L','전체 공격 +8%, 받는 피해 -8%',{atk:.08,take:.08}],['qixingtan','칠성단','L','필살 효과 +40%, 웨이브 회복 +15%',{cmd:.4,heal:.15}],
 ['yongquan','용천검','L','치명타 확률 +15%, 전체 공격 +6%',{crit:.15,atk:.06}]];
window.RELICS=R.map(a=>({id:a[0],n:a[1],g:a[2],d:a[3],e:a[4]}));
window.RELIC_BY=Object.fromEntries(RELICS.map(r=>[r.id,r]));
window.GRADE={C:{n:'일반',col:'#8a7a62',hi:'#b4a484'},R:{n:'희귀',col:'#3a6aa8',hi:'#6a9ad8'},L:{n:'전설',col:'#b8782a',hi:'#f0b850'}};
// 장착 효과 합산
window.relicMods=function(){const m={atk:0,hp:0,fatk:{},fhp:{},hero:0,heal:0,gold:0,rr:0,syn:0,take:0,crit:0,spd:0,form:0,cmd:0,boss:0};
 for(const id of(save.equip||[])){const r=RELIC_BY[id];if(!r)continue;const e=r.e;for(const k of['atk','hp','hero','heal','gold','rr','syn','take','crit','spd','form','cmd','boss'])if(e[k])m[k]+=e[k];
  for(const k of['fatk','fhp'])if(e[k])for(const f in e[k])m[k][f]=(m[k][f]||0)+e[k][f]}return m};
// 등급 가중치로 하나 뽑기(boss=true면 희귀·전설 비중↑). exclude: 제외할 id 목록
window.rollRelic=function(boss,exclude){const W=boss?{C:40,R:42,L:18}:{C:62,R:30,L:8};const pool=RELICS.filter(r=>!(exclude||[]).includes(r.id));if(!pool.length)return null;
 let tot=0;for(const r of pool)tot+=W[r.g]/RELICS.filter(x=>x.g==r.g&&!(exclude||[]).includes(x.id)).length;let x=Math.random()*tot;
 for(const r of pool){x-=W[r.g]/RELICS.filter(y=>y.g==r.g&&!(exclude||[]).includes(y.id)).length;if(x<0)return r}return pool[0]};
})();

// ===== 보물 도트 아이콘(10x10 그림 + 자동 외곽선 → 12x12) =====
(()=>{
const PAL={k:'#1a1410',w:'#ffffff',g:'#c8d0d8',G:'#7a8694',y:'#f4d050',Y:'#b88a20',r:'#d84030',R:'#8a1c18',b:'#4a80e0',B:'#2a4a98',n:'#a06a34',N:'#5e3a1c',l:'#58c050',L:'#2a7a30',p:'#a060d0',P:'#603a90',o:'#f09030',c:'#e8dcc0',C:'#b8a888',t:'#58e0d0',T:'#208888'};
function mk(fn){const g=Array.from({length:10},()=>Array(10).fill(null));
 const P=(x,y,c)=>{if(x>=0&&x<10&&y>=0&&y<10)g[y][x]=c};
 const L=(x0,y0,x1,y1,c)=>{const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,x=x0,y=y0;for(;;){P(x,y,c);if(x==x1&&y==y1)break;const e2=2*e;if(e2>=dy){e+=dy;x+=sx}if(e2<=dx){e+=dx;y+=sy}}};
 const Rc=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i,y+j,c)};
 const Ci=(cx,cy,r,c)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.6)P(cx+i,cy+j,c)};
 fn({P,L,Rc,Ci});
 const cv=document.createElement('canvas');cv.width=cv.height=12;const c=cv.getContext('2d');
 const at=(x,y)=>x>=0&&x<10&&y>=0&&y<10&&g[y][x];
 for(let y=-1;y<=10;y++)for(let x=-1;x<=10;x++){if(at(x,y)){c.fillStyle=PAL[g[y][x]];c.fillRect(x+1,y+1,1,1)}else{let near=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&at(x+i,y+j))near=true;if(near){c.fillStyle=PAL.k;c.fillRect(x+1,y+1,1,1)}}}
 return cv}
const sword=(h,bl,bd,gd)=>({P,L,Rc,Ci})=>{L(2,7,8,1,bl);L(3,7,8,2,bd);L(2,5,4,7,gd);L(1,8,2,9,'n');P(0,9,gd);P(3,6,h)};
const armor=(a,b,c)=>({P,L,Rc,Ci})=>{Rc(0,1,10,3,b);Rc(2,3,6,6,a);Rc(3,3,4,1,c);L(5,4,5,8,b);P(3,5,'w');P(7,5,'w');Rc(2,7,6,1,'n')};
const D={
 qinggang:sword('b','g','G','y'),
 chitu:({P,L,Rc,Ci})=>{Rc(2,4,3,4,'r');Rc(4,2,4,6,'r');P(5,1,'R');P(6,1,'R');L(8,2,8,8,'R');P(4,4,'k');P(2,6,'R');L(3,5,5,5,'y');Rc(5,7,3,2,'R')},
 qinglong:({P,L,Rc,Ci})=>{L(1,9,6,4,'n');Rc(6,1,3,4,'l');L(9,1,9,5,'w');P(6,5,'L');P(5,5,'r');P(4,6,'r');P(7,3,'L')},
 zhangba:({P,L,Rc,Ci})=>{L(1,9,7,3,'N');L(7,3,9,0,'g');P(8,2,'G');P(6,3,'g');P(5,4,'r');P(4,5,'r');P(3,6,'R')},
 zhuge:({P,L,Rc,Ci})=>{Rc(1,4,8,2,'n');Rc(7,0,1,9,'N');L(7,0,2,4,'c');L(7,8,2,5,'c');Rc(2,3,6,1,'g');P(2,6,'G')},
 tiegong:({P,L,Rc,Ci})=>{L(3,0,6,3,'G');L(6,3,6,6,'G');L(6,6,3,9,'G');L(3,0,3,9,'c');Rc(1,4,7,1,'n');P(8,4,'g');P(1,3,'r');P(1,5,'r')},
 tiejia:armor('g','G','w'),
 junyang:({P,L,Rc,Ci})=>{Rc(2,3,6,4,'c');Rc(5,3,3,4,'C');P(4,2,'n');P(5,2,'n');Rc(1,7,8,1,'n');Ci(3,8,1,'N');Ci(7,8,1,'N')},
 yitian:({P,L,Rc,Ci})=>{L(2,7,8,1,'w');L(3,7,8,2,'b');L(2,5,4,7,'y');L(1,8,2,9,'n');P(0,9,'y');P(3,6,'r');P(7,0,'y')},
 tianma:({P,L,Rc,Ci})=>{Rc(1,4,6,3,'c');Rc(6,2,3,3,'c');P(8,1,'C');P(7,1,'C');Rc(1,7,1,2,'C');Rc(3,7,1,2,'C');Rc(5,7,1,2,'C');L(1,4,0,6,'n');P(8,3,'k');Rc(5,3,2,1,'y')},
 fangtian:({P,L,Rc,Ci})=>{L(1,9,8,2,'N');Rc(7,0,2,5,'g');P(6,1,'g');P(6,3,'g');P(9,1,'w');P(8,0,'w');Rc(7,4,2,1,'y')},
 qixing:({P,L,Rc,Ci})=>{L(2,7,8,1,'g');L(3,7,8,2,'G');L(2,5,4,7,'y');L(1,8,2,9,'N');P(5,4,'y');P(6,3,'y');P(7,2,'y')},
 yuanrong:({P,L,Rc,Ci})=>{Rc(0,3,9,2,'n');Rc(1,2,1,4,'N');Rc(7,2,1,4,'N');Rc(3,1,3,2,'G');Rc(3,5,3,2,'G');Rc(4,0,1,9,'g');P(4,0,'w')},
 dengjia:({P,L,Rc,Ci})=>{Rc(1,1,8,7,'l');Rc(2,2,6,5,'L');Rc(4,2,2,5,'l');Rc(2,4,6,1,'l');Rc(3,8,4,1,'L');P(1,1,'y');P(8,1,'y');P(1,7,'y');P(8,7,'y')},
 shengong:({P,L,Rc,Ci})=>{L(3,0,7,3,'y');L(7,3,7,6,'y');L(7,6,3,9,'y');L(3,0,3,9,'w');L(0,4,8,4,'n');P(9,4,'g');P(0,3,'r');P(0,5,'r');P(8,2,'o')},
 binfa:({P,L,Rc,Ci})=>{for(let i=0;i<5;i++){Rc(1+i*2,0,1,9,'n');Rc(2+i*2,0,1,9,'c')}Rc(0,3,10,1,'r');Rc(0,6,10,1,'r');P(4,4,'k');P(5,5,'k')},
 qinggangjia:armor('b','B','w'),
 sunzi:({P,L,Rc,Ci})=>{for(let i=0;i<5;i++)Rc(i*2,0,1,10,i%2?'L':'l');Rc(0,3,10,1,'r');Rc(0,6,10,1,'r')},
 baiyu:({P,L,Rc,Ci})=>{Rc(2,1,6,5,'w');Rc(3,0,4,1,'w');L(3,5,6,1,'C');L(5,5,5,1,'C');L(2,5,2,3,'C');L(2,9,5,6,'n');P(5,6,'r');P(4,6,'r')},
 dunjia:({P,L,Rc,Ci})=>{Rc(0,0,10,10,'B');Rc(1,0,9,10,'b');Rc(0,0,1,10,'P');P(5,2,'y');Rc(4,3,3,1,'y');P(5,4,'y');P(3,7,'w');P(7,6,'w');P(7,2,'w')},
 yuxi:({P,L,Rc,Ci})=>{Rc(1,5,8,4,'T');Rc(1,5,8,1,'t');Rc(3,2,4,3,'t');P(4,1,'t');P(5,1,'t');P(4,3,'w');Rc(2,8,6,1,'r');P(2,6,'w')},
 heshi:({P,L,Rc,Ci})=>{Ci(5,5,4,'t');Ci(5,5,1,'T');L(2,3,3,2,'w');L(3,8,7,8,'T');P(8,6,'T')},
 longdan:({P,L,Rc,Ci})=>{L(1,9,7,3,'N');L(7,3,9,0,'g');P(8,2,'G');P(6,3,'g');P(5,4,'y');P(4,5,'y');P(3,6,'Y');P(2,7,'c')},
 jueying:({P,L,Rc,Ci})=>{Rc(1,4,6,3,'G');Rc(6,2,3,3,'G');P(8,1,'g');P(7,1,'g');Rc(1,7,1,2,'G');Rc(3,7,1,2,'G');Rc(5,7,1,2,'G');L(1,4,0,6,'k');P(8,3,'w');Rc(5,3,2,1,'g')},
 mujia:({P,L,Rc,Ci})=>{Rc(1,1,8,8,'N');Rc(2,2,6,6,'n');Rc(4,1,2,8,'N');Rc(1,4,8,2,'N');P(2,2,'y');P(7,2,'y');P(2,7,'y');P(7,7,'y')},
 tielli:({P,L,Rc,Ci})=>{L(1,1,8,8,'G');L(8,1,1,8,'G');L(5,0,5,9,'g');L(0,5,9,5,'g');P(5,5,'w');P(1,1,'r');P(8,1,'r');P(1,8,'r');P(8,8,'r')},
 bagua:({P,L,Rc,Ci})=>{Ci(5,5,4,'y');Ci(5,5,3,'Y');Ci(5,5,1,'k');P(5,5,'w');for(const [x,y] of [[5,0],[5,9],[0,5],[9,5],[1,1],[8,1],[1,8],[8,8]])P(x,y,'r')},
 mengde:({P,L,Rc,Ci})=>{Rc(1,1,7,8,'c');Rc(1,1,1,8,'n');Rc(2,3,5,1,'k');Rc(2,5,5,1,'k');Rc(2,7,3,1,'k');Rc(6,0,2,3,'r');P(7,0,'R')},
 gudingdao:({P,L,Rc,Ci})=>{L(1,8,8,1,'g');L(2,8,8,2,'G');L(8,1,9,3,'w');L(1,9,3,7,'N');P(0,9,'y');P(4,6,'y')},
 xuanwu:armor('B','b','t'),
 zhanma:({P,L,Rc,Ci})=>{L(0,9,7,2,'N');Rc(6,0,3,5,'g');Rc(5,3,2,2,'G');P(8,0,'w');P(9,1,'w');P(7,5,'r');L(5,5,8,2,'G')},
 muniu:({P,L,Rc,Ci})=>{Rc(1,3,8,3,'n');Rc(0,2,2,2,'N');Ci(2,7,2,'N');Ci(7,7,2,'N');P(2,7,'n');P(7,7,'n');Rc(3,2,4,1,'C')},
 sanlue:({P,L,Rc,Ci})=>{for(let i=0;i<5;i++){Rc(1+i*2,1,1,8,'n');Rc(2+i*2,1,1,8,'c')}Rc(0,4,10,1,'p');Rc(0,6,10,1,'p');P(4,2,'y')},
 shuanggu:({P,L,Rc,Ci})=>{L(1,7,7,1,'g');L(2,7,7,2,'G');L(3,9,9,3,'g');L(3,8,9,4,'G');P(1,8,'y');P(3,6,'y');P(5,9,'y');P(9,5,'y')},
 bingfu:({P,L,Rc,Ci})=>{Rc(1,2,4,6,'y');Rc(5,2,4,6,'Y');Rc(1,2,8,1,'o');P(3,4,'r');P(6,4,'r');Rc(2,5,2,1,'R');Rc(6,5,2,1,'R');P(4,8,'w')},
 qixingtan:({P,L,Rc,Ci})=>{Rc(0,8,10,2,'N');Rc(1,6,8,2,'n');Rc(2,4,6,2,'N');for(const [x,y] of [[1,1],[3,0],[5,1],[7,0],[8,2],[4,3],[6,3]])P(x,y,'y');L(1,1,3,0,'o');L(5,1,7,0,'o')},
 yongquan:({P,L,Rc,Ci})=>{L(1,8,8,1,'t');L(2,8,8,2,'T');L(1,5,4,8,'y');L(1,9,2,8,'n');P(0,9,'Y');P(7,3,'w');P(5,5,'w');P(9,0,'w')},
 wuhu:({P,L,Rc,Ci})=>{Rc(0,0,1,10,'n');Rc(1,1,8,6,'r');Rc(1,6,8,1,'R');Rc(4,2,3,3,'y');P(5,3,'R');P(8,1,'y');P(8,6,'y')},
 taiping:({P,L,Rc,Ci})=>{Rc(1,1,8,8,'c');Rc(0,0,10,1,'n');Rc(0,9,10,1,'n');Ci(5,5,2,'r');P(5,4,'w');P(5,6,'k');L(2,3,3,3,'k');L(7,3,8,3,'k');L(2,7,3,7,'k');L(7,7,8,7,'k')}};
const cache={};
window.RICON=id=>cache[id]||(cache[id]=mk(D[id]||(()=>{})));
})();
