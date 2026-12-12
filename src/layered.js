// layered.js — 레이어 합성 도트(파츠 스프라이트) 시안. 이미지 파일 없음, 전부 코드 도트.
// 파츠(망토·다리·몸·갑옷·머리·두발·투구·무기·팔…)를 각자 레이어로 그린 뒤 z순서로 합성하고,
// 합성 단계에서 ①파츠별 자동 음영 ②윗레이어가 아랫레이어에 드리우는 접촉 그림자 ③파츠 경계 셀아웃 ④외곽선(D3)을 일괄 처리.
// 장비 단계(천→가죽→구리→철)는 갑옷 레이어의 팔레트 교체 + 장식 레이어 추가로 표현.
(()=>{
const RP={
 skin:['#b87450','#e0a07a','#ffd0a4','#fff0d4'],red_face:['#7a2418','#b04030','#d86048','#f09078'],
 cloth:['#9c9068','#cfc29a','#ece0bc','#fffadc'],leather:['#43240e','#744420','#a8683a','#d8a068'],
 bronze:['#64380c','#a4601a','#d89a40','#fcd478'],iron:['#38425c','#667490','#a8b4cc','#f0f6ff'],
 gold:['#7a4a08','#c88c18','#f4c838','#fff4a8'],wood:['#4a2a12','#7a4a22','#a8743c','#d0a060'],
 blade:['#3a4258','#8a96b0','#d4dcec','#ffffff'],hair:['#140c14','#2a1c26','#46303c','#6c4c58'],
 green:['#0e4424','#20783c','#3cb058','#9ce8a0'],jade:['#164030','#2a7050','#4aa078','#a0e0c0'],
 white:['#7884a0','#b8c4d8','#e4ecf8','#ffffff'],blue:['#18306c','#2850a8','#4a80e0','#a8ccff'],
 red:['#5c0c14','#a01c24','#e03c34','#ff9a80'],crimson:['#3c0810','#7a1420','#b8283a','#f07070'],
 black:['#100c18','#262236','#423e58','#7a7894'],orange:['#7a3010','#d06020','#f89038','#ffd098'],
 rhorse:['#4a0c08','#8a2014','#c43c22','#f07a48'],rhorse_d:['#2a0604','#5a140c','#8a2416','#b04a2c'],mane:['#1a0a0a','#3a1410','#5a2418','#8a3c28'],
 pheas:['#4a2a0c','#9a6418','#e0b048','#fff0b0'],
 tp:['#1c3a88','#2c58c8','#4a86f4','#a8ccff'],te:['#6c1426','#b02a3a','#e84e4e','#ffa090'],
 dull:['#3a3632','#6a625a','#9a9088','#c8bcb0'],str:['#9c7a30','#d4b050','#ecd078','#fff0a8'],sstr:['#a89c88','#d8d0c0','#f0e8dc','#ffffff'],
 horse:['#5a3418','#8a5428','#b87c48','#dca470'],horse_d:['#3a200c','#5e3818','#80542c','#a07448'],mane2:['#2c160a','#4a2810','#6a3c1c','#8a5a2c']};
const INK='#1a1020',WHITE='#ffffff',BLUSH='#f08a7a';
const OLC=[22,14,34];

// ---------- 레이어 원본(파츠) ----------
// pix: 문자 그리드. 0~3=레이어 램프, A~D=강조색(acc), Q~T=금, M~P=칼날, W~Z=나무, k=먹선, e=흰, r=볼터치, .=투명
// mask: '#'=칠할 영역 → 파츠 단위 자동 음영(좌상단 광원)
const HEAD=["...######...",".##########.","############","############","############","############","############",".##########.",".##########.","..########..","....####...."];
const FACE=["............","............","............","............","......k..k..","......k..k..",".....r....r.","............","........k...","............","............"];
const TORSO=[".#######.","#########","#########","#########","#########","#########","#########",".#######."];
const CHEST=["##.....##","###...###","#########","#########","#########","#########"];
const CHEST_PLATE=["....","....","..#.","..#."];
const SKIRT=["###########","###########",".#########.",".##.###.##."];
const TASSET=["####.####..","####.####..","###..###...",".#....#...."];
const LEGS=["###.###.","###.###.","###.###."];
const BOOTS=["0110.0110.","01220.01220"];
const BELT=["111S11111"];
const PAUL_F=[".##.","####","####",".##."];
const PAUL_F2=["..##.",".####","#####","####.",".##.."];
const ARM_F=["##","##","##","#."];
const HAND=["21","32"];
const CAPE=[".....####","....#####","....#####","...######","...######","..#######","..#######",".########",".########","#########","########.","##.##.#.."];

// 장수별 머리 장식(신분 고유 파츠, 단계와 무관하게 유지)
const HAIR_YOUNG=["....0000......","..00111100....",".0112221110...","011222222110..","0122223222210.","01121.21.21...","0111..........","011...........","011...........",".01...........",".00..........."];
const HAIR_LONG=["....0000......","..00111100....",".0112221110...","011222222110..","0122223221110.","01121.1.......","0111..........","0111..........","0111..........","0111..........","011...........","011...........",".01..........."];
const KW_HOOD=["....######....","..##########..",".############.","##############","###.........##","##............","##............","###...........","###...........",".##...........",".#............"];
const KW_BEARD=["1......1.","12....21.","122...221",".1222221.",".1223221.","..12321..","..12221..","..1221...","...121...","...12....","...11....","....1...."];
const ZY_HELM=["......QR......","....##QR##....","..##########..",".############.","##############","#############.","Q###.....###..","###...........","##............"];
const ZY_CREST=["..AB..","..AB..",".ABC..",".ABC..","ABCD..","ABCD..","ABC...","AB....","A....."];
const LB_CROWN=["..Q.RS.Q..",".QRRSTRRQ.","QRSSTTSSRQ","QRRRRRRRRQ"];
const LB_FEATHER=["...........01","..........012","........0122.",".......0122..",".....00122...","....0122.....","...0122......","..012........",".012.........","012..........","01...........","0............"];
const LB_BAND=["############","############"];

// 꿩깃(여포 자금관): 베지어 곡선으로 생성한 2px 깃털 레이어
function feather(L,a,c,b){const pts=new Map();for(let k=0;k<=60;k++){const t=k/60,x=Math.round((1-t)**2*a[0]+2*(1-t)*t*c[0]+t*t*b[0]),y=Math.round((1-t)**2*a[1]+2*(1-t)*t*c[1]+t*t*b[1]);
 pts.set(x+','+y,t<.12?1:t>.9?3:2);pts.set(x+','+(y+1),t<.12?0:1);if(k%9==4)pts.set((x+1)+','+(y+1),0)}
 let mx=1e9,my=1e9,Mx=-1e9,My=-1e9;for(const k of pts.keys()){const[x,y]=k.split(',').map(Number);mx=Math.min(mx,x);my=Math.min(my,y);Mx=Math.max(Mx,x);My=Math.max(My,y)}
 const g=[];for(let y=my;y<=My;y++){let r='';for(let x=mx;x<=Mx;x++){const v=pts.get(x+','+y);r+=v===undefined?'.':v}g.push(r)}
 L.push({z:3,o:[mx,my],pix:g,r:'pheas'})}
// ---------- 무기 ----------
function wpnGuandao(L,x,y){ // 청룡언월도: 자루(나무) + 초승달 칼날 + 금장식
 L.push({z:40,o:[x,y-34],pix:[
 "MN........",".MNO......","..NOP.....","..MNOP....","..MNOOP...","..MNOOOP..","M.MNOOOP..","MMMNOOOOP.","..MNOOOOP.","..MNNOOOP.","..MN.NOOP.","..MNR.NOP.","..ABQRSP..","..ABQR....",".QRSST....","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..YX......","..WX......","..QR......"]})}
function wpnSpear(L,x,y){ // 용담창: 긴 창날 + 붉은 술
 L.push({z:40,o:[x,y-28],pix:[
 "...M......","..MNO.....","..MOP.....","..MOP.....","..NOP.....","..NOP.....",".QRST.....",".ABCB.....","ABBCBA....","ABA.BA....","A..YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...YX.....","...WX.....","...QR....."]})}
function wpnHalberd(L,x,y){ // 방천화극: 창날 + 양쪽 초승달 날
 L.push({z:40,o:[x,y-32],pix:[
 "....M.....","...MNO....","...MOP....","...NOP....","MN.NOP.NM.","MNNOOPONP.","MNOOOOOOP.",".MNOOOONP.","..MNQRNP..","....QR....","...ABC....","..ABCB....","..AB.BA...","..A.YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....YX....","....WX....","....QR...."]})}

// ---------- 말(레이어 분할: 먼쪽 다리/몸통/목/머리/가까운 다리/갈기/꼬리/마갑) ----------
const H_BODY=["........############......","....##################....","..######################..",".########################.","##########################","##########################","##########################",".########################.","..######################..","....######.....######....."];
const H_NECK=["....#####","...######","..#######","..#######",".#######.",".#######.","########.","#######..","#######..","######...","#####...."];
const H_HEAD=[".#.#.......",".####......","#######....","#########..","##########.","###########",".##########","..####.####","...##...##."];
const H_LEG=["####","####","###.","###.","##..","###.","###.","kkk."];
const H_TAIL=["....000","..0111.",".0122..","0122...","012....","012....","01.....","01.....","0......"];
const H_MANE=["....00","...011","..0121",".0121.","0121..","121...","21....","1....."];
const H_EYE=["kk","k."];
const H_BARD=["#########","#########","#########",".#######."];
const H_BARD2=[".#####.","#######","#######","######."];

// ---------- 장수 정의 ----------
// tiers: 갑옷 램프 [천, 가죽, 구리, 철]  acc: 강조색  cloth: 옷·망토
const HEROES={
 '관우':{f:2,skin:'red_face',hair:'hair',cloth:'green',acc:'green',tiers:['cloth','leather','bronze','jade'],build:(L,t)=>{
   L.push({z:32,o:[8,19],pix:HAIR_LONG,r:'hair'});
   L.push({z:35,o:[8,18],mask:KW_HOOD,r:'green'});
   L.push({z:36,o:[11,29],pix:KW_BEARD,r:'hair'});
   wpnGuandao(L,20,40)}},
 '조운':{f:5,skin:'skin',hair:'hair',cloth:'white',acc:'blue',tiers:['cloth','leather','bronze','white'],build:(L,t)=>{
   L.push({z:32,o:[8,19],pix:HAIR_YOUNG,r:'hair'});
   if(t>=2){L.push({z:35,o:[8,16],mask:ZY_HELM,r:t>=3?'white':'bronze'});if(t>=3)L.push({z:34,o:[6,9],pix:ZY_CREST,r:'blue'})}
   else if(t==1)L.push({z:35,o:[8,18],mask:["...######...",".##########.","############","##........##"],r:'leather'});
   else L.push({z:35,o:[8,22],mask:["##############","#............."],r:'blue'});
   wpnSpear(L,19,40)}},
 '여포':{f:1,skin:'skin',hair:'hair',cloth:'black',acc:'red',tiers:['cloth','leather','bronze','crimson'],build:(L,t)=>{
   L.push({z:32,o:[8,19],pix:HAIR_YOUNG,r:'hair'});
   L.push({z:35,o:[8,21],mask:LB_BAND,r:t>=2?'gold':'red'});
   L.push({z:36,o:[9,17],pix:LB_CROWN,r:'gold'});
   feather(L,[13,18],[15,2],[0,1]);feather(L,[16,18],[22,-2],[5,-3]);
   wpnHalberd(L,19,40)}}};

// ---------- 공통 몸(장비 단계 레이어) ----------
function bodyLayers(L,h,t){const A=h.tiers[t];
 if(!h.cape0||t>=h.cape0)L.push({z:0,o:[3,31],mask:CAPE,r:h.cloth,cape:1});
 L.push({z:10,o:[11,42],mask:LEGS,r:'black'});
 L.push({z:11,o:[11,45],pix:BOOTS,r:'leather'});
 L.push({z:15,o:[9,39],mask:SKIRT,r:h.cloth});
 if(t>=1)L.push({z:18,o:[9,39],mask:TASSET,r:A});
 L.push({z:20,o:[10,31],mask:TORSO,r:h.cloth});
 L.push({z:25,o:[10,32],mask:t==0?["##.....##","###...###"]:CHEST,r:A});
 if(t>=2)L.push({z:26,o:[13,34],pix:["Q..Q",".RS.","QSTQ",".RS."],r:'gold'});
 L.push({z:27,o:[10,38],pix:t>=2?["111QS1111"]:["111RS1111"],r:'leather'});
 L.push({z:30,o:[9,21],mask:HEAD,r:h.skin});
 L.push({z:31,o:[9,21],pix:FACE,r:h.skin,noSh:1});
 if(t>=1)L.push({z:45,o:[17,32],mask:t>=3?PAUL_F2:PAUL_F,r:A});
 if(t>=3)L.push({z:46,o:[18,32],pix:["QR","RS"],r:'gold'});
 L.push({z:44,o:[19,34],mask:ARM_F,r:h.cloth});
 L.push({z:48,o:[19,37],pix:HAND,r:h.skin})}

// ---------- 합성 엔진 ----------
function shadeMask(m,flat){ // 파츠별 자동 음영: 광원(좌상) 쪽 거리 / 그림자 쪽 거리
 const H=m.length,W=Math.max(...m.map(r=>r.length)),In=(x,y)=>y>=0&&y<H&&x>=0&&x<W&&m[y][x]=='#';
 const out=[];for(let y=0;y<H;y++){out.push([]);for(let x=0;x<W;x++){if(!In(x,y)){out[y].push(-1);continue}
  let dl=0;while(In(x-dl-1,y-dl-1)&&In(x-dl-1,y)&&In(x,y-dl-1))dl++;
  let ds=0;while(In(x+ds+1,y+ds+1)&&In(x+ds+1,y)&&In(x,y+ds+1))ds++;
  let dlh=0;while(In(x-dlh-1,y))dlh++;let dsh=0;while(In(x+dsh+1,y))dsh++;
  let i;if(flat){out[y].push(ds==0&&(!In(x+1,y)||!In(x,y+1))?1:2);continue}if(dl==0&&(!In(x,y-1)||!In(x-1,y)))i=3;else if(ds==0&&(!In(x+1,y)||!In(x,y+1)))i=0;else{const tt=(dl+dlh*.6)/(dl+ds+(dlh+dsh)*.6+.01);i=tt<.42?2:1}
  out[y].push(i)}}return out}
function resolve(ch,r,h){
 if(ch>='0'&&ch<='3')return[r,+ch];
 const g=(s,rp)=>s.includes(ch)?[rp,s.indexOf(ch)]:null;
 return g('ABCD',RP[h.acc])||g('QRST',RP.gold)||g('MNOP',RP[h.bl||'blade'])||g('WXYZ',RP.wood)||(ch=='k'?['INK',0]:ch=='e'?['WHITE',0]:ch=='r'?['BLUSH',0]:ch=='s'?[RP.str,2]:null)}

function compose(L,W,H,h,opt){const N=W*H,buf=new Array(N).fill(null);
 L.sort((a,b)=>a.z-b.z).forEach((ly,li)=>{const r=RP[ly.r]||RP.iron,[ox,oy]=ly.o;
  const put=(x,y,v)=>{x+=ox;y+=oy;if(x<0||y<0||x>=W||y>=H)return;buf[y*W+x]={z:ly.z,li,R:v[0],i:v[1],noSh:ly.noSh}};
  if(ly.mask){const s=opt.shade?shadeMask(ly.mask,ly.flat):null;ly.mask.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]=='#')put(x,y,[r,s?s[y][x]:1])})}
  else ly.pix.forEach((row,y)=>{for(let x=0;x<row.length;x++){if(row[x]=='.')continue;const v=resolve(row[x],r,h);if(v)put(x,y,v)}})});
 const at=(x,y)=>x<0||y<0||x>=W||y>=H?null:buf[y*W+x];
 if(opt.contact){const sh=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=at(x,y);if(!p||typeof p.R=='string'||p.noSh)continue;
  const q=at(x-1,y-1),q2=at(x,y-1);if((q&&q.z>p.z&&q.li!==p.li)||(q2&&q2.z>p.z&&q2.li!==p.li))sh.push(p)}
  sh.forEach(p=>p.i=Math.max(0,p.i-1))}
 if(opt.selout){const so=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=at(x,y);if(!p||typeof p.R=='string'||p.noSh)continue;
  for(const[dx,dy]of[[1,0],[0,1]]){const q=at(x+dx,y+dy);if(q&&q.z<p.z-1&&q.li!==p.li){so.push(p);break}}}
  so.forEach(p=>p.i=0)}
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),d=g.createImageData(W,H);
 const hex=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
 for(let k=0;k<N;k++){const p=buf[k];if(!p)continue;const col=p.R=='INK'?INK:p.R=='WHITE'?WHITE:p.R=='BLUSH'?BLUSH:p.R[p.i];const v=hex(col);d.data.set([v[0],v[1],v[2],255],k*4)}
 g.putImageData(d,0,0);if(opt.outline)ring(c);return c}
