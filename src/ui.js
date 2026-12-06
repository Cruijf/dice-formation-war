// ui.js — 도트 UI 프레임·질감·아이콘을 Canvas로 생성해 CSS 변수로 주입 (이미지 파일 없음)
(()=>{
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const url=c=>'url('+c.toDataURL()+')';
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const root=document.documentElement.style,set=(k,v)=>root.setProperty(k,v);
// 사각 프레임: layers=[[색, 두께],...] 바깥→안쪽, 코너 장식(rivet)
function frame(N,b,layers,o={}){const c=mk(N,N),g=c.getContext('2d');let t=0;
 for(const[col,w]of layers){R(g,col,t,t,N-2*t,N-2*t);t+=w}
 R(g,o.fill||'#000',t,t,N-2*t,N-2*t);
 if(o.rivet){for(const[x,y]of[[o.rv,o.rv],[N-o.rv-2,o.rv],[o.rv,N-o.rv-2],[N-o.rv-2,N-o.rv-2]]){R(g,'#10161e',x-1,y-1,4,4);R(g,o.rivet,x,y,2,2);R(g,'#fff',x,y,1,1)}}
 if(o.cut){for(const[x,y]of[[0,0],[N-1,0],[0,N-1],[N-1,N-1]])g.clearRect(x,y,1,1)}
 return c}
// 질감 타일
function woodTile(){const c=mk(32,32),g=c.getContext('2d'),r=rng(7);const cols=['#6e4426','#7a4c2a','#6a4024','#74482a'];
 for(let p=0;p<4;p++){R(g,cols[p],p*8,0,8,32);R(g,'#4a2a16',p*8,0,1,32);R(g,'#8a5c34',p*8+1,0,1,32)
  for(let i=0;i<14;i++){const x=p*8+2+(r()*5|0),y=r()*32|0,l=2+(r()*6|0);R(g,r()<.5?'#5a361e':'#86582f',x,y,1,l)}
  if(r()<.7){const y=4+(r()*22|0),x=p*8+3;R(g,'#3a2210',x,y,3,2);R(g,'#5a361e',x+1,y-1,1,4)}}
 return c}
function iconBgTile(){const c=mk(8,8),g=c.getContext('2d');R(g,'#10202c',0,0,8,8);R(g,'#142836',0,0,4,4);R(g,'#142836',4,4,4,4);return c}
// ----- 아이콘 (문자 맵) -----
const IC={
 coin:{p:{a:'#8a5a08',b:'#f4c030',c:'#fff0a0',d:'#d89a10'},m:['..aaaa..','.abbccba','abbbbcbb','abbdddbb','abbdddbb','abbbbbbb','.abbbbba','..aaaa..']},
 heart:{p:{a:'#5a0c1c',b:'#e83040',c:'#ff8a90'},m:['.aa..aa.','abbaabba','abcbbbba','abbbbbba','abbbbbba','.abbbba.','..abba..','...aa...']},
 helm:{p:{a:'#101828',b:'#8aa6d0',c:'#d4e4ff',d:'#4a6288'},m:['..aaaa..','.abccba.','abccbbba','abbbbbda','abaabada','abaabada','.aa..aa.','........']},
 dice:{p:{a:'#5a0808',b:'#d83030',c:'#fff'},m:['.aaaaaa.','abbbbbba','abcbbbba','abbbbbba','abbbcbba','abbbbbba','abbbbcba','.aaaaaa.']},
 sword:{p:{a:'#141018',b:'#dfe6f4',c:'#fff',d:'#c88a30',e:'#7a4a24'},m:['......ac','.....abc','....abc.','a..abc..','da.abc..','.dabc...','..dba...','.ea.da..']},
 shield:{p:{a:'#141828',b:'#aab6cc',c:'#e8f0ff',d:'#5a6a88'},m:['aaaaaaaa','abccbbda','abcbbbda','abbbbbda','abbbbbda','.abbbda.','..abda..','...aa...']},
 bag:{p:{a:'#2a1808',b:'#a8702c',c:'#d8a050',d:'#f4c030'},m:['..aaaa..','...ab...','..abba..','.abcbba.','abbbbbba','abbdddba','abbbdbba','.aaaaaa.']},
 scroll:{p:{a:'#3a2410',b:'#ead6a4',c:'#c8aa70',d:'#9a2c2c'},m:['.aaaaaa.','abbbbbba','abdddbba','abbbbbba','abdddbba','abbbbbba','acbbbbca','.aaaaaa.']},
 horse:{p:{a:'#2a1408',b:'#a8683a',c:'#d89a5a'},m:['...aa...','..abba..','.abbcba.','.abbba..','abbbbbaa','abbbbbba','abaaabaa','aa.aa.aa']},
 fast:{p:{a:'#1a1008',b:'#f4d060',c:'#fff4b0'},m:['........','ab..ab..','abb.abb.','abbcabbc','abb.abb.','ab..ab..','........','........']},
 spk:{p:{a:'#1a1008',b:'#f4d060',c:'#fff4b0'},m:['....a...','...ab..a','aaabb.a.','abbbb.ba','abbbb.ba','aaabb.a.','...ab..a','....a...']},
 spkx:{p:{a:'#1a1008',b:'#f4d060',c:'#ff6a5a'},m:['....a...','...ab.c.','aaabb.c.','abbbbcc.','abbbbcc.','aaabbc.c','...ab.c.','....a...']},
 grid:{p:{a:'#1a1008',b:'#f4d060',c:'#fff4b0'},m:['.aaaaaa.','abbbbbba','abccbccb','abbbbbba','abccbccb','abbbbbba','abccbccb','.aaaaaa.']},
 flag:{p:{a:'#1a1008',b:'#e04040',c:'#ff9a8a',d:'#c8a060'},m:['.ad.....','.abbba..','.abcbba.','.abbbba.','.abbba..','.ad.....','.ad.....','.ad.....']}};
const icache={};
function icon(n,s=3){const k=n+s;if(icache[k])return icache[k];const d=IC[n],c=mk(8*s,8*s),g=c.getContext('2d');
 d.m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!='.'){R(g,d.p[ch],x*s,y*s,s,s)}}));return icache[k]=c.toDataURL()}
