// pix.js — 도트 비트맵 폰트(영문 5x5 + 한글 임계값 글리프), 아이콘 스프라이트, 프레임 유틸 (이미지 파일 없음)
// 5x5 폰트·병기/HUD 아이콘 도안은 사용자가 제공한 샘플 HTML을 바탕으로 함.
const PIX=(()=>{
  const sprites = {};
// 5x5 고대비 픽셀 폰트
      const GLYPHS = {
        'J': ['00111','00010','00010','10010','01100'], 'Q': ['01110','10001','10101','10010','01101'], 'Z': ['11111','00010','00100','01000','11111'],
        '.': ['00000','00000','00000','00000','00100'], ',': ['00000','00000','00000','00100','01000'], '%': ['11001','11010','00100','01011','10011'],
        '+': ['00000','00100','01110','00100','00000'], '?': ['01110','10001','00110','00000','00100'], "'": ['00100','00100','00000','00000','00000'],
        '*': ['00000','10101','01110','10101','00000'], '=': ['00000','11111','00000','11111','00000'], '>': ['10000','01000','00100','01000','10000'], '~': ['00000','01001','10110','00000','00000'],

        '0': ['01110', '10001', '10001', '10001', '01110'],
        '1': ['00100', '01100', '00100', '00100', '01110'],
        '2': ['01110', '10001', '00110', '01000', '11111'],
        '3': ['11110', '00001', '01110', '00001', '11110'],
        '4': ['00110', '01010', '10010', '11111', '00010'],
        '5': ['11111', '10000', '11110', '00001', '11110'],
        '6': ['01110', '10000', '11110', '10001', '01110'],
        '7': ['11111', '00010', '00100', '01000', '01000'],
        '8': ['01110', '10001', '01110', '10001', '01110'],
        '9': ['01110', '10001', '01111', '00001', '01110'],
        'A': ['01110', '10001', '11111', '10001', '10001'],
        'B': ['11110', '10001', '11110', '10001', '11110'],
        'C': ['01111', '10000', '10000', '10000', '01111'],
        'D': ['11100', '10010', '10001', '10010', '11100'],
        'E': ['11111', '10000', '11110', '10000', '11111'],
        'F': ['11111', '10000', '11110', '10000', '10000'],
        'G': ['01111', '10000', '10111', '10001', '01111'],
        'H': ['10001', '10001', '11111', '10001', '10001'],
        'I': ['01110', '00100', '00100', '00100', '01110'],
        'K': ['10001', '10010', '11100', '10010', '10001'],
        'L': ['10000', '10000', '10000', '10000', '11111'],
        'M': ['10001', '11011', '10101', '10001', '10001'],
        'N': ['10001', '11001', '10101', '10011', '10001'],
        'O': ['01110', '10001', '10001', '10001', '01110'],
        'P': ['11110', '10001', '11110', '10000', '10000'],
        'R': ['11110', '10001', '11110', '10010', '10001'],
        'S': ['01111', '10000', '01110', '00001', '11110'],
        'T': ['11111', '00100', '00100', '00100', '00100'],
        'U': ['10001', '10001', '10001', '10001', '01110'],
        'V': ['10001', '10001', '10001', '01010', '00100'],
        'W': ['10001', '10001', '10101', '11011', '10001'],
        'X': ['10001', '01010', '00100', '01010', '10001'],
        'Y': ['10001', '01010', '00100', '00100', '00100'],
        ':': ['00000', '00100', '00000', '00100', '00000'],
        '/': ['00001', '00010', '00100', '01000', '10000'],
        '-': ['00000', '00000', '11111', '00000', '00000'],
        '!': ['00100', '00100', '00100', '00000', '00100'],
        '&': ['01100', '10010', '01101', '10010', '01101'],
        '(': ['00010', '00100', '00100', '00100', '00010'],
        ')': ['01000', '00100', '00100', '00100', '01000'],
        '[': ['01110', '01000', '01000', '01000', '01110'],
        ']': ['01110', '00010', '00010', '00010', '01110'],
        ' ': ['00000', '00000', '00000', '00000', '00000']
      };


  Object.assign(GLYPHS,{'J':['00111','00001','00001','10001','01110'],'Q':['01110','10001','10101','10010','01101'],'Z':['11111','00010','00100','01000','11111'],
   '>':['10000','01000','00100','01000','10000'],'<':['00001','00010','00100','00010','00001'],'+':['00100','00100','11111','00100','00100'],'.':['00000','00000','00000','00000','00100'],
   ',':['00000','00000','00000','00100','01000'],'?':['01110','10001','00110','00000','00100'],'%':['11001','11010','00100','01011','10011'],'=':['00000','11111','00000','11111','00000'],"'":['00100','00100','00000','00000','00000'],'*':['00000','10101','01110','10101','00000'],'#':['01010','11111','01010','11111','01010'],'·':['00000','00000','00100','00000','00000'],'—':['00000','00000','11111','00000','00000'],'~':['00000','01001','10110','00000','00000'],'(':['00010','00100','00100','00100','00010'],')':['01000','00100','00100','00100','01000'],'[':['00110','00100','00100','00100','00110'],']':['01100','00100','00100','00100','01100']});
  const KFONT='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","NanumGothic","WenQuanYi Zen Hei","Unifont",sans-serif';
  // 한글 혼합 문장용 5x7 숫자·기호 (한글 본체 높이에 맞춰 아랫선 정렬)
  const D7={'0':['01110','10001','10001','10001','10001','10001','01110'],'1':['00100','01100','00100','00100','00100','00100','01110'],'2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],'4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','11110','00001','00001','10001','01110'],'6':['00110','01000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],'8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00010','01100'],
   '+':['00000','00100','00100','11111','00100','00100','00000'],'-':['00000','00000','00000','11111','00000','00000','00000'],'%':['11001','11010','00010','00100','01000','01011','10011'],':':['00000','00100','00000','00000','00000','00100','00000'],'/':['00001','00010','00010','00100','01000','01000','10000'],'(':['00010','00100','01000','01000','01000','00100','00010'],')':['01000','00100','00010','00010','00010','00100','01000'],'.':['00000','00000','00000','00000','00000','00000','00100'],',':['00000','00000','00000','00000','00000','00100','01000'],'!':['00100','00100','00100','00100','00100','00000','00100'],'·':['00000','00000','00000','00100','00000','00000','00000'],'~':['00000','00000','01000','10101','00010','00000','00000'],'?':['01110','10001','00001','00110','00100','00000','00100']};
  Object.assign(D7,{'A':['01110', '10001', '10001', '11111', '10001', '10001', '10001'],'B':['11110', '10001', '10001', '11110', '10001', '10001', '11110'],'C':['01110', '10001', '10000', '10000', '10000', '10001', '01110'],'D':['11110', '10001', '10001', '10001', '10001', '10001', '11110'],'E':['11111', '10000', '10000', '11110', '10000', '10000', '11111'],'F':['11111', '10000', '10000', '11110', '10000', '10000', '10000'],'G':['01110', '10001', '10000', '10111', '10001', '10001', '01111'],'H':['10001', '10001', '10001', '11111', '10001', '10001', '10001'],'I':['01110', '00100', '00100', '00100', '00100', '00100', '01110'],'J':['00111', '00010', '00010', '00010', '00010', '10010', '01100'],'K':['10001', '10010', '10100', '11000', '10100', '10010', '10001'],'L':['10000', '10000', '10000', '10000', '10000', '10000', '11111'],'M':['10001', '11011', '10101', '10101', '10001', '10001', '10001'],'N':['10001', '11001', '10101', '10011', '10001', '10001', '10001'],'O':['01110', '10001', '10001', '10001', '10001', '10001', '01110'],'P':['11110', '10001', '10001', '11110', '10000', '10000', '10000'],'Q':['01110', '10001', '10001', '10001', '10101', '10010', '01101'],'R':['11110', '10001', '10001', '11110', '10100', '10010', '10001'],'S':['01111', '10000', '10000', '01110', '00001', '00001', '11110'],'T':['11111', '00100', '00100', '00100', '00100', '00100', '00100'],'U':['10001', '10001', '10001', '10001', '10001', '10001', '01110'],'V':['10001', '10001', '10001', '10001', '10001', '01010', '00100'],'W':['10001', '10001', '10001', '10101', '10101', '11011', '10001'],'X':['10001', '10001', '01010', '00100', '01010', '10001', '10001'],'Y':['10001', '10001', '01010', '00100', '00100', '00100', '00100'],'Z':['11111', '00001', '00010', '00100', '01000', '10000', '11111']});
  const gcache={},tcache={};
  function kmask(ch){if(gcache[ch])return gcache[ch];const c=document.createElement('canvas');c.width=12;c.height=12;const g=c.getContext('2d',{willReadFrequently:true});
    g.font='bold 10px '+KFONT;g.textBaseline='top';g.fillStyle='#fff';g.fillText(ch,1,0);const d=g.getImageData(0,0,12,12),o=g.createImageData(12,12);
    for(let i=0;i<d.data.length;i+=4){if(d.data[i+3]>96){o.data[i]=o.data[i+1]=o.data[i+2]=255;o.data[i+3]=255}}g.clearRect(0,0,12,12);g.putImageData(o,0,0);return gcache[ch]=c}
  function ktint(ch,col){const k=ch+col;if(tcache[k])return tcache[k];const m=kmask(ch),c=document.createElement('canvas');c.width=12;c.height=12;const g=c.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,12,12);return tcache[k]=c}
  const mctx=document.createElement('canvas').getContext('2d');mctx.font='bold 10px '+KFONT;
  const isLat=ch=>!!GLYPHS[ch.toUpperCase()];
  const pureLatin=s=>{for(const ch of s)if(ch!==' '&&!isLat(ch))return false;return true};
  const runsOf=str=>{const runs=[];let cur=null;for(const ch of str){const lat=isLat(ch);const k=ch===' '?(cur?cur.k:'l'):lat?'l':'k';if(!cur||cur.k!==k){cur={k,s:''};runs.push(cur)}cur.s+=ch}return runs};
  const isMixed=str=>!pureLatin(str)&&!(window.THM&&THM.vec)&&/[A-Za-z0-9]/.test(str);
  const hasK=str=>!(window.THM&&THM.vec)&&window.HG&&/[\uAC00-\uD7A3]/.test(str);
  const adv=ch=>HG.isHangul(ch)?11:D7[ch.toUpperCase()]?7:GLYPHS[ch.toUpperCase()]?6:5;
  function width(str,sc=1){str=String(str);if(hasK(str)){let w=0;for(const ch of str)w+=adv(ch)*sc;return w-sc}if(isMixed(str)){const rs=runsOf(str);return rs.reduce((a,r)=>a+(r.k==='l'?width(r.s,sc)+sc:width(r.s,sc)),0)-sc}if(pureLatin(str)){let w=0;for(const ch of str)w+=(ch===' '?4:6)*sc;return w-sc}return Math.round(mctx.measureText(str).width)*sc}
  // outline: 0 없음 / 1 그림자 / 2 8방향 외곽선
  function drawTextRaw(ctx, text, x, y, color = '#ffffff', shadow = '#14100c', align = 'left', sc = 1, outline = 1) {
    const str = String(text), totalW = width(str, sc);
    if (hasK(str)) { // 도트 한글(HG) + 5x5 영문 혼합
      let sx = Math.round(align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x);
      const sy = Math.round(y) - 3 * sc;
      const pass = (ox, oy, col) => {
        let cx = sx + ox; ctx.fillStyle = col;
        for (const ch of str) {
          if (HG.isHangul(ch)) { for (const [px, py] of HG.bitmap(ch)) ctx.fillRect(cx + px * sc, sy + oy + py * sc, 2 * sc, sc); }
          else { const d = D7[ch.toUpperCase()]; if (d) { for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (d[r][c] === '1') ctx.fillRect(cx + c * sc, sy + oy + (r + 2) * sc, 2 * sc, sc); } else { const g = GLYPHS[ch.toUpperCase()]; if (g) for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') ctx.fillRect(cx + c * sc, sy + oy + (r + 4) * sc, sc, sc); } }
          cx += adv(ch) * sc;
        }
      };
      if (shadow && outline !== 0) {
        if (outline === 2) { for (const [ox, oy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) pass(ox * sc, oy * sc, shadow); }
        else { pass(sc, sc, shadow); pass(0, sc, shadow); }
      }
      pass(0, 0, color); return;
    }
    if (!pureLatin(str) && !(window.THM && THM.vec) && /[A-Za-z0-9]/.test(str)) { // 한글+영문 혼합: 구간별로 폰트를 나눠 그림
      const runs = runsOf(str);
      const ws = runs.map(r => r.k === 'l' ? width(r.s, sc) + sc : width(r.s, sc)), tot = ws.reduce((a, b) => a + b, 0) - sc;
      let cx = Math.round(align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x);
      runs.forEach((r, i) => { drawText(ctx, r.s, cx, r.k === 'l' ? y + 2 * sc : y, color, shadow, 'left', sc, outline); cx += ws[i]; });
      return;
    }
    let sx = Math.round(x);
    if (align === 'center') sx = Math.round(x - totalW / 2);
    else if (align === 'right') sx = Math.round(x - totalW);
    const sy = Math.round(y);
    if (!pureLatin(str) || (window.THM && THM.vec)) { // 한글 포함(또는 테마 벡터 모드): 벡터 글꼴
      ctx.save();const lat=pureLatin(str);ctx.font='bold '+((lat?8:10)*sc)+'px '+KFONT;ctx.textBaseline='top';ctx.textAlign='left';
      if(window.THM&&THM.vec){const mw=ctx.measureText(str).width;sx=Math.round(align==='center'?x-mw/2:align==='right'?x-mw:x)}
      const ty=sy-sc;
      if (shadow && outline !== 0) {
        ctx.fillStyle = shadow;
        if (outline === 2) { for (const [ox, oy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) ctx.fillText(str, sx + ox * sc, ty + oy * sc); }
        else { ctx.fillText(str, sx + sc, ty + sc); }
      }
      ctx.fillStyle = color; ctx.fillText(str, sx, ty); ctx.restore(); return;
    }
    const pass = (ox, oy, col) => {
      let cx = sx + ox;
      for (const ch of str) {
        const g = GLYPHS[ch.toUpperCase()];
        if (g) {
          ctx.fillStyle = col;
          for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') ctx.fillRect(cx + c * sc, sy + oy + r * sc, sc, sc);
          cx += 6 * sc;
        } else cx += 4 * sc;
      }
    };
    if (shadow && outline !== 0) {
      if (outline === 2) { for (const [ox, oy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) pass(ox * sc, oy * sc, shadow); }
      else { pass(sc, sc, shadow); pass(0, sc, shadow); }
    }
    pass(0, 0, color);
  }
  function bake_(w,h,fn){return bake(w,h,fn)}
      function bake(w, h, fn) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        const p = (x, y, col) => {
          if (!col || x < 0 || y < 0 || x >= w || y >= h) return;
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        };
        const rect = (x, y, rw, rh, col) => {
          if (!col) return;
          ctx.fillStyle = col;
          ctx.fillRect(x, y, rw, rh);
        };
        fn({ p, rect, w, h });
        return c;
      }

      // 1) 큰 말 머리 (주사위 1번용 20x20 도트 스프라이트)
      sprites.horseLarge = bake(20, 20, ({ p, rect }) => {
        const O = '#241812';
        const H1 = '#c88048';
        const H0 = '#985828';
        const H2 = '#683818';
        const M0 = '#d84838'; // 갈기
        const R0 = '#f8d048'; // 굴레 금장
        // 외곽 실루엣
        rect(6, 2, 6, 2, O);
        rect(4, 4, 10, 3, O);
        rect(3, 7, 13, 4, O);
        rect(4, 11, 12, 3, O);
        rect(5, 14, 9, 4, O);
        // 갈기
        rect(5, 4, 3, 10, M0);
        p(4, 6, M0); p(4, 9, M0); p(4, 12, M0);
        // 말 얼굴 & 목 채우기
        rect(8, 3, 3, 2, H1);
        rect(7, 5, 6, 3, H1);
        rect(8, 8, 7, 3, H0);
        rect(7, 11, 7, 3, H2);
        rect(7, 14, 6, 3, H0);
        // 귀 & 눈 & 콧구멍
        p(7, 2, H1); p(10, 2, H1);
        p(11, 6, '#ffffff'); p(12, 6, O);
        p(14, 9, O);
        // 마구 굴레
        rect(11, 8, 1, 5, R0);
        rect(9, 10, 5, 1, R0);
      });

      // 2) 소형 병기 픽셀 아이콘 (주사위 2~6 & 하단 레전드 공용 10x10)
      sprites.w2 = bake(10, 10, ({ p }) => {
        const O = '#241812', W = '#a86830', M1 = '#ffffff', M0 = '#a8c0d8';
        // 대각선 극(Halberd)
        for (let i = 0; i < 7; i++) p(1 + i, 8 - i, W);
        p(6, 2, O); p(7, 1, O); p(8, 2, O); p(8, 3, O);
        p(7, 2, M1); p(6, 3, M0); p(8, 2, M1); p(7, 3, M0);
        p(5, 2, M1); p(8, 4, M1);
      });

      sprites.w3 = bake(10, 10, ({ p, rect }) => {
        const O = '#241812', M1 = '#ffffff', M0 = '#98b4d0', G = '#f8d048', B = '#4888d8';
        // 검 + 방패
        p(7, 1, O); p(8, 1, O); p(8, 2, O);
        p(7, 2, M1); p(6, 3, M1); p(5, 4, M0);
        p(2, 6, G); p(3, 7, G); p(1, 8, G);
        // 방패
        rect(3, 3, 5, 6, O);
        rect(4, 4, 3, 4, B);
        p(5, 5, M1);
      });

      sprites.w4 = bake(10, 10, ({ p, rect }) => {
        const O = '#241812', W1 = '#c88040', W0 = '#884820', M = '#d8e8f8';
        // 연노 (Crossbow)
        rect(2, 4, 6, 2, O);
        rect(3, 4, 4, 2, W1);
        rect(4, 2, 2, 2, W0);
        rect(6, 2, 1, 6, M);
        p(7, 2, O); p(7, 7, O);
        p(8, 4, M);
      });

      sprites.w5 = bake(10, 10, ({ p }) => {
        const O = '#241812', W = '#a86830', M1 = '#ffffff', M0 = '#b0c8e0', R = '#e84838';
        // 장창 (Spear)
        for (let i = 0; i < 6; i++) p(1 + i, 8 - i, W);
        p(6, 3, R);
        p(7, 2, M0); p(8, 1, M1); p(7, 1, O); p(8, 2, O);
      });

      sprites.w6 = bake(10, 10, ({ p }) => {
        const O = '#241812', W = '#b87030', S = '#f8f8f8', M = '#d8e8f8';
        // 각궁 + 화살
        p(4, 1, O); p(5, 2, W); p(6, 3, W); p(6, 4, W); p(6, 5, W); p(6, 6, W); p(5, 7, W); p(4, 8, O);
        for (let y = 2; y <= 7; y++) p(3, y, S);
        p(3, 5, W); p(4, 5, W); p(5, 5, W); p(6, 5, W); p(7, 5, M);
      });

      // 하단 레전드용 1번 말머리 소형 (10x10)
      sprites.w1 = bake(10, 10, ({ p, rect }) => {
        const O = '#241812', H1 = '#c88048', H0 = '#884820', M = '#d84838';
        rect(3, 1, 4, 2, O);
        rect(2, 3, 6, 4, O);
        rect(3, 7, 4, 2, O);
        rect(3, 3, 1, 4, M);
        rect(4, 2, 3, 2, H1);
        rect(4, 4, 4, 2, H0);
        rect(4, 6, 3, 2, H0);
        p(6, 3, '#ffffff');
      });

      // 3) 상단 HUD 아이콘 (골드, 하트, 투구, 빨간 주사위)
      sprites.coin = bake(9, 9, ({ p, rect }) => {
        rect(2, 0, 5, 9, '#241812');
        rect(0, 2, 9, 5, '#241812');
        rect(1, 1, 7, 7, '#f8b820');
        rect(2, 1, 5, 6, '#f8e050');
        rect(4, 2, 1, 5, '#b87810');
        p(2, 2, '#ffffff');
      });

      sprites.heartFull = bake(9, 8, ({ p, rect }) => {
        const pat = [
          '011000110',
          '122101331',
          '123313331',
          '133333331',
          '013333310',
          '001333100',
          '000131000',
          '000010000'
        ];
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 9; c++) {
            const v = pat[r][c];
            if (v === '1') p(c, r, '#241010');
            else if (v === '2') p(c, r, '#ffffff');
            else if (v === '3') p(c, r, '#e83028');
          }
        }
      });

      sprites.helmet = bake(10, 10, ({ p, rect }) => {
        rect(2, 1, 6, 2, '#241812');
        rect(1, 3, 8, 6, '#241812');
        rect(3, 2, 4, 2, '#b8c8d8');
        rect(2, 4, 6, 4, '#8898a8');
        rect(4, 0, 2, 2, '#e83828');
        rect(3, 5, 1, 3, '#182028');
        rect(6, 5, 1, 3, '#182028');
        p(3, 3, '#ffffff');
      });

      sprites.redDie = bake(10, 10, ({ p, rect }) => {
        rect(1, 1, 8, 8, '#241010');
        rect(2, 2, 6, 6, '#d83828');
        rect(2, 2, 6, 1, '#f87868');
        p(3, 3, '#ffffff');
        p(6, 3, '#ffffff');
        p(4, 5, '#ffffff');
        p(3, 6, '#ffffff');
        p(6, 6, '#ffffff');
      });

      // 4) 하단 유물 아이콘 (16x16)
      sprites.relic_spur = bake(16, 16, ({ p, rect }) => {
        const O = '#1c1410', M1 = '#ffffff', M0 = '#a8b8c8', M2 = '#687888';
        rect(4, 2, 8, 2, O);
        rect(3, 4, 3, 8, O);
        rect(10, 4, 3, 8, O);
        rect(4, 12, 3, 2, O);
        rect(9, 12, 3, 2, O);
        rect(5, 3, 6, 1, M1);
        rect(4, 4, 2, 8, M0);
        rect(10, 4, 2, 8, M0);
        p(4, 5, M1); p(10, 5, M1);
        p(5, 12, M2); p(10, 12, M2);
      });

      sprites.relic_shield = bake(16, 16, ({ p, rect }) => {
        const O = '#1c1410', R = '#d89850', M0 = '#8898a8', M1 = '#d8e8f8', G = '#f8d048';
        rect(3, 2, 10, 9, O);
        rect(4, 11, 8, 2, O);
        rect(6, 13, 4, 2, O);
        rect(4, 3, 8, 8, R);
        rect(5, 4, 6, 6, M0);
        rect(5, 4, 2, 5, M1);
        rect(7, 6, 2, 2, G);
      });

      sprites.relic_arrow = bake(16, 16, ({ p, rect }) => {
        const O = '#1c1410', W = '#c88040', M = '#ffffff', F1 = '#f8d048', F0 = '#e84828';
        // 화염 화살
        for (let i = 0; i < 8; i++) p(3 + i, 12 - i, W);
        rect(9, 3, 4, 4, O);
        rect(10, 3, 3, 3, F0);
        rect(10, 4, 2, 2, F1);
        p(11, 4, M);
        p(2, 12, F0); p(3, 13, F0);
      });

      // 5) 우측 사이드 탭 12x12 아이콘
      sprites.tab_UNIT = bake(12, 12, ({ p }) => {
        const M1 = '#ffffff', M0 = '#a8c0d8', G = '#f8d048';
        for (let i = 0; i < 7; i++) {
          p(2 + i, 2 + i, M1);
          p(9 - i, 2 + i, M0);
        }
        p(2, 9, G); p(9, 9, G);
      });

      sprites.tab_DEF = bake(12, 12, ({ rect, p }) => {
        rect(2, 2, 8, 6, '#241812');
        rect(3, 8, 6, 2, '#241812');
        rect(3, 3, 6, 5, '#88a8c8');
        rect(4, 4, 2, 4, '#d8e8f8');
        p(6, 5, '#f8d048');
      });

      sprites.tab_SHOP = bake(12, 12, ({ rect, p }) => {
        rect(4, 2, 4, 2, '#b87830');
        rect(2, 4, 8, 6, '#241812');
        rect(3, 5, 6, 4, '#d89848');
        rect(7, 8, 3, 3, '#f8d048');
        p(8, 9, '#ffffff');
      });

      sprites.tab_REL = bake(12, 12, ({ rect, p }) => {
        rect(4, 2, 4, 1, '#241812'); rect(3, 3, 6, 1, '#241812'); rect(2, 4, 8, 4, '#241812'); rect(3, 8, 6, 1, '#241812'); rect(4, 9, 4, 1, '#241812');
        rect(4, 3, 4, 1, '#58c8f0'); rect(3, 4, 6, 4, '#2a90d0'); rect(4, 8, 4, 1, '#1c60a0');
        rect(4, 4, 2, 1, '#d8f8ff'); p(4, 5, '#d8f8ff'); p(7, 7, '#1c60a0');
      });
      sprites.tab_BAG = bake(12, 12, ({ rect, p }) => {
        rect(2, 3, 8, 7, '#241812');
        rect(3, 4, 6, 5, '#a86830');
        rect(3, 4, 6, 2, '#c88048');
        rect(5, 6, 2, 2, '#f8d048');
        p(3, 4, '#f8d048'); p(8, 4, '#f8d048');
      });


  // 빈 하트
  sprites.heartEmpty = bake(9, 8, ({ p }) => {
    const pat=['011000110','122101331','123313331','133333331','013333310','001333100','000131000','000010000'];
    for (let r=0;r<8;r++)for(let c=0;c<9;c++){const v=pat[r][c];if(v==='1')p(c,r,'#241010');else if(v==='3'||v==='2')p(c,r,'#4a3a3e')}
  });
  // 텍스트 비트맵 캐시: 글자를 매 프레임 픽셀 단위 fillRect로 그리던 비용(CPU의 약 60%)을 drawImage 한 번으로
  const TC=new Map();
  function drawText(ctx, text, x, y, color = '#ffffff', shadow = '#14100c', align = 'left', sc = 1, outline = 1) {
    const str = String(text);
    if ((window.THM && THM.vec) || str.length > 90 || !(hasK(str) || pureLatin(str) || isMixed(str))) return drawTextRaw(ctx, str, x, y, color, shadow, align, sc, outline);
    const key = str + '|' + color + '|' + shadow + '|' + sc + '|' + outline;
    let e = TC.get(key);
    if (!e) {
      const tw = width(str, sc), pad = 6 * sc, w = tw + pad * 2 + 2 * sc, h = 22 * sc;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      drawTextRaw(c.getContext('2d'), str, pad, pad, color, shadow, 'left', sc, outline);
      if (TC.size > 500) TC.clear();
      e = { c, tw, pad }; TC.set(key, e);
    }
    const sx = Math.round(align === 'center' ? x - e.tw / 2 : align === 'right' ? x - e.tw : x);
    ctx.drawImage(e.c, sx - e.pad, Math.round(y) - e.pad);
  }
  return { sprites, drawText, width, GLYPHS };
})();