function ring(c){const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d.data[(y*w+x)*4+3]>40;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
  if(A(x,y)&&!A(x,y-1)&&d.data[i]+d.data[i+1]+d.data[i+2]>=200){o[i]=Math.min(255,d.data[i]*1.16+8);o[i+1]=Math.min(255,d.data[i+1]*1.16+8);o[i+2]=Math.min(255,d.data[i+2]*1.12+10)}
  if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){o[i]=OLC[0];o[i+1]=OLC[1];o[i+2]=OLC[2];o[i+3]=255}}
 g.putImageData(new ImageData(o,w,h),0,0)}

// 레이어 목록 생성(프레임 i: 대기 숨쉬기·망토 흔들림)
function layers(name,t,i){const h=typeof name=='string'?HEROES[name]:name,L=[];(h.body||bodyLayers)(L,h,t);h.build(L,t);
 const bob=[0,0,1,1][i%4],wave=[0,1,1,0][i%4];
 for(const ly of L){if(ly.z>=15&&!(ly.r=='black'&&ly.z==10)&&ly.z!=11)ly.o=[ly.o[0],ly.o[1]+bob];if(ly.cape)ly.o=[ly.o[0]-wave,ly.o[1]+bob]}
 // 칼날·투구 장식의 흔들림 방지: 무기는 손과 함께 bob(위에서 처리됨)
 if(h.f==1)mount(L,h,t,i);return L}
// 기병: 다리·치마 레이어를 앉은 다리로 교체하고 기수 전체를 말 위로 이동 + 말 레이어 추가
function mount(L,h,t,i){const rm=L.filter(l=>l.z==10||l.z==11||l.z==15||l.z==18);rm.forEach(l=>L.splice(L.indexOf(l),1));
 const dx=3,dy=h.sb?2:-1;for(const l of L)l.o=[l.o[0]+dx,l.o[1]+dy+ (l.cape?-2:0)];
 const n0=L.length;const A=h.tiers[t],ld=[[0,0,0,0],[0,1,0,1],[0,0,0,0],[1,0,1,0]][i%4],hb=[0,0,1,1][i%4];
 L.push({z:-6,o:[11,49+ld[0]],mask:H_LEG,r:h.hd||'rhorse_d'},{z:-6,o:[30,49+ld[1]],mask:H_LEG,r:h.hd||'rhorse_d'});
 L.push({z:-4,o:[0,41+hb],pix:H_TAIL,r:h.mn||'mane'});
 L.push({z:-3,o:[6,40+hb],mask:H_BODY,r:h.hr||'rhorse'});
 L.push({z:-2,o:[27,31+hb],mask:H_NECK,r:h.hr||'rhorse'});
 L.push({z:-1,o:[33,26+hb],mask:H_HEAD,r:h.hr||'rhorse'});
 L.push({z:0,o:[28,29+hb],pix:H_MANE,r:h.mn||'mane'});
 L.push({z:1,o:[37,30+hb],pix:H_EYE,r:'mane'});
 L.push({z:2,o:[8,49+ld[2]],mask:H_LEG,r:h.hr||'rhorse'},{z:2,o:[27,49+ld[3]],mask:H_LEG,r:h.hr||'rhorse'});
 if(t>=1)L.push({z:5,o:[14,40+hb],mask:H_BARD,r:t==1?'leather':h.acc});
 if(t>=2)L.push({z:6,o:[35,28+hb],mask:["..##",".###","####","###."],r:A});
 if(t>=3)L.push({z:7,o:[14,43+hb],pix:["Q.Q.Q.Q.Q"],r:'gold'});
 if(h.sb){L.push({z:12,o:[17,37+hb],mask:["#####","#####","####.","###.."],r:'black'});L.push({z:13,o:[17,41+hb],pix:["01110","12221"],r:'leather'})}
 else{L.push({z:12,o:[16,38+hb],mask:["####","####","###.","##.."],r:'black'});L.push({z:13,o:[16,42+hb],pix:["0110","1220"],r:'leather'})}
 for(let k=n0;k<L.length;k++)if(L[k].z<12)L[k].horse=1;
 // 기수도 말과 함께 들썩임
 for(const l of L)if(l.z>=12||l.cape)l.o=[l.o[0],l.o[1]+hb]}

