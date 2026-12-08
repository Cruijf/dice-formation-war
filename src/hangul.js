// hangul.js — 자모 조합형 도트 한글 폰트 (Canvas 코드로 직접 그림). 한 글자 9x11 칸, 1px 획.
// HG.draw(ctx, str, x, y, color, shadow, sc) / HG.width(str, sc) — 영문·숫자는 pix.js의 5x5 도트 폰트를 가운데 맞춰 섞는다.
(() => {
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const DBL = { 'ㄲ': ['ㄱ', 'ㄱ'], 'ㄸ': ['ㄷ', 'ㄷ'], 'ㅃ': ['ㅂ', 'ㅂ'], 'ㅆ': ['ㅅ', 'ㅅ'], 'ㅉ': ['ㅈ', 'ㅈ'], 'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'], 'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'], 'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ'] };

// ---- 자음: set(x,y) 로 점을 찍는다. (x0,y0,w,h) 상자 안에 그림 ----
function cons(set, ch, x0, y0, w, h) {
  if (DBL[ch]) { // 쌍자음/겹받침: 상자를 둘로 나눈다
    if (ch == 'ㅉ' && w < 8) { const hw = Math.max(3, Math.ceil((w + 1) / 2)); for (let i = 0; i < w; i++) set(x0 + i, y0); cons(set, 'ㅅ', x0, y0 + 1, hw, h - 1); cons(set, 'ㅅ', x0 + w - hw, y0 + 1, hw, h - 1); return; }
    const w1 = Math.floor((w - 1) / 2), w2 = w - 1 - w1;
    cons(set, DBL[ch][0], x0, y0, Math.max(2, w1), h);
    cons(set, DBL[ch][1], x0 + w - Math.max(2, w2), y0, Math.max(2, w2), h);
    return;
  }
  const P = (x, y) => set(x0 + x, y0 + y);
  const H = (x, y, l) => { for (let i = 0; i < l; i++) P(x + i, y); };
  const V = (x, y, l) => { for (let i = 0; i < l; i++) P(x, y + i); };
  const cx = (w - 1) / 2;
  const tri = (yy, hh) => { // ㅅ 모양: 위 가운데에서 양쪽 아래로
    for (let y = 0; y < hh; y++) {
      const t = hh <= 1 ? 0 : y / (hh - 1);
      P(Math.round(cx - t * cx), yy + y); P(Math.round(cx + t * cx), yy + y);
      if (w % 2 == 0) { P(Math.floor(cx - t * cx), yy + y); P(Math.ceil(cx + t * cx), yy + y); }
    }
  };
  const ring = (rx, ry, rw, rh) => {
    if (rw >= 4 && rh >= 4) { H(rx + 1, ry, rw - 2); H(rx + 1, ry + rh - 1, rw - 2); V(rx, ry + 1, rh - 2); V(rx + rw - 1, ry + 1, rh - 2); }
    else if (rh >= 3) { H(rx, ry, rw); H(rx, ry + rh - 1, rw); V(rx, ry + 1, rh - 2); V(rx + rw - 1, ry + 1, rh - 2); }
    else { H(rx, ry, rw); H(rx, ry + rh - 1, rw); }
  };
  switch (ch) {
    case 'ㄱ': H(0, 0, w); V(w - 1, 0, h); break;
    case 'ㄴ': V(0, 0, h); H(0, h - 1, w); break;
    case 'ㄷ': H(0, 0, w); V(0, 0, h); H(0, h - 1, w); break;
    case 'ㄹ': {
      if (h >= 5) { const m = Math.floor((h - 1) / 2); H(0, 0, w); V(w - 1, 0, m + 1); H(0, m, w); V(0, m, h - m); H(0, h - 1, w); }
      else { H(0, 0, w); V(w - 1, 0, 2); H(0, 1, w); V(0, 2, 2); H(0, 3, w); }
      break;
    }
    case 'ㅁ': H(0, 0, w); H(0, h - 1, w); V(0, 0, h); V(w - 1, 0, h); break;
    case 'ㅂ': {
      V(0, 0, h); V(w - 1, 0, h); H(0, h - 1, w);
      H(0, h >= 5 ? Math.round((h - 1) / 2) : 1 + (h > 4 ? 1 : 0), w);
      break;
    }
    case 'ㅅ': tri(0, h); break;
    case 'ㅇ': ring(0, 0, w, h); break;
    case 'ㅈ': H(0, 0, w); tri(1, h - 1); break;
    case 'ㅊ': {
      P(Math.round(cx), 0); if (w % 2 == 0) P(Math.ceil(cx), 0);
      H(Math.max(0, Math.floor(w / 2) - 2), 1, Math.min(w, 5)); tri(2, h - 2); break;
    }
    case 'ㅋ': H(0, 0, w); V(w - 1, 0, h); H(0, Math.floor((h - 1) / 2), w); break;
    case 'ㅌ': H(0, 0, w); V(0, 0, h); H(0, h - 1, w); H(0, Math.floor((h - 1) / 2), w); break;
    case 'ㅍ': H(0, 0, w); H(0, h - 1, w); V(1, 0, h); V(w - 2, 0, h); break;
    case 'ㅎ': {
      P(Math.round(cx), 0); if (w % 2 == 0) P(Math.ceil(cx), 0);
      H(0, 1, w);
      if (h >= 5) ring(1, 2, w - 2, h - 2); else ring(1, 2, w - 2, 2);
      break;
    }
    default: H(0, 0, w); H(0, h - 1, w);
  }
}

