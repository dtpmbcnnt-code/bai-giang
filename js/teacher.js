/* Màn hình GIÁO VIÊN: đăng nhập, tạo phiên lớp, điều khiển trang/cổng, theo dõi học sinh, công bố đáp án ôn tập. */
(function () {
  'use strict';
  const { sb, call, channel, h, debounce, loadLesson, renderSlide, isOpenKey } = window.BG;
  const app = document.getElementById('app');
  const GATE_LABEL = { listen: 'Mở phần nghe', answer: 'Mở ô trả lời', text: 'Hiện văn bản', key: 'Mở đáp án' };

  let board = null, lesson = null, keys = null, ch = null, code = null, pollT = null, selStudent = null, showKeys = true;

  async function start() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return loginScreen();
    try { await call('bg_t_sessions'); } catch (e) {
      if (e.code === 'P0403') { app.innerHTML = ''; app.appendChild(h('div', { class: 'center-card' }, h('h2', {}, 'Chưa có quyền giáo viên'), h('p', {}, e.message), h('button', { class: 'btn', onclick: logout }, 'Đăng xuất'))); return; }
      return loginScreen(e.message);
    }
    route();
  }
  async function logout() { await sb.auth.signOut(); location.hash = ''; loginScreen(); }
  window.addEventListener('hashchange', () => route());
  function route() { const c = location.hash.replace('#', '').toUpperCase(); if (c) openSession(c); else listScreen(); }

  function loginScreen(err) {
    app.innerHTML = '';
    const u = h('input', { class: 'name', type: 'email', placeholder: 'Email giáo viên', autocomplete: 'username' });
    const p = h('input', { class: 'name', type: 'password', placeholder: 'Mật khẩu', autocomplete: 'current-password' });
    const msg = h('p', { class: 'muted msg' }, err || '');
    const go = async () => {
      msg.textContent = 'Đang đăng nhập…';
      const { error } = await sb.auth.signInWithPassword({ email: u.value.trim(), password: p.value });
      if (error) { msg.textContent = 'Đăng nhập không thành công: ' + error.message; return; }
      start();
    };
    p.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    app.appendChild(h('div', { class: 'center-card' }, h('img', { src: 'img/logo.png', class: 'logo', alt: '' }),
      h('h2', {}, 'Giáo viên — Bài giảng trực tiếp'), u, p, h('button', { class: 'btn primary', onclick: go }, 'Đăng nhập'), msg));
  }

  async function listScreen() {
    stopSession();
    app.innerHTML = '';
    const [sessions, lessons] = await Promise.all([call('bg_t_sessions'), fetch('content/lessons.json').then(r => r.json())]);
    const sel = h('select', {}, lessons.map(l => h('option', { value: l.id }, `${l.titleZh} — ${l.title} (${l.course})`)));
    const cls = h('input', { placeholder: 'Tên lớp (ví dụ: HSK4 tối thứ 3)' });
    const msg = h('span', { class: 'muted' });
    const create = async () => {
      try { const r = await call('bg_t_create', { p_lesson: sel.value, p_class: cls.value }); location.hash = r.code; }
      catch (e) { msg.textContent = e.message; }
    };
    app.append(
      h('header', { class: 'topbar' }, h('img', { src: 'img/logo.png', class: 'logo-s', alt: '' }), h('div', { class: 'tt' }, h('b', {}, 'Phiên lớp của tôi')),
        h('button', { class: 'btn', onclick: logout }, 'Đăng xuất')),
      h('main', { class: 'wrap' },
        h('section', { class: 'card' }, h('h3', {}, 'Tạo phiên lớp mới'), h('div', { class: 'row' }, sel, cls, h('button', { class: 'btn primary', onclick: create }, 'Tạo phiên')), msg),
        importCard(),
        h('section', { class: 'card' }, h('h3', {}, 'Các phiên đã tạo'),
          sessions.length ? h('table', { class: 'tbl' }, h('tr', {}, h('th', {}, 'Mã'), h('th', {}, 'Lớp'), h('th', {}, 'Bài'), h('th', {}, 'Học sinh'), h('th', {}, 'Trạng thái'), h('th', {}, 'Tạo lúc'), h('th', {}, '')),
            sessions.map(s => h('tr', { class: 'click', onclick: () => { location.hash = s.code; } },
              h('td', {}, h('b', {}, s.code)), h('td', {}, s.className || '—'), h('td', {}, s.lesson), h('td', {}, s.students),
              h('td', {}, s.status === 'live' ? 'Đang dạy' : 'Ôn tập'), h('td', {}, new Date(s.createdAt).toLocaleString('vi-VN')),
              h('td', {}, h('button', { class: 'btn sm del', title: 'Xoá phiên ' + s.code, onclick: e => delSession(e, s) }, 'Xoá')))))
            : h('p', { class: 'muted' }, 'Chưa có phiên nào.'))));
  }

  // Xoá phiên: xoá luôn danh sách học sinh và bài làm của phiên đó, không khôi phục được
  async function delSession(e, s) {
    e.stopPropagation();
    const ai = s.students ? ` và ${s.students} học sinh cùng bài làm của các em` : '';
    if (!confirm(`Xoá phiên ${s.code}${s.className ? ' (' + s.className + ')' : ''}${ai}?\nLink vào lớp của phiên này sẽ không dùng được nữa. Không khôi phục được.`)) return;
    try { await call('bg_t_delete', { p_code: s.code }); listScreen(); }
    catch (err) { alert('Chưa xoá được: ' + err.message); }
  }

  // Nạp đáp án/ghi chú của bài từ tệp private/keys/<bài>.import.json (tệp này KHÔNG đăng lên web)
  function importCard() {
    const msg = h('span', { class: 'muted' });
    const inp = h('input', { type: 'file', accept: '.json', onchange: async () => {
      const f = inp.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        msg.textContent = 'Đang nạp…';
        const r = await call('bg_t_import', { p_lesson: d.lesson, p_title: d.title, p_defaults: d.defaults, p_keys: d.keys });
        msg.textContent = `Đã nạp ${r.slides} trang cho bài ${d.lesson}. Mã kiểm tra: ${r.fingerprint}`;
      } catch (e) { msg.textContent = 'Không nạp được: ' + e.message; }
      inp.value = '';
    } });
    return h('details', { class: 'card' }, h('summary', {}, 'Nạp đáp án cho bài (dùng khi thêm bài mới)'),
      h('p', { class: 'muted' }, 'Chọn tệp private/keys/<bài>.import.json trên máy của cô.'), inp, h('div', {}, msg));
  }

  function stopSession() { if (ch) ch.close(); ch = null; clearInterval(pollT); code = null; }

  async function openSession(c) {
    stopSession(); code = c;
    try { board = await call('bg_t_board', { p_code: c, p_slide: null }); } catch (e) { app.innerHTML = ''; app.appendChild(h('div', { class: 'center-card' }, h('h2', {}, 'Không mở được phiên'), h('p', {}, e.message), h('a', { href: '#' }, '← Danh sách phiên'))); return; }
    lesson = await loadLesson(board.lesson);
    keys = await call('bg_t_keys', { p_lesson: board.lesson });
    const reload = debounce(() => reloadBoard(), 700);
    const toClass = channel(c, null, null, '');                     // giáo viên → cả lớp (chỉ gửi)
    const fromStudents = channel(c, m => { if (m.event === 'ping') reload(); }, up => { dot.className = 'dot ' + (up ? 'on' : 'off'); dot.title = up ? 'Kênh đồng bộ đang kết nối' : 'Mất kênh đồng bộ — học sinh tự kiểm tra lại mỗi 15 giây'; }, '-gv');
    ch = { send: (ev, p) => toClass.send(ev, p), close: () => { toClass.close(); fromStudents.close(); } };
    pollT = setInterval(() => reloadBoard(), 20000);
    drawConsole();
  }
  async function reloadBoard() { if (!code) return; try { const before = JSON.stringify([board.cur, board.gates, board.status]); board = await call('bg_t_board', { p_code: code, p_slide: board && board.cur }); if (JSON.stringify([board.cur, board.gates, board.status]) !== before) drawStage(); if (selStudent) oneData = await call('bg_t_student', { p_code: code, p_student: selStudent }); drawRight(); drawTopStatus(); } catch (e) { /* bỏ qua lần này */ } }
  let oneData = null;

  const dot = h('span', { class: 'dot off' });
  let elStage, elRight, elNotes, elGates, elTopStatus, elPreview;
  const link = () => location.origin + location.pathname.replace(/giao-vien(\.html)?$/, '') + '?ma=' + code;
  const curSlide = () => lesson.slides.find(s => s.id === board.cur) || lesson.slides[0];

  async function control(args) {
    const r = await call('bg_t_control', { p_code: code, ...args });
    Object.assign(board, r);
    ch && ch.send('sync');
  }
  async function goTo(i) {
    const s = lesson.slides[Math.max(0, Math.min(lesson.slides.length - 1, i))];
    await control({ p_cur: s.id }); drawStage(); reloadBoard();
  }

  function drawConsole() {
    app.innerHTML = '';
    const qr = h('div', { class: 'qr' });
    try { new window.QRCode(qr, { text: link(), width: 132, height: 132 }); } catch (e) { /* thư viện QR không có cũng không sao */ }
    elTopStatus = h('span', {});
    const top = h('header', { class: 'topbar t' },
      h('a', { href: '#', class: 'btn' }, '←'),
      h('div', { class: 'tt' }, h('b', { class: 'zh' }, lesson.titleZh), h('span', { class: 'muted' }, ' · ' + (board.className || ''))),
      dot, elTopStatus,
      h('details', { class: 'share' }, h('summary', { class: 'btn primary' }, 'Mã lớp: ' + code),
        h('div', { class: 'pop' }, h('p', {}, 'Học sinh mở link và nhập tên:'), h('input', { value: link(), readonly: true, onclick: e => e.target.select() }),
          h('button', { class: 'btn', onclick: () => navigator.clipboard.writeText(link()) }, 'Sao chép link'), qr)));
    elStage = h('div', { class: 'stage' });
    elGates = h('div', { class: 'gates' });
    elNotes = h('div', { class: 'notes' });
    elRight = h('aside', { class: 'side' });
    elPreview = h('div', { class: 'preview' });
    const nav = h('div', { class: 'tnav' },
      h('button', { class: 'btn', onclick: () => goTo(lesson.slides.indexOf(curSlide()) - 1) }, '‹ Trang trước'),
      h('select', { id: 'jump', onchange: e => goTo(Number(e.target.value)) }),
      h('button', { class: 'btn', onclick: () => goTo(lesson.slides.indexOf(curSlide()) + 1) }, 'Trang sau ›'),
      h('button', { class: 'btn', title: 'Chiếu toàn màn hình phần học sinh đang thấy', onclick: () => elPreview.requestFullscreen?.() }, '⛶ Trình chiếu'));
    app.append(top, h('div', { class: 'console' },
      h('section', { class: 'main' }, nav, elGates,
        h('div', { class: 'pv-h' }, h('b', {}, 'Màn hình học sinh đang thấy'), h('span', { class: 'muted' }, ' (bản xem trước — chỉ hiện đáp án khi bạn đã mở)')),
        elPreview, elNotes),
      elRight));
    document.onkeydown = e => {
      if (/input|textarea|select/i.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') goTo(lesson.slides.indexOf(curSlide()) + 1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') goTo(lesson.slides.indexOf(curSlide()) - 1);
    };
    drawTopStatus(); drawStage(); drawRight();
  }

  function drawTopStatus() {
    elTopStatus.innerHTML = '';
    const live = board.status === 'live';
    elTopStatus.append(h('span', { class: 'chip ' + (live ? 'live' : 'rev') }, live ? '● Đang dạy trực tiếp' : 'Đã kết thúc — học sinh ở chế độ ôn tập'),
      h('button', { class: 'btn', onclick: async () => {
        if (live && !confirm('Kết thúc giờ học? Học sinh sẽ chuyển sang chế độ ôn tập (tự lật trang).')) return;
        await control({ p_status: live ? 'ended' : 'live' }); drawTopStatus(); drawStage(); } }, live ? 'Kết thúc giờ học' : 'Mở lại trực tiếp'),
      h('button', { class: 'btn', onclick: drawReviewPanel }, 'Công bố đáp án ôn tập'));
  }

  function gatesOf(s) { return board.gates[s.id] || {}; }
  async function drawStage() {
    const s = curSlide();
    const sel = document.getElementById('jump');
    sel.innerHTML = ''; lesson.slides.forEach((x, i) => sel.appendChild(h('option', { value: i, selected: x.id === s.id || null }, `${x.n}. ${x.title}`)));
    // Nút cổng của trang này
    elGates.innerHTML = '';
    const g = gatesOf(s);
    for (const k of (s.gates || [])) {
      const on = !!g[k];
      elGates.appendChild(h('button', { class: 'btn gate' + (on ? ' on' : ''), onclick: async () => { await control({ p_gates: { [s.id]: { [k]: !on } } }); drawStage(); drawRight(); } },
        (on ? '✓ ' : '') + GATE_LABEL[k] + (on ? ' (bấm để đóng)' : '')));
    }
    if (!(s.gates || []).length) elGates.appendChild(h('span', { class: 'muted' }, s.act ? 'Trang tương tác: ô trả lời mở sẵn.' : 'Trang trình chiếu.'));
    // Bản xem trước học sinh: chỉ dùng dữ liệu khóa ĐÃ mở
    const k = keys[s.id] || {};
    const vis = {};
    if (g.key) { vis.items = { ...(k.items || {}), ...((k.teacher || {}).items || {}) }; vis.reveal = k.reveal; vis.sample = (k.teacher || {}).sample || k.sample; }
    if (g.text) vis.text = k.text;
    const pgates = { listen: !!g.listen || !(s.gates || []).includes('listen'), answer: !!g.answer, text: !!g.text, key: !!g.key };
    const body = await renderSlide({ lesson, slide: s, role: 'preview', mode: 'live', gates: pgates, key: (g.key || g.text) ? vis : null, submitted: null, draft: null, onDraft() {}, onSubmit() {} });
    elPreview.innerHTML = ''; elPreview.appendChild(body);
    // Ghi chú + đáp án (chỉ giáo viên)
    elNotes.innerHTML = '';
    const items = { ...(k.items || {}), ...((k.teacher || {}).items || {}) };
    const box = h('details', { class: 'tnotes', open: showKeys || null, ontoggle: e => { showKeys = e.target.open; } },
      h('summary', {}, 'Ghi chú & đáp án của giáo viên (không hiện cho học sinh)'));
    if (k.notes) box.appendChild(h('p', { class: 'note' }, k.notes));
    if (Object.keys(items).length) box.appendChild(h('ol', { class: 'keylist' }, Object.entries(items).map(([i, v]) => h('li', { value: Number(i) || null }, h('span', { class: 'zh' }, v || '—')))));
    if (s.act && ['exercise', 'open'].includes(s.act.type)) box.appendChild(refEditor(s, k));
    const miss = (lesson.missing || []).filter(m => m.slide === s.n);
    for (const m of miss) box.appendChild(h('p', { class: 'warn' }, '⚠ Thiếu học liệu: ' + m.what));
    elNotes.appendChild(box);
  }

  // Giáo viên bổ sung đáp án tham khảo / bài mẫu trước buổi dạy
  function refEditor(s, k) {
    const wrap = h('details', { class: 'refedit' }, h('summary', {}, '✎ Bổ sung đáp án tham khảo'));
    const ids = s.act.type === 'open' ? ['_sample'] : s.act.items.flatMap(it => it.parts.filter(p => typeof p === 'object').map(p => p.b).concat(it.judge ? [it.id] : []));
    for (const id of ids) {
      const cur = id === '_sample' ? ((k.teacher || {}).sample || k.sample || '') : (((k.teacher || {}).items || {})[id] ?? (k.items || {})[id] ?? '');
      const inp = h('input', { class: 'zh', value: cur });
      const ok = h('span', { class: 'muted' });
      wrap.appendChild(h('div', { class: 'row' }, h('label', {}, id === '_sample' ? 'Bài mẫu' : 'Ô ' + id), inp,
        h('button', { class: 'btn', onclick: async () => {
          try { await call('bg_t_set_ref', { p_lesson: lesson.id, p_slide: s.id, p_item: id, p_value: inp.value }); keys = await call('bg_t_keys', { p_lesson: lesson.id }); ok.textContent = 'Đã lưu'; if (gatesOf(s).key) ch && ch.send('sync'); }
          catch (e) { ok.textContent = e.message; } } }, 'Lưu'), ok));
    }
    return wrap;
  }

  function drawRight() {
    if (!elRight) return;
    const s = curSlide();
    elRight.innerHTML = '';
    const sts = board.students || [];
    const now = Date.now();
    const sub = sts.filter(x => (x.resp[s.id + ':live'] || {}).status === 'submitted').length;
    const began = sts.filter(x => (x.resp[s.id + ':live'] || {}).status === 'started').length;
    elRight.appendChild(h('div', { class: 'side-h' }, h('b', {}, `Học sinh (${sts.length})`),
      h('span', { class: 'muted' }, ` · trang ${s.n}: ${sub} đã nộp, ${began} đang làm`), h('button', { class: 'btn sm', onclick: reloadBoard }, '↻')));
    const tbl = h('table', { class: 'tbl stu' }, h('tr', {}, h('th', {}, 'Tên'), h('th', {}, 'Đang ở'), h('th', {}, 'Trang này'), h('th', {}, 'Đã nộp')));
    for (const x of sts) {
      const r = x.resp[s.id + ':live'];
      const stt = !r ? h('span', { class: 'muted' }, 'chưa') : r.status === 'submitted' ? h('span', { class: 'chip ok' }, 'đã nộp') : h('span', { class: 'chip wait' }, 'đang làm');
      const where = lesson.slides.find(z => z.id === x.cur);
      const online = now - new Date(x.lastSeen).getTime() < 3 * 60000;
      const nSub = Object.entries(x.resp).filter(([k, v]) => k.endsWith(':live') && v.status === 'submitted').length;
      tbl.appendChild(h('tr', { class: 'click' + (selStudent === x.id ? ' sel' : ''), onclick: async () => { selStudent = x.id; oneData = null; drawRight(); oneData = await call('bg_t_student', { p_code: code, p_student: x.id }); drawRight(); } },
        h('td', {}, h('span', { class: 'dot ' + (online ? 'on' : 'off') }), ' ', x.name, x.live ? '' : h('small', { class: 'muted' }, ' (ôn tập)')),
        h('td', { class: where && where.id !== s.id ? 'warn' : '' }, where ? String(where.n) : '—'), h('td', {}, stt), h('td', {}, String(nSub))));
    }
    elRight.appendChild(sts.length ? tbl : h('p', { class: 'muted' }, 'Chưa có học sinh vào lớp. Gửi link hoặc mã QR ở nút "Mã lớp".'));
    // Bài nộp ở trang hiện tại
    const subs = sts.filter(x => x.resp[s.id + ':live'] && x.resp[s.id + ':live'].status === 'submitted');
    if (s.act) {
      elRight.appendChild(h('h4', {}, `Bài nộp trang ${s.n}`));
      if (!subs.length) elRight.appendChild(h('p', { class: 'muted' }, 'Chưa có bài nộp.'));
      for (const x of subs) elRight.appendChild(h('div', { class: 'subm' }, h('b', {}, x.name), showData(s, x.resp[s.id + ':live'].data)));
    }
    // Chi tiết một học sinh
    const one = sts.find(x => x.id === selStudent);
    if (one) {
      const d = h('div', { class: 'card one' }, h('div', { class: 'side-h' }, h('b', {}, 'Bài của ' + one.name), h('button', { class: 'btn sm', onclick: () => { selStudent = null; drawRight(); } }, '×')));
      const entries = Object.entries(oneData || {});
      if (!oneData) d.appendChild(h('p', { class: 'muted' }, 'Đang tải…'));
      else if (!entries.length) d.appendChild(h('p', { class: 'muted' }, 'Chưa nộp bài nào.'));
      for (const [k, v] of entries.sort()) {
        const [sid, m] = k.split(':'); const sl = lesson.slides.find(z => z.id === sid);
        d.appendChild(h('div', { class: 'subm' }, h('b', {}, `Trang ${sl ? sl.n : sid} · ${sl ? sl.title : ''}`), m === 'review' ? h('small', { class: 'muted' }, ' (lượt ôn tập)') : null, showData(sl, v.data)));
      }
      elRight.appendChild(d);
    }
  }

  function showData(s, d) {
    if (!d) return h('span', { class: 'muted' }, '—');
    const t = s && s.act && s.act.type;
    if (t === 'suitcase') return h('div', {}, h('div', {}, 'Mang theo: ', h('b', { class: 'zh' }, (d.items || []).map(id => SUIT[id] || id).join('、'))), h('div', { class: 'zh' }, 'Lý do: ' + (d.reason || '')));
    if (t === 'dialogue') return h('ol', { class: 'turns small' }, (d.turns || []).map(x => h('li', {}, h('b', {}, x.name + '：'), h('span', { class: 'zh' }, x.text))));
    if (t === 'open' || t === 'reading') return h('div', { class: 'zh pre' }, d.text || '');
    if (t === 'exercise') {
      const k = keys[s.id] || {}; const items = { ...(k.items || {}), ...((k.teacher || {}).items || {}) };
      return h('ul', { class: 'ans' }, Object.entries(d).filter(([, v]) => v).map(([i, v]) => {
        const key = items[i] || items[i.replace(/^[jf]/, '')];
        const val = v === 'dung' ? '✓ 对' : v === 'sai' ? '✗ 错' : v;
        const ok = key && !isOpenKey(key) && !/^[jf]/.test(i) ? (window.BG.norm(v) === window.BG.norm(key) ? ' ✓' : ' ✗') : '';
        return h('li', {}, h('small', { class: 'muted' }, i + ': '), h('span', { class: 'zh' }, val), ok);
      }));
    }
    return h('pre', {}, JSON.stringify(d));
  }
  const SUIT = { d01: '衣服', d02: '笔记本', d03: '笔', d04: '零食', d05: '护照', d06: '充电器', d07: '雨伞', d08: '水杯', d09: '牙刷', d10: '耳机', d11: '常用药', d12: '一张全家福' };

  // Chọn đáp án nào được công bố cho chế độ ôn tập
  function drawReviewPanel() {
    const gated = lesson.slides.filter(s => (s.gates || []).some(g => g === 'key' || g === 'text'));
    const dlg = h('dialog', { class: 'dlg' });
    const rows = gated.map(s => {
      const r = board.review[s.id] || {};
      const cbs = ['key', 'text'].filter(g => (s.gates || []).includes(g)).map(g => {
        const cb = h('input', { type: 'checkbox', checked: r[g] || null, 'data-s': s.id, 'data-g': g });
        return h('label', {}, cb, g === 'key' ? ' đáp án' : ' văn bản');
      });
      return h('tr', {}, h('td', {}, `${s.n}. ${s.title}`), h('td', {}, cbs));
    });
    dlg.append(h('h3', {}, 'Đáp án công bố cho chế độ ôn tập'), h('p', { class: 'muted' }, 'Học sinh chỉ thấy đáp án của những trang được chọn khi tự ôn tập.'),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => dlg.querySelectorAll('input').forEach(c => c.checked = true) }, 'Chọn tất cả'),
        h('button', { class: 'btn sm', onclick: () => dlg.querySelectorAll('input').forEach(c => c.checked = false) }, 'Bỏ chọn')),
      h('table', { class: 'tbl' }, rows),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: async () => {
        const patch = {};
        dlg.querySelectorAll('input[type=checkbox]').forEach(c => { (patch[c.dataset.s] = patch[c.dataset.s] || {})[c.dataset.g] = c.checked; });
        await control({ p_review: patch }); dlg.close(); dlg.remove(); } }, 'Lưu'), h('button', { class: 'btn', onclick: () => { dlg.close(); dlg.remove(); } }, 'Đóng')));
    document.body.appendChild(dlg); dlg.showModal();
  }

  start();
})();
