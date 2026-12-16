// Dựng tờ đề giấy (dùng chung cho học sinh và màn xem bài của cô).
// TN.paper(exam, opts) → HTML;  opts: { answers, key, locked, name, className, score }
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // vòng tròn vẽ tay (mỗi câu lệch một chút cho tự nhiên)
  const CIRCLES = [
    'M7 15 C6 6, 30 3, 35 13 C39 23, 14 29, 6 20 C3 15, 8 8, 16 6',
    'M6 13 C8 4, 33 4, 35 15 C37 25, 10 28, 5 18 C3 12, 10 6, 18 6',
    'M8 17 C4 7, 27 2, 34 11 C40 21, 17 30, 7 21 C4 17, 6 10, 14 7',
  ];
  const ink = (n, red) => `<svg class="ink${red ? ' red' : ''}" viewBox="0 0 40 30"><path d="${CIRCLES[n % 3]}"/></svg>`;
  const TFV = { D: '√', S: '×' };

  function paper(ex, o) {
    o = o || {};
    const A = o.answers || {}, K = o.key || null, graded = !!K;
    const kv = n => K ? K[n - 1] : null;
    const tick = n => !graded ? '' : (A[n] === kv(n) ? '<span class="tick">✓</span>'
      : `<span class="tick" title="${A[n] ? 'Sai' : 'Bỏ trống'}">✗</span>`);

    const head = `<div class="ph"><div class="l"><b>${esc(ex.school[0])}</b><b>${esc(ex.school[1])}</b><hr></div>
      <div class="r"><b>${esc(ex.head[0])}</b><b>${esc(ex.head[1])}</b><i>${esc(ex.head[2])}</i><i>${esc(ex.head[3])}</i></div></div>
      <div class="who"><span>Họ và tên: <span class="hw">${esc(o.name || '')}</span></span><span>Lớp: <span class="hw">${esc(o.className || '')}</span></span></div>`;

    const score = graded && o.score != null ? `<div class="score"><b>${o.score}/${K.length}</b><small>câu đúng</small><small>${fmt10(o.score, K.length)} điểm</small></div>` : '';

    const tf = ex.tf.map((t, i) => {
      const n = i + 1, a = A[n], k = kv(n);
      const mk = v => {
        const sel = a === v, right = graded && k === v && a !== v;
        return `<span class="mark${sel ? ' sel' : ''}" data-q="${n}" data-v="${v}" role="button" aria-label="Câu ${n}: ${v === 'D' ? 'đúng' : 'sai'}" aria-pressed="${sel}">${TFV[v]}${sel ? ink(n) : ''}${right ? ink(n + 1, true) : ''}</span>`;
      };
      return `<div class="tf" id="q${n}"><span class="n">${n}.★</span><span class="txt">${esc(t)}</span>
        <span class="tfbox">（${mk('D')}${mk('S')}）${tick(n)}</span></div>`;
    }).join('');

    const one = n => {
      const opts = ex.mc[n], a = A[n], k = kv(n);
      return `<div class="q" id="q${n}"><span class="qn">${n}.</span><div>${opts.map((t, j) => {
        const L = 'ABCD'[j], sel = a === L, right = graded && k === L && a !== L;
        return `<div class="opt${sel ? ' sel' : ''}" data-q="${n}" data-v="${L}" role="button" aria-pressed="${sel}">
          <span class="L">${L}.${sel ? ink(n) : ''}${right ? ink(n + 2, true) : ''}</span><span>${t}</span></div>`;   // t có thể chứa <ruby>
      }).join('')}${tick(n)}</div></div>`;
    };
    const block = ([a, b]) => {
      const col = s => Array.from({ length: 5 }, (_, i) => one(s + i)).join('');
      return `<div class="mcgrid"><div>${col(a)}</div><div>${col(b)}</div></div>`;
    };

    // Trang 1: đầu đề + 1–10 + khối 11–20; trang 2: khối 21–30 (giống bản PDF)
    return `<div class="paper${o.locked ? ' locked' : ''}">${head}${score}
        <div class="sec-t">${esc(ex.tfTitle)}</div>${tf}${block(ex.blocks[0])}<div class="pagefoot">1</div></div>
      <div class="paper${o.locked ? ' locked' : ''}">${block(ex.blocks[1])}<div class="pagefoot">2</div></div>`;
  }

  function fmt10(score, n) { return (Math.round(score / n * 100) / 10).toLocaleString('vi-VN'); }
  function mmss(s) {
    s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }
  // câu đang phát ở thời điểm t (giây) trên băng đầy đủ
  function qAt(ex, t) {
    let cur = 0;
    for (const s of ex.seg || []) if (t >= s.start - 0.3) cur = s.n;
    return cur;
  }
  function errText(e) {
    const m = (e && (e.message || e.error_description)) || String(e || '');
    if (/fetch|network|Failed/i.test(m)) return 'Mất kết nối mạng, em thử lại nhé.';
    return m;
  }
  window.TN = { paper, esc, mmss, fmt10, qAt, errText, TFV };
})();
