// scene.js — 전장 배경(하늘·구름·언덕·나무·폐허·울타리·흙길)을 Canvas 코드 도트로 그린다. 이미지 파일 없음.
(()=>{
const TH=[
 {sky:['#3b82d6','#4f9ae0','#67afea','#84c2f2','#a4d4f6','#c4e4fa','#dff1fc'],cl:['#ffffff','#e2edf8','#b4cae6'],fh:['#86abd0','#7298c4'],mh:['#5e9a60','#4e8a54'],tr:['#1f5a2a','#2f7a34','#44963f','#62b455'],gr:['#5a9a38','#69a943','#4c8a30','#80c054'],dt:['#bd9a6e','#ad8a5e','#cba67a','#8f6e48'],st:['#8a9098','#aab0ba','#6a707c','#c8ced8'],tint:null},
 {sky:['#d8783c','#e8924a','#f2aa5a','#f8c070','#fad48a','#fce4a8','#fef0c8'],cl:['#fff4dc','#f4d8b0','#d8aa80'],fh:['#a08a86','#8e7a7c'],mh:['#8a8a46','#7a7a3c'],tr:['#4a4a1c','#6a6a28','#8c8434','#b0a044'],gr:['#9aa440','#a8b24a','#8a9438','#bcc45e'],dt:['#c49a64','#b48a54','#d4aa74','#946c40'],st:['#908a80','#b0a898','#706a60','#d0c8b8'],tint:null},
 {sky:['#141a3c','#1e2a5a','#2c3c78','#40508e','#5a68a4','#7a84b8','#9aa0cc'],cl:['#6a74a8','#525c90','#3a4472'],fh:['#2c3868','#26305a'],mh:['#1e4a52','#183e46'],tr:['#0c2c34','#14424a','#1e5a5c','#2e7470'],gr:['#2e6a5a','#38786a','#265a4c','#468a78'],dt:['#6a5a6a','#5a4a5a','#7a6a7a','#443844'],st:['#58607a','#7a84a0','#3e4660','#9aa4c0'],tint:'#10204040'}];
window.mkScene=function(W,H,d,seed){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const T=TH[(d-1)%3];let s=seed*977+13;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const blob=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));if(w>0)px(cx-w,cy+y,w*2,1,col)}};
 function line(x0,y0,x1,y1,col,t){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t,1,col)}
 const HZ=Math.round(H*.37),GY=HZ+3;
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
 // 폐허 돌담
 const mkr=a=>{let q=a*7919+5;return()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296}};
 const ruin=(x0,w,h,seedx,dir)=>{const r=mkr(seedx);for(let i=0;i<w;i+=4){const hh=Math.max(7,h*(1-Math.pow(Math.abs((i-(dir>0?0:w))/w),1.2))+r()*5-2);
   for(let y=0;y<hh;y+=5){const col=r()<.5?T.st[0]:T.st[1];const off=((y/5|0)%2)*3;px(x0+i,HZ+5-y-5,5,5,T.st[2]);px(x0+i+off%2,HZ+5-y-5,4,4,col);px(x0+i+off%2,HZ+5-y-5,4,1,T.st[3])}}
  for(let i=0;i<9;i++)blob(Math.round(x0+r()*w),HZ+3,3+(r()*3|0),2,T.tr[1])};
 ruin(Math.round(W*.1),Math.round(W*.2),24,4,1);ruin(Math.round(W*.68),Math.round(W*.2),24,9,-1);
 // 울타리
 const fence=(x0,x1,y)=>{for(let x=x0;x<=x1;x+=10){px(x,y-11,4,16,'#2a1808');px(x+1,y-11,2,15,'#8a5a30');px(x+1,y-11,1,15,'#b07a40');px(x,y-12,4,1,'#c89a60')}
  for(const dy of[-7,-2]){px(x0,y+dy,x1-x0+4,3,'#2a1808');px(x0,y+dy,x1-x0+4,2,'#8a5a30');px(x0,y+dy,x1-x0+4,1,'#b07a40')}};
 fence(Math.round(W*.33),Math.round(W*.43),HZ+13);fence(Math.round(W*.57),Math.round(W*.67),HZ+12);
 // 큰 나무
 const tree=(cx,base,sc)=>{const w=Math.round(5*sc);px(cx-w/2,base-28*sc,w,28*sc,'#2a1808');px(cx-w/2+1,base-28*sc,w-2,28*sc,'#6a4424');px(cx-w/2+1,base-28*sc,1,28*sc,'#8a5e30');
  const cs=[[0,-42,22,17],[-16,-31,15,14],[16,-31,15,14],[-5,-53,14,11],[9,-49,12,10]];
  for(const[dx,dy,rx,ry]of cs)blob(Math.round(cx+dx*sc),Math.round(base+dy*sc+2*sc),Math.round(rx*sc),Math.round(ry*sc),T.tr[0]);
  for(const[dx,dy,rx,ry]of cs)blob(Math.round(cx+dx*sc),Math.round(base+dy*sc),Math.round(rx*sc),Math.round(ry*sc),T.tr[1]);
  for(const[dx,dy,rx,ry]of cs)blob(Math.round(cx+(dx-3)*sc),Math.round(base+(dy-3)*sc),Math.round(rx*sc*.7),Math.round(ry*sc*.6),T.tr[2]);
  for(let i=0;i<34;i++){const a=R()*6.28,rr=R()*20*sc;px(cx+Math.cos(a)*rr,base-40*sc+Math.sin(a)*rr*.7-4,2,1,T.tr[3])}};
 tree(12,HZ+24,1.35);tree(W-12,HZ+22,1.35);tree(Math.round(W*.2),HZ+7,.5);tree(Math.round(W*.8),HZ+7,.45);tree(Math.round(W*.5),HZ+3,.35);
 // 지면
 const gg=g.createLinearGradient(0,GY,0,H);gg.addColorStop(0,T.gr[2]);gg.addColorStop(.5,T.gr[0]);gg.addColorStop(1,T.gr[1]);g.fillStyle=gg;g.fillRect(0,GY,W,H-GY);
 for(let i=0;i<600;i++){const y=GY+2+R()*(H-GY),x=R()*W,k=R();px(x,y,k<.5?1:2,1,k<.33?T.gr[3]:k<.66?T.gr[2]:T.gr[0])}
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