// ---------- 병사 6종 ----------
// 병사 전용 큰 머리·굵은 몸(전장 0.75배 축소 후에도 읽히도록). 팀색=옷·강조색, 단계=갑옷·칼날 팔레트.
const MAT=['cloth','leather','bronze','iron'],BL=['dull','blade','bronze','blade'];
const SB={
 head:["....######....","..##########..",".############.","##############","##############","##############","##############","##############","##############",".############.",".############.","..##########..","....######...."],
 face:["..............","..............","..............","..............","..............","..............","........k..k..","........k..k..","........k..k..","..............","..............","..............",".............."],
 hair:[".....00000......","...0011111100...","..011222221110..",".01122222222110.",".01222.1.21.21..",".0121...........",".011............",".011............","..01............"],
 torso:[".##########.","############","############","############","############","############","############","############",".##########."],
 chest:["###......###","####....####","############","############","############","############"],
 skirt:["##############","##############",".############.",".###.####.###."],
 tasset:["#####.#####...","#####.#####...","####..####...."],
 legs:["####..####","####..####","####..####"],boots:["01110.01110","012221.012221","000000.000000"],
 arm:["###","###","###","###"],hand:["322","221"],paul:[".###.","#####","#####",".###."],paul2:["..###.",".#####","######","#####.",".###.."],
 cape:["......#####",".....######","....#######","...########","...########","..#########","..#########",".##########",".##########","###########","##########.","##.##.##..."]};
function sbBody(L,h,t){const A=MAT[t];
 if(t>=3)L.push({z:0,o:[1,30],mask:SB.cape,r:h.cloth,cape:1});
 L.push({z:10,o:[9,41],mask:SB.legs,r:'black'});
 L.push({z:11,o:[8,44],pix:SB.boots,r:'leather'});
 L.push({z:15,o:[7,38],mask:SB.skirt,r:h.cloth});
 if(t>=1)L.push({z:18,o:[7,38],mask:SB.tasset,r:A});
 L.push({z:20,o:[8,30],mask:SB.torso,r:h.cloth});
 if(t>=1)L.push({z:25,o:[8,30],mask:SB.chest,r:A});
 if(t>=2)L.push({z:26,o:[12,32],pix:["Q..Q",".RS.","QSTQ",".RS."],r:'gold'});
 L.push({z:27,o:[8,37],pix:[t>=2?"1111QS111111":"1111RS111111"],r:'leather'});
 L.push({z:30,o:[7,18],mask:SB.head,r:h.skin,flat:1});
 L.push({z:31,o:[7,18],pix:SB.face,r:h.skin,noSh:1});
 if(t>=1)L.push({z:45,o:[16,29],mask:t>=3?SB.paul2:SB.paul,r:A});
 if(t>=3)L.push({z:46,o:[18,29],pix:["QR","RS"],r:'gold'});
 L.push({z:44,o:[18,32],mask:SB.arm,r:h.cloth});
 L.push({z:48,o:[19,35],pix:SB.hand,r:h.skin})}
function headgear(L,t,team,archer){
 if(archer){L.push({z:35,o:[3,14],mask:["........####........","......########......","....############....","..################..","####################"],r:'str'});
  L.push({z:36,o:[7,17],pix:[t>=2?"AAAAAAAAAAAAAA":t==1?"11111111111111":"22222222222222"],r:t==0?'str':'leather'});
  if(t>=3)L.push({z:34,o:[12,8],pix:[".A.","ABA","ABC","ABC",".B."],r:team});return}
 if(t==0){L.push({z:35,o:[7,21],mask:["##############","##############"],r:team});L.push({z:35,o:[3,22],pix:["ABB.","BAA.",".B.."],r:team});return}
 if(t==1){L.push({z:35,o:[6,15],mask:["....########....","..############..",".##############.","################","##............##","##..............","##.............."],r:'leather'});return}
 L.push({z:35,o:[6,14],mask:["......####......","....########....","..############..",".##############.","################","################","####........####","###.............","###.............","##.............."],r:t==2?'bronze':'iron'});
 L.push({z:36,o:[6,19],pix:["Q..Q..Q..Q..Q..Q"],r:'gold'});
 if(t==3)L.push({z:34,o:[11,7],pix:["..AB..",".ABC..",".ABCD.","..BCD.","..BC..","..B..."],r:team});}
function bowPix(){const g=[];for(let y=0;y<23;y++){const x=1+Math.round(5*Math.sin(Math.PI*y/22));const r='s'.padEnd(9,'.').split('');
  if(x<=2){r[1]='W';r[2]='X'}else{r[x]='W';r[x+1]='X'}if(y<1||y>21)r[0]='.';g.push(r.join(''))}return g}
function soldierDef(f,team){const tr=team=='e'?'te':'tp';
 const h={f,sb:1,body:sbBody,skin:'skin',hair:'hair',cloth:tr,acc:tr,tiers:MAT,hr:'horse',hd:'horse_d',mn:'mane2',build(L,t){
  L.push({z:32,o:[6,17],pix:SB.hair,r:'hair'});headgear(L,t,tr,f==6);h.bl=BL[t];
  const shaft=n=>Array(n).fill("...YX....");
  if(f==1||f==5)L.push({z:40,o:[18,8],pix:["....M....","...MNO...","...MOP...","...MOP...","...NOP...","...NOP...","..QRST...","..ABCB...",".ABBCBA..",".ABA.BA..",".A.YX.A..",...shaft(f==1?24:26),"...WX...."]});
  if(f==2)L.push({z:40,o:[18,8],pix:["....M....","...MNO...","...MOP...","...NOP...","...NOPNM.","...NOOOOP","...NOP.NP","...NOP...","..QRST...","...AB....",...shaft(26),"...WX...."]});
  if(f==3){L.push({z:42,o:[19,24],pix:[".......MP","......MOP",".....MOP.","....MOP..","...MOP...","..MOP....","QRMP.....",".QRS.....","..WX.....",".WX......"]});
   L.push({z:47,o:[5,31],pix:["...1111...",".11222211.","1222AA2221","12AABBAA21","12ABBQBA21","12ABQTQA21","12ABBQBA21","12AABBAA21","1222AA2221",".11222211.","...1111..."],r:t==0?'wood':MAT[t]})}
  if(f==4)L.push({z:47,o:[8,29],pix:["...............MN","...............MN","..............WXN","..............WXN","WWXXXXXXXXXXXXXXOP","WXXYYYYYYYYYYYXXOP","WXXXXXXXXXXXXXXXN.","WX..WX.........WXN","W....WX........WXN","...............MN","...............MN"]});
  if(f==6){L.push({z:5,o:[3,28],pix:[".B.B.",".ABAB","12221","12221","12221","12221","12221","12221","11111"],r:'leather'});
   const b=bowPix();b[11]='YYYYYYYMP';L.push({z:47,o:[20,25],pix:b});L.push({z:46,o:[14,36],pix:["ABAYYY"]})}}};
 return h}
// ---------- 장수 2차(고증): 병사와 같은 몸(SB)·레고 눈, 인물별 관모·수염·무기·복식 ----------
Object.assign(RP,{tan:['#7a4a30','#a86a48','#c88a62','#e0aa80'],navy:['#141c34','#24305a','#3a4a80','#6a7cb0'],robeY:['#5a4a18','#8a7428','#b89c40','#e0c870'],
 purple:['#3c1c58','#6a38a0','#9a64d0','#cca8f4'],whorse:['#7c7c8c','#b4b4c4','#e0e0ec','#ffffff'],whorse_d:['#5a5a68','#8a8a98','#aeaebc','#d0d0dc'],gmane:['#6a6a78','#9a9aa8','#c4c4d0','#e8e8f0']});
const ROBE=["##############","##############","##############","###############","###############","################","################","################"];
function hBody(L,h){const A=h.armor;
 if(h.cape)L.push({z:0,o:[1,30],mask:SB.cape,r:h.cape,cape:1});
 L.push({z:10,o:[9,41],mask:SB.legs,r:'black'});
 L.push({z:11,o:[8,44],pix:SB.boots,r:'leather'});
 if(h.robe)L.push({z:15,o:[6,38],mask:ROBE,r:h.robe});else L.push({z:15,o:[7,38],mask:SB.skirt,r:h.cloth});
 if(!h.robe&&A)L.push({z:18,o:[7,38],mask:SB.tasset,r:A});
 L.push({z:20,o:[8,30],mask:SB.torso,r:h.robe||h.cloth});
 if(h.trim)L.push({z:21,o:[6,30],pix:["..00........","..00........",...Array(6).fill("......00......"),"..................","..................","..................","..................",".................",".................","0000000000000000"],r:h.trim});
 if(A)L.push({z:25,o:[8,30],mask:SB.chest,r:A});
 if(A)L.push({z:26,o:[12,32],pix:["Q..Q",".RS.","QSTQ",".RS."],r:'gold'});
 L.push({z:27,o:[8,37],pix:["1111QS111111"],r:h.belt||'leather'});
 L.push({z:30,o:[7,18],mask:SB.head,r:h.skin,flat:1});
 L.push({z:31,o:[7,18],pix:SB.face,r:h.skin,noSh:1});
 if(A){L.push({z:45,o:[16,29],mask:SB.paul2,r:A});L.push({z:46,o:[18,29],pix:["QR","RS"],r:'gold'})}
 L.push({z:44,o:[18,32],mask:SB.arm,r:h.robe||h.cloth});
 L.push({z:48,o:[19,35],pix:SB.hand,r:h.skin})}
