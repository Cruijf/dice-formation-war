// lobbybg.js — 로비 배경: 해 질 녘 전장 + 삼국(촉·오·위·군웅) 장수 진영과 깃발. 전부 Canvas 코드 드로잉.
(() => {
const NAT = {
  촉: { col: [60, 170, 90], hi: [150, 235, 160], lab: '촉' },
  오: { col: [200, 70, 60], hi: [255, 160, 140], lab: '오' },
  위: { col: [70, 110, 200], hi: [150, 185, 255], lab: '위' },
  군: { col: [210, 170, 50], hi: [255, 230, 130], lab: '군' },
};
// 가로: 좌측 촉(앞)+오(뒤) / 우측 위(앞)+군웅(뒤).  세로: 하단에 촉·오·위 3진영
const GROUPS_L = [
  { n: '촉', front: ['관우', '유비', '장비'], back: ['제갈량', '조운'], side: -1, pole: 0 },
  { n: '오', front: [], back: ['주유', '손책'], side: -1, pole: 1, flagOnly: true },
  { n: '위', front: ['허저', '조조', '장료'], back: ['사마의', '하후돈'], side: 1, pole: 0 },
  { n: '군', front: [], back: ['여포', '원소'], side: 1, pole: 1, flagOnly: true },
];
const GROUPS_P = [
  { n: '촉', front: ['관우', '유비', '장비'], back: ['제갈량', '조운'] },
  { n: '오', front: ['주유', '손권', '손책'], back: ['황개', '감녕'] },
  { n: '위', front: ['허저', '조조', '장료'], back: ['사마의', '하후돈'] },
];
const rnd01 = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

let BGC = null, BGK = '';
function buildStatic(VW, VH, port) {
  const u = 3, w = Math.ceil(VW / u), h = Math.ceil(VH / u), c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gy = Math.round((port ? VH - 300 : VH - 96) / u); // 지평선(지면 시작)
  const sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, '#120a24'); sky.addColorStop(.45, '#4a1e3c'); sky.addColorStop(.8, '#b8503c'); sky.addColorStop(1, '#f0a050');
  g.fillStyle = sky; g.fillRect(0, 0, w, gy + 1);
  // 별
  for (let i = 0; i < 70; i++) { const x = rnd01(i, 1) * w, y = rnd01(i, 2) * gy * .5; g.fillStyle = 'rgba(255,240,210,' + (.25 + rnd01(i, 3) * .5).toFixed(2) + ')'; g.fillRect(x | 0, y | 0, 1, 1); }
  // 해
  const sx = Math.round(w * (port ? .5 : .5)), sy = gy - Math.round((port ? 60 : 38)), sr = Math.round((port ? 34 : 30));
  for (let r = sr * 3; r > sr; r -= 2) { g.fillStyle = 'rgba(255,170,90,' + (.035 * (1 - (r - sr) / (sr * 2))).toFixed(3) + ')'; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); }
  g.fillStyle = '#ffd890'; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(sx - 2, sy - 2, sr - 5, 0, 7); g.fill();
  // 먼 산 / 가까운 산 (디더 가장자리)
  const ridge = (seed, base, amp, col, step) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, gy);
    for (let x = 0; x <= w; x += step) { const y = base - amp * (.5 + .5 * Math.sin(x * .045 + seed) * .6 + .5 * Math.sin(x * .11 + seed * 2.3) * .4 + .25 * rnd01(x, seed)); g.lineTo(x, Math.round(y)); }
    g.lineTo(w, gy); g.closePath(); g.fill();
  };
  ridge(1, gy - 6, 26, '#7a3048', 3); ridge(4, gy - 2, 20, '#4a1e38', 2);
  // 성곽 실루엣(멀리)
  const cx0 = Math.round(w * (port ? .16 : .72)), cb = gy - 3; g.fillStyle = '#2a1230';
  for (let i = 0; i < 9; i++) { const bx = cx0 + i * 5, bh = 5 + ((i * 7) % 4) + (i == 4 ? 8 : 0); g.fillRect(bx, cb - bh, 4, bh); if (i % 2 == 0) g.fillRect(bx, cb - bh - 1, 2, 1); }
  g.fillRect(cx0 - 2, cb - 3, 50, 3);
  // 지면
  const gr = g.createLinearGradient(0, gy, 0, h);
  gr.addColorStop(0, '#3a2418'); gr.addColorStop(.4, '#2a1a12'); gr.addColorStop(1, '#140c08');
  g.fillStyle = gr; g.fillRect(0, gy, w, h - gy);
  for (let i = 0; i < 260; i++) { const x = rnd01(i, 5) * w, y = gy + 2 + rnd01(i, 6) * (h - gy - 2); g.fillStyle = rnd01(i, 7) > .5 ? 'rgba(90,60,36,.55)' : 'rgba(20,12,8,.6)'; g.fillRect(x | 0, y | 0, 1 + (rnd01(i, 8) > .8 ? 1 : 0), 1); }
  for (let i = 0; i < 90; i++) { const x = rnd01(i, 9) * w, y = gy + 3 + rnd01(i, 10) * (h - gy - 4); g.fillStyle = '#4a6a2c'; g.fillRect(x | 0, y | 0, 1, 2); g.fillStyle = '#6a8a3c'; g.fillRect(x | 0, (y | 0) - 1, 1, 1); }
  g.fillStyle = 'rgba(255,170,100,.35)'; g.fillRect(0, gy, w, 1);
  return { c, gy: gy * u, u };
}

