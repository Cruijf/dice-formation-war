// look.js — 시안용 룩 통일 후처리(?look=A|B|C). 기본은 꺼짐. 배경·병사에 같은 색 보정(그레이드)을 적용한다.
(()=>{
const m=/[?&]look=([0ABCD])/.exec(location.search);const L=m?(m[1]=='0'?null:m[1]):'B';window.LOOK=L;if(!L)return;
const P={A:{ds:.82,tn:.22,q:0,mode:0},B:{ds:.82,tn:.22,q:40,mode:1},C:{ds:.66,tn:.38,q:26,mode:1},D:{ds:.82,tn:.22,q:40,mode:1,ol:1}}[L];
const SH=[28,26,44],HI=[255,236,200]; // 공통 그림자(남보라)·하이라이트(따뜻한 크림)
const clamp=v=>v<0?0:v>255?255:v;
function grade(d,p){for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;let r=d[i],g=d[i+1],b=d[i+2];const l=(r*.3+g*.59+b*.11);
 r=l+(r-l)*p.ds;g=l+(g-l)*p.ds;b=l+(b-l)*p.ds;
 const t=l/255,sr=SH[0]+(HI[0]-SH[0])*t,sg=SH[1]+(HI[1]-SH[1])*t,sb=SH[2]+(HI[2]-SH[2])*t;
 d[i]=clamp(r+(sr-r)*p.tn);d[i+1]=clamp(g+(sg-g)*p.tn);d[i+2]=clamp(b+(sb-b)*p.tn)}}
function modeF(d,w,h){const o=new Uint8ClampedArray(d);const key=i=>((d[i]>>4)<<8)|((d[i+1]>>4)<<4)|(d[i+2]>>4);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const c=(y*w+x)*4,kc=key(c);const cnt={};let best=kc,bn=0,bi=c;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const i=((y+dy)*w+x+dx)*4,k=key(i),n=(cnt[k]||0)+1;cnt[k]=n;if(n>bn){bn=n;best=k;bi=i}}
  if(bn>=3&&best!==kc){o[c]=d[bi];o[c+1]=d[bi+1];o[c+2]=d[bi+2]}}
 d.set(o)}
function medcut(d,N){const map=new Map();for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;const k=((d[i]>>3)<<10)|((d[i+1]>>3)<<5)|(d[i+2]>>3);map.set(k,(map.get(k)||0)+1)}
 let items=[...map].map(([k,n])=>({r:(k>>10)*8+4,g:((k>>5)&31)*8+4,b:(k&31)*8+4,n}));let boxes=[items];
 while(boxes.length<N){let bi=-1,bs=0;boxes.forEach((b,i)=>{if(b.length<2)return;let mn=[255,255,255],mx=[0,0,0];for(const c of b){mn[0]=Math.min(mn[0],c.r);mx[0]=Math.max(mx[0],c.r);mn[1]=Math.min(mn[1],c.g);mx[1]=Math.max(mx[1],c.g);mn[2]=Math.min(mn[2],c.b);mx[2]=Math.max(mx[2],c.b)}
   const rg=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]),sc=rg*Math.sqrt(b.reduce((s,c)=>s+c.n,0));if(sc>bs){bs=sc;bi=i}});if(bi<0)break;
  const b=boxes[bi];let mn=[255,255,255],mx=[0,0,0];for(const c of b){mn[0]=Math.min(mn[0],c.r);mx[0]=Math.max(mx[0],c.r);mn[1]=Math.min(mn[1],c.g);mx[1]=Math.max(mx[1],c.g);mn[2]=Math.min(mn[2],c.b);mx[2]=Math.max(mx[2],c.b)}
  const ch=['r','g','b'][[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]].indexOf(Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]))];b.sort((p,q)=>p[ch]-q[ch]);
  const tot=b.reduce((s,c)=>s+c.n,0);let a=0,cut=1;for(let i=0;i<b.length;i++){a+=b[i].n;if(a>=tot/2){cut=Math.max(1,Math.min(b.length-1,i+1));break}}
  boxes.splice(bi,1,b.slice(0,cut),b.slice(cut))}
 return boxes.map(b=>{const t=b.reduce((s,c)=>s+c.n,0);return[b.reduce((s,c)=>s+c.r*c.n,0)/t,b.reduce((s,c)=>s+c.g*c.n,0)/t,b.reduce((s,c)=>s+c.b*c.n,0)/t]})}
function quant(d,pal){const cache=new Map();for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;const k=((d[i]>>2)<<12)|((d[i+1]>>2)<<6)|(d[i+2]>>2);let q=cache.get(k);
  if(q===undefined){let bd=1e9;q=0;for(let j=0;j<pal.length;j++){const e=pal[j],dr=d[i]-e[0],dg=d[i+1]-e[1],db=d[i+2]-e[2],s=dr*dr*.3+dg*dg*.59+db*db*.11;if(s<bd){bd=s;q=j}}cache.set(k,q)}
  d[i]=pal[q][0];d[i+1]=pal[q][1];d[i+2]=pal[q][2]}}
window.lookBg=function(cv){const g=cv.getContext('2d'),im=g.getImageData(0,0,cv.width,cv.height),d=im.data;
 if(P.mode)modeF(d,cv.width,cv.height);grade(d,P);if(P.q)quant(d,medcut(d,P.q));g.putImageData(im,0,0);return cv};
const done=new WeakSet();
window.lookSprite=function(c){if(!c||done.has(c)||!c.getContext)return;done.add(c);const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height);grade(im.data,{ds:Math.max(P.ds,.8),tn:P.tn*.8});if(P.ol)outline(im.data,c.width,c.height);g.putImageData(im,0,0)};
function outline(d,w,h){const a=new Uint8Array(w*h);for(let i=0;i<w*h;i++)a[i]=d[i*4+3]>100?1:0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(a[i])continue;if((x>0&&a[i-1])||(x<w-1&&a[i+1])||(y>0&&a[i-w])||(y<h-1&&a[i+w])){const o=i*4;d[o]=20;d[o+1]=14;d[o+2]=28;d[o+3]=255}}}
})();