const HAIR=o=>({z:32,o:[6,17],pix:SB.hair,r:'hair'});
const HELM=["......####......","....########....","..############..",".##############.","################","################","####........####","###.............","###.............","##.............."];
const shaftN=(n,p)=>Array(n).fill(p||"...YX....");
const H2={
 '관우':{f:2,skin:'red_face',cloth:'green',robe:'green',armor:'jade',acc:'green',bl:'blade',note:'금테 두른 녹건과 옥 장식·뒤로 날리는 두건 끈·녹포·대춧빛 얼굴·가슴까지 내려오는 긴 수염(미염공)·청룡언월도',
  build(L){L.push(HAIR());
   L.push({z:35,o:[5,9],mask:["........##.......","......######.....",".....########....","....##########...","...############..","...############..","..##############.","..##############.",".################",".################","#################","###.............#","###..............","###..............","##..............."],r:'green'});
   L.push({z:36,o:[6,19],pix:["QRRRSRRRRRRRRRRQ"],r:'gold'});L.push({z:37,o:[13,14],pix:[".QQ.","QABQ","QBCQ","QBBQ",".QQ."],r:'green'});L.push({z:37,o:[12,8],pix:[".QR.","QRST"],r:'gold'});
   L.push({z:3,o:[0,19],mask:["..###",".###.","###..","##...","##...","###..",".##..","..#..","..##.","...#."],r:'green'});
   L.push({z:47,o:[14,28],pix:[".11.11.","1222221","1222221","1223221",".12221.",".12321.",".12221.","..121..","..121..","..12...","...1..."],r:'hair'});
   L.push({z:40,o:[19,3],pix:["MN........",".MNO......","..NOP.....","..MNOP....","..MNOOP...","..MNOOOP..","M.MNOOOP..","MMMNOOOOP.","..MNOOOOP.","..MNNOOOP.","..MN.NOOP.","..MNR.NOP.","..ABQRSP..","..ABQR....",".QRSST....",...shaftN(26,"..YX......"),"..WX......","..QR......"]})}},
 '장비':{f:5,skin:'tan',cloth:'black',armor:'black',cape:'red',acc:'red',bl:'blade',note:'표두환안(표범 머리·고리눈)·범 수염·검은 갑옷에 붉은 망토·뱀처럼 굽은 장팔사모',
  build(L){L.push(HAIR());L.push({z:35,o:[6,14],mask:HELM,r:'black'});L.push({z:36,o:[6,19],pix:["Q..Q..Q..Q..Q..Q"],r:'gold'});
   L.push({z:36,o:[6,11],pix:["11..........11..","121........121..","1221......1221..",".QQ........QQ..."],r:'black'});
   L.push({z:37,o:[11,15],pix:["..Q..Q..",".QRSSRQ.","QRSTTSRQ","..Q..Q.."],r:'gold'});
   L.push({z:34,o:[11,8],pix:["..AB...",".ABCB..",".ABCDB.","ABCDCB.",".ABCC..","..BB..."],r:'red'});
   L.push({z:37,o:[14,22],pix:["k....k",".kkkk."]});L.push({z:37,o:[14,24],pix:["e..e"]});
   L.push({z:47,o:[10,28],pix:["1..11....11..1","11.11222211.11",".112222222211.","11222222222211",".122222222221.","1.1222222221.1","..1.122221.1..","....1.11.1...."],r:'hair'});
   L.push({z:40,o:[18,2],pix:["....M....","....NO...","...MO....","...NO....","....NO...","....MO...","...MN....","...NO....","....NO...","...MO....","..QRST...","..ABCB...",".ABCDCBA.",".ABCBCBA.","..A.YXA..","....YX...",...shaftN(26),"...WX...."]})}},
 '조운':{f:5,skin:'skin',cloth:'white',armor:'white',cape:'green',acc:'red',bl:'blade',note:'백포은갑(흰 전포·은빛 갑옷)·은 투구에 큰 붉은 술·촉 녹색 망토·젊은 얼굴·용 장식 애각창',
  build(L){L.push(HAIR());L.push({z:35,o:[6,14],mask:HELM,r:'white'});L.push({z:36,o:[6,19],pix:["QRQRQRQRQRQRQRQR"],r:'gold'});
   L.push({z:37,o:[11,13],pix:["...QQ...","..QRSQ..",".QRSTSQ.","QRS..SRQ"],r:'gold'});
   L.push({z:34,o:[9,4],pix:["....AB...","...ABCB..","..ABCDCB.","..ABCDDB.",".ABCDDCB.",".ABCDCB..","..ABCCB..","..ABCB...","...BCB...","...BB....","....B...."],r:'red'});
   L.push({z:40,o:[17,2],pix:[".....M....","....MNO...","....MOP...","...MNOP...","...MNOP...","....NOP...","....NOP...","....NOP...",".QQRSTQQ..","..QRSTQ...","...ABCB...","..ABCDCBA.",".ABCDDCBA.",".ABCB.BCA.",".AB.YX.BA.","..A.YX..A.","....YX....",...shaftN(24,"....YX...."),"....WX...."]})}},
 '유비':{f:3,skin:'skin',cloth:'robeY',robe:'robeY',armor:null,acc:'green',bl:'blade',note:'관(상투관)·누런 도포·큰 귀(정사: 귀가 어깨까지)·가는 수염·쌍고검(두 자루 검)',
  build(L){L.push(HAIR());L.push({z:36,o:[11,11],pix:["...00...","..0110..","..0120..","QRSSSSRQ","..0110..",".001100."],r:'black'});
   L.push({z:47,o:[14,28],pix:[".111.","1...1","..1..","..1.."],r:'hair'});L.push({z:33,o:[9,22],pix:["11","12","22","12","12","1."],r:'skin'});
   L.push({z:42,o:[19,29],pix:[".......MP","......MOP",".....MOP.","....MOP..","...MOP...","..MOP....","QRMP.....",".QRS.....","..WX.....",".WX......"]});
   L.push({z:43,o:[5,31],mask:[".##","###","###","###","###"],r:'robeY'});L.push({z:48,o:[4,35],pix:["223","122"],r:'skin'});L.push({z:46,o:[-1,29],pix:["PM.......","POM......",".POM.....","..POM....","...POM...","....POM..",".....PMRQ","......SRQ","......XW.",".......XW"]})}},
 '조조':{f:3,skin:'skin',cloth:'black',robe:'black',armor:'black',acc:'purple',bl:'blade',belt:'purple',note:'높은 검은 관(진현관)·검은 도포에 갑옷·짧은 수염·의천검',
  build(L){L.push(HAIR());L.push({z:36,o:[10,9],pix:[".....00..","....0110.","...01210.","..012210.",".0122210.","QRRRRRRRQ"],r:'black'});
   L.push({z:47,o:[14,28],pix:["1...1",".111.","..21.","..1.."],r:'hair'});
   L.push({z:42,o:[19,28],pix:[".......MP","......MOP",".....MOP.","....MOP..","...MOP...","..MOP....","..OP.....","QRAS.....",".QRS.....","..WX.....",".WX......"]})}},
 '제갈량':{f:4,skin:'skin',cloth:'white',robe:'white',trim:'navy',armor:null,acc:'navy',bl:'blade',note:'윤건(검푸른 선비 두건)·흰 학창의에 검은 단·가는 긴 수염·백우선(흰 깃털 부채)',
  build(L){L.push(HAIR());L.push({z:35,o:[7,14],mask:["...######.....","..########....",".##########...","##############","##############","#............."],r:'navy'});
   L.push({z:3,o:[3,19],mask:["##.","###",".##",".##","..#"],r:'navy'});
   L.push({z:47,o:[14,28],pix:["1...1",".111.","..1..","..1..","..1..","..1.."],r:'hair'});
   L.push({z:49,o:[18,30],pix:["..3333.",".333332","3333322","333322.",".3222..","..QR...","..WX...","...W..."],r:'white'})}},
 '손권':{f:1,skin:'skin',cloth:'red',armor:'bronze',acc:'red',bl:'blade',hr:'horse',hd:'horse_d',mn:'mane2',note:'오의 붉은 전포·황금 관·자줏빛 수염(자염)·검, 갈색 말',
  build(L){L.push(HAIR());L.push({z:36,o:[9,14],pix:["..Q.RS.Q..",".QRRSTRRQ.","QRSSTTSSRQ","QRRRRRRRRQ"],r:'gold'});
   L.push({z:47,o:[14,28],pix:["1...1",".121.",".121.","..1.."],r:'purple'});
   L.push({z:42,o:[19,29],pix:[".......MP","......MOP",".....MOP.","....MOP..","...MOP...","..MOP....","QRMP.....",".QRS.....","..WX.....",".WX......"]})}},
 '마초':{f:1,skin:'skin',cloth:'white',armor:'white',acc:'red',bl:'blade',hr:'whorse',hd:'whorse_d',mn:'gmane',note:'금마초: 사자 장식 은 투구·백포은갑·창, 흰 말',
  build(L){L.push(HAIR());L.push({z:35,o:[6,14],mask:HELM,r:'white'});L.push({z:36,o:[14,12],pix:["..QQQ..",".QRRRQ.","QRkRkRQ","QRRSRRQ",".QSTSQ.","..QQQ.."],r:'gold'});
   L.push({z:40,o:[18,6],pix:["....M....","...MNO...","...MOP...","...MOP...","...NOP...","...NOP...","..QRST...","..ABCB...",".ABBCBA..",".ABA.BA..",...shaftN(27),"...WX...."]})}},
 '여포':{f:1,skin:'skin',cloth:'black',armor:'crimson',acc:'red',bl:'blade',hr:'rhorse',hd:'rhorse_d',mn:'mane',note:'자금관과 두 가닥 꿩깃·붉은 갑옷·방천화극, 적토마 (1차 시안 유지)',
  build(L){L.push(HAIR());L.push({z:35,o:[7,18],mask:["##############","##############"],r:'gold'});L.push({z:36,o:[9,14],pix:["..Q.RS.Q..",".QRRSTRRQ.","QRSSTTSSRQ","QRRRRRRRRQ"],r:'gold'});
   feather(L,[13,15],[15,-1],[0,-2]);feather(L,[16,15],[22,-5],[5,-6]);
   L.push({z:40,o:[17,2],pix:["....M.....","...MNO....","...MOP....","...NOP....","MN.NOP.NM.","MNNOOPONP.","MNOOOOOOP.",".MNOOOONP.","..MNQRNP..","....QR....","...ABC....","..ABCB....","..AB.BA...","..A.YX....",...shaftN(30,"....YX...."),"....WX...."]})}}};
