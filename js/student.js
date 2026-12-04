/* Màn hình HỌC SINH: vào lớp bằng link ?ma=CODE, đi theo trang giáo viên (trực tiếp) hoặc tự lật trang (ôn tập). */
(function () {
  'use strict';
  const { call, channel, h, debounce, loadLesson, preloadSlide, renderSlide, Draft } = window.BG;
  const app = document.getElementById('app');
  const qs = new URLSearchParams(location.search);
  const code = (qs.get('ma') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const wantReview = qs.has('on-tap');
  const slot = (qs.get('hs') || '').replace(/[^a-z0-9]/gi, '').slice(0, 8);   // &hs=2: thêm một học sinh trên cùng máy
  const TOK = 'bg:tok:' + code + (slot ? ':' + slot : '');

  let token = localStorage.getItem(TOK);
  let st = null, lesson = null, idx = 0, ch = null, pollT = null, lastRenderKey = '';
  const startedSent = new Set(JSON.parse(localStorage.getItem('bg:started:' + code) || '[]'));

  function screenMsg(t, sub) { app.innerHTML = ''; app.appendChild(h('div', { class: 'center-card' }, h('h2', {}, t), sub ? h('p', { class: 'muted' }, sub) : null)); }

  async function start() {
    if (!code) return screenMsg('Thiếu mã lớp', 'Hãy mở đúng link giáo viên gửi (có dạng …/?ma=ABC123).');
    if (!token) return joinScreen();
    try { await refresh(true); } catch (e) {
      if (e.code === 'P0401') { localStorage.removeItem(TOK); token = null; return joinScreen(); }
      screenMsg('Không kết nối được', e.message);
    }
  }

  async function joinScreen() {
    let info;
    try { info = await call('bg_session_info', { p_code: code }); } catch (e) { return screenMsg('Không kết nối được', e.message); }
    if (!info) return screenMsg('Mã lớp không đúng', 'Kiểm tra lại link giáo viên gửi.');
    app.innerHTML = '';
    const inp = h('input', { class: 'name', placeholder: 'Họ tên của bạn', maxlength: 40, autocomplete: 'name' });
    const msg = h('p', { class: 'muted msg' });
    const go = async () => {
      const name = inp.value.trim(); if (!name) { msg.textContent = 'Hãy nhập tên.'; return; }
      btn.disabled = true;
      try { const r = await call('bg_join', { p_code: code, p_name: name }); token = r.token; localStorage.setItem(TOK, token); await refresh(true); }
      catch (e) { btn.disabled = false; msg.textContent = e.message; }
    };
    const btn = h('button', { class: 'btn primary', onclick: go }, 'Vào lớp');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    app.appendChild(h('div', { class: 'center-card' },
      h('img', { src: 'img/logo.png', class: 'logo', alt: '' }),
      h('h2', { class: 'zh' }, info.title || ''),
      h('p', { class: 'muted' }, (info.className ? info.className + ' · ' : '') + (info.status === 'live' && !wantReview ? 'Đang học trực tiếp' : 'Chế độ ôn tập')),
      inp, btn, msg));
    inp.focus();
  }

  const mode = () => st && st.mode;
  async function refresh(first) {
    const prevCur = st && st.cur;
    st = await call('bg_state', { p_token: token, p_mode: wantReview ? 'review' : 'live' });
    lesson = await loadLesson(st.lesson);
    if (first) {
      if (mode() === 'live') idx = Math.max(0, lesson.slides.findIndex(s => s.id === st.cur));
      else { const saved = Number(localStorage.getItem('bg:reviewIdx:' + code)); idx = isFinite(saved) && saved < lesson.slides.length ? saved : 0; }
      setupChannel();
      call('bg_pos', { p_token: token, p_slide: lesson.slides[idx].id }).catch(() => {});
    } else if (mode() === 'live' && st.cur !== prevCur) {
      idx = Math.max(0, lesson.slides.findIndex(s => s.id === st.cur));
      call('bg_pos', { p_token: token, p_slide: st.cur }).then(() => ch && ch.send('ping')).catch(() => {});
    }
    draw();
  }

  function setupChannel() {
    if (mode() !== 'live' || ch) return;   // ôn tập: không giữ kết nối thời gian thực
    const resync = debounce(() => refresh(false).catch(() => {}), 150 + Math.random() * 600);
    const toTeacher = channel(st.code, null, null, '-gv');   // học sinh → giáo viên (chỉ gửi)
    const listen = channel(st.code, m => { if (m.event === 'sync') resync(); }, up => {
      window.__bgChannelUp = up;
      clearInterval(pollT);
      if (!up) pollT = setInterval(() => refresh(false).catch(() => {}), 15000); // dự phòng khi mất kênh
      else { refresh(false).catch(() => {}); toTeacher.send('ping'); }          // báo giáo viên: có bạn vừa vào / kết nối lại
    });
    ch = { send: (ev, p) => toTeacher.send(ev, p), close: () => { listen.close(); toTeacher.close(); } };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(false).catch(() => {}); });
  }

  function gatesFor(slide) {
    if (mode() === 'review') return { listen: true, answer: true, text: false, key: false };
    const g = (st.gates && st.gates[slide.id]) || {};
    const has = slide.gates || [];
    return { listen: !!g.listen || !has.includes('listen'), answer: !!g.answer, text: !!g.text, key: !!g.key };
  }

  async function draw() {
    const slide = lesson.slides[idx];
    const sid = slide.id, m = mode();
    const mine = st.mine[sid] || null;
    let key = st.keys[sid] || null;
    // Ôn tập: đáp án đã công bố chỉ hiện sau khi học sinh lưu lượt làm của mình; văn bản bài khóa hiện ngay
    if (key && m === 'review' && !(mine && mine.status === 'submitted')) key = key.text ? { text: key.text } : null;
    const renderKey = JSON.stringify([sid, m, !!(mine && mine.status === 'submitted'), key, st.gates[sid] || {}, st.status]);
    if (renderKey === lastRenderKey && document.getElementById('stage')) return; // không vẽ lại khi không có gì đổi → giữ chữ đang gõ
    lastRenderKey = renderKey;
    const who = token.slice(0, 10);
    const ctx = {
      lesson, slide, role: 'student', mode: m, gates: gatesFor(slide), key, submitted: mine,
      draft: Draft.get(st.code, who, m, sid),
      onDraft: d => {
        Draft.set(st.code, who, m, sid, d);
        if (m === 'live' && !startedSent.has(sid)) {
          startedSent.add(sid); localStorage.setItem('bg:started:' + code, JSON.stringify([...startedSent]));
          call('bg_save', { p_token: token, p_slide: sid, p_mode: m, p_status: 'started' }).then(() => ch && ch.send('ping')).catch(() => {});
        }
      },
      onSubmit: async d => {
        await call('bg_save', { p_token: token, p_slide: sid, p_mode: m, p_status: 'submitted', p_data: d });
        if (ch) ch.send('ping');
        st.mine[sid] = { status: 'submitted', data: d };
        lastRenderKey = ''; draw();
      }
    };
    const body = await renderSlide(ctx);
    app.innerHTML = '';
    const top = h('header', { class: 'topbar' },
      h('img', { src: 'img/logo.png', class: 'logo-s', alt: '' }),
      h('div', { class: 'tt' }, h('b', { class: 'zh' }, lesson.titleZh), h('span', { class: 'muted' }, ' · ' + st.name)),
      h('span', { class: 'chip ' + (m === 'live' ? 'live' : 'rev') }, m === 'live' ? '● Trực tiếp' : 'Ôn tập'),
      h('span', { class: 'pg' }, `${slide.n}/${lesson.slides.length}`));
    const stage = h('main', { id: 'stage', class: 'stage' }, body);
    app.append(top, stage);
    if (m === 'review') app.appendChild(reviewNav());
    else app.appendChild(h('footer', { class: 'follow muted' }, 'Màn hình tự chuyển theo trang giáo viên đang chiếu.'));
    preloadSlide(lesson, idx + 1);
  }

  function reviewNav() {
    const go = i => {
      idx = Math.max(0, Math.min(lesson.slides.length - 1, i));
      localStorage.setItem('bg:reviewIdx:' + code, idx); lastRenderKey = ''; draw(); window.scrollTo(0, 0);
    };
    const sel = h('select', { class: 'jump', onchange: e => go(Number(e.target.value)) },
      lesson.slides.map((s, i) => h('option', { value: i, selected: i === idx || null }, `${s.n}. ${s.title}`)));
    return h('footer', { class: 'nav' },
      h('button', { class: 'btn', onclick: () => go(idx - 1), disabled: idx === 0 || null }, '‹ Trước'), sel,
      h('button', { class: 'btn', onclick: () => go(idx + 1), disabled: idx === lesson.slides.length - 1 || null }, 'Sau ›'));
  }

  document.addEventListener('keydown', e => {
    if (!st || mode() !== 'review' || /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') { idx = Math.min(lesson.slides.length - 1, idx + 1); lastRenderKey = ''; draw(); }
    if (e.key === 'ArrowLeft') { idx = Math.max(0, idx - 1); lastRenderKey = ''; draw(); }
  });
  start();
})();