function flag(ctx, x, y, hgt, nat, t, ph) {
  const N = NAT[nat], w = 46, ch = Math.round(hgt * .42), top = y - hgt;
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(x - 1, top - 6, 3, hgt + 6); ctx.fillStyle = '#d8b060'; ctx.fillRect(x - 2, top - 9, 5, 4);
  const [r, gg, b] = N.col;
  for (let i = 0; i < w; i += 2) {
    const k = i / w, off = Math.sin(t * 3.2 + i * .16 + ph) * 3 * k, tail = i > w - 12 ? (i - (w - 12)) * .5 : 0;
    ctx.fillStyle = 'rgb(' + r + ',' + gg + ',' + b + ')'; ctx.fillRect(x + 2 + i, Math.round(top + off), 2, Math.round(ch - tail));
    ctx.fillStyle = 'rgba(0,0,0,' + (.1 + .18 * (.5 + .5 * Math.sin(t * 3.2 + i * .16 + ph))).toFixed(2) + ')'; ctx.fillRect(x + 2 + i, Math.round(top + off), 2, Math.round(ch - tail));
  }
  ctx.fillStyle = 'rgb(' + N.hi.join(',') + ')'; ctx.fillRect(x + 2, top, w, 1); ctx.fillRect(x + 2, top + ch - 1, w - 12, 1);
  tx(N.lab, x + 2 + w / 2 - 3, top + Math.round(ch / 2) - 6 + Math.sin(t * 3.2 + ph) * 1.2, '#fff4d8', 'center', 2, 1);
}

function hero(ctx, name, x, y, z, t, ph, nat) {
  const hh = window.heroByName ? heroByName(name) : null; if (!hh) return;
  const S = heroSprite(hh.f, name), fr0 = S.a.idle, fr = fr0[Math.abs(Math.floor(t * 3.2 + ph * 3)) % fr0.length];
  ctx.save(); ctx.globalAlpha = .45; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + 1, fr[2] * z * .36, 4 * z, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(S.v.h, fr[0], fr[1], fr[2], fr[3], Math.round(x - fr[4] * z), Math.round(y - fr[5] * z), fr[2] * z, fr[3] * z);
  ctx.restore();
}