// ---- 모음 ----
const VKIND = {}; // 0: 세로, 1: 가로, 2: 복합
'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.split('').forEach(c => VKIND[c] = 0);
'ㅗㅛㅜㅠㅡ'.split('').forEach(c => VKIND[c] = 1);
'ㅘㅙㅚㅝㅞㅟㅢ'.split('').forEach(c => VKIND[c] = 2);

// 세로 모음: (x0,y0,w,h) 상자, 세로획+가지
function vvow(set, ch, x0, y0, w, h) {
  const P = (x, y) => set(x0 + x, y0 + y);
  const V = (x, y, l) => { for (let i = 0; i < l; i++) P(x, y + i); };
  const H = (x, y, l) => { for (let i = 0; i < l; i++) P(x + i, y); };
  let m = Math.floor((h - 1) / 2), a = Math.max(1, Math.round((h - 1) * .33)), b = Math.min(h - 2, Math.round((h - 1) * .66));
  if (b - a < 2) { a = Math.max(0, m - 1); b = m + 1; } // 낮은 모음(받침 있는 글자)에서 두 가지가 붙어 보이지 않게 한 칸 띄운다
  switch (ch) {
    case 'ㅣ': V(Math.floor(w / 2), 0, h); break;
    case 'ㅏ': V(0, 0, h); H(1, m, w - 1); break;
    case 'ㅑ': V(0, 0, h); H(1, a, w - 1); H(1, b, w - 1); break;
    case 'ㅓ': V(w - 1, 0, h); H(0, m, w - 1); break;
    case 'ㅕ': V(w - 1, 0, h); H(0, a, w - 1); H(0, b, w - 1); break;
    case 'ㅐ': V(0, 0, h); V(w - 1, 0, h); H(1, m, w - 2); break;
    case 'ㅒ': V(0, 0, h); V(w - 1, 0, h); H(1, a, w - 2); H(1, b, w - 2); break;
    case 'ㅔ': V(1, 0, h); V(w - 1, 0, h); H(0, m, 1); break;
    case 'ㅖ': V(1, 0, h); V(w - 1, 0, h); H(0, a, 1); H(0, b, 1); break;
  }
}
// 가로 모음
function hvow(set, ch, x0, y0, w, h) {
  const P = (x, y) => set(x0 + x, y0 + y);
  const H = (x, y, l) => { for (let i = 0; i < l; i++) P(x + i, y); };
  const V = (x, y, l) => { for (let i = 0; i < l; i++) P(x, y + i); };
  const c = Math.floor((w - 1) / 2), t = Math.max(1, Math.min(3, h - 1));
  const c1 = Math.max(0, Math.round((w - 1) * .28)), c2 = Math.min(w - 1, Math.round((w - 1) * .72));
  switch (ch) {
    case 'ㅡ': H(0, Math.floor((h - 1) / 2), w); break;
    case 'ㅗ': H(0, h - 1, w); V(c, h - 1 - t, t); break;
    case 'ㅛ': H(0, h - 1, w); V(c1, h - 1 - t, t); V(c2, h - 1 - t, t); break;
    case 'ㅜ': H(0, 0, w); V(c, 1, t); break;
    case 'ㅠ': H(0, 0, w); V(c1, 1, t); V(c2, 1, t); break;
  }
}

