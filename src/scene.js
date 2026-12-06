// scene.js — 전장 배경(하늘·구름·언덕·나무·폐허·울타리·흙길)을 Canvas 코드 도트로 그린다. 이미지 파일 없음.
(()=>{
const TH=[
 {sky:['#3b82d6','#4f9ae0','#67afea','#84c2f2','#a4d4f6','#c4e4fa','#dff1fc'],cl:['#ffffff','#e2edf8','#b4cae6'],fh:['#86abd0','#7298c4'],mh:['#5e9a60','#4e8a54'],tr:['#1f5a2a','#2f7a34','#44963f','#62b455'],gr:['#5a9a38','#69a943','#4c8a30','#80c054'],dt:['#bd9a6e','#ad8a5e','#cba67a','#8f6e48'],st:['#8a9098','#aab0ba','#6a707c','#c8ced8'],tint:null},
 {sky:['#d8783c','#e8924a','#f2aa5a','#f8c070','#fad48a','#fce4a8','#fef0c8'],cl:['#fff4dc','#f4d8b0','#d8aa80'],fh:['#a08a86','#8e7a7c'],mh:['#8a8a46','#7a7a3c'],tr:['#4a4a1c','#6a6a28','#8c8434','#b0a044'],gr:['#9aa440','#a8b24a','#8a9438','#bcc45e'],dt:['#c49a64','#b48a54','#d4aa74','#946c40'],st:['#908a80','#b0a898','#706a60','#d0c8b8'],tint:null},
 {sky:['#141a3c','#1e2a5a','#2c3c78','#40508e','#5a68a4','#7a84b8','#9aa0cc'],cl:['#6a74a8','#525c90','#3a4472'],fh:['#2c3868','#26305a'],mh:['#1e4a52','#183e46'],tr:['#0c2c34','#14424a','#1e5a5c','#2e7470'],gr:['#2e6a5a','#38786a','#265a4c','#468a78'],dt:['#6a5a6a','#5a4a5a','#7a6a7a','#443844'],st:['#58607a','#7a84a0','#3e4660','#9aa4c0'],tint:'#10204040'}];
// ---- 삼국지 시나리오별 배경 팔레트 오버라이드 ----
const OV={
 yel:{base:0,sky:['#b8983a','#c8a846','#d8b858','#e4c66e','#ecd488','#f2e2a8','#f8eec8'],cl:['#f4e4b0','#dcc888','#bca468'],fh:['#a89060','#98804e'],mh:['#a08c4a','#8a783c'],tr:['#4a3a14','#6a5420','#8a7430','#a89040'],gr:['#b0a048','#bcae54','#9c8c3c','#cabc68'],dt:['#c8a468','#b89458','#d8b478','#9a7848'],st:['#a09070','#c0b090','#80704e','#d8c8a8']},
 fire:{base:2,sky:['#240a10','#3e1010','#5c1812','#802816','#a83e1e','#cc5e28','#ee8a3c'],cl:['#7a3a38','#5a2a2c','#3a1c20'],fh:['#4a2028','#3c1a22'],mh:['#2c2a2a','#242222'],tr:['#1a1810','#2a2a16','#3c4020','#52582c'],gr:['#34402a','#3e4c30','#2c3822','#4e5e3c'],dt:['#5a4838','#4a3a2c','#6a5848','#382a20'],st:['#584c4c','#78686a','#3e3434','#9a8a8c'],tint:'#30060640'},
 desert:{base:0,sky:['#6aa4d8','#86b8e0','#a4cce8','#c4ddf0','#e0e8ec','#f0ecdc','#f8f0d8'],cl:['#ffffff','#f4ecdc','#d8ccb4'],fh:['#c8a888','#b89878'],mh:['#c09a62','#b08a54'],tr:['#6a5a2c','#8a7438','#a89048','#c8b060'],gr:['#c8aa68','#d4b674','#b89858','#e0c488'],dt:['#e0c08a','#d0b07a','#ecd0a0','#a88a58'],st:['#a8785a','#c89a72','#84583e','#e0b890']},
 gate:{base:0,fh:['#8a90a0','#787e90'],mh:['#6a7078','#585e68'],st:['#8a8e98','#aeb2bc','#666a76','#ccd0da']},
 gate2:{base:1,fh:['#7a727a','#6a626c'],mh:['#58525a','#4a444c'],st:['#908a90','#b4aeb4','#6a646a','#d4ced4']},
 steppe:{base:0,gr:['#7ab04a','#88bc56','#6a9c40','#9ccc6a'],dt:['#b8a070','#a89060','#c8b080','#8a7248'],mh:['#7aae68','#6a9e5a'],fh:['#98b8d0','#88a8c4']},
 dusk:{base:1},
 castle:{base:0,st:['#8e949c','#b2b8c2','#6c727e','#d0d6e0']},
 river:{base:0,gr:['#8aa850','#98b45c','#7a9846','#a8c470'],dt:['#c4aa78','#b49a68','#d4ba88','#947a50']},
 camp:{base:1,gr:['#a8a444','#b6b04e','#98943a','#c6c262']},
 grassfire:{base:2,sky:['#1c0c14','#3a1214','#5c1c14','#842c18','#a84220','#c8622c','#e88a40'],gr:['#5a6a34','#68783e','#4c5a2c','#7c8e4c'],tr:['#2a3414','#3c4a1c','#52642a','#6c8038'],dt:['#5a4a30','#4a3c26','#6a5a3c','#382c1a'],tint:'#28060830'},
 water:{base:0},
 chain:{base:2,gr:['#2a4a48','#345a58','#223c3a','#427068'],tint:'#08142050'},
 chibi:{base:2,sky:['#240a10','#44100e','#68180c','#902a10','#b84416','#dc6a22','#f8983a'],cl:['#8a3a30','#682a28','#441c20'],gr:['#3a3a34','#46463e','#2e2e2a','#5a5a50'],dt:['#5a4030','#4a3426','#6a5040','#382618'],st:['#6a4a40','#8c6458','#4a3030','#b08470'],tint:'#40080830'}};
const SCN={yel:'yel',fire:'fire',desert:'desert',gate:'gate',gate2:'gate2',steppe:'steppe',dusk:'dusk',castle:'castle',river:'river',camp:'camp',grassfire:'grassfire',bridge:'water',naval:'water',chain:'chain',chibi:'chibi'};
window.mkScene=function(W,H,d,seed,scn){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const O=OV[SCN[scn]]||null,T=Object.assign({},TH[O?O.base:(d-1)%3],O||{});let s=seed*977+13;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const blob=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));if(w>0)px(cx-w,cy+y,w*2,1,col)}};
 function line(x0,y0,x1,y1,col,t){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t,1,col)}
 const HZ=Math.round(H*.37),GY=HZ+3;
 // ---- 시나리오 소품 ----
 const ri=Math.round,flame=(x,y,sc)=>{x=ri(x);y=ri(y);blob(x,y,ri(3*sc),ri(5*sc),'#b82008');blob(x,y-ri(sc),ri(2.2*sc),ri(4*sc),'#f06818');blob(x,y-ri(2*sc),ri(1.4*sc),ri(3*sc),'#ffc040');px(x,y-ri(3*sc),1,ri(2*sc),'#fff4b0')};
 const glow=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
 const wall=(x0,x1,by,h)=>{x0=ri(x0);x1=ri(x1);px(x0,by-h,x1-x0,h,T.st[2]);px(x0,by-h,x1-x0,h-1,T.st[1]);for(let y=by-h+4;y<by;y+=5){px(x0,y,x1-x0,1,T.st[2]);for(let x=x0+((y/5|0)%2)*4;x<x1;x+=9)px(x,y-4,1,4,T.st[2])}px(x0,by-h,x1-x0,2,T.st[3]);
  for(let x=x0;x<x1-3;x+=8){px(x,by-h-5,5,5,T.st[2]);px(x,by-h-5,4,4,T.st[1]);px(x,by-h-5,4,1,T.st[3])}};
 const tower=(cx,by,w,h,flag)=>{cx=ri(cx);const l=cx-(w>>1);px(l,by-h*.5,w,h*.5,T.st[2]);px(l+1,by-h*.5,w-2,h*.5-1,T.st[1]);for(let y=by-h*.5+4;y<by;y+=5)px(l,y,w,1,T.st[2]);
  const gw=ri(w*.34);px(cx-gw/2,by-h*.34,gw,h*.34,'#120a06');blob(cx,ri(by-h*.34),ri(gw/2),ri(gw*.4),'#120a06');
  const hw=ri(w*.84),hl=cx-(hw>>1);px(hl,by-h*.8,hw,h*.3,'#7c2a20');px(hl,by-h*.8,hw,2,'#a8402e');for(let x=hl+2;x<hl+hw;x+=7){px(x,by-h*.8,2,h*.3,'#d8b060');px(x+3,by-h*.7,3,5,'#201008')}
  const rw=ri(w*1.2);for(let i=0;i<6;i++){const ww=rw-i*ri(w*.12);px(cx-ww/2,by-h*.8-i*2-2,ww,2,i<1?'#1a2a38':i<4?'#2c4458':'#3c5a74')}px(cx-rw/2-3,by-h*.8,3,2,'#1a2a38');px(cx+rw/2,by-h*.8,3,2,'#1a2a38');
  px(cx,by-h*.8-18,1,10,'#2a1808');px(cx+1,by-h*.8-18,9,5,flag||'#c02020');px(cx+1,by-h*.8-18,9,1,'#f08060')};
 const tent=(cx,by,w,h,col,dk)=>{cx=ri(cx);for(let y=0;y<h;y++){const ww=ri(w*(1-y/h)*.5+1);px(cx-ww,by-y,ww*2,1,y%5==0?dk:col);px(cx-ww,by-y,Math.max(1,ww>>1),1,dk)}px(cx-ri(w*.08),by-ri(h*.45),ri(w*.16),ri(h*.45),'#1a0e08');px(cx,by-h-5,1,6,'#2a1808');px(cx+1,by-h-5,6,3,'#c02020')};
 const ship=(cx,by,sc,burn,sail)=>{cx=ri(cx);const hw=ri(26*sc),hh=ri(7*sc);for(let y=0;y<hh;y++){const k=ri(y*1.2*sc*.6);px(cx-hw+k,by-hh+y,hw*2-k*2,1,y<2?'#8a5a30':y<4?'#6a4424':'#4a2e18')}px(cx-hw-ri(3*sc),by-hh-ri(2*sc),ri(5*sc),ri(3*sc),'#4a2e18');px(cx+hw-ri(2*sc),by-hh-ri(3*sc),ri(4*sc),ri(4*sc),'#4a2e18');
  px(cx,by-ri(34*sc),Math.max(1,ri(sc)),ri(28*sc),'#2a1808');if(!burn){px(cx+1,by-ri(32*sc),ri(15*sc),ri(18*sc),sail||'#e8dcc0');px(cx+1,by-ri(32*sc),ri(15*sc),1,'#fff');for(let y=by-ri(32*sc)+4;y<by-ri(14*sc);y+=5)px(cx+1,y,ri(15*sc),1,'#b8a888')}
  else{px(cx+1,by-ri(30*sc),ri(10*sc),ri(12*sc),'#4a2018');flame(cx+4*sc,by-ri(22*sc),sc*1.1);flame(cx-hw*.4,by-hh-2,sc*.9);flame(cx+hw*.45,by-hh-1,sc*.8)}px(cx-1,by-ri(36*sc),ri(6*sc),ri(3*sc),'#c02020')};
 const cliff=(x0,w,h,by)=>{for(let i=0;i<w;i++){const jag=Math.sin(i*.9)*3+Math.sin(i*.37)*4,top=ri(by-h+jag+(i<5||i>w-6?8:0));px(x0+i,top,1,by-top,i%7<2?'#7a2e24':i%7<5?'#9c4430':'#b85a3c');if(i%9==0)px(x0+i,top,1,by-top,'#5a2018')}};
 const waterband=(y0,y1,c)=>{const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,y0,W,y1-y0);for(let i=0;i<260;i++){px(R()*W,y0+R()*(y1-y0),2+(R()*4|0),1,c[2])}for(let i=0;i<60;i++)px(R()*W,y0+R()*(y1-y0),3,1,c[3])};
 const pole=(x,y,col)=>{x=ri(x);y=ri(y);px(x,y-22,1,24,'#2a1808');for(let i=0;i<7;i++)px(x+1,y-22+i,10-((i+1)>>1),1,col);px(x-1,y-24,3,2,'#c8a030')};
 const bush=(x,y,col)=>{blob(ri(x),ri(y),5,3,col)};
 const SCENE={
  yel:{far(){for(const[x,y]of[[40,0],[110,3],[190,-1],[290,4],[380,1],[470,5],[540,-2]])pole(x,HZ+y+4,'#e8c820');tent(W*.62,HZ+6,34,16,'#d8c060','#a89038')}},
  fire:{far(){for(const[x,w]of[[60,30],[170,36],[300,30],[430,36],[540,28]]){tent(x,HZ+6,w,16,'#5a3a2c','#2c1c14');flame(x-6,HZ-6,2.4);flame(x+8,HZ-2,1.8);glow(x,HZ-6,34,'rgba(255,160,50,.45)')}for(let i=0;i<10;i++)flame(R()*W,HZ+2+R()*3,1+R()*1.2)},mid(){glow(W*.5,GY+10,260,'rgba(255,110,30,.16)')}},
  desert:{far(){for(const[x,w,h]of[[40,70,26],[200,90,34],[400,80,28],[520,70,22]]){px(x,HZ-h+4,w,h,'#a8785a');px(x+4,HZ-h-2,w-8,6,'#c89a72');for(let i=0;i<w;i+=6)px(x+i,HZ-h+4,2,h,'#84583e');px(x+4,HZ-h-2,w-8,1,'#e0b890')}},mid(){for(let i=0;i<18;i++)bush(R()*W,GY+20+R()*160,'#8a7438')}},
  gate:{far(){wall(0,W,HZ+8,22);for(const x of[W*.12,W*.88])tower(x,HZ+8,40,44,'#c02020');tower(W*.5,HZ+8,64,62,'#d8b020')}},
  gate2:{far(){wall(0,W,HZ+8,26);for(const x of[W*.1,W*.3,W*.7,W*.9])tower(x,HZ+8,36,46,'#c02020');tower(W*.5,HZ+8,86,78,'#a01818');for(let i=0;i<8;i++)pole(40+i*72,HZ+10,'#b01818')}},
  steppe:{far(){for(let i=0;i<5;i++)tent(70+i*115,HZ+8,30,13,'#e8e0cc','#b8b098')},mid(){for(let i=0;i<30;i++)bush(R()*W,GY+14+R()*170,'#5a8c3c')}},
  dusk:{far(){for(let i=0;i<5;i++)pole(60+i*110,HZ+8,'#c02828');tent(W*.75,HZ+7,34,15,'#a89070','#6a5640')}},
  castle:{far(){wall(W*.08,W*.92,HZ+8,28);tower(W*.5,HZ+8,56,52,'#2060c0');tower(W*.08,HZ+8,36,44,'#2060c0');tower(W*.92,HZ+8,36,44,'#2060c0');for(let i=0;i<7;i++)pole(70+i*72,HZ+30,'#2060c0')}},
  river:{far(){for(let i=0;i<4;i++)tent(90+i*120,HZ+3,28,12,'#c8b890','#8a7a5c')},mid(){waterband(GY-2,GY+16,['#4a7ab8','#3a64a0','#6a9ad0','#a8c8ec']);px(0,GY+16,W,2,'#6a5c3c');px(0,GY+17,W,1,'#8a7a50')}},
  camp:{far(){for(const[x,w,h]of[[40,38,18],[110,42,20],[190,36,17],[270,46,22],[350,40,19],[430,44,21],[510,40,18]])tent(x,HZ+8,w,h,'#c8b078','#8a7444');for(let x=0;x<W;x+=7){px(x,HZ+3,3,10,'#2a1808');px(x,HZ+3,2,9,'#7a5028')}flame(W*.9,HZ-6,3.2);glow(W*.9,HZ-8,60,'rgba(255,150,40,.5)');flame(W*.84,HZ-4,2);flame(W*.95,HZ-3,2.2)}},
  grassfire:{far(){for(let i=0;i<22;i++)flame(10+i*27+R()*10,HZ+2+R()*4,1.4+R()*1.6);glow(W*.5,HZ,300,'rgba(255,120,30,.22)')},mid(){for(let i=0;i<120;i++){const x=R()*W,y=GY+14+R()*180;px(x,y-6,1,6,'#6a7c34');px(x+1,y-8,1,8,'#7c9040');px(x-1,y-5,1,5,'#52642a')}for(let i=0;i<16;i++)flame(R()*W,GY+30+R()*150,.7+R()*.6)}},
  bridge:{mid(){waterband(GY-6,GY+22,['#4a86c0','#3a6ca8','#78acd8','#b8d8f0']);const bx=ri(W*.5-24);px(bx,GY-8,48,34,'#2a1808');px(bx+2,GY-8,44,34,'#8a5e34');for(let y=GY-8;y<GY+26;y+=4)px(bx+2,y,44,1,'#5a3a1c');px(bx,GY-8,3,34,'#c89a60');px(bx+45,GY-8,3,34,'#c89a60');for(let y=GY-8;y<GY+26;y+=9){px(bx-1,y,5,3,'#2a1808');px(bx+44,y,5,3,'#2a1808')}px(0,GY+22,W,2,'#6a5c3c')}},
  naval:{mid(){waterband(GY-14,GY+20,['#4a86c0','#3a6ca8','#78acd8','#b8d8f0']);for(const[x,s,c]of[[70,.7,'#e8dcc0'],[190,.9,'#e8dcc0'],[330,1,'#d86050'],[450,.8,'#e8dcc0'],[540,.7,'#e8dcc0']])ship(x,GY+10-(s<.8?6:0),s,false,c);px(0,GY+20,W,2,'#6a5c3c')}},
  chain:{mid(){waterband(GY-14,GY+22,['#1c3a58','#142c46','#2c5a7c','#4a86a8']);for(let i=0;i<7;i++)ship(40+i*88,GY+12,.8,false,'#a8a090');for(let i=0;i<7;i++)px(40+i*88+20,GY-1,68,1,'#6a6050');for(let i=0;i<60;i++)px(R()*W,GY-16+R()*36,12+R()*30,1,'#b4c8dc30');px(0,GY+22,W,2,'#3a3a34')}},
  chibi:{far(){cliff(0,70,70,HZ+8);cliff(W-80,80,86,HZ+8);cliff(ri(W*.4),50,34,HZ+8)},mid(){waterband(GY-14,GY+22,['#3a1a28','#2a1420','#b84a28','#ffb050']);for(const[x,s]of[[110,.9],[230,1.05],[350,.95],[470,1],[560,.7]]){ship(x,GY+12,s,true);glow(x,GY-14,46,'rgba(255,140,40,.45)')}px(0,GY+22,W,2,'#3a2a22')}}};
 const SC_=SCENE[scn]||{};
 // 하늘
 const bh=HZ/T.sky.length;for(let i=0;i<T.sky.length;i++){px(0,i*bh,W,Math.ceil(bh)+1,T.sky[i]);if(i>0)for(let x=0;x<W;x+=2)px(x+(Math.floor(i*bh)%2),Math.round(i*bh)-1,1,1,T.sky[i-1])}
 // 구름
 const cloud=(cx,cy,sc)=>{const parts=[[0,0,14,6],[-12,3,9,4],[12,3,10,4],[-4,-4,9,5],[6,-3,8,4]];
  for(const[dx,dy,rx,ry]of parts)blob(Math.round(cx+dx*sc),Math.round(cy+dy*sc+2*sc),Math.round(rx*sc),Math.round(ry*sc),T.cl[2]);
  for(const[dx,dy,rx,ry]of parts)blob(Math.round(cx+dx*sc),Math.round(cy+dy*sc+sc),Math.round(rx*sc),Math.round(ry*sc),T.cl[1]);
  for(const[dx,dy,rx,ry]of parts)blob(Math.round(cx+dx*sc),Math.round(cy+dy*sc),Math.round(rx*sc),Math.round(ry*sc),T.cl[0])};
 cloud(W*.17,H*.13,1.2);cloud(W*.45,H*.07,.9);cloud(W*.74,H*.16,1.4);cloud(W*.92,H*.07,.8);cloud(W*.32,H*.25,.7);cloud(W*.6,H*.23,.6);
 // 원경 언덕
 const ridge=(base,amp,f,col,ph)=>{for(let x=0;x<W;x++){const y=base-amp*(Math.sin(x*f+ph)*.6+Math.sin(x*f*2.3+ph*2)*.4)-amp*.5;px(x,y,1,HZ-y+5,col)}};
 ridge(HZ-7,16,.014,T.fh[0],1);ridge(HZ-2,10,.022,T.fh[1],4);ridge(HZ+2,7,.03,T.mh[1],2);
 for(let i=0;i<46;i++){const x=R()*W,y=HZ-3+R()*8;blob(x|0,y|0,2+(R()*3|0),2+(R()*2|0),R()<.5?T.tr[0]:T.tr[1])}
 if(SC_.far)SC_.far();
 // 폐허 돌담
 const mkr=a=>{let q=a*7919+5;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296}};
 const ruin=(x0,w,h,seedx,dir)=>{const r=mkr(seedx);for(let i=0;i<w;i+=4){const hh=Math.max(7,h*(1-Math.pow(Math.abs((i-(dir>0?0:w))/w),1.2))+r()*5-2);
   for(let y=0;y<hh;y+=5){const col=r()<.5?T.st[0]:T.st[1];const off=((y/5|0)%2)*3;px(x0+i,HZ+5-y-5,5,5,T.st[2]);px(x0+i+off%2,HZ+5-y-5,4,4,col);px(x0+i+off%2,HZ+5-y-5,4,1,T.st[3])}}
  for(let i=0;i<9;i++)blob(Math.round(x0+r()*w),HZ+3,3+(r()*3|0),2,T.tr[1])};
 if(!SC_.far){ruin(Math.round(W*.1),Math.round(W*.2),24,4,1);ruin(Math.round(W*.68),Math.round(W*.2),24,9,-1)}
 // 울타리
 const fence=(x0,x1,y)=>{for(let x=x0;x<=x1;x+=10){px(x,y-11,4,16,'#2a1808');px(x+1,y-11,2,15,'#8a5a30');px(x+1,y-11,1,15,'#b07a40');px(x,y-12,4,1,'#c89a60')}
  for(const dy of[-7,-2]){px(x0,y+dy,x1-x0+4,3,'#2a1808');px(x0,y+dy,x1-x0+4,2,'#8a5a30');px(x0,y+dy,x1-x0+4,1,'#b07a40')}};
 if(!SC_.far&&!SC_.mid){fence(Math.round(W*.33),Math.round(W*.43),HZ+13);fence(Math.round(W*.57),Math.round(W*.67),HZ+12)}
 // 큰 나무
 const tree=(cx,base,sc)=>{const w=Math.round(5*sc);px(cx-w/2,base-28*sc,w,28*sc,'#2a1808');px(cx-w/2+1,base-28*sc,w-2,28*sc,'#6a4424');px(cx-w/2+1,base-28*sc,1,28*sc,'#8a5e30');
  const cs=[[0,-42,22,17],[-16,-31,15,14],[16,-31,15,14],[-5,-53,14,11],[9,-49,12,10]];
  for(const[dx,dy,rx,ry]of cs)blob(Math.round(cx+dx*sc),Math.round(base+dy*sc+2*sc),Math.round(rx*sc),Math.round(ry*sc),T.tr[0]);
  for(const[dx,dy,rx,ry]of cs)blob(Math.round(cx+dx*sc),Math.round(base+dy*sc),Math.round(rx*sc),Math.round(ry*sc),T.tr[1]);
  for(const[dx,dy,rx,ry]of cs)blob(Math.round(cx+(dx-3)*sc),Math.round(base+(dy-3)*sc),Math.round(rx*sc*.7),Math.round(ry*sc*.6),T.tr[2]);
  for(let i=0;i<34;i++){const a=R()*6.28,rr=R()*20*sc;px(cx+Math.cos(a)*rr,base-40*sc+Math.sin(a)*rr*.7-4,2,1,T.tr[3])}};
 tree(12,HZ+24,1.35);tree(W-12,HZ+22,1.35);if(!SC_.far&&!SC_.mid){tree(Math.round(W*.2),HZ+7,.5);tree(Math.round(W*.8),HZ+7,.45);tree(Math.round(W*.5),HZ+3,.35)}
 // 지면
 const gg=g.createLinearGradient(0,GY,0,H);gg.addColorStop(0,T.gr[2]);gg.addColorStop(.5,T.gr[0]);gg.addColorStop(1,T.gr[1]);g.fillStyle=gg;g.fillRect(0,GY,W,H-GY);
 for(let i=0;i<600;i++){const y=GY+2+R()*(H-GY),x=R()*W,k=R();px(x,y,k<.5?1:2,1,k<.33?T.gr[3]:k<.66?T.gr[2]:T.gr[0])}
 if(SC_.mid)SC_.mid();
 // 흙길
 const nz=(x,y)=>Math.sin(x*.07+y*.11)*4+Math.sin(x*.19-y*.07)*2;
 for(let y=GY+14;y<H-5;y++){const t=(y-GY)/(H-GY),xl=34-t*40+nz(0,y)+(y<GY+40?24:0);
  for(let x=Math.max(0,xl|0);x<W;x++){const e=nz(x,y);if(y<GY+16+e*.6)continue;if(y>H-9+e*.4)continue;const k=R();px(x,y,1,1,k<.55?T.dt[0]:k<.8?T.dt[1]:k<.93?T.dt[2]:T.dt[3])}}
 for(let i=0;i<330;i++){const y=GY+16+R()*(H-GY-20),x=R()*W,e=nz(x,y);if(((y<GY+22+e)||y>H-12+e*.4)&&R()<.7)px(x,y,2,1,T.gr[(R()*3)|0])}
 // 돌·풀·바리케이드
 const rock=(x,y,sc)=>{blob(x,y+1,Math.round(5*sc),Math.round(2*sc),'#0004');blob(x,y,Math.round(4*sc),Math.round(3*sc),T.st[2]);blob(x-1,y-1,Math.round(3*sc),Math.round(2*sc),T.st[0]);blob(x-1,y-2,Math.round(2*sc),Math.max(1,Math.round(sc)),T.st[3])};
 for(let i=0;i<16;i++)rock(R()*W|0,GY+24+R()*(H-GY-34)|0,.5+R()*.6);
 for(const[x,y]of[[16,H-16],[70,H-8],[W-30,H-20],[W-70,H-9]])rock(x,y,1.4);
 const tuft=(x,y)=>{for(let i=-2;i<=2;i++){px(x+i,y-3+Math.abs(i),1,3-Math.abs(i)+1,T.tr[2+(i&1?0:1)])}};
 for(let i=0;i<40;i++)tuft(R()*W|0,GY+18+R()*(H-GY-24)|0);
 const stake=(x,y)=>{for(let i=0;i<5;i++){line(x-6+i*3,y+8,x+4+i*3,y-13,'#2a1808',3);line(x-5+i*3,y+8,x+5+i*3,y-13,'#9a6a38',1)}px(x-8,y+2,22,3,'#2a1808');px(x-8,y+2,22,2,'#7a4e28')};
 stake(W-26,GY+50);stake(W-14,GY+86);stake(22,GY+92);
 for(let i=0;i<6;i++){const x=W*.5+R()*90,y=H-12+R()*6;blob(x|0,y|0,6+(R()*4|0),2+(R()*2|0),R()<.5?T.st[1]:T.st[0])}
 if(T.tint){g.fillStyle=T.tint;g.fillRect(0,0,W,H)}
 return c};
})();