window.lobbyBG = function (ctx, VW, VH, CX, port, t) {
  const key = VW + 'x' + VH + port;
  if (BGK != key) { BGC = buildStatic(VW, VH, port); BGK = key; }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(BGC.c, 0, 0, BGC.c.width * BGC.u, BGC.c.height * BGC.u); ctx.restore();
  const gy = BGC.gy;
  // 구름
  ctx.save(); ctx.globalAlpha = .5;
  for (let i = 0; i < 5; i++) { const sp = 6 + i * 3, x = ((rnd01(i, 21) * (VW + 300) + t * sp) % (VW + 300)) - 150, y = gy * (.12 + rnd01(i, 22) * .38), w = 90 + rnd01(i, 23) * 90;
    ctx.fillStyle = i % 2 ? '#c8688a' : '#e89a8a'; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 6); ctx.fillRect(Math.round(x + 14), Math.round(y - 5), Math.round(w * .55), 5); ctx.fillRect(Math.round(x + 30), Math.round(y + 6), Math.round(w * .6), 4); }
  ctx.restore();
  // 진영
  const stand = (arr, cx, fy, z, sp, tt, nat, off) => arr.forEach((nm, i) => hero(ctx, nm, Math.round(cx + (i - (arr.length - 1) / 2) * sp), fy, z, tt, i * .7 + off, nat));
  const glow = (cx, fy, w, nat) => { const N = NAT[nat]; const g = ctx.createRadialGradient(cx, fy, 4, cx, fy, w); g.addColorStop(0, 'rgba(' + N.hi.join(',') + ',.30)'); g.addColorStop(1, 'rgba(' + N.col.join(',') + ',0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(0, 0); ctx.beginPath(); ctx.ellipse(cx, fy, w, w * .28, 0, 0, 7); ctx.fill(); ctx.restore(); };
  if (!port) {
    const fy = VH - 52, by = fy - 34;
    for (const side of [-1, 1]) {
      const cx = Math.round(CX + side * VW * .335), gs = GROUPS_L.filter(g => g.side == side), main = gs[0], sub = gs[1];
      glow(cx, fy, 150, main.n); glow(cx, by, 110, sub.n);
      flag(ctx, cx + side * 112 - (side > 0 ? 46 : 0), by + 10, 160, sub.n, t, side); // 뒤 깃발(바깥쪽)
      flag(ctx, cx + side * 2 - 20, fy - 6, 205, main.n, t, side * 2);
      stand(sub.back, cx, by, 1.25, 64, t, sub.n, side);
      stand(main.back, cx, by - 10, 1.15, 60, t, main.n, side + 1);
      stand(main.front, cx, fy, 1.55, 62, t, main.n, side * 2);
    }
  } else {
    const fy = VH - 46, by = fy - 52, W3 = VW / 3;
    GROUPS_P.forEach((g, i) => {
      const cx = Math.round(W3 * (i + .5));
      glow(cx, fy, 100, g.n);
      flag(ctx, cx - 20, by + 4, 190, g.n, t, i * 1.3);
      stand(g.back, cx, by, 1.3, 62, t, g.n, i);
      stand(g.front, cx, fy, 1.7, 62, t, g.n, i * 2);
    });
  }
  // 불씨
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 36; i++) { const sp = 12 + rnd01(i, 31) * 22, x = (rnd01(i, 32) * VW + Math.sin(t * .7 + i) * 12) % VW, y = VH - (((rnd01(i, 33) * VH + t * sp) % (VH * .8)));
    ctx.fillStyle = 'rgba(255,' + (150 + rnd01(i, 34) * 70 | 0) + ',80,' + (.25 + .35 * Math.sin(t * 3 + i)).toFixed(2) + ')'; ctx.fillRect(x | 0, y | 0, 2, 2); }
  ctx.restore();
  // 가운데(메뉴) 가독성을 위한 어둡힘 + 외곽 비네트
  const vg = ctx.createRadialGradient(CX, VH * .5, VH * .12, CX, VH * .5, Math.max(VW, VH) * .62);
  vg.addColorStop(0, 'rgba(10,6,12,.62)'); vg.addColorStop(.55, 'rgba(10,6,12,.28)'); vg.addColorStop(1, 'rgba(6,3,8,.62)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
};
})();
