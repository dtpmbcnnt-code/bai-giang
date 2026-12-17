/* =========================================================
   语法与文化 · Hoạ tiết vẽ bằng SVG (không cần tệp ảnh)
   水墨梅花 · 祥云纹 · 月洞门 · 青绿山水 cho bản đồ tạm
   ========================================================= */
(function () {
  'use strict';

  // Bộ sinh số giả ngẫu nhiên cố định để hình vẽ không đổi giữa các lần mở
  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  /* ---------- Cành mai thuỷ mặc ---------- */
  function blossom(x, y, r, rot, tone) {
    let petals = '';
    for (let i = 0; i < 5; i++) {
      const a = (rot + i * 72) * Math.PI / 180;
      const px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
      petals += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="url(#pm-petal-${tone})" stroke="rgba(120,90,80,.35)" stroke-width="0.8"/>`;
    }
    let st = '';
    for (let i = 0; i < 7; i++) {
      const a = (rot + i * 51) * Math.PI / 180;
      st += `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(a) * r * 0.42).toFixed(1)}" y2="${(y + Math.sin(a) * r * 0.42).toFixed(1)}" stroke="#b08a3c" stroke-width="0.9"/><circle cx="${(x + Math.cos(a) * r * 0.45).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.45).toFixed(1)}" r="1.4" fill="#c79b3f"/>`;
    }
    return `<g>${petals}<circle cx="${x}" cy="${y}" r="${(r * 0.22).toFixed(1)}" fill="#e7b9a8"/>${st}</g>`;
  }
  function bud(x, y, r) {
    return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.55}" ry="${r * 0.7}" fill="#f4dcd6" stroke="rgba(120,90,80,.4)" stroke-width="0.8"/><path d="M${x - r * 0.4} ${y + r * 0.5} Q${x} ${y + r * 1.1} ${x + r * 0.4} ${y + r * 0.5}" fill="#6b5a4a" opacity=".7"/>`;
  }
  function plum(opts) {
    const o = Object.assign({ w: 620, h: 520, flip: false, opacity: 1 }, opts || {});
    const tr = o.flip ? `transform="translate(${o.w},0) scale(-1,1)"` : '';
    // các nét cành: nét đậm nhạt khác nhau như bút lông
    const branches = [
      ['M600 8 C 520 60, 470 70, 420 120 C 380 160, 330 170, 280 230 C 240 280, 200 300, 150 360', 18, .88],
      ['M420 120 C 430 190, 410 240, 380 300', 9, .8],
      ['M280 230 C 250 200, 200 190, 160 160 C 130 140, 100 140, 70 120', 8, .78],
      ['M150 360 C 120 400, 110 430, 90 480', 7, .75],
      ['M520 52 C 540 110, 560 140, 548 200', 6, .7],
      ['M330 175 C 320 130, 300 100, 290 60', 5, .7],
      ['M200 300 C 170 300, 140 320, 110 310', 4, .65]
    ];
    let b = '';
    for (const [d, w, op] of branches) {
      b += `<path d="${d}" fill="none" stroke="#2f2a26" stroke-width="${w}" stroke-linecap="round" opacity="${op}" filter="url(#pm-ink)"/>`;
    }
    const fl = [
      [430, 112, 26, 10, 'a'], [372, 300, 22, 40, 'b'], [286, 222, 24, 70, 'a'], [160, 156, 20, 20, 'b'],
      [92, 474, 20, 5, 'a'], [548, 196, 21, 60, 'b'], [292, 64, 18, 30, 'a'], [150, 356, 25, 80, 'a'],
      [480, 80, 16, 15, 'b'], [215, 296, 17, 45, 'b'], [76, 122, 15, 25, 'a']
    ];
    let f = fl.map(a => blossom(...a)).join('');
    f += bud(402, 250, 11) + bud(520, 150, 10) + bud(128, 314, 10) + bud(240, 268, 9) + bud(108, 420, 9);
    return `<svg class="deco" width="${o.w}" height="${o.h}" viewBox="0 0 620 520" style="opacity:${o.opacity}">
      <defs>
        <radialGradient id="pm-petal-a"><stop offset="0" stop-color="#fffdf9"/><stop offset=".75" stop-color="#fbf1ee"/><stop offset="1" stop-color="#efcfc9"/></radialGradient>
        <radialGradient id="pm-petal-b"><stop offset="0" stop-color="#fff8f5"/><stop offset=".7" stop-color="#f6dcd6"/><stop offset="1" stop-color="#e4b3ab"/></radialGradient>
        <filter id="pm-ink"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
      </defs>
      <g ${tr}>${b}${f}</g></svg>`;
  }

  /* ---------- 祥云 mây lành ---------- */
  function cloudPath() {
    return 'M18 70 C 0 70, 0 46, 18 44 C 14 22, 40 12, 56 26 C 62 4, 100 0, 110 24 C 124 10, 156 16, 154 42 C 176 40, 184 68, 160 72 Z';
  }
  function cloud(opts) {
    const o = Object.assign({ w: 260, color: 'var(--gold)', fill: 'rgba(248,243,232,.6)', opacity: 0.9 }, opts || {});
    return `<svg class="deco" width="${o.w}" height="${o.w * 0.45}" viewBox="-4 -4 192 84" style="opacity:${o.opacity}">
      <path d="${cloudPath()}" fill="${o.fill}" stroke="${o.color}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M56 26 C 66 34, 62 50, 48 48 C 38 46, 40 34, 48 34" fill="none" stroke="${o.color}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M110 24 C 118 34, 114 46, 102 46 C 94 44, 96 34, 104 34" fill="none" stroke="${o.color}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M30 58 C 60 54, 120 56, 150 58" fill="none" stroke="${o.color}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    </svg>`;
  }
  function cloudInline(x, y, s, op) {
    return `<g transform="translate(${x},${y}) scale(${s})" opacity="${op}">
      <path d="${cloudPath()}" fill="rgba(248,243,232,.75)" stroke="#D8B675" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M56 26 C 66 34, 62 50, 48 48 C 38 46, 40 34, 48 34" fill="none" stroke="#D8B675" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M110 24 C 118 34, 114 46, 102 46 C 94 44, 96 34, 104 34" fill="none" stroke="#D8B675" stroke-width="2.2" stroke-linecap="round"/></g>`;
  }

  /* ---------- 月洞门 vòng cửa trăng ---------- */
  function moonGate(size) {
    const s = size || 600;
    return `<svg class="deco" width="${s}" height="${s}" viewBox="0 0 600 600">
      <defs><radialGradient id="mg-fill" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset=".7" stop-color="#cfe1d8" stop-opacity=".45"/><stop offset="1" stop-color="#A9C8BA" stop-opacity=".55"/></radialGradient></defs>
      <circle cx="300" cy="300" r="282" fill="url(#mg-fill)"/>
      <circle cx="300" cy="300" r="282" fill="none" stroke="#D8B675" stroke-width="3"/>
      <circle cx="300" cy="300" r="296" fill="none" stroke="#D8B675" stroke-width="1" opacity=".6"/>
    </svg>`;
  }

  /* ---------- Hoa sen thuỷ mặc (gợi album) ---------- */
  function lotus(opts) {
    const o = Object.assign({ w: 360, opacity: 0.9 }, opts || {});
    const petals = [-62, -36, -12, 12, 36, 62].map((a, i) =>
      `<path d="M0 0 C -34 -46, -26 -122, 0 -160 C 26 -122, 34 -46, 0 0Z" transform="rotate(${a}) scale(${i === 2 || i === 3 ? 1 : 0.86})" fill="url(#lt-p)" stroke="rgba(166,61,72,.35)" stroke-width="1.2"/>`).join('');
    return `<svg class="deco" width="${o.w}" height="${o.w}" viewBox="-200 -200 400 400" style="opacity:${o.opacity}">
      <defs>
        <linearGradient id="lt-p" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffaf6"/><stop offset=".55" stop-color="#f6dcd8"/><stop offset="1" stop-color="#e5a7a5"/></linearGradient>
        <filter id="lt-w"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="8"/><feGaussianBlur stdDeviation=".6"/></filter>
        <radialGradient id="lt-l"><stop offset="0" stop-color="#7FA898" stop-opacity=".8"/><stop offset="1" stop-color="#A9C8BA" stop-opacity=".15"/></radialGradient>
      </defs>
      <g filter="url(#lt-w)">
        <ellipse cx="-60" cy="80" rx="150" ry="52" fill="url(#lt-l)"/>
        <ellipse cx="90" cy="110" rx="110" ry="36" fill="url(#lt-l)"/>
        <g transform="translate(0,60)">${petals}</g>
      </g></svg>`;
  }

  /* ---------- Bản đồ tạm: 青绿山水 ---------- */
  function ridge(r, x0, x1, base, amp, step) {
    let d = `M${x0} ${base + 200}`;
    d += ` L${x0} ${base}`;
    for (let x = x0; x <= x1; x += step) {
      const y = base - amp * (0.45 + 0.55 * Math.abs(Math.sin(x / 140 + r() * 0.6))) * (0.7 + r() * 0.3);
      d += ` Q${x + step * 0.5} ${y.toFixed(1)} ${x + step} ${(base - amp * 0.25 * r()).toFixed(1)}`;
    }
    d += ` L${x1 + step} ${base + 200} Z`;
    return d;
  }
  function peak(cx, base, h, w, lean) {
    const top = base - h;
    return `M${cx - w} ${base} C ${cx - w * 0.6} ${base - h * 0.35}, ${cx - w * 0.25 + lean} ${top + h * 0.2}, ${cx + lean} ${top}
            C ${cx + w * 0.2 + lean} ${top + h * 0.25}, ${cx + w * 0.55} ${base - h * 0.4}, ${cx + w} ${base} Z`;
  }
  function stationHills(x, y, seed) {
    const r = rng(seed);
    const base = y - 40;
    let g = '';
    const n = 3;
    for (let i = 0; i < n; i++) {
      const dx = (i - 1) * (60 + r() * 20) + (r() - 0.5) * 20;
      const h = 110 + r() * 70 - Math.abs(i - 1) * 30;
      const w = 70 + r() * 30;
      g += `<path d="${peak(x + dx, base, h, w, (r() - 0.5) * 24)}" fill="url(#mp-peak)" stroke="rgba(49,71,57,.55)" stroke-width="1.6" filter="url(#mp-wash)"/>`;
      // nét chấm rêu
      for (let k = 0; k < 4; k++) {
        g += `<circle cx="${(x + dx + (r() - 0.5) * w * 0.5).toFixed(1)}" cy="${(base - h * (0.55 + r() * 0.35)).toFixed(1)}" r="${(1.6 + r() * 1.6).toFixed(1)}" fill="#314739" opacity=".55"/>`;
      }
    }
    // mây mờ dưới chân núi
    g += `<ellipse cx="${x}" cy="${base + 6}" rx="190" ry="26" fill="url(#mp-mist)"/>`;
    return g;
  }
  function landscape(vb, stations) {
    const [, , W, H] = vb;
    const r = rng(2026);
    let s = `
      <rect x="0" y="0" width="${W}" height="${H}" fill="url(#mp-sky)"/>
      <path d="${ridge(r, -40, W + 40, 170, 90, 120)}" fill="url(#mp-far)" opacity=".42" filter="url(#mp-soft)"/>
      <path d="${ridge(r, -40, W + 40, 520, 70, 150)}" fill="url(#mp-far)" opacity=".32" filter="url(#mp-soft)"/>
      <!-- dòng sông giữa hai hàng -->
      <path d="M-20 470 C 300 430, 520 520, 820 480 S 1300 430, 1620 500 L 1620 540 C 1300 470, 1100 540, 820 525 S 300 475, -20 520 Z" fill="url(#mp-river)" opacity=".75"/>
      ${[0, 1, 2, 3].map(i => `<path d="M${120 + i * 360} ${488 + (i % 2) * 14} q 30 -8 60 0 t 60 0" fill="none" stroke="#7FA898" stroke-width="1.4" opacity=".6"/>`).join('')}
      <path d="${ridge(r, -40, W + 40, 900, 80, 160)}" fill="url(#mp-far)" opacity=".28" filter="url(#mp-soft)"/>
    `;
    stations.forEach((p, i) => { s += stationHills(p[0], p[1], 31 + i * 17); });
    s += cloudInline(1380, 70, 0.9, 0.85) + cloudInline(90, 470, 0.7, 0.8) + cloudInline(980, 800, 0.8, 0.75) + cloudInline(600, 60, 0.6, 0.7);
    return s;
  }
  function mapDefs() {
    return `
      <linearGradient id="mp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1e4" stop-opacity="0"/><stop offset="1" stop-color="#eef1e6" stop-opacity=".5"/></linearGradient>
      <linearGradient id="mp-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FA898"/><stop offset=".6" stop-color="#A9C8BA"/><stop offset="1" stop-color="#F8F3E8" stop-opacity="0"/></linearGradient>
      <linearGradient id="mp-peak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7f78"/><stop offset=".35" stop-color="#7FA898"/><stop offset=".75" stop-color="#cfe0d3"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient>
      <linearGradient id="mp-river" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9e8df"/><stop offset=".5" stop-color="#c3dacd"/><stop offset="1" stop-color="#d9e8df"/></linearGradient>
      <radialGradient id="mp-mist"><stop offset="0" stop-color="#fffdf7" stop-opacity=".95"/><stop offset="1" stop-color="#fffdf7" stop-opacity="0"/></radialGradient>
      <filter id="mp-soft"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="mp-wash"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  }

  window.Decor = { plum, cloud, moonGate, lotus, landscape, mapDefs, rng };
})();
