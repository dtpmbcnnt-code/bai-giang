/* =========================================================
   语法与文化 · Logic trình chiếu
   Không cần sửa tệp này khi thay nội dung: sửa content/deck.js.
   ========================================================= */
(function () {
  'use strict';

  const D = window.DECK;
  const params = new URLSearchParams(location.search);
  const PREVIEW = params.get('mode') === 'preview';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE_KEY = 'yufa-wenhua:' + D.version + (PREVIEW ? ':preview' : '');
  const [VBX, VBY, VBW, VBH] = D.map.viewBox;
  const K = 1920 / VBW; // hệ số đổi toạ độ bản đồ → điểm ảnh sân khấu (viewBox 16:9)

  const stage = document.getElementById('stage');
  const wash = document.getElementById('wash');
  let screenEl = null;
  let overlayEl = null;

  /* ---------------- tiện ích ---------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const empty = v => v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0);
  function rich(t) {
    if (empty(t)) return '';
    return String(t).split(/\n{2,}/).map(par =>
      esc(par).replace(/\[\[(.+?)\]\]/g, '<span class="hl">$1</span>').replace(/“[^”<\n]{1,4}”/g, '<span class="nobr">$&</span>').replace(/\n/g, '<br>')
    ).join('</p><p>');
  }
  const P = t => `<p>${rich(t)}</p>`;
  const todo = msg => PREVIEW ? `<span class="todo">${esc(msg)}</span>` : '';
  function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

  /* ---------------- trạng thái & lưu cục bộ ---------------- */
  const fresh = () => ({ screen: 'cover', r: 0, s: 0, at: -1, armed: false, completed: [], lastStep: {}, lastLeft: null });
  let S = fresh();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { saved = null; }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } }

  /* ---------------- xác định bước nào có nội dung ---------------- */
  function game(id) { return (D.games || {})[id] || null; }
  function safeJoinUrl(u) {
    if (empty(u)) return null;
    try {
      const url = new URL(u);
      if (!/^https?:$/.test(url.protocol)) return null;
      if (/^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url.hostname) || url.hostname.endsWith('.local')) return null;
      return url.href;
    } catch (e) { return null; }
  }
  function stepHasContent(st) {
    if (st.sample) return false;
    switch (st.type) {
      case 'chapter': return true;
      case 'text': return !empty(st.heading) || !empty(st.body);
      case 'example': return !empty(st.text);
      case 'compare': return !!(st.left && !empty(st.left.items)) || !!(st.right && !empty(st.right.items));
      case 'discussion': return !empty(st.question);
      case 'video': return !empty(st.src);
      case 'summary': return !empty(st.points);
      case 'words': return !empty(st.items);
      case 'notes': return !empty(st.blocks);
      case 'outline': return !empty(st.items);
      case 'quiz': return !empty(st.question) && !empty(st.options);
      case 'live': return !empty(st.questions);
      case 'table': return !empty(st.rows);
      case 'mindmap': return !empty(st.branches);
      case 'refs': return !empty(st.items);
      case 'analysis': return !empty(st.example);
      case 'game': { const g = game(st.gameId); return !!g && (!!safeJoinUrl(g.joinUrl) || !empty(g.fallback)); }
      default: return false;
    }
  }
  function steps(ri) {
    const all = D.regions[ri].steps || [];
    return PREVIEW ? all : all.filter(stepHasContent);
  }
  const regionDone = ri => S.completed.includes(D.regions[ri].id);
  const nextOpenRegion = () => D.regions.findIndex((r, i) => !regionDone(i));
  const hasRefs = () => !empty(D.references);
  const hasOutro = () => !!(D.outro && !empty(D.outro.src));

  /* ---------------- sân khấu 16:9 ---------------- */
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transformOrigin = 'center center';
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener('resize', fit);

  /* ---------------- quản lý media ---------------- */
  function stopMedia(root) {
    if (!root) return;
    root.querySelectorAll('video,audio').forEach(v => {
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* bỏ qua */ }
    });
  }
  function activeVideo() { return screenEl ? screenEl.querySelector('video') : null; }

  /* ---------------- chuyển màn ---------------- */
  function show(el) {
    const old = screenEl;
    if (old && old._stop) old._stop();
    stopMedia(old);
    stage.insertBefore(el, $('.tb', stage));
    void el.offsetWidth;
    el.classList.add('on');
    screenEl = el;
    if (old) { old.classList.remove('on'); setTimeout(() => old.remove(), 750); }
    stage.classList.toggle('is-dark', el.classList.contains('dark'));
    updateToolbar();
  }
  function go(screen, opts) {
    opts = opts || {};
    if (S.screen === 'step' && screen !== 'step') S.lastLeft = { r: S.r, s: S.s };
    S.screen = screen;
    if (screen === 'step') { S.r = opts.r; S.s = opts.s || 0; S.lastStep[D.regions[S.r].id] = S.s; }
    if (!opts.nosave) save();
    const el = ({
      cover: renderCover, team: renderTeam, intro: renderIntro, map: renderMap, step: renderStep,
      summary: renderSummary, references: renderRefs, outro: renderOutro, thanks: renderThanks
    })[screen](opts);
    show(el);
    if (el._after) el._after();
  }

  /* ---------------- điều hướng ---------------- */
  function afterSummary() { return hasRefs() || PREVIEW ? 'references' : afterRefs(); }
  function afterRefs() { return hasOutro() || PREVIEW ? 'outro' : 'thanks'; }
  function next() {
    switch (S.screen) {
      case 'cover': return hasTeam() ? go('team') : go('intro', { autoplay: true });
      case 'team': return go('intro', { autoplay: true });
      case 'intro': return toMapWithLight();
      case 'map': return mapNext();
      case 'step': {
        if (screenEl && screenEl._next && screenEl._next()) return;
        if (stepFrag(1)) return;
        const list = steps(S.r);
        if (S.s < list.length - 1) return go('step', { r: S.r, s: S.s + 1 });
        return completeRegion();
      }
      case 'summary': return go(afterSummary());
      case 'references': return go(afterRefs(), { autoplay: true });
      case 'outro': return go('thanks');
      case 'thanks': return;
    }
  }
  function prev() {
    switch (S.screen) {
      case 'cover': return;
      case 'intro': return go(hasTeam() ? 'team' : 'cover');
      case 'team': return go('cover');
      case 'map':
        if (S.lastLeft && D.regions[S.lastLeft.r]) {
          const n = steps(S.lastLeft.r).length;
          return go('step', { r: S.lastLeft.r, s: Math.min(S.lastLeft.s, n - 1) });
        }
        return go('intro');
      case 'step':
        if (screenEl && screenEl._prev && screenEl._prev()) return;
        if (stepFrag(-1)) return;
        if (S.s > 0) return go('step', { r: S.r, s: S.s - 1, allFrags: true });
        S.at = S.r; S.armed = true; return go('map');
      case 'summary': return go('map');
      case 'references': return go('summary');
      case 'outro': return go(hasRefs() || PREVIEW ? 'references' : 'summary');
      case 'thanks': return go(hasOutro() || PREVIEW ? 'outro' : (hasRefs() || PREVIEW ? 'references' : 'summary'));
    }
  }
  // Mục hiện dần trong một trang: mỗi lần bấm → hiện thêm một mục; lùi → ẩn mục cuối
  function stepFrag(d) {
    if (!screenEl || S.screen !== 'step') return false;
    const fr = [...screenEl.querySelectorAll('.frag')];
    const shown = fr.filter(f => f.classList.contains('in')).length;
    if (d > 0 && shown < fr.length) { fr[shown].classList.add('in'); return true; }
    if (d < 0 && shown > 0) { fr[shown - 1].classList.remove('in'); return true; }
    return false;
  }
  function goMap() {
    if (S.screen === 'step') { S.at = S.r; S.armed = true; }
    go('map');
  }
  function completeRegion() {
    const id = D.regions[S.r].id;
    if (!S.completed.includes(id)) S.completed.push(id);
    S.at = S.r; S.armed = false; S.lastStep[id] = 0;
    S.lastLeft = null;
    go('map', { justDone: S.r });
  }
  function enterRegion(ri) {
    const id = D.regions[ri].id;
    const n = steps(ri).length;
    const s = regionDone(ri) ? 0 : Math.min(S.lastStep[id] || 0, Math.max(0, n - 1));
    S.at = ri; S.armed = false;
    go('step', { r: ri, s });
  }
  function mapNext() {
    if (S.armed && S.at >= 0) return enterRegion(S.at);
    const ri = nextOpenRegion();
    if (ri < 0) return go('summary');
    travelTo(ri);
  }

  /* ---------------- thanh công cụ & đánh thức UI ---------------- */
  let idleT = null;
  function wake() {
    stage.classList.add('ui-awake');
    clearTimeout(idleT);
    idleT = setTimeout(() => stage.classList.remove('ui-awake'), 2600);
  }
  ['mousemove', 'touchstart', 'pointerdown'].forEach(ev => window.addEventListener(ev, wake, { passive: true }));

  function buildToolbar() {
    const tb = h(`<div class="tb" role="toolbar" aria-label="控制">
      <button type="button" data-a="map" title="地图 (M)">地图</button>
      <button type="button" data-a="fs" title="全屏 (F)">全屏</button>
      ${PREVIEW ? '<button type="button" data-a="check" title="Kiểm tra trước buổi học">Kiểm tra</button>' : ''}
      <button type="button" data-a="help" title="帮助">？</button>
    </div>`);
    tb.addEventListener('click', e => {
      const a = e.target.closest('button') && e.target.closest('button').dataset.a;
      if (a === 'map') goMap();
      if (a === 'fs') toggleFs();
      if (a === 'help') openHelp();
      if (a === 'check') openCheck();
    });
    stage.appendChild(tb);
    if (PREVIEW) stage.appendChild(h('<div class="mode-badge">SOẠN THỬ · bản này hiện chỗ thiếu</div>'));
  }
  function updateToolbar() {
    const b = $('.tb [data-a="map"]', stage);
    if (b) b.hidden = (S.screen === 'cover' || S.screen === 'map');
  }
  function toggleFs() {
    if (!document.fullscreenElement) (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
    else document.exitFullscreen();
  }

  /* ---------------- lớp phủ ---------------- */
  function openOverlay(inner) {
    closeOverlay();
    overlayEl = h(`<div class="overlay" role="dialog" aria-modal="true"><div class="dialog">${inner}</div></div>`);
    overlayEl.addEventListener('click', e => { if (e.target === overlayEl || e.target.closest('[data-close]')) closeOverlay(); });
    stage.appendChild(overlayEl);
    const f = overlayEl.querySelector('button'); if (f) f.focus();
    return overlayEl;
  }
  function closeOverlay() { if (overlayEl) { overlayEl.remove(); overlayEl = null; } }
  function confirmBox(title, msg, okLabel, onOk) {
    const o = openOverlay(`<h3>${esc(title)}</h3><p>${esc(msg)}</p>
      <div class="row"><button class="btn ghost small" data-close>取消</button><button class="btn small" data-ok>${esc(okLabel)}</button></div>`);
    o.querySelector('[data-ok]').addEventListener('click', () => { closeOverlay(); onOk(); });
  }
  function openHelp() {
    const other = PREVIEW ? location.pathname : location.pathname + '?mode=preview';
    const o = openOverlay(`<h3>Điều khiển trình chiếu</h3>
      <ul>
        <li><kbd>→</kbd> / <kbd>PageDown</kbd>: bước tiếp theo &nbsp; <kbd>←</kbd> / <kbd>PageUp</kbd>: quay lại</li>
        <li><kbd>M</kbd>: mở bản đồ (không tự đánh dấu hoàn thành) &nbsp; <kbd>F</kbd>: toàn màn hình</li>
        <li><kbd>Space</kbd>: phát / dừng video &nbsp; <kbd>Esc</kbd>: đóng hộp thoại</li>
        <li>Trên bản đồ: <kbd>→</kbd> lần 1 đưa ánh sáng tới chặng kế, lần 2 vào chặng. Bấm thẳng vào điểm bất kỳ để nhảy chặng.</li>
        <li>Ở trang cuối của chặng, <kbd>→</kbd> hoặc nút 完成本站 sẽ đánh dấu hoàn thành và trở về bản đồ.</li>
      </ul>
      <p>Chế độ hiện tại: <b>${PREVIEW ? 'Soạn thử' : 'Trình chiếu'}</b> · phiên bản dữ liệu ${esc(D.version)}</p>
      <div class="row">
        <button class="btn ghost small" data-reset>Làm lại từ đầu</button>
        <a class="btn ghost small" href="${esc(other)}" style="text-decoration:none">${PREVIEW ? 'Sang chế độ trình chiếu' : 'Sang chế độ soạn thử'}</a>
        <button class="btn small" data-close>Đóng</button>
      </div>`);
    o.querySelector('[data-reset]').addEventListener('click', askReset);
  }
  function askReset() {
    confirmBox('重新开始？', 'Xoá tiến độ đã lưu (các chặng đã hoàn thành) và quay về trang bìa?', '重新开始', () => {
      S = fresh(); saved = null; save(); go('cover');
    });
  }

  /* ---------------- BÌA ---------------- */
  const EL = (n, style, cls) => `<img class="el ${n === 'loang-mau' ? 'soft' : ''} ${cls || ''}" src="media/decor/${n}.png" alt="" draggable="false" style="${style}">`;
  function petals(n) {
    if (REDUCED) return '';
    const r = window.Decor.rng(7);
    let s = '';
    for (let i = 0; i < n; i++) {
      const w = (26 + r() * 26).toFixed(0);
      s += `<img class="petal" src="media/decor/canh-hoa-roi.png" alt="" style="left:${(r() * 1880).toFixed(0)}px;width:${w}px;animation-duration:${(16 + r() * 12).toFixed(1)}s;animation-delay:${(-r() * 24).toFixed(1)}s">`;
    }
    return `<div class="petals">${s}</div>`;
  }
  // Khung hoa sen hai mép cho bìa, màn chờ video và trang cảm ơn
  function lotusFrame() {
    return EL('la-sen-phai', 'left:-150px;top:-40px;height:900px;opacity:.95', 'flip')
      + EL('sen-hong', 'left:-50px;bottom:-50px;width:500px')
      + EL('canh-sen-manh', 'left:360px;bottom:-10px;height:380px;opacity:.9')
      + EL('bup-sen-xanh', 'left:290px;bottom:-30px;height:260px;opacity:.9');
  }
  // Mây khói bay lơ lửng (tăng "tiên khí")
  function mist() {
    if (REDUCED) return EL('may-mo', 'left:0;top:-20px;width:1920px;opacity:.9');
    const r = window.Decor.rng(11);
    let s = `<img class="el mist-band" src="media/decor/may-mo.png" alt="" style="left:-200px;top:-30px;width:2300px;opacity:.9;animation-duration:70s">`
      + `<img class="el mist-band rev" src="media/decor/may-mo.png" alt="" style="left:-260px;top:560px;width:2400px;opacity:.55;animation-duration:90s">`;
    const spots = [[120, 140], [820, 60], [1350, 330], [-80, 470], [600, 650], [1150, 760], [300, 900]];
    spots.forEach(([x, y], i) => {
      const w = 520 + r() * 420;
      s += `<div class="wisp" style="left:${x}px;top:${y}px;width:${w.toFixed(0)}px;height:${(w * (.2 + r() * .1)).toFixed(0)}px;animation-duration:${(26 + r() * 18).toFixed(1)}s;animation-delay:${(-r() * 30).toFixed(1)}s"></div>`;
    });
    // Mây tường vân cắt từ may-mat-troi.png (688 × 376), trôi chậm qua lại
    const cloud = (kind, x, y, k, dur, delay) => {
      const c = kind === 'dark' ? [0, 190, 510, 115] : [385, 240, 303, 136];
      return `<div class="xcloud" style="left:${x}px;top:${y}px;width:${c[2] * k}px;height:${c[3] * k}px;background-size:${688 * k}px auto;background-position:${-c[0] * k}px ${-c[1] * k}px;animation-duration:${dur}s;animation-delay:${delay}s"></div>`;
    };
    s += cloud('light', 330, 70, .62, 34, -6) + cloud('light', 860, 905, .5, 38, -12) + cloud('dark', 1480, 120, .42, 46, -30);
    return `<div class="mist">${s}</div>`;
  }
  function fairySlot(style, cls) {
    if (D.fairy && !empty(D.fairy.image)) {
      return `<img class="fairy ${cls || ''}" src="${esc(D.fairy.image)}" alt="小仙女" draggable="false" style="${style}">`;
    }
    return PREVIEW ? `<div class="fairy-slot" style="${style};width:420px"><div class="reserve">Chỗ dành cho tiểu tiên nữ<br>(fairy.image)</div></div>` : '';
  }
  function renderCover() {
    const m = D.meta;
    const resumable = saved && saved.screen && saved.screen !== 'cover';
    const el = h(`<section class="screen cover paper">
      ${EL('loang-mau', 'left:1060px;top:280px;width:880px;opacity:.6')}
      ${EL('may-mat-troi', 'left:1180px;top:50px;width:460px')}
      ${EL('song-vang', 'left:380px;bottom:-40px;width:1300px;opacity:.75')}
      ${lotusFrame()}
      ${mist()}
      ${fairySlot('left:1350px;top:250px;height:800px', 'float face-in')}
      <div class="title-wrap">
        <span class="t1">${esc(m.title.slice(0, 2))}</span>
        <span class="t2">${esc(m.title.slice(2))}</span>
        <div class="sub"><span>${esc(m.subtitle || '')}</span><i class="dot"></i><span style="letter-spacing:.3em">${esc(m.org || '')}</span></div>
      </div>
      <div class="pill">第一站 · 第六站</div>
      <div class="start">
        <button class="btn" data-go>${resumable ? '继续旅程' : '启 程'}</button>
        ${resumable ? '<button class="btn ghost small" data-restart>重新开始</button>' : ''}
      </div>
      ${empty(m.presenters) ? '' : `<div class="presenters">${m.presenters.map(esc).join(' · ')}</div>`}
      ${petals(10)}
    </section>`);
    el.querySelector('[data-go]').addEventListener('click', () => {
      if (resumable) {
        S = Object.assign(fresh(), saved); saved = null;
        const sc = S.screen;
        if (sc === 'step' && D.regions[S.r]) return go('step', { r: S.r, s: Math.min(S.s, steps(S.r).length - 1) });
        return go(sc === 'cover' ? 'intro' : sc, { autoplay: false });
      }
      if (hasTeam()) return go('team');
      go('intro', { autoplay: true });
    });
    const rs = el.querySelector('[data-restart]');
    if (rs) rs.addEventListener('click', askReset);
    return el;
  }

  /* ---------------- DANH SÁCH NHÓM (sau trang bìa; D.meta.team) ---------------- */
  function hasTeam() { return !empty(D.meta && D.meta.team); }
  function renderTeam() {
    const t = D.meta.team;
    return h(`<section class="screen paper team-screen">
      ${EL('sen-hong', 'right:40px;bottom:30px;width:260px')}
      <div class="page">
        <div class="kicker"><span class="seal sq">小组</span><span class="k-txt">${esc(D.meta.title)}</span></div>
        <h2 class="head">小组成员</h2>
        <ol class="team-list">${t.map(n => `<li>${esc(n)}</li>`).join('')}</ol>
      </div>
    </section>`);
  }

  /* ---------------- VIDEO (mở đầu / tạm biệt) ---------------- */
  function introList() {
    const it = D.intro || {};
    if (it.mode === 'full') return empty(it.full) ? [] : [{ src: it.full, title: '' }];
    return (it.clips || []).filter(c => c && !empty(c.src));
  }
  function videoScreen(opts) {
    // opts: list, autoplay, onDone, onBack, doneLabel, placeholderTitle, poster
    const list = opts.list;
    if (!list.length) return mediaPlaceholder(opts);
    let idx = 0;
    const el = h(`<section class="screen dark">
      <div class="vid-wrap"><video playsinline preload="auto"${opts.poster ? ` poster="${esc(opts.poster)}"` : ''}></video></div>
      <div class="vid-ctl" role="group" aria-label="视频控制">
        <button type="button" data-v="back">⏮ 返回</button>
        <button type="button" data-v="play">❚❚ 暂停</button>
        <button type="button" data-v="replay">↻ 重播</button>
        <span class="scene"></span>
        <button type="button" data-v="skip">${esc(opts.doneLabel)} ⏭</button>
      </div>
    </section>`);
    const v = el.querySelector('video');
    const playBtn = el.querySelector('[data-v="play"]');
    const sceneLbl = el.querySelector('.scene');
    let finished = false;
    const sync = () => { playBtn.textContent = v.paused ? '▶ 播放' : '❚❚ 暂停'; };
    function load(i, play) {
      idx = i;
      const c = list[i];
      v.src = c.src;
      sceneLbl.textContent = (c.title || '') + (PREVIEW && c.draft ? '（草稿）' : '') + (list.length > 1 ? `  ${i + 1}/${list.length}` : '');
      sceneLbl.hidden = !sceneLbl.textContent.trim();
      if (play) tryPlay();
    }
    function tryPlay() {
      const p = v.play();
      if (p && p.catch) p.catch(() => showStart());
    }
    function showStart() {
      if (el.querySelector('.vid-start')) return;
      const st = h(`<div class="vid-start"><button class="btn" type="button">▶ 播放</button></div>`);
      st.querySelector('button').addEventListener('click', () => { st.remove(); tryPlay(); });
      el.appendChild(st);
      st.querySelector('button').focus();
    }
    function done() { if (finished) return; finished = true; v.pause(); opts.onDone(); }
    v.addEventListener('ended', () => { if (idx < list.length - 1) load(idx + 1, true); else done(); });
    v.addEventListener('play', () => { sync(); const s = el.querySelector('.vid-start'); if (s) s.remove(); });
    v.addEventListener('pause', sync);
    v.addEventListener('error', () => {
      if (finished || !v.getAttribute('src')) return;
      if (idx < list.length - 1) { load(idx + 1, true); return; }
      // lỗi video: chuyển sang ảnh chờ, không treo màn hình
      const ph = mediaPlaceholder(Object.assign({}, opts, { errorNote: 'Không phát được: ' + list[idx].src }));
      ph.classList.add('on');
      el.replaceWith(ph); screenEl = ph;
    });
    el.querySelector('.vid-ctl').addEventListener('click', e => {
      const a = e.target.closest('button'); if (!a) return;
      const k = a.dataset.v;
      if (k === 'play') { v.paused ? tryPlay() : v.pause(); }
      if (k === 'replay') { load(0, true); }
      if (k === 'back') { if (idx > 0 && v.currentTime < 2) load(idx - 1, true); else if (v.currentTime > 2) { v.currentTime = 0; tryPlay(); } else opts.onBack(); }
      if (k === 'skip') done();
    });
    el._toggle = () => { v.paused ? tryPlay() : v.pause(); };
    el._after = () => { load(0, !!opts.autoplay); if (!opts.autoplay) showStart(); };
    return el;
  }
  function mediaPlaceholder(opts) {
    const el = h(`<section class="screen paper">
      ${opts.poster ? `<img src="${esc(opts.poster)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">` : ''}
      ${opts.poster ? '' : lotusFrame() + mist() + fairySlot('left:1300px;top:300px;height:700px', 'float face-in')}
      <div class="placeholder-media"><div class="box">
        ${opts.poster ? '' : `<h2>${esc(opts.placeholderTitle)}</h2>`}
        ${todo(opts.errorNote || opts.todoNote || 'Chưa có video')}
        <button class="btn" type="button">${esc(opts.doneLabel)}</button>
      </div></div>
    </section>`);
    el.querySelector('.placeholder-media .btn').addEventListener('click', () => opts.onDone());
    return el;
  }
  function renderIntro(opts) {
    return videoScreen({
      list: introList(), autoplay: opts.autoplay, poster: D.intro && D.intro.poster,
      doneLabel: '进入地图', placeholderTitle: '穿越时空之门', todoNote: 'Chưa có video mở đầu (intro.full hoặc intro.clips trong deck.js)',
      onDone: toMapWithLight, onBack: () => go(hasTeam() ? 'team' : 'cover')
    });
  }
  function renderOutro(opts) {
    if (!hasOutro()) {
      return mediaPlaceholder({ doneLabel: '下一页', placeholderTitle: '后会有期', todoNote: 'Chưa có video tạm biệt (outro.src) – ở chế độ trình chiếu trang này tự bỏ qua', onDone: () => go('thanks'), poster: D.outro && D.outro.poster });
    }
    return videoScreen({
      list: [{ src: D.outro.src, title: '' }], autoplay: opts.autoplay, poster: D.outro.poster,
      doneLabel: '下一页', onDone: () => go('thanks'), onBack: () => prev()
    });
  }
  function toMapWithLight() {
    if (S.screen !== 'intro' || (D.intro && D.intro.endsOnMap) || REDUCED) return go('map');
    wash.classList.add('on');
    setTimeout(() => { go('map'); setTimeout(() => wash.classList.remove('on'), 120); }, 1150);
  }

  /* ---------------- BẢN ĐỒ ---------------- */
  function routePath(pts) {
    // Catmull-Rom → Bézier bậc ba: đường cong liên tục qua mọi điểm
    if (pts.length < 2) return '';
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  let mapGeo = null; // { path, total, lens[] }
  function measureRoute(path) {
    const total = path.getTotalLength();
    const N = 800, samples = [];
    for (let i = 0; i <= N; i++) { const l = total * i / N; const p = path.getPointAtLength(l); samples.push([l, p.x, p.y]); }
    const lens = D.regions.map(r => {
      let best = 0, bd = Infinity;
      for (const [l, x, y] of samples) { const dd = (x - r.point[0]) ** 2 + (y - r.point[1]) ** 2; if (dd < bd) { bd = dd; best = l; } }
      return best;
    });
    return { path, total, lens };
  }
  function mapScenery() {
    // Phong cảnh bản đồ ghép từ element của nhóm (dùng khi chưa có tranh bản đồ cuối)
    // Bản đồ tối giản: mỗi chặng một ngọn núi giống nhau, không hoạ tiết phụ
    let s = '';
    D.regions.forEach(r => {
      const a = r.art; if (!a || empty(a.src)) return;
      const x = (r.point[0] - VBX) * K, y = (r.point[1] - VBY) * K;
            s += `<img class="el region-art" src="${esc(a.src)}" alt="" draggable="false" style="left:${x - a.w / 2 + (a.dx || 0)}px;bottom:${1080 - y + 60 + (a.dy || 0)}px;width:${a.w}px">`;
    });
    return `<div class="scenery">${s}</div>`;
  }
  function renderMap(opts) {
    const done = D.regions.filter((r, i) => regionDone(i)).length;
    const img = D.map.image;
    const el = h(`<section class="screen map paper">
      ${empty(img) ? mapScenery() : ''}
      <svg class="mapsvg" viewBox="${VBX} ${VBY} ${VBW} ${VBH}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>${window.Decor.mapDefs()}</defs>
        ${empty(img) ? '' : `<image href="${esc(img)}" x="${VBX}" y="${VBY}" width="${VBW}" height="${VBH}" preserveAspectRatio="xMidYMid slice"/>`}
        <path class="route-base" d="${routePath(D.map.route)}"/>
        <path class="route-gold" d="${routePath(D.map.route)}"/>
      </svg>
      <div class="head"><div class="vt">六境之旅</div><div class="sm">${esc(D.meta.title)}</div></div>
      ${D.regions.map((r, i) => `
        <button type="button" class="station" data-i="${i}" style="left:${(r.point[0] - VBX) * K}px;top:${(r.point[1] - VBY) * K}px" aria-label="${esc(r.label)}">
          <span class="ring">${'一二三四五六七八九十'[i] || i + 1}</span>
          <span class="lbl">${esc(r.label)}</span>
          ${empty(r.title) ? (PREVIEW ? '<span class="ttl missing">chưa có đề mục</span>' : '') : `<span class="ttl">${esc(r.title)}</span>`}
        </button>`).join('')}
      <div class="guide">${D.fairy && !empty(D.fairy.image) ? `<img src="${esc(D.fairy.image)}" alt="" draggable="false">` : '<div class="orb"></div>'}</div>
      <div class="foot">
        <div class="progress">已完成 <b>${done}</b> / ${D.regions.length}</div>
        <button type="button" class="btn small" data-next></button>
      </div>
    </section>`);
    el.querySelectorAll('.station').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (S.at === i && S.armed) return enterRegion(i);
      travelTo(i, () => enterRegion(i));
    }));
    el.querySelector('[data-next]').addEventListener('click', () => mapNext());
    el._after = () => {
      mapGeo = measureRoute(el.querySelector('.route-gold'));
      const base = el.querySelector('.route-base');
      // đường vàng & tiên nữ ở vị trí hiện tại
      setGold(S.at, false);
      placeGuide(S.at >= 0 ? mapGeo.lens[S.at] : 0);
      void base;
      paintStations();
      if (opts && opts.justDone != null) {
        const st = el.querySelector(`.station[data-i="${opts.justDone}"] .ring`);
        if (st && !REDUCED) st.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' });
      }
    };
    return el;
  }
  function paintStations() {
    if (!screenEl || !screenEl.classList.contains('map')) return;
    screenEl.querySelectorAll('.station').forEach(b => {
      const i = +b.dataset.i;
      b.classList.toggle('done', regionDone(i));
      b.classList.toggle('current', i === S.at && !regionDone(i));
      b.classList.toggle('pending', !regionDone(i) && i !== S.at);
    });
    const nb = screenEl.querySelector('[data-next]');
    if (!nb) return;
    if (S.armed && S.at >= 0) nb.textContent = `进入${D.regions[S.at].label}`;
    else {
      const n = nextOpenRegion();
      nb.textContent = n < 0 ? '旅程总结' : (S.at < 0 ? '出发 · ' : '下一站 · ') + D.regions[n].label;
    }
  }
  function setGold(ri, animate) {
    const g = screenEl.querySelector('.route-gold');
    const L = ri >= 0 ? mapGeo.lens[ri] : 0;
    g.classList.toggle('anim', !!animate && !REDUCED);
    g.style.strokeDasharray = `${mapGeo.total} ${mapGeo.total}`;
    g.style.strokeDashoffset = String(mapGeo.total - L);
  }
  function placeGuide(len) {
    const gd = screenEl && screenEl.querySelector('.guide');
    if (!gd || !mapGeo) return;
    const p = mapGeo.path.getPointAtLength(len);
    gd.style.left = ((p.x - VBX) * K + 96) + 'px';
    gd.style.top = ((p.y - VBY) * K + 64) + 'px';
    gd.classList.toggle('face-in', p.x > VBX + VBW / 2);
  }
  let travelling = false;
  function travelTo(ri, then) {
    if (travelling || !mapGeo) return;
    const from = S.at >= 0 ? mapGeo.lens[S.at] : 0;
    const to = mapGeo.lens[ri];
    S.at = ri; S.armed = true; save();
    setGold(ri, true);
    paintStations();
    const dur = REDUCED ? 0 : 1600;
    const t0 = performance.now();
    travelling = true;
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    (function step(now) {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1;
      placeGuide(from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(step);
      else { travelling = false; if (then) setTimeout(then, REDUCED ? 0 : 350); }
    })(t0);
  }

  /* ---------------- TRANG TRONG CHẶNG ---------------- */
  function crumb(ri, si, n) {
    return `<div class="crumb"><span>${esc(D.regions[ri].label)}</span><span class="dots${n > 30 ? ' many' : ''}">${Array.from({ length: n }, (_, i) => `<i class="${i === si ? 'on' : ''}"></i>`).join('')}</span></div>`;
  }
  function stepActions(isLast) {
    return `<div class="step-actions">
      <button type="button" class="chip" data-a="prev" aria-label="上一页">‹</button>
      <button type="button" class="chip" data-a="map">地图</button>
      ${isLast ? '<button type="button" class="btn small" data-a="done">完成本站</button>' : '<button type="button" class="chip" data-a="next" aria-label="下一页">›</button>'}
    </div>`;
  }
  // Hoạ tiết theo loại trang. Có thể ghi đè trong deck.js bằng step.accent = [{ src, style }]
  const ACCENTS = {
    example: () => EL('may-mo', 'left:0;top:-40px;width:1920px;opacity:.7') + EL('canh-dao', 'right:40px;top:16px;height:300px') + EL('song-vang', 'left:0;bottom:-90px;width:1920px;opacity:.45'),
    text: () => '',
    compare: () => EL('may-mat-troi', 'right:70px;top:30px;width:330px') + EL('song-vang', 'left:0;bottom:-70px;width:1920px;opacity:.55'),
    discussion: () => EL('sen-la-phai', 'right:20px;bottom:0;height:820px') + EL('may-mo', 'left:0;top:-40px;width:1920px;opacity:.7'),
    summary: () => EL('la-sen-lon', 'right:40px;top:30px;width:340px') + EL('song-vang', 'left:0;bottom:-70px;width:1920px;opacity:.55'),
    game: () => EL('sen-hong-nho', 'right:60px;top:40px;height:300px') + EL('hang-la-sen', 'right:-40px;bottom:-30px;width:520px'),
    video: () => '',
    words: () => '',
    notes: () => '',
    outline: () => '',
    quiz: () => '',
    live: () => '',
    table: () => '',
    mindmap: () => '',
    refs: () => '',
    analysis: () => '',
    chapter: () => ''
  };
  function accent(st, ri) {
    if (Array.isArray(st.accent)) return st.accent.map(a => `<img class="el" src="${esc(a.src)}" alt="" style="${esc(a.style || '')}">`).join('');
    return (ACCENTS[st.type] || (() => ''))(st, ri);
  }

  // Pinyin nhỏ trên đầu chữ: b.pinyin = { "君臣": "jūn chén", ... } — mỗi chữ Hán một âm tiết.
  function addPinyin(html, map) {
    if (!map) return html;
    for (const [w, py] of Object.entries(map)) {
      const sy = py.trim().split(/\s+/), ch = [...w];
      if (sy.length !== ch.length) continue;
      html = html.split(w).join(`<ruby>${ch.map((c, i) => `${c}<rt>${esc(sy[i])}</rt>`).join('')}</ruby>`);
    }
    return html;
  }
  function renderStep(opts) {
    const ri = S.r, list = steps(ri);
    if (!list.length) { // chặng chưa có bước nào: vẫn cho trang mở chương
      list.push({ id: D.regions[ri].id + '-auto', type: 'chapter' });
    }
    const si = Math.min(S.s, list.length - 1);
    const st = list[si];
    const isLast = si === list.length - 1;
    const body = (STEP[st.type] || STEP.unknown)(st, ri);
    const isDc = x => ['text', 'words', 'notes', 'outline', 'quiz', 'live', 'table', 'mindmap', 'analysis', 'refs'].includes(x.type) && !Array.isArray(x.accent);
    const dc = isDc(st);
    // nhịp trang trí (Mai 18/12): trong mỗi chặng, đếm các trang nội dung: 2 trang không element → 1 trang có → lặp lại
    const decoOn = dc && list.slice(0, si + 1).filter(isDc).length % 3 === 0;
    const el = h(`<section class="screen paper step-${esc(st.type)} ${esc(st.type)}${dc ? ' dc' : ''}${decoOn ? ' deco-on' : ''}">
      ${accent(st, ri)}
      ${body}
      ${st.sample ? '<div class="sample-badge">Mẫu bố cục · chỉ hiện khi soạn thử</div>' : ''}
      ${crumb(ri, si, list.length)}
      ${stepActions(isLast)}
    </section>`);
    el.querySelector('.step-actions').addEventListener('click', e => {
      const a = e.target.closest('button'); if (!a) return;
      if (a.dataset.a === 'prev') prev();
      if (a.dataset.a === 'next') next();
      if (a.dataset.a === 'map') goMap();
      if (a.dataset.a === 'done') completeRegion();
    });
    el.querySelectorAll('[data-continue]').forEach(b => b.addEventListener('click', () => next()));
    el.querySelectorAll('[data-host]').forEach(b => b.addEventListener('click', () => {
      const g = game(b.dataset.host);
      if (g && !empty(g.hostUrl)) window.open(g.hostUrl, '_blank', 'noopener');
    }));
    if (opts && opts.allFrags) el.querySelectorAll('.frag').forEach(f => f.classList.add('in'));
    el._after = st.type === 'live' ? () => liveMount(el, st) : () => fitText(el);
    // Bản đăng online không kèm tệp video (quá nặng, và không nên đăng lại video của người khác):
    // thiếu tệp thì tự chuyển sang phát từ thư mục Drive của nhóm (st.drive = mã tệp trên Drive).
    const iv = el.querySelector('.in-video[data-drive]');
    if (iv) {
      const vid = iv.querySelector('video');
      const toDrive = () => {
      if (!iv.querySelector('video')) return;
      const id = encodeURIComponent(iv.dataset.drive);
      iv.innerHTML = `<iframe src="https://drive.google.com/file/d/${id}/preview" allow="autoplay; fullscreen"></iframe>`;
      iv.insertAdjacentHTML('afterend', `<a class="chip drive-open" href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener">在 Google Drive 中打开 ↗</a>`);
      };
      vid.addEventListener('error', toDrive, { once: true });
      // Safari/điện thoại thường không báo lỗi khi thiếu tệp (preload=metadata) → tự hỏi máy chủ trước.
      // Mở bằng file:// thì fetch lỗi → bỏ qua, giữ video trên máy.
      if (location.protocol.startsWith('http')) {
        fetch(vid.getAttribute('src').split('#')[0], { method: 'HEAD', cache: 'no-store' })
          .then(r => { if (!r.ok) toDrive(); }).catch(() => {});
      }
    }
    return el;
  }
  function fitText(el) {
    const pg = el.querySelector('.page');
    if (!pg) return;
    const doFit = () => {
      let f = 1;
      const set = () => {
        pg.style.setProperty('--fs-body', (48 * f) + 'px');
        pg.style.setProperty('--fs-example', (67 * f) + 'px');
        pg.style.setProperty('--fs-head', (77 * f) + 'px');
      };
      // trang căn giữa: đo phần thân (.pbody) — scrollHeight của .page tính cả lề nên không thấy tràn
      const pb = pg.querySelector(':scope > .pbody');
      const over = () => pb ? pb.scrollHeight > pb.clientHeight + 2 : pg.scrollHeight > pg.clientHeight + 2;
      set();
      while (over() && f > 0.84) { f -= 0.02; set(); }
      if (over() && PREVIEW) {
        el.appendChild(h('<div class="sample-badge" style="top:auto;bottom:100px">Tràn chữ – nên chia thành hai trang</div>'));
      }
      drawMindmap(el);
      if (el.classList.contains('dc')) polish(el, S.s);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(doFit); else doFit();
  }
  function kicker(label, text) {
    return `<div class="kicker"><span class="seal sq">${esc(label)}</span>${text ? `<span class="k-txt">${esc(text)}</span>` : ''}</div>`;
  }
  const STEP = {
    chapter(st, ri) {
      const r = D.regions[ri];
      const title = st.title || r.title;
      const hero = r.hero || {};
      return `
        ${EL('may-mo', 'left:0;top:-40px;width:1920px;opacity:.85')}
        ${EL('loang-mau', 'left:80px;top:250px;width:1000px;opacity:.38')}
        ${empty(hero.src) ? '' : `<img class="el hero" src="${esc(hero.src)}" alt="" draggable="false" style="${esc(hero.style || 'right:0;bottom:0;height:1000px')}">`}
        ${fairySlot('left:1000px;bottom:40px;height:560px', 'float face-in')}
        <div class="side-v">${esc(D.meta.title)} · 六境之旅</div>
        <div class="ch-left">
          <div class="num">${esc(r.label)}</div>
          ${empty(title) ? todo('Chưa có đề mục chính thức cho ' + r.label) : `<div class="ch-title">${esc(title)}</div>`}
          ${empty(st.subtitle) ? '' : `<div class="ch-sub">${rich(st.subtitle)}</div>`}
        </div>`;
    },
    text(st) {
      return `<div class="page vc">
        ${empty(st.kicker) ? '' : kicker(st.kicker, st.tag || '')}
        <div class="pbody">${empty(st.heading) ? todo('Thiếu heading') : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="body">${empty(st.body) ? todo('Thiếu body') : P(st.body)}</div></div>
      </div>`;
    },
    example(st) {
      const hasC = !empty(st.context), hasA = !empty(st.analysis);
      const col = (label, v) => `<div class="col"><h3>${label}</h3><div class="txt">${empty(v) ? todo('Chưa có ' + label) : P(v)}</div></div>`;
      let cols = '';
      if (PREVIEW || (hasC && hasA)) cols = `<div class="two-col">${col('语境', st.context)}${col('分析', st.analysis)}</div>`;
      else if (hasC) cols = `<div class="two-col" style="grid-template-columns:1fr">${col('语境', st.context)}</div>`;
      else if (hasA) cols = `<div class="two-col" style="grid-template-columns:1fr">${col('分析', st.analysis)}</div>`;
      return `<div class="page ex">
        ${kicker('例句')}
        <div class="sentence">${empty(st.text) ? todo('Chưa có câu ví dụ (text) – giữ nguyên chữ, dấu câu theo bản nhóm duyệt') : rich(st.text)}
          ${empty(st.gloss) ? '' : `<div class="gloss">${rich(st.gloss)}</div>`}</div>
        ${cols}
        ${empty(st.source) ? (PREVIEW ? `<div class="source" style="font-style:normal">${todo('Chưa ghi xuất xứ (source)')}</div>` : '') : `<div class="source">${rich(st.source)}</div>`}
      </div>`;
    },
    compare(st) {
      const side = (s, n) => `<div class="col"><h3>${empty(s && s.title) ? (PREVIEW ? todo('Tiêu đề cột ' + n) : '') : esc(s.title)}</h3>
        <ul>${s && !empty(s.items) ? s.items.map(it => typeof it === 'string' ? `<li>${rich(it)}</li>` : `<li>${rich(it.text)}${empty(it.note) ? '' : `<small>${rich(it.note)}</small>`}</li>`).join('') : `<li>${todo('Chưa có mục')}</li>`}</ul></div>`;
      return `<div class="page cmp">
        ${kicker('对比')}
        ${empty(st.heading) ? '' : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="two-col">${side(st.left, 'trái')}${side(st.right, 'phải')}</div>
      </div>`;
    },
    discussion(st) {
      return `<div class="page disc">
        <div class="vlabel"><span class="seal v">讨论</span></div>
        ${fairySlot('left:70px;bottom:110px;height:500px', 'float')}
        <div class="q">${empty(st.question) ? todo('Chưa có câu hỏi thảo luận đã duyệt') : rich(st.question)}</div>
      </div>`;
    },
    video(st) {
      return empty(st.src)
        ? `<div class="page">${kicker('视频', st.title || '')}${todo('Chưa có video (src)')}</div>`
        : `<div class="in-video"${empty(st.drive) ? '' : ` data-drive="${esc(st.drive)}"`}><video src="${esc(st.src)}${st.start != null ? `#t=${+st.start}${st.end != null ? ',' + (+st.end) : ''}` : ''}" controls playsinline preload="metadata"></video></div>
           ${empty(st.title) ? '' : `<div class="crumb" style="top:60px;bottom:auto;left:150px">${esc(st.title)}</div>`}`;
    },
    summary(st) {
      return `<div class="page">
        ${kicker('小结')}
        <h2 class="head">${esc(st.heading || '小结')}</h2>
        ${empty(st.points) ? todo('Chưa có ý tiểu kết (points)') : `<ul class="pts">${st.points.map(p => `<li>${rich(p)}</li>`).join('')}</ul>`}
      </div>`;
    },
    game(st) {
      const g = game(st.gameId) || {};
      const url = safeJoinUrl(g.joinUrl);
      const offline = navigator.onLine === false;
      if (url) {
        const shown = !empty(g.shortUrl) ? g.shortUrl : url.replace(/^https?:\/\//, '').replace(/\/$/, '');
        return `<div class="page game"><div class="gwrap">
          <div class="qr-card">${qrSvg(url)}</div>
          <div>
            ${kicker('游戏')}
            <h2 class="g-title">${esc(g.title || '互动游戏')}</h2>
            <div class="g-how">请用手机扫描二维码加入游戏</div>
            <div class="g-url" style="${shown.length > 40 ? 'font-size:30px' : ''}">${esc(shown)}</div>
            ${empty(g.roomCode) ? '' : `<div class="g-room">房间号<b>${esc(g.roomCode)}</b></div>`}
            ${offline ? '<div class="g-net">网络未连接：扫码后可能无法进入游戏</div>' : ''}
            <div class="g-btns">
              ${empty(g.hostUrl) ? '' : `<button type="button" class="btn ghost small" data-host="${esc(st.gameId)}">打开主持界面</button>`}
              <button type="button" class="btn small" data-continue>继续旅程</button>
            </div>
          </div></div></div>`;
      }
      if (!empty(g.fallback)) {
        return `<div class="page game fallback">
          ${kicker('讨论', g.title || '')}
          <div class="q" style="margin-top:80px">${rich(g.fallback)}</div>
          <div class="g-btns" style="position:absolute;left:150px;bottom:130px"><button type="button" class="btn small" data-continue>继续旅程</button></div>
        </div>`;
      }
      const bad = !empty(g.joinUrl) && !url;
      return `<div class="page game"><div class="gwrap">
        <div class="qr-empty">${bad
          ? 'joinUrl hiện không dùng được trên máy chiếu (localhost / mạng nội bộ / không phải https). Cần link tham gia thật.'
          : 'QR sẽ hiện ở đây khi nhóm điền link tham gia thật (games.' + esc(st.gameId) + '.joinUrl).<br>Ở chế độ trình chiếu, khi chưa có link và chưa có câu dự phòng, trang này tự bỏ qua.'}</div>
        <div>
          ${kicker('游戏')}
          <h2 class="g-title">${empty(g.title) ? '互动游戏' : esc(g.title)}</h2>
          ${todo('Chưa có joinUrl và chưa có câu thảo luận dự phòng (fallback)')}
          <div class="g-btns"><button type="button" class="btn small" data-continue>继续旅程</button></div>
        </div></div></div>`;
    },
    // Ví dụ hiện dần: items [{ big: "场所 = 场 + 所", note: "…" } | { line: "…" }]
    words(st) {
      const fmt = t => esc(t).replace(/\s*([+↔])\s*/g, ' <i class="op">$1</i> ').replace(/\[\[(.+?)\]\]/g, '<span class="hl">$1</span>');
      // dòng dài (như 喜怒哀乐 = 喜 + 怒 + 哀 + 乐) tự co chữ để vừa một cột
      const bigSize = (t, cols) => {
        const plain = t.replace(/\[\[|\]\]/g, '');
        const units = (plain.match(/[=+↔]/g) || []).length * 1.3 + plain.replace(/[\s=+↔]/g, '').length;
        const room = cols === 1 ? 1500 : cols === 2 ? 740 : 470;
        const k = Math.min(1.45, room / (67 * Math.max(units, 1)));
        return k < 1.45 ? `font-size:calc(var(--fs-example) * ${k.toFixed(2)})` : '';
      };
      // phần trước dấu "=" là từ (đỏ rượu), phần sau là các thành tố (màu mực)
      const bigs = (st.items || []).filter(it => it.line == null).map(it => it.big || '');
      const oneSize = bigs.length ? bigs.map(t => bigSize(t, st.cols || 2)).sort((a, b) => {
        const v = x => x ? +x.match(/\* ([\d.]+)/)[1] : 1.45; return v(a) - v(b); })[0] : '';
      const big = t => { const i = t.indexOf('='); return i < 0 ? `<span class="w">${fmt(t)}</span>` : `<span class="w">${fmt(t.slice(0, i).trim())}</span> <i class="op">=</i> <span class="parts">${fmt(t.slice(i + 1).trim())}</span>`; };
      return `<div class="page wd vc">
        ${kicker(st.kicker || '例词', st.tag || '')}
        ${empty(st.heading) ? '' : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="pbody">
        ${empty(st.def) ? '' : `<div class="def"><span class="lbl">${esc(st.defLabel || '定义')}</span>${rich(st.def)}</div>`}
        <div class="wgrid" style="grid-template-columns:repeat(${st.cols || 2},minmax(0,1fr))">
          ${(st.items || []).map(it => it.line != null
            ? `<div class="frag wline">${rich(it.line)}</div>`
            : `<div class="frag witem"><div class="big" style="${oneSize}">${big(it.big || '')}</div>${empty(it.note) ? '' : `<div class="note">${rich(it.note)}</div>`}</div>`).join('')}
        </div></div>
      </div>`;
    },
    // Khối có nhãn: blocks [{ label: "同类词", text: "…" }]
    notes(st) {
      return `<div class="page nt vc">
        ${kicker(st.kicker || '文化', st.tag || '')}
        ${empty(st.heading) ? '' : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="pbody">${(st.blocks || []).map(b => `<div class="nblock"${st.labelWidth ? ` style="grid-template-columns:${+st.labelWidth}px 1fr"` : ''}><div class="lbl">${esc(b.label || '')}</div><div class="ntxt${b.pinyin ? ' has-py' : ''}">${addPinyin(P(b.text), b.pinyin)}${empty(b.small) ? '' : `<div class="nsmall">${rich(b.small)}</div>`}</div></div>`).join('')}</div>
      </div>`;
    },
    outline(st) {
      return `<div class="page ol vc">
        ${kicker(st.kicker || '目录')}
        <h2 class="head">${esc(st.heading || '本站内容')}</h2>
        <div class="pbody"><ol class="outline${(st.items || []).length > 5 || (st.items || []).some(x => String(x).length > 22) ? ' dense' : ''}${(st.items || []).length > 5 ? ' tight' : ''}">${(st.items || []).map(it => `<li>${rich(it)}</li>`).join('')}</ol></div>
      </div>`;
    },
    // Trắc nghiệm: bấm một lần → hiện đáp án đúng và 解析
    quiz(st) {
      return `<div class="page qz">
        ${kicker('测验', st.no || '')}
        <div class="qq">${rich(st.question)}</div>
        <ol class="opts">${st.options.map((o, i) => `<li class="opt${i === st.answer ? ' ok' : ''}"><b>${'ABCDEF'[i]}</b><span>${rich(o)}</span></li>`).join('')}</ol>
        ${empty(st.explain) ? '<div class="frag exp"></div>' : `<div class="frag exp"><span class="lbl">解析</span>${rich(st.explain)}</div>`}
      </div>`;
    },
    live() { return '<div class="page lv"></div>'; },
    // Tài liệu tham khảo: items [...]; chữ nhỏ hơn thân bài, hai cột
    refs(st) {
      return `<div class="page rf vc">
        ${kicker(st.kicker || '参考', st.tag || '')}
        <h2 class="head">${esc(st.heading || '参考文献')}</h2>
        <div class="pbody"><ul class="refs">${(st.items || []).map(x => `<li>${rich(x)}</li>`).join('')}</ul></div>
      </div>`;
    },
    // Sơ đồ tư duy: root, branches [{ label, items: [...] }]; mỗi lần bấm hiện một nhánh
    mindmap(st) {
      return `<div class="page mm vc">
        ${kicker(st.kicker || '分类', st.tag || '')}
        ${empty(st.heading) ? '' : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="pbody"><div class="mmw">
          <div class="mm-root">${rich(st.root)}</div>
          <div class="mm-brs">${(st.branches || []).map(b => `<div class="mm-b frag"><svg class="mm-lines"></svg>
            <div class="mm-bl">${rich(b.label)}</div>
            <div class="mm-leaves">${(b.items || []).map(i => `<span class="mm-leaf">${rich(i)}</span>`).join('')}</div></div>`).join('')}</div>
        </div></div>
      </div>`;
    },
    // Phân tích câu: example, parse [[từ, vai trò]…], points […]; bảng tách và từng ý hiện dần
    analysis(st) {
      return `<div class="page an vc">
        ${kicker(st.kicker || '分析', st.tag || '')}
        ${empty(st.heading) ? '' : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="pbody">
          <div class="an-ex"><span class="lbl">${esc(st.exLabel || '例句')}</span><span class="an-s">${rich(st.example)}</span></div>
          ${empty(st.parse) ? '' : `<div class="an-row frag"><span class="lbl">${esc(st.parseLabel || '结构拆分')}</span><div class="an-parse">${st.parse.map(([w, r]) => `<div class="pc"><b>${esc(w)}</b><i>${esc(r)}</i></div>`).join('')}</div></div>`}
          ${empty(st.points) ? '' : `<div class="an-row"><span class="lbl">${esc(st.pointsLabel || '要点')}</span><ul class="an-pts">${st.points.map(x => `<li class="frag">${rich(x)}</li>`).join('')}</ul></div>`}
        </div>
      </div>`;
    },
    // Bảng đối chiếu: cols ["对比维度", "西方语言", "汉语"], rows [[…], …]; mỗi lần bấm hiện một hàng
    table(st) {
      return `<div class="page tbl vc">
        ${kicker(st.kicker || '对比', st.tag || '')}
        ${empty(st.heading) ? '' : `<h2 class="head">${esc(st.heading)}</h2>`}
        <div class="pbody"><table class="ctab">
          ${empty(st.cols) ? '' : `<thead><tr>${st.cols.map(c => `<th>${rich(c)}</th>`).join('')}</tr></thead>`}
          <tbody>${(st.rows || []).map(r => `<tr class="frag">${r.map((c, i) => i === 0 ? `<th>${rich(c)}</th>` : `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
      </div>`;
    },
    unknown(st) { return `<div class="page">${todo('Loại bước không hỗ trợ: ' + st.type)}</div>`; }
  };


  /* ---------------- chống rớt 1 chữ xuống dòng ----------------
     Dòng cuối của một đoạn (trước <br> hoặc hết khối) chỉ còn ≤ 1 chữ → kéo thêm 2 chữ của dòng trên xuống cùng. */
  const ORPHAN_SEL = 'h2.head, .def, .note, .wline, .ntxt p, .body p, .outline li, .lv-q, .lv-exp, .g-how, .ctab td, .ctab th, .nsmall, .an-pts li, .refs li';
  const isMark = ch => /[\s，。、；：？！“”‘’（）《》〈〉…—,.;:?!()"'· ]/.test(ch);
  function noOrphan(root) { root.querySelectorAll(ORPHAN_SEL).forEach(fixOrphan); }
  function fixOrphan(blk) {
    const chars = [], tw = document.createTreeWalker(blk, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) for (let i = 0; i < n.data.length; i++) chars.push([n, i]);
    if (chars.length < 4) return;
    const rg = document.createRange();
    const box = ([node, i]) => { rg.setStart(node, i); rg.setEnd(node, i + 1); const r = rg.getClientRects(); return r.length ? r[r.length - 1] : null; };
    // gom thành dòng
    const lines = []; let cur = null, prevTop = null;
    chars.forEach((c, k) => {
      const r = box(c); if (!r || !r.height) return;
      if (prevTop == null || r.top - prevTop > r.height * 0.5) {
        let forced = false;
        if (cur) { const p = chars[cur.end]; rg.setStart(p[0], p[1] + 1); rg.setEnd(c[0], c[1]); forced = !!rg.cloneContents().querySelector && !!rg.cloneContents().querySelector('br'); }
        cur = { start: k, end: k, forced }; lines.push(cur);
      } else cur.end = k;
      prevTop = r.top;
    });
    for (let L = lines.length - 1; L >= 1; L--) {
      const ln = lines[L], next = lines[L + 1];
      const lastOfSeg = !next || next.forced;
      if (!lastOfSeg || ln.forced) continue;
      let content = 0; for (let k = ln.start; k <= ln.end; k++) if (!isMark(chars[k][0].data[chars[k][1]])) content++;
      if (content > 1) continue;
      // lùi 2 chữ (bỏ qua dấu) ở dòng trên
      for (const back of [2, 1]) {
        let k = ln.start, got = 0;
        while (k > lines[L - 1].start && got < back) { k--; if (!isMark(chars[k][0].data[chars[k][1]])) got++; }
        const a = chars[k], b = chars[ln.end];
        if (a[0] !== b[0]) continue; // chỉ gộp trong cùng một đoạn chữ
        try {
          rg.setStart(a[0], a[1]); rg.setEnd(b[0], b[1] + 1);
          const s = document.createElement('span'); s.className = 'nobr'; rg.surroundContents(s); break;
        } catch (e) { /* thử ít chữ hơn */ }
      }
    }
  }

  /* ---------------- element trang trí ở hai góc chéo ----------------
     Tối đa 2: góc trên phải + góc dưới trái. Góc trên có chữ → chỉ đặt góc dưới. Element không được chạm nội dung. */
  const DECO_TR = [
    { n: 'may-mat-troi', w: 688, h: 376, size: [330, 260], pos: (W, H) => ({ right: 34, top: 26, W, H }) },
    { n: 'canh-dao', w: 304, h: 440, size: [300, 240], by: 'h', pos: (W, H) => ({ right: 16, top: 0, W, H }) }
  ];
  const DECO_BL = [
    { n: 'sen-bup', w: 376, h: 440 }, { n: 'sen-hong-nho', w: 336, h: 440 },
    { n: 'la-sen-xanh', w: 416, h: 440 }, { n: 'cum-sen', w: 568, h: 592 }
  ];
  function contentBoxes(el, k, base) {
    const out = [], rg = document.createRange();
    const add = r => out.push({ x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k });
    const tw = document.createTreeWalker(el.querySelector('.page') || el, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) if (n.data.trim()) { rg.selectNodeContents(n); [...rg.getClientRects()].forEach(add); }
    el.querySelectorAll('.page .qr-card, .page .lv-opts li, .page .lv-board li, .page .pd, .page .btn, .page .lv-ring, .page .wline, .page .lbl, .page .seal, .page .lv-names span').forEach(x => add(x.getBoundingClientRect()));
    return out;
  }
  const hits = (a, list, m) => list.some(b => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y);
  function cornerDeco(el, seed) {
    el.querySelectorAll('.el.deco').forEach(x => x.remove());
    const base = el.getBoundingClientRect(), k = base.width / 1920;
    if (!k) return;
    const boxes = contentBoxes(el, k, base);
    const put = (src, r) => {
      const img = document.createElement('img');
      img.className = 'el deco'; img.alt = ''; img.src = 'media/decor/' + src + '.png'; img.draggable = false;
      img.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
      el.insertBefore(img, el.firstChild);
    };
    // góc trên phải
    const tr = DECO_TR[seed % DECO_TR.length];
    for (const s of tr.size) {
      const W = tr.by === 'h' ? s * tr.w / tr.h : s, H = tr.by === 'h' ? s : s * tr.h / tr.w;
      const p = tr.pos(W, H), r = { x: 1920 - p.right - W, y: p.top, w: W, h: H };
      if (!hits(r, boxes, 24)) { put(tr.n, r); break; }
    }
    // góc dưới trái
    const bl = DECO_BL[seed % DECO_BL.length];
    for (const H of [300, 250, 210]) {
      const W = H * bl.w / bl.h, r = { x: 12, y: 1080 - H, w: W, h: H };
      if (!hits(r, boxes, 24)) { put(bl.n, r); break; }
    }
  }
  function drawMindmap(el) {
    const w = el.querySelector('.mmw'); if (!w) return;
    const k = el.getBoundingClientRect().width / 1920 || 1;
    const root = w.querySelector('.mm-root').getBoundingClientRect();
    w.querySelectorAll('.mm-b').forEach(b => {
      const svg = b.querySelector('.mm-lines'), base = b.getBoundingClientRect();
      const R = r => ({ l: (r.left - base.left) / k, r: (r.right - base.left) / k, t: (r.top - base.top) / k, b: (r.bottom - base.top) / k, cx: (r.left + r.width / 2 - base.left) / k, m: (r.top + r.height / 2 - base.top) / k });
      const ro = R(root), bl = R(b.querySelector('.mm-bl').getBoundingClientRect());
      const leaves = [...b.querySelectorAll('.mm-leaf')].map(x => R(x.getBoundingClientRect()));
      const c = (bl.t - ro.b) / 2;
      let d = `<path d="M${ro.cx} ${ro.b} C${ro.cx} ${ro.b + c} ${bl.cx} ${bl.t - c} ${bl.cx} ${bl.t}"/>`;
      if (leaves.length) {
        const sx = bl.l + 40;
        d += `<path d="M${sx} ${bl.b} L${sx} ${leaves[leaves.length - 1].m - 14} Q${sx} ${leaves[leaves.length - 1].m} ${sx + 14} ${leaves[leaves.length - 1].m} L${leaves[leaves.length - 1].l} ${leaves[leaves.length - 1].m}"/>`;
        leaves.slice(0, -1).forEach(q => { d += `<path d="M${sx} ${q.m} L${q.l} ${q.m}"/>`; });
      }
      svg.innerHTML = d;
    });
  }
  function polish(el, seed) {
    if (!el.isConnected) return;
    noOrphan(el);
    if (el.classList.contains('deco-on')) cornerDeco(el, seed);
  }

  /* ---------------- TRÒ CHƠI TRỰC TIẾP (kiểu Kahoot) ----------------
     Máy trình chiếu = máy quản trò: tạo phòng ở Supabase (hàm qz_*), giữ khoá quản trò trong sessionStorage.
     Người chơi quét QR → trang tro-choi/?ma=MÃ. Không mạng → tự chuyển thành trắc nghiệm bấm-hiện-đáp-án. */
  const LV_COLORS = ['#a8323a', '#2c7a83', '#b98a2c', '#4d7c4f'];
  const plainTxt = t => String(t == null ? '' : t).replace(/\[\[|\]\]/g, '');
  function liveMount(el, st) {
    const cfg = D.live || {};
    const box = el.querySelector('.lv');
    const Q = st.questions || [];
    const KEY = 'qz-room:' + (D.version || '') + ':' + st.id;
    const LIMIT = st.limit || 20;
    let room = null;
    try { room = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { room = null; }
    let view = null, pollT = null, tickT = null, stopped = false, busy = false, offline = false, autoSent = '';
    let shownKey = '', deadline = 0;
    const local = { phase: 'question', q: 0 };

    async function rpc(fn, args) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      try {
        const r = await fetch(cfg.supabaseUrl + '/rest/v1/rpc/' + fn, {
          method: 'POST', signal: ctl.signal,
          headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(args)
        });
        const j = await r.json().catch(() => null);
        if (!r.ok) { const e = new Error((j && j.message) || ('HTTP ' + r.status)); e.code = j && j.code; throw e; }
        return j;
      } finally { clearTimeout(to); }
    }
    const secret = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); };
    async function createRoom() {
      const s = secret();
      const questions = Q.map(q => ({ q: plainTxt(q.question), options: q.options.map(plainTxt), answer: q.answer, explain: plainTxt(q.explain) }));
      const code = await rpc('qz_create', { p_title: st.title || '', p_questions: questions, p_secret: s, p_limit: LIMIT });
      room = { code, secret: s };
      try { sessionStorage.setItem(KEY, JSON.stringify(room)); } catch (e) { /* bỏ qua */ }
    }
    async function start() {
      offline = false; shownKey = '';
      box.innerHTML = '<div class="lv-wait">正在创建游戏房间……</div>';
      try {
        if (!cfg.supabaseUrl || !safeJoinUrl(cfg.joinUrl)) throw new Error('chưa cấu hình live');
        if (!room) await createRoom();
        await poll();
      } catch (e) {
        if (e.code === 'P0403') { room = null; try { sessionStorage.removeItem(KEY); } catch (x) {} return start(); }
        offline = true; local.phase = 'question'; local.q = 0; shownKey = ''; draw();
      }
    }
    async function poll() {
      clearTimeout(pollT);
      if (stopped || offline || !room) return;
      try {
        const v = await rpc('qz_host_view', { p_code: room.code, p_secret: room.secret });
        if (stopped) return;
        if (v.phase === 'question' && v.remaining_ms != null) {
          const d = Date.now() + v.remaining_ms;
          if (!view || view.phase !== 'question' || view.q !== v.q || Math.abs(d - deadline) > 1500) deadline = d;
        }
        view = v; box.classList.remove('lv-net'); draw();
        // hết giờ hoặc mọi người đã trả lời → tự công bố đáp án
        const all = v.players.length > 0 && v.players.every(p => p.answered);
        if (v.phase === 'question' && (v.remaining_ms <= 0 || all) && autoSent !== 'q' + v.q) { autoSent = 'q' + v.q; set('reveal', v.q); }
      } catch (e) {
        if (stopped) return;
        if (e.code === 'P0403') { room = null; try { sessionStorage.removeItem(KEY); } catch (x) {} return start(); }
        box.classList.add('lv-net');
      }
      pollT = setTimeout(poll, document.hidden ? 3000 : 1000);
    }
    async function set(phase, q) {
      if (busy) return; busy = true;
      try { await rpc('qz_host_set', { p_code: room.code, p_secret: room.secret, p_phase: phase, p_q: q }); }
      catch (e) { box.classList.add('lv-net'); }
      busy = false; poll();
    }
    function newRoom() {
      room = null; view = null; autoSent = '';
      try { sessionStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
      start();
    }

    // ---- vẽ ----
    const optsHtml = (q, reveal, counts) => {
      const max = Math.max(1, ...(counts || [0]));
      return `<ol class="lv-opts${Math.max(...q.options.map(o => String(o).length)) > 9 ? ' long' : ''}">${q.options.map((o, i) => `<li class="${reveal ? (i === q.answer ? 'ok' : 'dim') : ''}" style="--c:${LV_COLORS[i]}">
        <b>${'ABCD'[i]}</b><span>${rich(o)}</span>${reveal && counts ? `<em class="cnt"><i style="width:${Math.round(100 * (counts[i] || 0) / max)}%"></i><u>${counts[i] || 0}</u></em>` : ''}</li>`).join('')}</ol>`;
    };
    const head = (i, n, extra) => `<div class="lv-head">${kicker('游戏', `第 ${i + 1} / ${n} 题`)}${extra || ''}</div>`;
    function draw() {
      if (offline) return drawOffline();
      if (!view) return;
      const v = view, k = v.phase + ':' + v.q;
      if (k !== shownKey) {
        shownKey = k;
        clearInterval(tickT);
        box.innerHTML = layout(v);
        box.querySelectorAll('[data-lv]').forEach(b => b.addEventListener('click', () => {
          if (b.dataset.lv === 'new') newRoom();
          if (b.dataset.lv === 'go') advance();
        }));
        if (v.phase === 'question') { tick(); tickT = setInterval(tick, 200); }
        update(v);
        requestAnimationFrame(() => polish(el, (v.q + 1) * 2 + (v.phase === 'board' ? 1 : 0)));
        return;
      }
      update(v);
    }
    function layout(v) {
      const n = v.total, q = v.q >= 0 ? Q[v.q] : null;
      const url = safeJoinUrl(cfg.joinUrl) + '?ma=' + room.code;
      if (v.phase === 'lobby') {
        return `<div class="lv-lobby">
          <div class="qr-card">${qrSvg(url)}</div>
          <div class="lv-side">
            ${kicker('游戏', st.title || '')}
            <div class="g-how">请用手机扫描二维码加入游戏</div>
            <div class="lv-url">${esc(cfg.shortUrl || url.replace(/^https?:\/\//, '').split('?')[0])}</div>
            <div class="g-room">房间号<b>${esc(room.code)}</b></div>
            <div class="lv-count"><b data-k="count">0</b> 位同学已加入</div>
            <div class="lv-names" data-k="names"></div>
            <div class="g-btns"><button type="button" class="btn small" data-lv="go">开始游戏 →</button><button type="button" class="btn ghost small" data-lv="new">新房间</button></div>
          </div></div>`;
      }
      if (v.phase === 'question') {
        return `${head(v.q, n, `<div class="lv-meta"><span class="lv-rm">房间号 ${esc(room.code)}</span><span class="lv-ans">已作答 <b data-k="ans">0</b> / <b data-k="tot">0</b></span><span class="lv-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle data-k="ring" cx="60" cy="60" r="52" pathLength="100"/></svg><b data-k="sec"></b></span></div>`)}
          <div class="lv-q">${rich(q.question)}</div>${optsHtml(q, false)}`;
      }
      if (v.phase === 'reveal') {
        return `${head(v.q, n)}<div class="lv-q">${rich(q.question)}</div>${optsHtml(q, true, v.counts)}
          ${empty(q.explain) ? '' : `<div class="lv-exp"><span class="lbl">解析</span>${rich(q.explain)}</div>`}`;
      }
      if (v.phase === 'board') {
        return `${head(v.q, n)}<h2 class="head">排行榜</h2><ol class="lv-board" data-k="board"></ol>`;
      }
      return `<div class="lv-end">${kicker('游戏', '最终排名')}<div class="lv-podium" data-k="podium"></div><ol class="lv-rest" data-k="rest"></ol>
        <div class="g-btns lv-endbtn"><button type="button" class="btn ghost small" data-lv="new">再玩一次</button></div></div>`;
    }
    function update(v) {
      const g = k => box.querySelector(`[data-k="${k}"]`);
      const put = (node, html) => { if (node && node._h !== html) { node._h = html; node.innerHTML = html; } }; // chỉ vẽ lại khi đổi
      const P = v.players;
      if (v.phase === 'lobby') {
        g('count').textContent = P.length;
        const wrap = g('names'); const have = new Set([...wrap.children].map(c => c.dataset.id));
        P.slice().reverse().forEach(p => { if (!have.has(String(p.id))) { const s = document.createElement('span'); s.dataset.id = p.id; s.textContent = p.name; wrap.appendChild(s); } });
        if (P.length > 60) wrap.classList.add('dense');
      } else if (v.phase === 'question') {
        g('ans').textContent = P.filter(p => p.answered).length; g('tot').textContent = P.length;
      } else if (v.phase === 'board') {
        put(g('board'), P.slice(0, 5).map((p, i) => `<li style="--i:${i}"><b>${i + 1}</b><span>${esc(p.name)}</span><em>${p.last && p.last.points ? '+' + p.last.points : ''}</em><strong>${p.score}</strong></li>`).join('') || '<li class="none">还没有人加入</li>');
      } else if (v.phase === 'end') {
        const medal = ['🥇', '🥈', '🥉'], order = [1, 0, 2];
        put(g('podium'), order.filter(i => P[i]).map(i => `<div class="pd p${i + 1}"><div class="m">${medal[i]}</div><div class="nm">${esc(P[i].name)}</div><div class="sc">${P[i].score}</div><div class="bar"></div></div>`).join('') || '<div class="none">还没有人加入</div>');
        put(g('rest'), P.slice(3, 10).map((p, i) => `<li><b>${i + 4}</b><span>${esc(p.name)}</span><strong>${p.score}</strong></li>`).join(''));
      }
    }
    function tick() {
      const left = Math.max(0, deadline - Date.now());
      const r = box.querySelector('[data-k="ring"]'), s = box.querySelector('[data-k="sec"]');
      if (r) r.style.strokeDashoffset = String(100 - 100 * left / (LIMIT * 1000));
      if (s) s.textContent = Math.ceil(left / 1000);
    }
    function drawOffline() {
      const k = 'off:' + local.phase + ':' + local.q;
      if (k === shownKey) return; shownKey = k;
      clearInterval(tickT);
      const q = Q[local.q], rv = local.phase === 'reveal';
      box.innerHTML = `${head(local.q, Q.length, '<button type="button" class="btn ghost small lv-retry" data-lv="retry">网络未连接 · 重试</button>')}
        <div class="lv-q">${rich(q.question)}</div>${optsHtml(q, rv)}
        ${rv && !empty(q.explain) ? `<div class="lv-exp"><span class="lbl">解析</span>${rich(q.explain)}</div>` : ''}`;
      box.querySelector('[data-lv="retry"]').addEventListener('click', () => start());
      requestAnimationFrame(() => polish(el, local.q * 2));
    }

    // ---- điều khiển bằng → ----
    function advance() {
      if (offline) {
        if (local.phase === 'question') { local.phase = 'reveal'; drawOffline(); return true; }
        if (local.q < Q.length - 1) { local.q++; local.phase = 'question'; drawOffline(); return true; }
        return false;
      }
      if (!view || !room) return true;
      if (busy) return true;
      const v = view;
      if (v.phase === 'lobby') { set('question', 0); return true; }
      if (v.phase === 'question') { autoSent = 'q' + v.q; set('reveal', v.q); return true; }
      if (v.phase === 'reveal') { set('board', v.q); return true; }
      if (v.phase === 'board') { set(v.q < v.total - 1 ? 'question' : 'end', v.q < v.total - 1 ? v.q + 1 : v.q); return true; }
      return false; // end → sang trang sau
    }
    function back() {
      if (offline) {
        if (local.phase === 'reveal') { local.phase = 'question'; drawOffline(); return true; }
        if (local.q > 0) { local.q--; local.phase = 'reveal'; drawOffline(); return true; }
        return false;
      }
      return !!(view && view.phase !== 'lobby' && view.phase !== 'end'); // đang chơi thì không lùi ra ngoài
    }
    el._next = advance; el._prev = back;
    el._stop = () => { stopped = true; clearTimeout(pollT); clearInterval(tickT); };
    start();
  }

  /* ---------------- QR cục bộ (đen trên trắng, viền trống 4 mô-đun) ---------------- */
  function qrSvg(text) {
    const q = window.qrcode(0, 'M');
    q.addData(text, 'Byte');
    q.make();
    const n = q.getModuleCount(), quiet = 4, size = n + quiet * 2;
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="二维码"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  /* ---------------- TỔNG KẾT / TÀI LIỆU / CẢM ƠN ---------------- */
  function renderSummary() {
    const sm = D.summary || {};
    const el = h(`<section class="screen paper summary">
      ${EL('may-mo', 'left:0;top:-40px;width:1920px;opacity:.8')}
      ${EL('may-mat-troi', 'right:70px;top:30px;width:400px')}
      ${EL('hang-la-sen', 'left:-40px;bottom:-60px;width:760px')}
      ${EL('song-vang', 'left:500px;bottom:-80px;width:1500px;opacity:.6')}
      <div class="page">
      ${kicker('总结')}
      <h2 class="head">${esc(sm.heading || '总结')}</h2>
      ${empty(sm.points)
        ? `<div class="six">${D.regions.map(r => `<div class="s"><div class="n">${esc(r.label)}</div><div class="t">${empty(r.title) ? todo('chưa có đề mục') : esc(r.title)}</div></div>`).join('')}</div>`
        : `<ul class="pts">${sm.points.map(p => `<li>${rich(p)}</li>`).join('')}</ul>`}
    </div>
    <div class="step-actions"><button type="button" class="chip" data-a="prev">‹</button><button type="button" class="chip" data-a="map">地图</button><button type="button" class="chip" data-a="next">›</button></div>
    </section>`);
    wireSimpleActions(el);
    el._after = () => fitText(el);
    return el;
  }
  function renderRefs() {
    const el = h(`<section class="screen paper refs">
      ${EL('khung-la-trai', 'left:-40px;top:0;height:1080px')}
      ${EL('may-mo', 'left:0;top:-40px;width:1920px;opacity:.7')}
      <div class="page" style="padding-left:560px">
      ${kicker('文献')}
      <h2 class="head">参考文献</h2>
      ${empty(D.references) ? todo('Chưa có tài liệu tham khảo (references) – ở chế độ trình chiếu trang này tự bỏ qua') : `<ol>${D.references.map(r => `<li>${rich(r)}</li>`).join('')}</ol>`}
    </div>
    <div class="step-actions"><button type="button" class="chip" data-a="prev">‹</button><button type="button" class="chip" data-a="next">›</button></div>
    </section>`);
    wireSimpleActions(el);
    el._after = () => fitText(el);
    return el;
  }
  function wireSimpleActions(el) {
    el.querySelector('.step-actions').addEventListener('click', e => {
      const a = e.target.closest('button'); if (!a) return;
      if (a.dataset.a === 'prev') prev();
      if (a.dataset.a === 'next') next();
      if (a.dataset.a === 'map') goMap();
    });
  }
  function renderThanks() {
    const t = D.thanks || {};
    return h(`<section class="screen paper thanks">
      ${EL('loang-mau', 'left:1060px;top:280px;width:880px;opacity:.6')}
      ${EL('may-mat-troi', 'left:1180px;top:50px;width:460px')}
      ${EL('song-vang', 'left:380px;bottom:-40px;width:1300px;opacity:.75')}
      ${lotusFrame()}
      ${mist()}
      ${fairySlot('left:1250px;top:250px;height:800px', 'float wave face-in')}
      <div class="big"><span class="a">${esc(t.line1 || '')}</span><span class="b">${esc(t.line2 || '')}</span></div>
      <div class="thanks-tag">${esc(D.meta.title)} · ${esc(D.meta.org || '')}</div>
      ${petals(10)}
    </section>`);
  }

  /* ---------------- KIỂM TRA TRƯỚC BUỔI HỌC ---------------- */
  function fontInstalled(name) {
    const c = document.createElement('canvas').getContext('2d');
    const txt = 'mmmwwwiiilll ABCabc 0123 语法与文化';
    c.font = '40px monospace'; const a = c.measureText(txt).width;
    c.font = `40px "${name}", monospace`; const b = c.measureText(txt).width;
    c.font = '40px serif'; const a2 = c.measureText(txt).width;
    c.font = `40px "${name}", serif`; const b2 = c.measureText(txt).width;
    return a !== b || a2 !== b2;
  }
  function probe(src, kind) {
    return new Promise(res => {
      if (empty(src)) return res(false);
      const m = kind === 'img' ? new Image() : document.createElement('video');
      const t = setTimeout(() => res(false), 6000);
      if (kind === 'img') { m.onload = () => { clearTimeout(t); res(true); }; m.onerror = () => { clearTimeout(t); res(false); }; m.src = src; }
      else { m.preload = 'metadata'; m.onloadedmetadata = () => { clearTimeout(t); res(Math.round(m.duration * 10) / 10 + ' s'); m.removeAttribute('src'); m.load(); }; m.onerror = () => { clearTimeout(t); res(false); }; m.src = src; }
    });
  }
  async function openCheck() {
    const rows = [];
    const add = (where, what, ok, note) => rows.push({ where, what, ok, note: note || '' });
    const il = introList();
    if (!il.length) add('Mở đầu', 'Video mở đầu', false, 'intro.full / intro.clips trống');
    for (const c of il) { const r = await probe(c.src, 'video'); add('Mở đầu', c.src + (c.draft ? ' (nháp)' : ''), !!r, r || 'không mở được tệp'); }
    add('Mở đầu', 'Cảnh 穿越时空之门 / 六境之旅', il.length >= 3 || (D.intro && D.intro.mode === 'full'), il.length >= 3 ? '' : 'mới có ' + il.length + ' clip');
    add('Chung', 'Ảnh tiểu tiên nữ tách nền', D.fairy && !empty(D.fairy.image) && await probe(D.fairy.image, 'img'), D.fairy && D.fairy.image || 'fairy.image trống – đang dùng đốm sáng thay thế');
    add('Bản đồ', 'Tranh bản đồ', !empty(D.map.image) && await probe(D.map.image, 'img'), D.map.image || 'đang dùng bản đồ vẽ tạm bằng SVG');
    D.regions.forEach((r, ri) => {
      add(r.label, 'Đề mục chính thức', !empty(r.title), empty(r.title) ? 'đang chỉ hiện ' + r.label : r.title);
      (r.steps || []).forEach(st => {
        if (st.sample) return add(r.label, st.id, true, 'mẫu bố cục – không lên trình chiếu');
        const ok = stepHasContent(st);
        let note = ok ? '' : 'trống → bị ẩn khi trình chiếu';
        if (st.type === 'example' && ok && empty(st.source)) note = 'thiếu xuất xứ (source)';
        if (st.type === 'game') {
          const g = game(st.gameId);
          if (!g) note = 'không tìm thấy games.' + st.gameId;
          else if (!empty(g.joinUrl) && !safeJoinUrl(g.joinUrl)) note = 'joinUrl không hợp lệ cho máy chiếu';
          else if (safeJoinUrl(g.joinUrl)) note = 'QR → ' + safeJoinUrl(g.joinUrl) + (empty(g.shortUrl) && empty(g.roomCode) ? ' · nên thêm shortUrl hoặc roomCode để gõ tay' : '');
          else if (!empty(g.fallback)) note = 'chưa có link, sẽ hiện câu dự phòng';
        }
        add(r.label, `${st.id} (${st.type})`, ok && !/thiếu|không/.test(note), note);
      });
    });
    add('Kết thúc', 'Video tạm biệt', hasOutro() && await probe(D.outro.src, 'video'), hasOutro() ? D.outro.src : 'outro.src trống – trình chiếu sẽ bỏ qua');
    add('Kết thúc', 'Tài liệu tham khảo', hasRefs(), hasRefs() ? D.references.length + ' mục' : 'trống – trình chiếu sẽ bỏ qua');
    [['Xingkai SC / STXingkai', ['Xingkai SC', 'STXingkai']], ['Kaiti SC / KaiTi', ['Kaiti SC', 'STKaiti', 'KaiTi']], ['Songti / 思源宋体', ['Source Han Serif SC', 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun']]]
      .forEach(([label, list]) => { const f = list.find(fontInstalled); add('Font', label, !!f, f ? 'đang dùng ' + f : 'máy này thiếu – sẽ dùng font dự phòng'); });
    add('Mạng', 'Kết nối Internet', navigator.onLine !== false, navigator.onLine === false ? 'ngoại tuyến – QR/trò chơi trực tuyến sẽ không vào được' : 'trình duyệt báo đang trực tuyến');
    const miss = rows.filter(r => !r.ok).length;
    openOverlay(`<h3>Kiểm tra trước buổi học · còn ${miss} mục cần xem</h3>
      <table><tr><th>Phần</th><th>Mục</th><th>Trạng thái</th><th>Ghi chú</th></tr>
      ${rows.map(r => `<tr><td>${esc(r.where)}</td><td>${esc(r.what)}</td><td class="${r.ok ? 'ok' : 'miss'}">${r.ok ? '✓ có' : '✗ thiếu'}</td><td>${esc(r.note)}</td></tr>`).join('')}
      </table><div class="row"><button class="btn small" data-close>Đóng</button></div>`);
  }

  /* ---------------- bàn phím ---------------- */
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"], iframe')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (overlayEl) { if (e.key === 'Escape') { closeOverlay(); e.preventDefault(); } return; }
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); }
    else if (k === 'm' || k === 'M') { if (S.screen !== 'cover') goMap(); }
    else if (k === 'f' || k === 'F') toggleFs();
    else if (k === ' ') {
      if (e.target.closest && e.target.closest('button, a')) return; // để nút tự xử lý
      if (screenEl && screenEl._toggle) { e.preventDefault(); screenEl._toggle(); }
      else { const v = activeVideo(); if (v) { e.preventDefault(); v.paused ? v.play() : v.pause(); } }
    }
  });
  // vuốt ngang trên màn cảm ứng
  let tx = null;
  stage.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (tx == null || overlayEl) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 80 && !(e.target.closest && e.target.closest('video, .vid-ctl'))) (dx < 0 ? next : prev)();
  }, { passive: true });
  // rời trang / ẩn tab: dừng tiếng
  document.addEventListener('visibilitychange', () => { if (document.hidden) { const v = activeVideo(); if (v) v.pause(); } });
  window.addEventListener('pagehide', () => stopMedia(stage));

  /* ---------------- khởi động ---------------- */
  fit();
  buildToolbar();
  go('cover', { nosave: true });
  window.__deck = { state: () => S, go, next, prev, PREVIEW }; // hỗ trợ kiểm thử
})();
