// fielddetail.js — 색 보정(LOOK B)이 끝난 배경 위에 '그 자리 바닥색'을 기준으로 밝기만 ±10~18% 바꾼 은은한 디테일을 얹는다.
// 새 색을 쓰지 않으므로 팔레트·톤이 그대로 유지되고, 윤곽선이 없어 병사보다 튀지 않는다.
window.fieldDetail=function(cv,seed){const W=cv.width,H=cv.height,g=cv.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data;
 let s=(seed*7919+17)>>>0;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 const HZ=Math.round(H*.37),GY=HZ+12,at=(x,y)=>(y*W+x)*4;
 const kind=(x,y)=>{const i=at(x,y),r=d[i],gg=d[i+1],b=d[i+2];return gg>r*1.02?'g':'d'}; // 풀/흙 판별(초록 우세)
 const tone=(x,y,k)=>{if(x<0||y<0||x>=W||y>=H)return;const i=at(x,y);d[i]=Math.min(255,d[i]*k);d[i+1]=Math.min(255,d[i+1]*k);d[i+2]=Math.min(255,d[i+2]*k)};
 const cx0=W*.2,cx1=W*.8;
 for(let n=0;n<900;n++){const x=R()*W|0,y=GY+(R()*(H-GY-4)|0),k=kind(x,y),edge=x<cx0||x>cx1,r=R();
  if(k=='d'){ // 흙: 자갈 2×2(윗면 밝게/아랫면 어둡게), 발자국 한 쌍, 마른 금
   if(r<.45){tone(x,y,1.14);tone(x+1,y,1.14);tone(x,y+1,.84);tone(x+1,y+1,.84)}
   else if(r<.75){for(const[dx,dy]of[[0,0],[1,0],[4,1],[5,1]])tone(x+dx,y+dy,.88)}
   else{let px=x,py=y;for(let j=0;j<6;j++){tone(px,py,.86);px++;if(R()<.4)py++}}}
  else{ // 풀: 같은 색의 결 2px(위 밝게), 밑동 살짝 어둡게
   if(r<.7){tone(x,y,1.12);tone(x,y+1,1.06);tone(x+1,y+2,.88)}
   else{tone(x,y,1.1);tone(x+1,y-1,1.1);tone(x+2,y,1.1);tone(x,y+1,.9);tone(x+2,y+1,.9)}}
  // 양 끝: 부러진 화살·창대(바닥보다 조금 어두운 막대 + 밝은 끝)
  if(edge&&n%40==0){const dx=R()<.5?.4:-.4,len=5+(R()*3|0);for(let j=0;j<len;j++){tone(Math.round(x+j*dx),y-j,.72);tone(Math.round(x+j*dx)+1,y-j,.85)}tone(Math.round(x+len*dx),y-len,1.25)}}
 g.putImageData(im,0,0);return cv};