window.UI={icon,
 init(){
  set('--tx-wood',url(woodTile()));set('--tx-dark',url(iconBgTile()));
  // 상단 강철 바
  set('--fr-steel',url(frame(20,6,[['#070d14',1],['#8aa0b8',1],['#4a627c',1],['#2a3e54',1],['#0e1a28',1]],{fill:'#1a2c40',rivet:'#b8c8dc',rv:1})));
  // 양피지 전장 프레임
  const pc=frame(24,8,[['#2a1808',1],['#5a3818',1],['#8a5e30',2],['#3a2410',1],['#c8aa70',1],['#ead6a4',2]],{fill:'rgba(0,0,0,0)',cut:1});{const g=pc.getContext('2d'),r=rng(3);for(let i=0;i<30;i++){R(g,r()<.5?'#d8be88':'#f4e6b8',(r()*24)|0,(r()*24)|0,1,1)}for(const[x,y]of[[2,2],[19,2],[2,19],[19,19]]){R(g,'#2a1808',x,y,3,3);R(g,'#c89a50',x,y,2,2)}}
  set('--fr-parch',url(pc));
  // 나무 트레이(강철 테+황동 모서리)
  set('--fr-tray',url(frame(24,8,[['#0c0a08',1],['#9aa8b4',1],['#5a6a7a',1],['#34424e',1],['#1c120a',1],['#6a4424',1]],{fill:'rgba(0,0,0,0)',rivet:'#d8b058',rv:2})));
  // 빨강 버튼
  for(const[k,body,hi,lo]of[['red','#c43434','#ec6a54','#86181c'],['redp','#a82828','#86181c','#d85a48'],['wood','#7a4c2a','#a8743c','#4a2c16'],['woodp','#5e3a20','#4a2c16','#86582f']]){
   const c=frame(16,5,[['#1a0808',1],['#e8b050',1],['#8a5a18',1]],{fill:body});const g=c.getContext('2d');R(g,hi,3,3,10,1);R(g,hi,3,3,1,10);R(g,lo,3,12,10,1);R(g,lo,12,3,1,10);for(const[x,y]of[[0,0],[15,0],[0,15],[15,15]])g.clearRect(x,y,1,1);set('--fr-'+k,url(c))}
  // 아이템 슬롯
  {const c=frame(16,5,[['#120a04',1],['#a0742c',1],['#5a3a18',1],['#2a1a0c',1]],{fill:'#3a2a1e'});const g=c.getContext('2d');for(const[x,y]of[[0,0],[15,0],[0,15],[15,15]])g.clearRect(x,y,1,1);set('--fr-slot',url(c));
   const c2=frame(16,5,[['#120a04',1],['#f4d060',1],['#a07a20',1],['#2a1a0c',1]],{fill:'#5a4220'});for(const[x,y]of[[0,0],[15,0],[0,15],[15,15]])c2.getContext('2d').clearRect(x,y,1,1);set('--fr-slotsel',url(c2))}
  // 크림 판(범례·주사위 창)
  {const c=frame(16,5,[['#2a1808',1],['#8a5e30',1],['#c8a468',1]],{fill:'#efe2bc'});for(const[x,y]of[[0,0],[15,0],[0,15],[15,15]])c.getContext('2d').clearRect(x,y,1,1);set('--fr-cream',url(c))}
  // 주사위 창(두꺼운 금갈색 테)
  {const c=frame(20,7,[['#140a04',1],['#6a4424',2],['#a0742c',1],['#3a2210',1],['#e8dcb8',2]],{fill:'#efe2bc',rivet:'#d8b058',rv:1});set('--fr-die',url(c))}
  // 리본
  {const c=mk(40,20),g=c.getContext('2d');R(g,'#2a1808',0,2,40,16);R(g,'#8a5e30',0,3,40,14);R(g,'#ead6a4',1,4,38,12);R(g,'#f6ecc8',1,4,38,2);R(g,'#c8aa70',1,14,38,2);
   for(const[x,w]of[[0,1],[39,1]]){}
   // 제비꼬리 홈
   for(let i=0;i<6;i++){R(g,'rgba(0,0,0,0)',0,0,0,0)}
   g.clearRect(0,8,3,4);g.clearRect(37,8,3,4);g.clearRect(0,9,5,2);g.clearRect(35,9,5,2);set('--fr-ribbon',url(c))}
 }};
})();