function heroDef2(name){const d=H2[name];return Object.assign({sb:1,body:hBody,tiers:['','','',''],build:d.build},d)}

// ---------- 전체 장수 생성기(등급별 디테일 차등) ----------
// S=고유 파츠·금장·망토·깃장식, A=진영색 갑옷·술 장식, B=천·가죽 간소 복장. 손으로 그린 9명(H2)·여포(1차)는 그대로 사용.
Object.assign(RP,{hairB:['#2a1608','#4a2a12','#6a4020','#8a5a30'],hairG:['#1a1a22','#30303c','#4a4a58','#6a6a7a'],skinD:['#9a5c3c','#c88660','#e8b088','#f8d4b0'],gray:['#3a3640','#6a6670','#a09ca8','#d8d4dc'],ochre:['#5a3c08','#9a6c14','#d0a030','#f4dc80'],bhorse:['#141018','#2c2430','#4a3e4c','#766a78'],bhorse_d:['#0a080c','#1c1620','#2e2632','#4a3e4e'],
 vine:['#3a3010','#6a5a20','#9a8838','#c8b868'],fem:['#c08060','#e8b090','#ffd8bc','#fff4e8']});
const FAC={W:['blue','iron','위'],S:['green','iron','촉'],O:['red','bronze','오'],Y:['ochre','bronze','원소'],D:['purple','black','군웅'],H:['crimson','iron','한'],C:['orange','iron','반동탁 연합'],N:['orange','leather','남만']};
const CIVIL=new Set('방통 법정 곽가 가후 사마의 순욱 순유 정욱 서서 진궁 허유 저수 전풍 곽도 노숙 장소 제갈근 마량 장완 비의 손건 간옹 미축 이유 우번 감택 고옹 보즐 육적 여범 마속 황권 등지 유표 유장 도겸 원술 장각 장보 장량 제갈각 동윤 위관'.split(' '));
// 이름|머리|수염|수염색|피부|몸|무기|말|고증 메모   (빈 칸=기본값)
const SPEC_RAW=`
안량|helm|full||||glaive||원소군 선봉 맹장. 원소군 황금빛 갑옷, 대도
등애|helm|short|||||bhorse|촉 정벌의 위 명장. 위군 청색 갑옷, 검은 말
태사자|helm|short||||twinhal||단극 두 자루(쌍극)와 활의 명수, 오 붉은 갑옷
감녕|feathers|short||||halberd||금범적 출신: 등에 깃털, 허리에 방울(금방울)
장료|helm|full||||halberd||합비의 장료. 위 청색 갑옷, 극
여몽|helm|short||||halberd||괄목상대. 오 붉은 갑옷, 극
하후돈|helm|full|||patch|sword||화살에 한쪽 눈을 잃은 외눈 장수(안대)
황개|helm|long|white|||whip||오의 노장. 흰 수염, 철편(쇠채찍), 고육계
손책|helm|none||||sword||소패왕. 젊은 얼굴, 붉은 갑옷, 검
허저|band|short|||bare|bigsword||호치. 웃통 벗고 싸운 나의(裸衣) 일화, 대도
손견|redscarf|full||||bigsword||강동의 호랑이. 붉은 두건(적책), 고정도
위연|helm|full||||bigsword||촉 맹장. 대도, 짙은 수염
육손|guan|none||||sword||서생 출신 대도독. 젊은 얼굴, 문관 관에 갑옷
노숙|guan|full||||scroll||오의 외교가. 두툼한 수염, 죽간
곽가|guan|none||||scroll||요절한 천재 책사. 젊은 얼굴, 죽간
강유|helm|stub||||spear||제갈량의 후계자. 창, 촉 녹색 갑옷
주유|guan|none||||sword||미주랑. 수염 없는 미남, 붉은 전포, 검
가후|tallguan|thin|gray|||scroll||노련한 책사. 높은 관, 희끗한 수염
사마의|tallguan|thin||||fan||낭고의 상. 검은 관, 긴 수염, 깃털 부채
문추|helm|full||||spear||원소군 맹장. 황금빛 갑옷, 창
맹획|feathers|full||tan|fur|spear||남만왕. 깃털 관, 짐승 가죽, 검붉은 피부
하후연|helm|short||||bow||신속한 기습의 명장. 활
황충|helm|long|white|||bow||노익장. 흰 긴 수염, 백발백중의 활
원소|crown|full||||sword|whorse|사세삼공 명문가. 금관, 황금 갑옷, 백마
방통|hood|scruff||||fan||봉추. 수수한 두건, 덥수룩한 수염, 부채
순욱|guan|short||||scroll||왕좌지재. 단정한 관, 죽간
동탁|tallguan|full||||halberd|bhorse|상국 동탁. 검은 관, 거구, 극
장각|turban|long|||robe|staff||황건적 천공장군. 누런 두건, 도사 도포, 구절장
마대|helm|none||||spear||마초의 사촌. 서량 기병, 젊은 얼굴
방덕|helm|full||||bigsword||관을 짊어지고 출전한 결의. 대도
한수|helm|long|gray|||spear||서량 군벌. 희끗한 긴 수염
공손찬|helm|short||||spear|whorse|백마장사. 흰 말 기병대
조창|helm|full|yellow|||spear||황수아(누런 수염의 아이)
전위|band|full||||twinhal||고대 악래. 쌍철극, 두건
관평|guan|none||||glaive||관우의 양자. 녹색 전포, 언월도
주태|helm|short|||scar|halberd||손권을 지키다 온몸에 남은 상처(흉터)
화웅|helm|full||||bigsword||동탁군 맹장. 대도
국의|helm|short||||crossbow||원소군 노병(강노) 지휘관
마량|guan|none|||brow|scroll||백미(흰 눈썹). 마씨오상 중 으뜸
고순|helm|short||||spear||함진영(적진을 함락하는 부대) 지휘관
서황|helm|full||||axe||큰 도끼(대부)
정보|helm|long|gray|||spear||오의 숙장. 희끗한 수염
엄안|helm|long|white|||bow||노장. 흰 수염, 활
손상향|hairF|none||fem||bow||손권의 누이. 무장한 시녀를 거느린 여장부, 활
축융|feathers|none||tan||knives||남만 왕비. 비도(던지는 칼)
관흥|guan|none||||glaive||관우의 아들. 녹색 전포
원술|crown|short|||robe|scroll||옥새로 황제를 참칭. 금관
황보숭|helm|full||||spear||한의 명장. 황건 토벌
서서|hood|none||||sword||격검을 즐긴 협객 출신 책사
장소|guan|long|gray|||scroll||오의 원로 문신. 희끗한 긴 수염
제갈근|guan|full||||scroll||제갈량의 형. 오의 문신
정욱|guan|long|gray|||scroll||위의 원로 책사
장포|helm|tiger||||snake||장비의 아들. 검은 갑옷, 사모
주창|band|full||tan||glaive||관우의 청룡도를 받드는 시종
올돌골|feathers|full||tan|vine|spear||등갑군(덩굴 갑옷)의 왕
타사대왕|feathers|full||tan|fur|spear||남만 독룡동의 왕
장보|turban|short|||robe|staff||황건적 지공장군. 누런 두건
장량|turban|short|||robe|staff||황건적 인공장군. 누런 두건
미축|guan|short||||scroll||거상 출신 문관
채모|band|short||||sword||형주 수군 도독
`;
const SPEC={};SPEC_RAW.trim().split('\n').forEach(l=>{const a=l.split('|');SPEC[a[0]]={hg:a[1],bd:a[2],bc:a[3],sk:a[4],ex:a[5],wp:a[6],hr:a[7],note:a[8]}});
const hsh=s=>{let x=7;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x};
const BEARD={stub:[0,0,[".111.","1...1"]],goatee:[0,0,[".111.","1...1","..1..","..1.."]],short:[-1,0,[".11111.","1222221",".12221.","..111.."]],
 full:[-2,0,["1.11111.1","122222221","122222221",".1222221.","..12221..","...111..."]],long:[0,0,[".11.11.","1222221","1222221",".12221.",".12221.","..121..","..121..","...1..."]],
 thin:[0,0,["1...1",".111.","..1..","..1..","..1..","..1.."]],scruff:[-1,0,["1.1.1.1","1212121",".12221.","1.121.1"]],
 tiger:[-3,0,["1.11....11.1",".1122222211.","112222222211",".1222222221.","1.12222221.1","..1.1221.1..","....1..1...."]]};
