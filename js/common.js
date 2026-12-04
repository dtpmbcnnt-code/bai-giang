/* Dùng chung cho Học sinh và Giáo viên: kết nối máy chủ, kênh đồng bộ, dựng slide, hoạt động tương tác. */
(function () {
  'use strict';
  const CFG = window.BG_CONFIG || {};
  const isTeacherPage = document.body.classList.contains('teacher');
  // Trang học sinh không dùng đăng nhập: luôn gọi máy chủ bằng khóa công khai (anon), kể cả khi máy có phiên giáo viên.
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
    auth: isTeacherPage ? { persistSession: true, storageKey: 'bg-auth', autoRefreshToken: true }
                        : { persistSession: false, autoRefreshToken: false, storageKey: 'bg-auth-hs-none' },
    realtime: { params: { eventsPerSecond: 5 } }
  });

  async function call(fn, args) {
    const { data, error } = await sb.rpc(fn, args || {});
    if (error) { const e = new Error(error.message || 'Lỗi máy chủ'); e.code = error.code; throw e; }
    return data;
  }

  /* Kênh đồng bộ của một phiên lớp. Chỉ mang tín hiệu "có thay đổi" — dữ liệu thật luôn lấy qua RPC có kiểm quyền. */
  // Hai kênh mỗi phiên: 'bg-CODE' (giáo viên → cả lớp: "sync") và 'bg-CODE-gv' (học sinh → giáo viên: "ping")
  function channel(code, onMsg, onStatus, suffix) {
    const name = 'bg-' + code + (suffix || '');
    let up = false;
    if (!onMsg) {   // chỉ gửi, không nhận (học sinh → giáo viên): không giữ đăng ký kênh
      if (CFG.realtime === 'sse') return { send: (event, payload) => fetch('/rt/' + encodeURIComponent(name), { method: 'POST', body: JSON.stringify({ event, ...(payload || {}) }) }).catch(() => {}), close() {} };
      const c = sb.channel(name);   // chưa subscribe → supabase-js gửi qua REST broadcast
      return { send: (event, payload) => c.send({ type: 'broadcast', event, payload: payload || {} }).catch(() => {}), close: () => sb.removeChannel(c) };
    }
    const setUp = v => { if (v !== up) { up = v; onStatus && onStatus(v); } };
    if (CFG.realtime === 'sse') {   // chỉ dùng ở máy chủ thử cục bộ
      let es, closed = false;
      const open = () => {
        es = new EventSource('/rt/' + encodeURIComponent(name));
        es.onopen = () => setUp(true);
        es.onmessage = ev => { try { onMsg(JSON.parse(ev.data)); } catch (e) { /* ignore */ } };
        es.onerror = () => { setUp(false); if (es.readyState === 2 && !closed) setTimeout(open, 3000); };
      };
      open();
      return {
        send: (event, payload) => fetch('/rt/' + encodeURIComponent(name), { method: 'POST', body: JSON.stringify({ event, ...(payload || {}) }) }).catch(() => {}),
        close: () => { closed = true; es && es.close(); }, isUp: () => up
      };
    }
    const ch = sb.channel(name, { config: { broadcast: { self: false, ack: false } } });
    ch.on('broadcast', { event: '*' }, m => onMsg({ event: m.event, ...(m.payload || {}) }));
    ch.subscribe(st => setUp(st === 'SUBSCRIBED'));
    return {
      send: (event, payload) => ch.send({ type: 'broadcast', event, payload: payload || {} }).catch(() => {}),
      close: () => sb.removeChannel(ch), isUp: () => up
    };
  }

  /* ---------- tiện ích DOM ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false)
      el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
    return el;
  }
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const norm = s => String(s || '').normalize('NFKC').replace(/[\s。，、．.,!?！？；;：:“”"'‘’（）()→]/g, '');
  const isOpenKey = k => !k || /（|\(|mở|mẫu|自由/.test(k);

  /* ---------- tải bài ---------- */
  const lessonCache = {};
  async function loadLesson(id) {
    if (!lessonCache[id]) lessonCache[id] = fetch(`content/${id}/lesson.json`).then(r => { if (!r.ok) throw new Error('Không tải được bài'); return r.json(); });
    return lessonCache[id];
  }
  function preloadSlide(lesson, idx) {
    const s = lesson.slides[idx]; if (!s) return;
    for (const e of s.els) if (e.t === 'img') { const i = new Image(); i.src = `content/${lesson.id}/${e.src}`; }
  }

  /* ---------- dựng slide giống PPT ---------- */
  const PT = 100 / 960; // 1pt theo % chiều rộng slide (slide 13.333in = 960pt)
  function renderEls(lesson, els, root) {
    for (const e of els) {
      const st = { left: e.x + '%', top: e.y + '%', width: e.w + '%', height: e.h + '%' };
      if (e.rot) st.transform = `rotate(${e.rot}deg)`;
      let node;
      if (e.t === 'img') {
        node = h('img', { class: 'el', src: `content/${lesson.id}/${e.src}`, alt: '', loading: 'lazy', draggable: 'false' });
        if (e.crop) {
          const c = e.crop, l = (c.l || 0) / 100, r = (c.r || 0) / 100, t = (c.t || 0) / 100, b = (c.b || 0) / 100;
          node = h('div', { class: 'el crop' }, node);
          const img = node.firstChild;
          Object.assign(img.style, { position: 'absolute', width: (100 / (1 - l - r)) + '%', height: (100 / (1 - t - b)) + '%',
            left: (-l / (1 - l - r) * 100) + '%', top: (-t / (1 - t - b) * 100) + '%' });
        }
      } else if (e.t === 'audio') {
        continue; // audio được dựng riêng theo cổng "mở phần nghe"
      } else {
        node = h('div', { class: 'el box' });
        if (e.fill) st.background = e.fill;
        if (e.line) st.border = `calc(${e.lw || 1} * ${PT}cqw) ${e.dash ? 'dashed' : 'solid'} ${e.line}`;
        if (e.g === 'roundRect') {
          const minPt = Math.min(e.w * 9.6, e.h * 5.4);
          st.borderRadius = `calc(${(e.adj ?? 0.1667) * minPt} * ${PT}cqw)`;
        } else if (e.g === 'ellipse') st.borderRadius = '50%';
        if (e.tx) node.appendChild(renderText(e.tx));
      }
      Object.assign(node.style, st);
      root.appendChild(node);
    }
  }
  function renderText(tx) {
    const ins = (tx.ins || [91440, 45720, 91440, 45720]).map(v => `calc(${v / 12700} * ${PT}cqw)`);
    const wrap = h('div', { class: 'tx ' + (tx.anchor === 'ctr' ? 'mid' : tx.anchor === 'b' ? 'bot' : 'top') + (tx.nowrap ? ' nowrap' : '') });
    wrap.style.padding = ins[1] + ' ' + ins[2] + ' ' + ins[3] + ' ' + ins[0];
    for (const p of tx.p) {
      const pd = h('div', { class: 'p' });
      pd.style.textAlign = { ctr: 'center', r: 'right', just: 'justify' }[p.a] || 'left';
      if (p.ls) pd.style.lineHeight = (1.2 * p.ls).toFixed(2);
      if (!p.r.length) { pd.innerHTML = '&nbsp;'; if (p.sz) pd.style.fontSize = `calc(${p.sz} * ${PT}cqw)`; }
      for (const r of p.r) {
        if (r.t === '\n') { pd.appendChild(h('br')); continue; }
        const sp = h('span', {}, r.t.replace(/\t/g, ' ').replace(/\x0b/g, '\n'));
        if (r.sz) sp.style.fontSize = `calc(${r.sz} * ${PT}cqw)`;
        if (r.b) sp.style.fontWeight = '700';
        if (r.i) sp.style.fontStyle = 'italic';
        if (r.u) sp.style.textDecoration = 'underline';
        if (r.c) sp.style.color = r.c;
        if (r.hl) sp.style.background = r.hl;
        pd.appendChild(sp);
      }
      wrap.appendChild(pd);
    }
    return wrap;
  }
  function replica(lesson, slide, extraEls) {
    const box = h('div', { class: 'slide', style: { background: slide.bg } });
    renderEls(lesson, slide.els, box);
    if (extraEls && extraEls.length) renderEls(lesson, extraEls, box);
    return box;
  }
  function slideSub(slide) {
    const t = slide.els.filter(e => e.tx).map(e => e.tx.p.map(p => p.r.map(r => r.t).join('')).join(' ').trim()).filter(Boolean);
    return t[1] || '';
  }

  /* ---------- kéo-thả / chạm chọn dùng chung (chuột, cảm ứng, bút) ---------- */
  function draggable(el, getPayload, onDropAt) {
    el.addEventListener('pointerdown', ev => {
      if (el.classList.contains('locked') || el.disabled || ev.button > 0) return;
      const start = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
      let ghost = null, moved = false;
      const move = e => {
        if (e.pointerId !== start.id) return;
        if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
          moved = true;
          ghost = el.cloneNode(true); ghost.classList.add('ghost'); document.body.appendChild(ghost);
          ghost.style.width = el.getBoundingClientRect().width + 'px';
        }
        if (moved) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; e.preventDefault(); }
      };
      const done = (e, cancel) => {
        if (e.pointerId !== start.id) return;
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cn);
        if (ghost) ghost.remove();
        if (moved && !cancel) {
          const target = document.elementFromPoint(e.clientX, e.clientY);
          el.dataset.justDragged = '1'; setTimeout(() => delete el.dataset.justDragged, 60);
          onDropAt(target ? target.closest('[data-drop]') : null, getPayload());
        }
      };
      const up = e => done(e, false), cn = e => done(e, true);
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cn);
    });
  }

  /* ---------- Hoạt động ---------- */
  // ctx: {lesson, slide, role:'student'|'teacher'|'preview', mode, gates:{answer,listen,text,key}, key:{items,reveal,text,sample},
  //       draft, submitted:{status,data}|null, onDraft(data), onSubmit(data), teacherKey}
  function statusBar(ctx, canSubmit, getData, opts) {
    const sub = ctx.submitted && ctx.submitted.status === 'submitted';
    const bar = h('div', { class: 'act-bar' });
    if (ctx.role === 'preview') { bar.appendChild(h('span', { class: 'chip' }, 'Bản xem trước của học sinh')); return bar; }
    if (ctx.role === 'teacher') return bar;
    if (!ctx.gates.answer) { bar.appendChild(h('span', { class: 'chip wait' }, '⏳ Chờ giáo viên mở ô trả lời')); return bar; }
    if (ctx.mode === 'live' && ctx.gates.key && !sub) { bar.appendChild(h('span', { class: 'chip wait' }, 'Đáp án đã mở — bạn có thể làm lại ở chế độ ôn tập sau giờ học.')); return bar; }
    if (sub && ctx.mode === 'live') {
      bar.appendChild(h('span', { class: 'chip ok' }, '✓ Đã gửi bài'));
      if ((ctx.slide.gates || []).includes('key') && !(ctx.key && (ctx.key.items || ctx.key.sample))) bar.appendChild(h('span', { class: 'muted' }, 'Đáp án sẽ hiện khi giáo viên mở.'));
      return bar;
    }
    const btn = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const d = getData(); const err = opts && opts.validate && opts.validate(d);
      if (err) { msg.textContent = err; return; }
      btn.disabled = true; msg.textContent = 'Đang gửi…';
      Promise.resolve(ctx.onSubmit(d)).then(() => { msg.textContent = ''; }, e => { btn.disabled = false; msg.textContent = e.message; });
    } }, ctx.mode === 'review' ? (sub ? 'Lưu lại lượt ôn tập' : 'Lưu lượt ôn tập') : 'Gửi bài');
    const msg = h('span', { class: 'muted msg' });
    if (ctx.mode === 'review' && sub) bar.appendChild(h('span', { class: 'chip ok' }, '✓ Đã lưu lượt ôn tập — sửa rồi lưu lại để làm lại'));
    bar.append(btn, msg);
    return bar;
  }
  const locked = ctx => ctx.role !== 'student' || !ctx.gates.answer || (ctx.mode === 'live' && (ctx.gates.key || (ctx.submitted && ctx.submitted.status === 'submitted')));
  const initial = ctx => (ctx.mode === 'live' && ctx.submitted && ctx.submitted.status === 'submitted' ? ctx.submitted.data : ctx.draft) || {};

  function banner(text) { return h('div', { class: 'qbanner' }, text); }

  // Tranh 1 — vali
  async function actSuitcase(ctx) {
    const a = ctx.slide.act; const L = ctx.lesson;
    const items = await fetch(`content/${L.id}/img/vali/items.json`).then(r => r.json());
    const data = Object.assign({ items: [], reason: '' }, initial(ctx));
    const lock = locked(ctx);
    const root = h('div', { class: 'act suitcase' });
    const bag = h('div', { class: 'bag', 'data-drop': 'bag' }, h('img', { src: `content/${L.id}/img/vali/vali.jpg`, alt: 'Vali', draggable: 'false' }));
    const inBag = h('div', { class: 'in-bag' }); bag.appendChild(inBag);
    const counter = h('div', { class: 'counter' });
    const grid = h('div', { class: 'things' });
    const reason = h('textarea', { class: 'answer zh', rows: 3, placeholder: '我会带……，因为……', disabled: lock || null });
    reason.value = data.reason || '';
    const say = h('div', { class: 'muted msg' });
    const change = () => { ctx.onDraft({ items: data.items.slice(), reason: reason.value }); draw(); };
    function toggle(id, wantIn) {
      if (lock) return;
      const has = data.items.includes(id);
      if (wantIn === undefined) wantIn = !has;
      if (wantIn && !has) {
        if (data.items.length >= a.max) { say.textContent = `Chỉ chọn tối đa ${a.max} món. Bỏ bớt một món trước.`; return; }
        data.items.push(id);
      } else if (!wantIn && has) data.items = data.items.filter(x => x !== id);
      say.textContent = ''; change();
    }
    function thing(it, inside) {
      const el = h('button', { type: 'button', class: 'thing' + (inside ? ' inside' : '') + (lock ? ' locked' : ''), 'aria-pressed': data.items.includes(it.id) ? 'true' : 'false',
        title: it.name, onclick: () => { if (!el.dataset.justDragged) toggle(it.id); } },
        h('img', { src: `content/${L.id}/${it.src}`, alt: it.name, draggable: 'false' }), inside ? h('span', { class: 'nm' }, it.name) : null);
      draggable(el, () => it.id, (drop, id) => toggle(id, !!(drop && drop.dataset.drop === 'bag')));
      return el;
    }
    function draw() {
      inBag.innerHTML = ''; grid.innerHTML = '';
      for (const id of data.items) { const it = items.find(i => i.id === id); if (it) inBag.appendChild(thing(it, true)); }
      for (const it of items) { const t = thing(it, false); if (data.items.includes(it.id)) t.classList.add('chosen'); grid.appendChild(t); }
      counter.textContent = `Đã chọn ${data.items.length}/${a.max}` + (lock ? '' : ' · Chạm hoặc kéo đồ vào vali; chạm lần nữa để bỏ ra');
    }
    reason.addEventListener('input', () => { data.reason = reason.value; ctx.onDraft({ items: data.items.slice(), reason: reason.value }); });
    draw();
    root.append(banner(a.q), h('div', { class: 'suit-row' }, bag, grid), counter, say,
      h('label', { class: 'lbl' }, '为什么？Viết lý do bằng tiếng Trung:'), reason,
      statusBar(ctx, true, () => ({ items: data.items.slice(), reason: reason.value.trim() }), {
        validate: d => d.items.length === 0 ? 'Hãy chọn ít nhất 1 món.' : (!d.reason ? 'Hãy viết lý do bằng tiếng Trung.' : '') }));
    return root;
  }

  // Tranh 2 — hội thoại ở sân bay
  function actDialogue(ctx) {
    const a = ctx.slide.act; const L = ctx.lesson;
    const data = Object.assign({ turns: [] }, initial(ctx));
    data.turns = (data.turns || []).map(t => ({ ...t }));
    const lock = locked(ctx);
    const root = h('div', { class: 'act dialogue' });
    const stage = h('div', { class: 'pic' }, h('img', { src: `content/${L.id}/${a.image}`, alt: a.q, draggable: 'false' }));
    const list = h('ol', { class: 'turns' });
    let active = data.turns.length - 1;
    const person = id => a.people.find(p => p.id === id);
    const save = () => ctx.onDraft({ turns: data.turns.map(t => ({ ...t })) });
    for (const p of a.people) {
      stage.appendChild(h('button', { type: 'button', class: 'hot', title: 'Chạm để ' + p.name + ' nói', disabled: lock || null,
        style: { left: p.x + '%', width: p.w + '%', top: '2%', height: '82%' },
        onclick: () => { data.turns.push({ who: p.id, text: '' }); active = data.turns.length - 1; save(); draw(true); } },
        h('span', { class: 'hot-name' }, p.name)));
    }
    const bubbleLayer = h('div', { class: 'bubbles' }); stage.appendChild(bubbleLayer);
    function draw(focus) {
      bubbleLayer.innerHTML = ''; list.innerHTML = '';
      const t = data.turns[active];
      if (t) {
        const p = person(t.who);
        const left = p.head[0] > 50;
        const b = h('div', { class: 'bubble' + (left ? ' to-left' : ''), style: { left: p.head[0] + '%', top: (p.head[1] + 9) + '%' } },
          h('div', { class: 'who' }, p.name + ' · lượt ' + (active + 1)));
        const ta = h('textarea', { class: 'zh', rows: 2, placeholder: '……', disabled: lock || null });
        ta.value = t.text; ta.addEventListener('input', () => { t.text = ta.value; save(); const li = list.children[active]; if (li) li.querySelector('.txt').textContent = ta.value || '……'; });
        b.appendChild(ta); bubbleLayer.appendChild(b);
        if (focus) ta.focus({ preventScroll: true });
      }
      data.turns.forEach((tt, i) => {
        const li = h('li', { class: i === active ? 'on' : '' },
          h('b', {}, person(tt.who).name + '：'), h('span', { class: 'txt zh' }, tt.text || '……'));
        li.addEventListener('click', () => { active = i; draw(!lock); });
        if (!lock) li.appendChild(h('button', { type: 'button', class: 'x', title: 'Xóa lượt này', onclick: ev => {
          ev.stopPropagation(); data.turns.splice(i, 1); active = Math.min(active, data.turns.length - 1); save(); draw(); } }, '×'));
        list.appendChild(li);
      });
      if (!data.turns.length) list.appendChild(h('li', { class: 'muted empty' }, lock ? 'Chưa có lượt thoại.' : 'Chạm vào một nhân vật trong tranh để bắt đầu lượt thoại.'));
    }
    draw();
    root.append(stage, h('div', { class: 'lbl' }, 'Đoạn hội thoại (theo thứ tự):'), list,
      statusBar(ctx, true, () => ({ turns: data.turns.filter(t => t.text.trim()).map(t => ({ who: t.who, name: person(t.who).name, text: t.text.trim() })) }),
        { validate: d => d.turns.length ? '' : 'Hãy viết ít nhất một lượt thoại.' }));
    return root;
  }

  // Tranh 3 — trả lời mở
  function actOpen(ctx) {
    const a = ctx.slide.act; const L = ctx.lesson;
    const data = Object.assign({ text: '' }, initial(ctx));
    const lock = locked(ctx);
    const ta = h('textarea', { class: 'answer zh', rows: 5, placeholder: '爸爸、妈妈，你们放心吧……', disabled: lock || null });
    ta.value = data.text || '';
    ta.addEventListener('input', () => ctx.onDraft({ text: ta.value }));
    const root = h('div', { class: 'act open' },
      h('div', { class: 'pic' }, h('img', { src: `content/${L.id}/${a.image}`, alt: a.q, draggable: 'false' })),
      h('p', { class: 'muted' }, a.hint), ta);
    const sample = ctx.key && ctx.key.sample;
    if (sample) root.appendChild(h('div', { class: 'keybox' }, h('b', {}, 'Bài mẫu: '), h('span', { class: 'zh' }, sample)));
    root.appendChild(statusBar(ctx, true, () => ({ text: ta.value.trim() }), { validate: d => d.text ? '' : 'Hãy viết câu trả lời.' }));
    return root;
  }

  // Bài tập theo câu: ô trống gõ chữ / kéo thẻ / chạm thẻ rồi chạm ô; câu đúng-sai
  function actExercise(ctx) {
    const a = ctx.slide.act;
    const data = Object.assign({}, initial(ctx));
    const lock = locked(ctx);
    const keyItems = ctx.key && ctx.key.items;
    const root = h('div', { class: 'act exercise' });
    if (a.showSlide) root.appendChild(replica(ctx.lesson, ctx.slide));   // trang vừa giảng vừa luyện: giữ nguyên slide
    root.appendChild(h('div', { class: 'ex-head' }, h('span', { class: 'ex-title' }, ctx.slide.title), h('span', { class: 'ex-sub' }, slideSub(ctx.slide))));
    root.appendChild(h('div', { class: 'instr zh' }, a.instr));
    let picked = null; const bankEls = [];
    const inputs = {};
    const used = () => Object.values(data).filter(v => typeof v === 'string');
    const save = () => { ctx.onDraft({ ...data }); refreshBank(); };
    function refreshBank() {
      if (a.reuse) return;
      const u = used();
      bankEls.forEach(b => b.classList.toggle('used', u.includes(b.dataset.word)));
    }
    if (a.bank) {
      const bank = h('div', { class: 'bank' });
      for (const w of a.bank) {
        const c = h('button', { type: 'button', class: 'card zh' + (lock ? ' locked' : ''), 'data-word': w, disabled: lock || null,
          onclick: () => { if (c.dataset.justDragged) return; picked = picked === w ? null : w; bankEls.forEach(b => b.classList.toggle('picked', b.dataset.word === picked)); } }, w);
        draggable(c, () => w, (drop, word) => { if (drop && drop.dataset.drop && inputs[drop.dataset.drop]) setBlank(drop.dataset.drop, word); });
        bankEls.push(c); bank.appendChild(c);
      }
      root.appendChild(bank);
      if (!lock) root.appendChild(h('div', { class: 'muted hint' }, 'Kéo thẻ vào ô trống, hoặc chạm thẻ rồi chạm ô. Có thể gõ trực tiếp vào ô.'));
    }
    function setBlank(id, v) {
      if (lock) return;
      data[id] = v; inputs[id].value = v; fit(inputs[id]); picked = null; bankEls.forEach(b => b.classList.remove('picked')); save();
    }
    const fit = inp => { inp.style.width = Math.max(a.bank ? 4 : 8, [...(inp.value || '')].length + 1.5) + 'em'; };
    const list = h('ol', { class: 'items' });
    for (const it of a.items) {
      const li = h('li', { 'data-n': it.id });
      if (it.label) li.appendChild(h('div', { class: 'label zh' }, it.label));
      const line = h('div', { class: 'line zh' });
      for (const p of it.parts) {
        if (typeof p === 'string') { line.appendChild(h('span', {}, p)); continue; }
        const id = p.b;
        const free = !a.bank && it.parts.length <= 2;  // câu viết tự do → ô rộng
        const inp = h(free ? 'textarea' : 'input', { class: 'blank zh' + (free ? ' wide' : ''), 'data-drop': id, rows: free ? 2 : null,
          'aria-label': 'Ô trống ' + id, disabled: lock || null, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
        inp.value = data[id] || '';
        if (!free) fit(inp);
        inp.addEventListener('input', () => { data[id] = inp.value; if (!free) fit(inp); save(); });
        inp.addEventListener('click', () => { if (picked) setBlank(id, picked); });
        inputs[id] = inp; line.appendChild(inp);
        if (keyItems && keyItems[id] !== undefined && keyItems[id] !== null) line.appendChild(mark(data[id], keyItems[id]));
      }
      if (it.judge) {
        const jid = it.id;
        const opts = h('div', { class: 'judge' });
        const fixId = 'f' + it.id;
        for (const [v, t] of [['dung', '✓ 对'], ['sai', '✗ 错']]) {
          const b = h('button', { type: 'button', class: 'tog' + (data['j' + jid] === v ? ' on' : ''), disabled: lock || null,
            onclick: () => { data['j' + jid] = v; ctx.onDraft({ ...data }); [...opts.querySelectorAll('.tog')].forEach(x => x.classList.toggle('on', x === b)); fix.hidden = v !== 'sai'; } }, t);
          opts.appendChild(b);
        }
        const fix = h('input', { class: 'blank zh wide', placeholder: 'Sửa lại câu…', disabled: lock || null });
        fix.value = data[fixId] || ''; fix.hidden = data['j' + jid] !== 'sai';
        fix.addEventListener('input', () => { data[fixId] = fix.value; ctx.onDraft({ ...data }); });
        line.append(opts, fix);
        if (keyItems && keyItems[it.id]) {
          const good = keyItems[it.id].startsWith('✓') ? 'dung' : 'sai';
          line.appendChild(h('span', { class: 'mark ' + (data['j' + jid] === good ? 'ok' : 'bad') }, data['j' + jid] === good ? '✓' : '✗'));
          line.appendChild(h('span', { class: 'ref' }, 'Đáp án: ' + keyItems[it.id]));
        }
      }
      li.appendChild(line); list.appendChild(li);
    }
    root.appendChild(list);
    refreshBank();
    if (a.speak) root.appendChild(h('div', { class: 'speak zh' }, a.speak));
    root.appendChild(statusBar(ctx, true, () => ({ ...data })));
    return root;
  }
  function mark(val, key) {
    if (isOpenKey(key)) return h('span', { class: 'ref' }, 'Tham khảo: ' + key);
    const ok = norm(val) === norm(key);
    return h('span', { class: 'markwrap' }, h('span', { class: 'mark ' + (ok ? 'ok' : 'bad') }, ok ? '✓' : '✗'), ok ? null : h('span', { class: 'ref zh' }, key));
  }

  // Bài khóa: câu hỏi trước → GV mở phần nghe → GV mở ô trả lời → GV hiện văn bản
  function actReading(ctx) {
    const a = ctx.slide.act; const L = ctx.lesson;
    const data = Object.assign({ text: '' }, initial(ctx));
    const lock = locked(ctx);
    const root = h('div', { class: 'act reading' });
    root.appendChild(h('div', { class: 'guide' }, h('b', {}, '读一读，找一找：'), h('ol', {}, a.guide.map(q => h('li', { class: 'zh' }, q)))));
    const au = ctx.slide.els.find(e => e.t === 'audio');
    const step = (n, t, on, body) => h('section', { class: 'step' + (on ? ' on' : '') }, h('div', { class: 'step-h' }, h('span', { class: 'num' }, n), t), body);
    root.appendChild(step(1, 'Nghe bài khóa', ctx.gates.listen,
      ctx.gates.listen && au ? h('audio', { controls: true, preload: 'none', src: `content/${L.id}/${au.src}` }) : h('p', { class: 'muted' }, '⏳ Chờ giáo viên mở phần nghe.')));
    const ta = h('textarea', { class: 'answer zh', rows: 4, placeholder: '我听到……', disabled: lock || null });
    ta.value = data.text || ''; ta.addEventListener('input', () => ctx.onDraft({ text: ta.value }));
    root.appendChild(step(2, 'Trả lời câu hỏi', ctx.gates.answer,
      ctx.gates.answer ? h('div', {}, ta, statusBar(ctx, true, () => ({ text: ta.value.trim() }), { validate: d => d.text ? '' : 'Hãy viết câu trả lời.' }))
        : h('p', { class: 'muted' }, '⏳ Giáo viên sẽ mở ô trả lời sau lượt nghe.')));
    const txt = ctx.key && ctx.key.text;
    root.appendChild(step(3, 'Văn bản bài khóa', !!txt, txt ? replica(L, ctx.slide, txt) : h('p', { class: 'muted' }, '⏳ Văn bản sẽ hiện khi giáo viên bấm "Hiện văn bản".')));
    return root;
  }

  async function renderSlide(ctx) {
    const s = ctx.slide;
    const t = s.act && s.act.type;
    if (t === 'suitcase') return actSuitcase(ctx);
    if (t === 'dialogue') return actDialogue(ctx);
    if (t === 'open') return actOpen(ctx);
    if (t === 'exercise') return actExercise(ctx);
    if (t === 'reading') return actReading(ctx);
    const sl = replica(ctx.lesson, s, ctx.key && ctx.key.reveal);
    const scroller = h('div', { class: 'zoomwrap' }, sl);
    const zb = h('button', { type: 'button', class: 'btn sm zoombtn', onclick: () => {
      const on = scroller.classList.toggle('zoomed'); zb.textContent = on ? '− Thu nhỏ' : '＋ Phóng to'; } }, '＋ Phóng to');
    return h('div', { class: 'act plain' }, scroller, zb);
  }

  /* Bộ nhớ nháp trên thiết bị (không gửi lên máy chủ theo từng phím) */
  const Draft = {
    k: (code, who, mode, sid) => `bg:draft:${code}:${who}:${mode}:${sid}`,
    get(code, who, mode, sid) { try { return JSON.parse(localStorage.getItem(this.k(code, who, mode, sid)) || 'null'); } catch { return null; } },
    set(code, who, mode, sid, v) { try { localStorage.setItem(this.k(code, who, mode, sid), JSON.stringify(v)); } catch { /* đầy bộ nhớ */ } },
    del(code, who, mode, sid) { localStorage.removeItem(this.k(code, who, mode, sid)); }
  };

  // Không dùng service worker: dựa vào bộ nhớ đệm HTTP (ETag/max-age) của nơi lưu trữ tĩnh. Gỡ bản cũ nếu có.
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});

  window.BG = { sb, call, channel, h, debounce, loadLesson, preloadSlide, renderSlide, replica, Draft, norm, isOpenKey, CFG };
})();
