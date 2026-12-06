// theme.js — UI 테마(색 매핑·평면 프레임). ?theme=0 기존, 1 슬레이트, 2 웜 차콜. 모든 그래픽은 Canvas 코드.
(()=>{
const q=new URLSearchParams(location.search);const id=Math.max(0,Math.min(2,+(q.get('theme')||'0')));
const RAMPS={
 1:[[0,'#080b11'],[.12,'#0f141d'],[.22,'#161d29'],[.32,'#202938'],[.42,'#2c374a'],[.55,'#4a566e'],[.7,'#8e9ab0'],[.82,'#cdd5e2'],[.92,'#e8ecf3'],[1,'#fafbfd']],
 2:[[0,'#0b0908'],[.12,'#14100d'],[.22,'#1c1814'],[.32,'#27211c'],[.42,'#372e27'],[.55,'#5c4f44'],[.7,'#a09283'],[.82,'#d8cdbd'],[.92,'#eee6d8'],[1,'#fbf8f2']]};
const KEEP=new Set(['#a8602a','#e09a50','#5a3010','#b87a18','#e8b048','#684408','#855836x']);
const hx=c=>{let m=/^#([0-9a-f]{6})$/i.exec(c);if(m){const n=parseInt(m[1],16);return[n>>16,(n>>8)&255,n&255]}m=/^#([0-9a-f]{3})$/i.exec(c);if(m){const s=m[1];return[17*parseInt(s[0],16),17*parseInt(s[1],16),17*parseInt(s[2],16)]}return null};
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
function hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,s,l]}
const ramp=(t,R)=>{for(let i=1;i<R.length;i++)if(t<=R[i][0]){const a=hx(R[i-1][1]),b=hx(R[i][1]),k=(t-R[i-1][0])/(R[i][0]-R[i-1][0]);return toHex(a.map((v,j)=>v+(b[j]-v)*k))}return R[R.length-1][1]};
const cache=new Map();
function map(c){if(!id)return c;let o=cache.get(c);if(o!==undefined)return o;o=c;const rgb=hx(c);
 if(rgb&&!KEEP.has(c.toLowerCase())){const[h,s,l]=hsl(...rgb);
  const warm=h>=6&&h<=44&&s>=.1&&s<=.72,cool=h>=168&&h<=235&&s>=.08&&s<=.46&&l<.55;
  if(warm||cool)o=ramp(l,RAMPS[id]);}
 cache.set(c,o);return o}
const shade=(c,k)=>{const r=hx(c);return r?toHex(r.map(v=>v*(1+k))):'#10141a'};
const THM={id,on:false,vec:id>0,map,shade,
 // 배경 순화: 블러 후 양자화(디더 노이즈 제거) + 채도·대비 낮춤 + 옅은 안개
 soften(c){if(!id)return c;const W=c.width,H=c.height,g=c.getContext('2d'),im=g.getImageData(0,0,W,H),d=new Uint8ClampedArray(im.data),o={r:1,sat:.82,con:.9,haze:.08,q:8};
  const t=new Uint8ClampedArray(d);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,gg=0,bb=0,n=0;for(let dy=-o.r;dy<=o.r;dy++)for(let dx=-o.r;dx<=o.r;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const i=(yy*W+xx)*4;r+=t[i];gg+=t[i+1];bb+=t[i+2];n++}const i=(y*W+x)*4;d[i]=r/n;d[i+1]=gg/n;d[i+2]=bb/n}
  const hz=[200,205,215];for(let i=0;i<d.length;i+=4){let r=d[i],gg=d[i+1],bb=d[i+2];const l=.3*r+.59*gg+.11*bb;
   r=l+(r-l)*o.sat;gg=l+(gg-l)*o.sat;bb=l+(bb-l)*o.sat;r=128+(r-128)*o.con;gg=128+(gg-128)*o.con;bb=128+(bb-128)*o.con;
   r=r*(1-o.haze)+hz[0]*o.haze;gg=gg*(1-o.haze)+hz[1]*o.haze;bb=bb*(1-o.haze)+hz[2]*o.haze;
   d[i]=Math.round(r/o.q)*o.q;d[i+1]=Math.round(gg/o.q)*o.q;d[i+2]=Math.round(bb/o.q)*o.q;d[i+3]=255}
  im.data.set(d);g.putImageData(im,0,0);return c},
 raw(f){return function(){const o=THM.on;THM.on=false;try{return f.apply(this,arguments)}finally{THM.on=o}}}};
window.THM=THM;
if(id){const P=CanvasRenderingContext2D.prototype;for(const k of['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(P,k);Object.defineProperty(P,k,{get(){return d.get.call(this)},set(v){d.set.call(this,THM.on&&typeof v=='string'?map(v):v)}})}}
})();