const WPN={
 spear:g=>({z:40,o:[18,6],pix:["....M....","...MNO...","...MOP...","...MOP...","...NOP...","...NOP...",g=='B'?"...YX....":"..QRST...",g=='B'?"...YX....":"..ABCB...",g=='S'?".ABBCBA..":"...YX....",g=='S'?".ABA.BA..":"...YX....",...shaftN(26),"...WX...."]}),
 halberd:g=>({z:40,o:[18,6],pix:["....M....","...MNO...","...MOP...","...NOP...","...NOPNM.","...NOOOOP","...NOP.NP","...NOP...",g=='B'?"...YX....":"..QRST...",g=='B'?"...YX....":"...AB....",g=='S'?"..ABBA...":"...YX....",...shaftN(26),"...WX...."]}),
 glaive:g=>({z:40,o:[17,3],pix:["..MN......","..MNO.....","..MNOP....","..MNOP....","..MNOOP...","..MNOOP...","..MNOOP...","...MNOP...","....NP....",g=='B'?"....YX....":"...QRS....",g=='B'?"....YX....":"...ABC....",...shaftN(28,"....YX...."),"....WX...."]}),
 bigsword:g=>({z:42,o:[18,18],pix:[".....MNP",".....MNOP","....MNOP.","....MNOP.","...MNOP..","...MNOP..","..MNOP...","..MNP....",g=='B'?".WX.....":"QRST....",".WX.....",".WX.....","WX......"]}),
 axe:g=>({z:40,o:[16,6],pix:["....YX....","..MNYXMN..",".MNOYXNOP.",".MNOYXNOP.",".MNOYXNOP.","..MNYXOP..","....YX....",g=='B'?"....YX....":"...QRS....",...shaftN(28,"....YX...."),"....WX...."]}),
 snake:g=>({z:40,o:[18,6],pix:["....M....","....NO...","...MO....","...NO....","....NO...","....MO...","...MN....","...NO....",g=='B'?"...YX....":"..QRST...",g=='B'?"...YX....":"...AB....",...shaftN(27),"...WX...."]}),
 sword:g=>({z:42,o:[19,28],pix:[".......MP","......MOP",".....MOP.","....MOP..","...MOP...","..MOP....","..OP.....",g=='B'?"YXWX.....":g=='S'?"QRAS.....":"QRWX.....",g=='B'?".XWX.....":".QRS.....","..WX.....",".WX......"]}),
 whip:g=>({z:42,o:[19,25],pix:["....MN","....NO","...MN.","...NO.","..MN..","..NO..",".MN...",".NO...","QRS...",".WX...","WX...."]}),
 staff:g=>({z:40,o:[18,4],pix:["..QRQ..",".Q...Q.",".R...R.","..QRQ..",g=='S'?"..ABA..":"...W...",...shaftN(32,"...WX.."),"...WX.."]}),
 fan:g=>({z:49,o:[18,30],pix:["..3333.",".333332","3333322","333322.",".3222..",g=='B'?"..WX...":"..QR...","..WX...","...W..."],r:'white'}),
 scroll:g=>({z:49,o:[18,32],pix:[g=='B'?"WXWXW":"QWXWQ","WXWXW","WXWXW","WXWXW",g=='B'?"WXWXW":"QWXWQ"]}),
 knives:g=>({z:42,o:[19,29],pix:["....MP","...MOP","..MOP.","QRS...",".WX...","WX...."]}),
 crossbow:g=>({z:47,o:[8,29],pix:["...............MN","...............MN","..............WXN","..............WXN","WWXXXXXXXXXXXXXXOP","WXXYYYYYYYYYYYXXOP","WXXXXXXXXXXXXXXXN.","WX..WX.........WXN","W....WX........WXN","...............MN","...............MN"]})};
function heroSpec(n){const H=(typeof HLIST!='undefined'?HLIST:[]).concat(typeof XLIST!='undefined'?XLIST:[]).find(x=>x.name==n)||{name:n,f:3,tier:'B',tags:'D'};
 const s=Object.assign({},SPEC[n]||{}),g=H.tier,fk=H.tags.slice(-1),F=FAC[fk]||FAC.D,civ=CIVIL.has(n),fem=s.sk=='fem',r=hsh(n);
 const d={name:n,f:H.f,g,fac:F[2],cloth:F[0],metal:g=='B'?'leather':F[1],civ,fem};
 d.hg=s.hg||(civ?(g=='B'?['hood','bun','guan'][r%3]:['guan','tallguan','hood'][r%3]):g=='B'?['band','hood','bun','straw','helmB'][r%5]:'helm');
 const ALT=['red','blue','green','orange','purple','white','black','ochre','crimson','jade'];
 d.hv=(r>>3)%4;d.crest=(r>>5)%4;d.hairR=['hair','hair','hairB','hairG'][(r>>7)%4];d.scarf=(r>>11)%3==0?ALT[(r>>19)%10]:null;d.wv=(r>>13)%3;d.alt=ALT[(r>>15)%10];d.fur=(r>>17)%3==0;d.strap=(r>>21)%2;
 d.bd=fem?'none':s.bd||['short','stub','goatee','full','short','none'][r%6];
 d.bc=s.bc||'hair';d.sk=fem?'fem':s.sk||(fk=='N'?'tan':(r>>9)%3==0?'skinD':'skin');d.ex=s.ex||(civ?'robe':'');
 d.wp=s.wp||(civ?(r%2?'scroll':'fan'):['','spear','halberd','sword','crossbow','spear','bow'][H.f]);
 d.hr=s.hr||(g=='S'?(fk=='W'?'bhorse':'horse'):'horse');
 const WD={spear:'창',halberd:'극',glaive:'대도',bigsword:'대도',axe:'도끼',snake:'사모',sword:'검',whip:'철편',staff:'석장',fan:'부채',scroll:'죽간',knives:'비도',crossbow:'쇠뇌',bow:'활',twinhal:'쌍극'};
 d.note=s.note||`${F[2]} ${civ?'문관: 관과 도포':g=='B'?'장수: 천 옷·가죽 갑옷':'장수: 진영색 갑옷'}, ${WD[d.wp]}`;return d}
function genBody(L,h){const g=h.g,A=h.metal,robe=h.ex=='robe'||h.civ,bare=h.ex=='bare',fur=h.ex=='fur'||h.ex=='vine';
 if(g=='S'&&!robe&&!bare)L.push({z:0,o:[1,30],mask:SB.cape,r:h.cloth,cape:1});
 L.push({z:10,o:[9,41],mask:SB.legs,r:'black'});
 L.push({z:11,o:[8,44],pix:SB.boots,r:'leather'});
 if(robe)L.push({z:15,o:[6,38],mask:ROBE,r:h.robeR});else L.push({z:15,o:[7,38],mask:SB.skirt,r:fur?(h.ex=='vine'?'vine':'leather'):h.cloth});
 if(!robe&&!bare&&!fur&&g!='B')L.push({z:18,o:[7,38],mask:SB.tasset,r:A});
 L.push({z:20,o:[8,30],mask:SB.torso,r:bare?h.sk:robe?h.robeR:fur?(h.ex=='vine'?'vine':'leather'):h.cloth,flat:bare?1:0});
 if(bare)L.push({z:21,o:[10,32],pix:["..1....1..",".1......1.","....11....","..........","...1..1..."],r:h.sk});
 if(fur)L.push({z:21,o:[9,31],pix:h.ex=='vine'?["1.1.1.1.1.",".2.2.2.2.2","1.1.1.1.1.",".2.2.2.2.2","1.1.1.1.1."]:["..1...1...","1...1...1.","...1...1..",".1...1...1"],r:h.ex=='vine'?'vine':'orange'});
 if(robe&&g!='B')L.push({z:21,o:[6,30],pix:["..00........","..00........",...Array(6).fill("......00......"),"","","","","","","0000000000000000"],r:g=='S'?'gold':h.trimR});
 if(!robe&&!bare&&!fur){L.push({z:25,o:[8,30],mask:g=='B'?SB.chest.slice(2):SB.chest,r:A});if(g=='B')L[L.length-1].o=[8,32]}
 if(!robe&&!bare&&!fur&&g=='S')L.push({z:26,o:[12,32],pix:["Q..Q",".RS.","QSTQ",".RS."],r:'gold'});
 L.push({z:27,o:[8,37],pix:[g=='S'?"QRRRQSTQRRRQ":g=='A'?"1222QS222221":"111111111111"],r:h.ex=='bells'?'leather':g=='S'?'gold':g=='A'?h.alt:'leather'});
 if(g=='B'&&h.strap&&!robe&&!bare)L.push({z:26,o:[9,30],pix:["21........","121.......",".121......","..121.....","...121....","....121...",".....12..."],r:'leather'});
 L.push({z:30,o:[7,18],mask:SB.head,r:h.sk,flat:1});
 L.push({z:31,o:[7,18],pix:SB.face,r:h.sk,noSh:1});
 if(!robe&&!bare&&!fur&&g!='B'){L.push({z:45,o:[16,29],mask:g=='S'?SB.paul2:SB.paul,r:g=='A'&&h.fur?'leather':A});if(g=='S')L.push({z:46,o:[18,29],pix:["QR","RS"],r:'gold'})}
 L.push({z:44,o:[18,32],mask:SB.arm,r:bare?h.sk:robe?h.robeR:h.cloth,flat:bare?1:0});
 L.push({z:48,o:[19,35],pix:SB.hand,r:h.sk})}