// ---- 한 글자 조립 ----
const CW = 9, CH = 11;
function syllable(set, cho, jung, jong) {
  const cc = CHO[cho], vv = JUNG[jung], ff = JONG[jong], kind = VKIND[vv], hasF = !!ff;
  const wide = vv == 'ㅐ' || vv == 'ㅔ' || vv == 'ㅒ' || vv == 'ㅖ';
  if (kind == 0) {
    const iw = wide ? 4 : 5, vx = wide ? 5 : 6, vw = wide ? 4 : 3;
    if (!hasF) { cons(set, cc, 0, 2, iw, 7); vvow(set, vv, vx, 0, vw, 11); }
    else { cons(set, cc, 0, 0, iw, 5); vvow(set, vv, vx, 0, vw, 6); cons(set, ff, 1, 7, 7, 4); }
  } else if (kind == 1) {
    if (!hasF) { cons(set, cc, 1, 0, 7, 5); hvow(set, vv, 0, 6, 9, 5); }
    else { cons(set, cc, 2, 0, 5, 4); hvow(set, vv, 0, 4, 9, 3); cons(set, ff, 1, 7, 7, 4); }
  } else {
    // 복합 모음: 가로 부분(ㅗ/ㅜ/ㅡ)은 왼쪽 아래, 세로 부분(ㅏ/ㅐ/ㅓ/ㅔ/ㅣ)은 오른쪽
    const map = { 'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'], 'ㅝ': ['ㅜ', 'ㅓ'], 'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'], 'ㅢ': ['ㅡ', 'ㅣ'] }[vv];
    const w2 = (map[1] == 'ㅐ' || map[1] == 'ㅔ') ? 4 : (map[1] == 'ㅣ' ? 1 : 3), vx = 9 - w2, hw = vx - 1;
    const vxx = map[1] == 'ㅣ' ? 7 : vx, vwid = map[1] == 'ㅣ' ? 1 : w2;
    if (!hasF) { cons(set, cc, 0, 0, Math.min(5, hw), 5); hvow(set, map[0], 0, 6, Math.min(vxx - 1, 6), 5); vvow(set, map[1], vxx, 0, vwid, 11); }
    else { cons(set, cc, 0, 0, Math.min(5, hw), 4); hvow(set, map[0], 0, 4, Math.min(vxx - 1, 6), 3); vvow(set, map[1], vxx, 0, vwid, 7); cons(set, ff, 1, 7, 7, 4); }
  }
}

const isHangul = ch => { const c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3; };
const bitmaps = {};
function bitmap(ch) {
  if (bitmaps[ch]) return bitmaps[ch];
  const c = ch.charCodeAt(0) - 0xAC00, cho = Math.floor(c / 588), jung = Math.floor((c % 588) / 28), jong = c % 28;
  const pts = [];
  syllable((x, y) => { if (x >= 0 && y >= 0 && x < CW && y < CH) pts.push([x, y]); }, cho, jung, jong);
  return bitmaps[ch] = pts;
}
window.HG = { isHangul, bitmap, CW, CH, ADV: CW + 1 };
})();