function genHead(L,h){const g=h.g,c=h.cloth,HR=h.bc=='white'?'white':h.bc=='gray'?'gray':(h.hairR||'hair');
 if(h.hg=='hairF'){L.push({z:3,o:[5,22],mask:["###","####","####","###.","###.","##..","##.."],r:'hair'});L.push({z:32,o:[6,17],pix:SB.hair,r:HR});
  L.push({z:35,o:[8,11],mask:["..####..",".######.","########",".######."],r:'hair'});L.push({z:36,o:[15,12],pix:["QRST","..A."],r:'gold'});return}
 L.push({z:32,o:[6,17],pix:SB.hair,r:HR});
 const helm=(r)=>{L.push({z:35,o:[6,14],mask:HELM,r});
  if(h.hv==1)L.push({z:35,o:[12,8],mask:["..#..","..#..",".###.",".###.","#####","#####"],r});
  if(h.hv==2)L.push({z:35,o:[4,20],mask:["###","###","###","###","##."],r});
  if(h.hv==3)L.push({z:35,o:[4,19],mask:["##################"],r});if(g!='B')L.push({z:36,o:[6,19],pix:[g=='S'?"Q..Q..Q..Q..Q..Q":"1..1..1..1..1..1"],r:g=='S'?'gold':r})};
 switch(h.hg){
  case 'band':{const bc_=h.wv==1?h.alt:c;L.push({z:35,o:[7,21],mask:["##############","##############"],r:bc_});L.push({z:35,o:[3,22],pix:["0110.","1001.",".1.."],r:bc_});break}
  case 'bun':L.push({z:35,o:[11,13],mask:[".####.","######","######",".####."],r:HR});L.push({z:36,o:[11,16],pix:["QRRRRQ"],r:'gold'});break;
  case 'straw':L.push({z:35,o:[3,13],mask:["........####........","......########......","....############....","..################..","####################"],r:'str'});L.push({z:36,o:[7,17],pix:["11111111111111"],r:'leather'});break;
  case 'helmB':L.push({z:35,o:[6,15],mask:["....########....","..############..",".##############.","################","##............##","##..............","##.............."],r:'leather'});L.push({z:36,o:[6,18],pix:["1.1.1.1.1.1.1.1."],r:'leather'});break;
  case 'hood':L.push({z:35,o:[6,15],mask:["....########....","..############..",".##############.","################","##............##","##..............","##.............."],r:h.civ?'black':c});break;
  case 'redscarf':L.push({z:35,o:[6,15],mask:["....########....","..############..",".##############.","################","##............##","##..............","##.............."],r:'red'});L.push({z:3,o:[1,20],mask:["..###","####.","###..","##...","##...",".#..."],r:'red'});break;
  case 'helm':helm(h.metal=='leather'?'leather':h.metal);
   if(g=='A'){const C=h.crest,ca=C<2?c:h.alt;if(C==0)L.push({z:34,o:[12,h.hv==1?5:9],pix:["..A..",".ABA.",".ABC.","..B.."],r:ca});
    if(C==1)L.push({z:34,o:[9,9],pix:["A........A","AB......BA",".AB....BA."],r:ca});
    if(C==2)L.push({z:34,o:[13,h.hv==1?2:5],pix:["...A","..AB","..AB",".AB.",".AB.","AB..","A..."],r:ca});
    if(C==3)L.push({z:36,o:[12,12],pix:[".QQ.","QRSQ"],r:'gold'})}
   if(g=='S'){L.push({z:34,o:[10,5],pix:["...AB...","..ABCB..","..ABCD..",".ABCDC..",".ABCC...","..BCB...","...B...."],r:c});L.push({z:36,o:[12,12],pix:[".QQ.","QRSQ"],r:'gold'})}break;
  case 'guan':L.push({z:36,o:[11,11],pix:["...00...","..0110..","..0120..",g=='B'?"11111111":"QRSSSSRQ","..0110..",".001100."],r:'black'});break;
  case 'tallguan':L.push({z:36,o:[10,9],pix:[".....00..","....0110.","...01210.","..012210.",".0122210.",g=='B'?"111111111":"QRRRRRRRQ"],r:'black'});break;
  case 'crown':L.push({z:36,o:[9,14],pix:["..Q.RS.Q..",".QRRSTRRQ.","QRSSTTSSRQ","QRRRRRRRRQ"],r:'gold'});break;
  case 'turban':L.push({z:35,o:[5,13],mask:["....########....","..############..",".##############.","################","################","################","##..............","##..............","##.............."],r:'str'});L.push({z:36,o:[6,18],pix:["2.2.2.2.2.2.2.2."],r:'str'});break;
  case 'feathers':L.push({z:35,o:[7,20],mask:["##############","##############"],r:'leather'});L.push({z:36,o:[7,20],pix:["Q.R.Q.R.Q.R.Q."],r:'gold'});
   L.push({z:34,o:[8,8],pix:["A...B...A...","AB..BC..AB..","ABA.BCB.ABA.",".ABABCBCABA.",".ABABCBCABA.","..ABBCCBAB..","...ABBBBA..."],r:g=='B'?'leather':'red'});break}
 if(h.scarf){L.push({z:29,o:[8,30],pix:["0111111111110",".0111111110.."],r:h.scarf});L.push({z:3,o:[3,31],pix:["011.","0111",".011","..01"],r:h.scarf})}
 if(h.ex=='patch'){L.push({z:37,o:[7,22],pix:["kkkkkkkkkkkkk."]});L.push({z:37,o:[17,23],pix:["kkk","kkk","kkk",".k."]})}
 if(h.ex=='scar')L.push({z:37,o:[12,22],pix:["1...",".1..","..1.","...1"],r:'red'});
 if(h.ex=='brow')L.push({z:37,o:[14,22],pix:["eee.eee"]});
 if(h.ex=='bells')L.push({z:28,o:[8,38],pix:["Q.Q.Q.Q.Q.Q"],r:'gold'});
 if(h.bd!='none'){const b=BEARD[h.bd];L.push({z:47,o:[14+b[0],28+b[1]],pix:b[2],r:h.bc=='white'?'white':h.bc=='gray'?'gray':h.bc=='yellow'?'str':'hair'})}}
function genWeapon(L,h){const g=h.g;
 if(h.wp=='twinhal'){L.push(WPN.halberd(g));L.push({z:5,o:[0,24],pix:["..MN.",".MOP.","MNOPM","..NOP","..YX.",g=='B'?"..YX.":"..QR.","..YX.","..YX.","..YX.","..WX."]});return}
 if(h.wp=='bow'){const b=bowPix();b[11]='YYYYYYYMP';L.push({z:47,o:[20,25],pix:b});L.push({z:5,o:[3,28],pix:[".B.B.",".ABAB","12221","12221","12221","12221","12221","12221","11111"],r:'leather'});return}
 if(h.wp=='knives')L.push({z:28,o:[9,37],pix:[".MP..MP..MP"]});
 const w=WPN[h.wp](g);
 if(h.wv&&h.g!='S'){const P=w.pix.slice();
  if(h.wp=='spear'){const V=h.wv==1?["....M....","...MNO...","..MNOOP..","..MNOOP..","...NOP...","....P...."]:["..M.M.M..","..N.N.N..","..NONON..","...NOP...","...NOP...","...NOP..."];V.forEach((r,k)=>P[k]=r)}
  if(h.wp=='halberd'){const V=h.wv==1?["....M....","...MNO...","...NOP...","NM.NOPNM.","NOOOOOOOP","NP.NOP.NP","...NOP...","...NOP..."]:["....M....","...MNO...","...MOP...","...NOP...","...NOPNM.","...NOOOOP","...NOOOOP","...NOP.NP"];V.forEach((r,k)=>P[k]=r)}
  if(h.wp=='sword'&&h.wv==1){[".......MP","......MOP",".....MOOP","....MOOP.","...MOOP..","..MOP....","..OP....."].forEach((r,k)=>P[k]=r)}
  w.pix=P}
 L.push(w)}
function heroDefAll(n){const d=heroSpec(n);
 d.robeR=d.ex=='robe'||d.civ?(d.g=='S'?(d.cloth=='red'||d.cloth=='crimson'?'red':d.cloth=='ochre'?'robeY':d.name=='사마의'||d.name=='가후'?'black':'white'):d.cloth):null;
 d.trimR=d.cloth=='black'?'gold':'black';if(d.name=='장각'||d.name=='장보'||d.name=='장량')d.robeR='robeY';
 if(d.name=='감녕')d.ex='bells';
 return Object.assign({sb:1,body:genBody,tiers:['','','',''],skin:d.sk,acc:d.cloth=='black'?'red':d.cloth,bl:d.g=='B'?'dull':'blade',hd:d.hr+'_d',mn:d.hr=='whorse'?'gmane':d.hr=='bhorse'?'mane':'mane2',
  build(L){genHead(L,d);genWeapon(L,d)}},d)}
const GT={S:3,A:1,B:0};
function heroAll(n,i=0){if(n=='여포')return null;const o={shade:1,contact:1,selout:1,outline:1};
 if(H2[n]){const h=heroDef2(n),[W,H]=h.f==1?SIZE.mount:SIZE.foot;return compose(layers(h,3,i),W,H,h,o)}
 const h=heroDefAll(n),[W,H]=h.f==1?SIZE.mount:SIZE.foot;return compose(layers(h,GT[h.g],i),W,H,h,o)}

// ---------- 장수 동작(대기·걷기·공격·질주) ----------
// 무기 레이어를 손 기준으로 회전·이동하고, 걷기는 다리를 좌우로 나눠 엇갈리게 움직인다.
const isWpn=l=>l.pix&&!l.horse&&![11,26,27,28,48].includes(l.z)&&/[MNOPWXY]/.test(l.pix.join(''));
function rotLayer(l,px,py,deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),G=l.pix||l.mask,gw=Math.max(...G.map(r=>r.length)),gh=G.length,[ox,oy]=l.o;
 const cs=[[ox,oy],[ox+gw,oy],[ox,oy+gh],[ox+gw,oy+gh]].map(([x,y])=>[px+(x-px)*c-(y-py)*s,py+(x-px)*s+(y-py)*c]);
 const x0=Math.floor(Math.min(...cs.map(p=>p[0])))-1,x1=Math.ceil(Math.max(...cs.map(p=>p[0])))+1,y0=Math.floor(Math.min(...cs.map(p=>p[1])))-1,y1=Math.ceil(Math.max(...cs.map(p=>p[1])))+1;
 const out=[];for(let Y=y0;Y<=y1;Y++){let row='';for(let X=x0;X<=x1;X++){const dx=X+.5-px,dy=Y+.5-py,sx=px+dx*c+dy*s,sy=py-dx*s+dy*c,gx=Math.floor(sx-ox),gy=Math.floor(sy-oy);
  const ch=gy>=0&&gy<gh&&gx>=0&&G[gy]?G[gy][gx]:undefined;row+=ch&&ch!='.'?ch:'.'}out.push(row)}
 const n=Object.assign({},l,{o:[x0,y0]});if(l.pix)n.pix=out;else n.mask=out;return n}
function wpnKind(h){const w=h.wp||({'관우':'glaive','장비':'snake','조운':'spear','유비':'sword','조조':'sword','제갈량':'fan','손권':'sword','마초':'spear','여포':'halberd'})[h.name]||'spear';
 return['bow','crossbow'].includes(w)?'shoot':['spear','snake'].includes(w)?'thrust':['fan','scroll','staff'].includes(w)?'wave':'swing'}
const ATKP={thrust:{a:[-8,-14,62,70,30],d:[-2,-3,3,4,1]},swing:{a:[-28,-45,70,100,35],d:[-1,-2,2,2,1]},wave:{a:[-12,-25,25,40,10],d:[0,-1,1,1,0]},shoot:{a:[0,0,0,0,0],d:[0,-1,-2,1,0]}};
function animLayers(h,t,nm,i){const mounted=h.f==1;let L=layers(h,t,nm=='idle'?i:mounted?i:0);
 const shift=(f,dx,dy)=>{for(const l of L)if(f(l))l.o=[l.o[0]+dx,l.o[1]+dy]};
 if(nm=='walk'&&!mounted){const s=[-1,0,1,0][i],bob=i%2?0:1;
  const lg=L.find(l=>l.z==10),bt=L.find(l=>l.z==11);
  if(lg){const half=(G,left)=>G.map(r=>r.split('').map((ch,x)=>(left?x<(r.length>>1):x>=(r.length>>1))?ch:'.').join(''));
   const mk=(l,left,dx,dy)=>Object.assign({},l,l.mask?{mask:half(l.mask,left)}:{pix:half(l.pix,left)},{o:[l.o[0]+dx,l.o[1]+dy]});
   L.splice(L.indexOf(lg),1);L.push(mk(lg,1,s,s<0?-1:0),mk(lg,0,-s,s>0?-1:0));
   if(bt){L.splice(L.indexOf(bt),1);L.push(mk(bt,1,s,s<0?-1:0),mk(bt,0,-s,s>0?-1:0))}}
  shift(l=>l.z>=12,0,-bob)}
 if(nm=='gal'&&mounted){const b=[0,1,2,1][i];shift(()=>true,0,-b+1)}
 if(nm=='atk'){const P=ATKP[wpnKind(h)],hand=L.find(l=>l.z==48&&l.o[0]>=12),px=hand?hand.o[0]+1.5:20,py=hand?hand.o[1]+1:36;
  const lean=i>=2&&i<=3?1:0;shift(l=>l.z>=12&&!l.horse&&!isWpn(l),lean,0);
  for(let k=0;k<L.length;k++){const l=L[k];if(!isWpn(l))continue;
   if(l.o[0]<8){L[k]=Object.assign({},l,{o:[l.o[0]+P.d[i],l.o[1]]});continue}
   let n=Object.assign({},l,{o:[l.o[0]+P.d[i]+lean,l.o[1]]});if(P.a[i])n=rotLayer(n,px+P.d[i]+lean,py,P.a[i]);L[k]=n}
  if(hand){hand.o=[hand.o[0]+P.d[i],hand.o[1]];const arm=L.find(l=>l.z==44);if(arm)arm.o=[arm.o[0]+Math.round(P.d[i]/2),arm.o[1]]}}
 return L}
function heroDefAny(n){if(n=='여포'){const h=HEROES['여포'];return Object.assign({name:'여포',tier:3},h)}return H2[n]?Object.assign(heroDef2(n),{name:n}):heroDefAll(n)}
// 게임용 시트: {v:{h},a:{idle,walk,atk,gal}} 프레임=[sx,sy,w,h,ax,ay]
function heroAnim(n){const h=heroDefAny(n),t=n=='여포'||H2[n]?3:GT[h.g],[W0,H0]=h.f==1?SIZE.mount:SIZE.foot,PL=8,PR=30,PT=10,PB=2,W=W0+PL+PR,H=H0+PT+PB;
 const o={shade:1,contact:1,selout:1,outline:1},AN={idle:4,walk:4,atk:5,gal:4},names=Object.keys(AN);
 const at=document.createElement('canvas');at.width=W*5;at.height=H*names.length;const ag=at.getContext('2d');const A={};let anc=null;
 names.forEach((nm,row)=>{A[nm]=[];for(let i=0;i<AN[nm];i++){const L=animLayers(h,t,nm=='gal'&&h.f!=1?'walk':nm,i);for(const l of L)l.o=[l.o[0]+PL,l.o[1]+PT];
  const c=compose(L,W,H,h,o);
  if(!anc){const d=c.getContext('2d').getImageData(0,0,W,H).data;let yb=0;for(let y=H-1;y>=0&&!yb;y--)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){yb=y;break}
   let sx=0,cn=0;for(let y=yb-2;y<=yb;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){sx+=x;cn++}anc=[Math.round(sx/Math.max(1,cn))+.5,yb+1]}
  ag.drawImage(c,i*W,row*H);A[nm].push([i*W,row*H,W,H,anc[0],anc[1]])}});
 return{v:{h:at},a:A,anc,W,H}}


// 게임용 병사 시트(0.75배 축소): soldierAnim(f,'p'|'e',t)
function soldierAnim(f,team,t){const h=soldierDef(f,team);h.wp=['','spear','halberd','sword','crossbow','spear','bow'][f];h.name='';
 const [W0,H0]=f==1?SIZE.mount:SIZE.foot,PL=8,PR=30,PT=10,PB=2,W=W0+PL+PR,H=H0+PT+PB,K=.75,cw=Math.ceil(W*K),ch=Math.ceil(H*K);
 const o={shade:1,contact:1,selout:1,outline:1},AN={idle:4,walk:4,atk:5,gal:4},names=Object.keys(AN);
 const at=document.createElement('canvas');at.width=cw*5;at.height=ch*names.length;const ag=at.getContext('2d');const A={};let anc=null;
 names.forEach((nm,row)=>{A[nm]=[];for(let i=0;i<AN[nm];i++){const L=animLayers(h,t,nm=='gal'&&f!=1?'walk':nm,i);for(const l of L)l.o=[l.o[0]+PL,l.o[1]+PT];
  const c=shrink(compose(L,W,H,h,o),K);
  if(!anc){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width;let yb=0;for(let y=c.height-1;y>=0&&!yb;y--)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){yb=y;break}
   let sx=0,cn=0;for(let y=yb-1;y<=yb;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){sx+=x;cn++}anc=[Math.round(sx/Math.max(1,cn))+.5,yb+1]}
  ag.drawImage(c,i*cw,row*ch);A[nm].push([i*cw,row*ch,cw,ch,anc[0],anc[1]])}});
 return{at,A}}

// 외곽선을 지키며 축소(게임 sprites.js 의 shrink 와 같은 규칙)
function shrink(c,k){const w=c.width,h=c.height,ow=Math.ceil(w*k),oh=Math.ceil(h*k),o=document.createElement('canvas');o.width=ow;o.height=oh;const sg=c.getContext('2d').getImageData(0,0,w,h).data,og=o.getContext('2d'),od=og.createImageData(ow,oh);
 const A=(x,y)=>x>=0&&y>=0&&x<w&&y<h?sg[(y*w+x)*4+3]:0;
 for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){const x0=Math.floor(x/k),x1=Math.max(x0,Math.ceil((x+1)/k)-1),y0=Math.floor(y/k),y1=Math.max(y0,Math.ceil((y+1)/k)-1);
  let n=0,tot=0,dark=0,best=-1,bd=1e9;const cx=(x+.5)/k,cy=(y+.5)/k;
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){tot++;if(A(xx,yy)>40){n++;const i=(yy*w+xx)*4;if(sg[i]+sg[i+1]+sg[i+2]<150)dark++;const d=(xx+.5-cx)**2+(yy+.5-cy)**2;if(d<bd){bd=d;best=i}}}
  if(n/tot<.45)continue;let i=best;if(dark>=2){for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){const j=(yy*w+xx)*4;if(sg[j+3]>40&&sg[j]+sg[j+1]+sg[j+2]<150){i=j;yy=y1+1;break}}}
  const q=(y*ow+x)*4;od.data[q]=sg[i];od.data[q+1]=sg[i+1];od.data[q+2]=sg[i+2];od.data[q+3]=255}
 og.putImageData(od,0,0);return o}

const SIZE={foot:[40,50],mount:[52,62]};
window.LAYERED={HEROES,RP,shrink,H2,heroAll,heroSpec,SPEC,heroAnim,soldierAnim,
 hero2(name,i=0,opt={}){const o=Object.assign({shade:1,contact:1,selout:1,outline:1},opt),h=heroDef2(name),[W,H]=h.f==1?SIZE.mount:SIZE.foot;return compose(layers(h,3,i),W,H,h,o)},
 soldier(f,team,t,i=0,opt={}){const o=Object.assign({shade:1,contact:1,selout:1,outline:1},opt),h=soldierDef(f,team),[W,H]=f==1?SIZE.mount:SIZE.foot;const L=layers(h,t,i);return compose(L,W,H,h,o)},
 soldierParts(f,team,t){const h=soldierDef(f,team),L=layers(h,t,0),[W,H]=f==1?SIZE.mount:SIZE.foot,grp=[['말',l=>l.horse],['몸·옷',l=>[0,5,10,11,12,13,15,20,44,48].includes(l.z)&&!l.horse],['갑옷',l=>[18,25,26,27,45,46].includes(l.z)&&!l.horse],['머리',l=>l.z>=30&&l.z<40&&!l.horse],['무기·방패',l=>[40,42,47].includes(l.z)||(l.z==46&&f==6)]];
  return grp.filter(([n,fn])=>L.some(fn)).map(([n,fn])=>[n,compose(L.filter(fn).map(l=>Object.assign({},l)),W,H,h,{shade:1,contact:0,selout:0,outline:1})])},
 render(name,t,i=0,opt={}){const o=Object.assign({shade:1,contact:1,selout:1,outline:1},opt),h=HEROES[name],[W,H]=h.f==1?SIZE.mount:SIZE.foot;return compose(layers(name,t,i),W,H,h,o)},
 // 분해도: 레이어를 그룹별로 따로 그림
 parts(name,t){const h=HEROES[name],L=layers(name,t,0),[W,H]=h.f==1?SIZE.mount:SIZE.foot,grp=[['말',l=>l.horse],['망토',l=>l.cape&&!l.horse],['몸·옷',l=>[10,11,12,13,15,20,44,48].includes(l.z)&&!l.horse],['갑옷',l=>[18,25,26,27,45,46].includes(l.z)&&!l.horse],['머리',l=>(l.z>=30&&l.z<40||l.z==3)&&!l.horse],['무기',l=>l.z==40]];
  return grp.filter(([nm,f])=>L.some(f)).map(([nm,f])=>[nm,compose(L.filter(f).map(l=>Object.assign({},l)),W,H,h,{shade:1,contact:0,selout:0,outline:1})])}};
})();
