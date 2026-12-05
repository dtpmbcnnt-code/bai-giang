// Làm bài & chấm tự động phiếu bài tập. Dữ liệu: hsk<N>/data/pbt-<số>.json (cấp lấy từ đường dẫn)
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c !== null && c !== undefined) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  };
  const dec = k => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(k), c => c.charCodeAt(0)).reverse()));
  const LET = 'ABCDEF';
  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
  const CAP = (location.pathname.match(/\/(hsk\d)\//) || [, 'hsk2'])[1];
  const CAPN = 'HSK ' + CAP.slice(3);
  // ⟦…⟧ trong dữ liệu = chữ được gạch chân
  const rich = s => String(s).split(/⟦|⟧/).map((t, i) => i % 2 ? h('u', {}, t) : t);

  const so = new URLSearchParams(location.search).get('so');
  const KEY = 'pbt-' + CAP + '-' + so;
  let state = JSON.parse(localStorage.getItem(KEY) || '{"a":{}}');
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const answers = state.a;
  const graders = [];   // các câu chấm tự động
  const showers = [];   // hiện đáp án sau khi nộp

  fetch('data/pbt-' + so + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(render).catch(() => {
    $('#app').append(h('p', {}, 'Không tìm thấy phiếu này. ', h('a', { href: './' }, 'Quay lại danh sách')));
  });

  function render(d) {
    document.title = 'Phiếu bài tập số ' + d.so + ' · ' + CAPN;
    $('#crumb').textContent = CAPN + ' · Phiếu số ' + d.so;
    const app = $('#app');
    app.append(h('div', { class: 'hero' },
      h('div', {}, h('h1', {}, 'Phiếu bài tập số ' + d.so), h('p', { class: 'zh' }, d.topic),
        h('div', { class: 'bubble' }, 'Làm xong tất cả rồi bấm “Nộp bài” ở cuối trang nhé!')),
      h('img', { class: 'hac', src: '../assets/hac.png', alt: '' })));
    const resBox = h('div', { id: 'result' });
    app.append(resBox);
    d.sections.forEach((s, si) => app.append(section(s, si)));
    if (d.notes && d.notes.length) {
      const n = h('section', { class: 'sec', style: 'display:none' }, h('h2', {}, 'Kiến thức trọng tâm'),
        h('div', { class: 'notes', style: 'display:block' }, d.notes.join('\n\n')));
      showers.push(() => n.style.display = '');
      app.append(n);
    }
    const who = JSON.parse(localStorage.getItem('pbt-who') || '{}');
    app.append(h('div', { class: 'sec who' }, h('h2', {}, 'Thông tin của em'),
      h('p', { class: 'vi' }, 'Điền tên và lớp để cô nhận được điểm của em khi em nộp bài.'),
      h('div', { class: 'who-row' },
        h('input', { id: 'w-ten', placeholder: 'Họ và tên', value: who.ten || '', maxlength: 80 }),
        h('input', { id: 'w-lop', placeholder: 'Lớp (ví dụ: ' + CAPN.replace(' ', '') + ' tối T3)', value: who.lop || '', maxlength: 60 }))));
    const bar = h('div', { class: 'submitbar' },
      h('span', { class: 'prog', id: 'prog' }),
      h('button', { class: 'btn primary', id: 'submit', onclick: submit }, 'Nộp bài'),
      h('button', { class: 'btn', id: 'redo', onclick: redo, style: 'display:none' }, 'Làm lại'));
    document.body.append(bar);
    updateProg();
    if (state.done) finish(false);
  }

  function section(s, si) {
    const box = h('section', { class: 'sec' },
      h('h2', {}, '一二三四五六七八九十'[si] + '、', h('span', { class: 'zh' }, s.zh)),
      h('div', { class: 'vi' }, s.vi));
    if (s.intro && s.intro.length) box.append(h('div', { class: 'intro' }, rich(s.intro.join('\n'))));
    if (s.gallery) box.append(h('div', { class: 'gallery' }, s.gallery.map(g => h('figure', {}, h('img', { src: g.img, alt: g.cap, loading: 'lazy' }), h('figcaption', { class: 'zh' }, g.cap)))));
    s.items.forEach((it, ii) => box.append(item(it, si + '.' + ii, s.items.length > 1 ? it.n || ii + 1 : null)));
    if (s.notes && s.notes.length) {
      const n = h('div', { class: 'notes', style: 'display:none' }, s.notes.join('\n'));
      showers.push(() => n.style.display = 'block');
      box.append(n);
    }
    return box;
  }

  function qhead(it, num) {
    const row = h('div', { class: 'qline' });
    if (num) row.append(h('span', { class: 'qn' }, num));
    if (it.q) row.append(h('div', { class: 'qt' }, rich(it.q)));
    return row;
  }
  function pics(list, big) {
    return list && list.length ? h('div', { class: 'pics' + (big ? ' big-pic' : '') }, list.map(src => h('img', { src, alt: 'Hình', loading: 'lazy' }))) : null;
  }

  function item(it, id, num) {
    const box = h('div', { class: 'q' });
    if (it.kind === 'fill') box.append(fillItem(it, id, num));
    else if (it.kind === 'order') box.append(orderItem(it, id));
    else if (it.kind === 'match') box.append(matchItem(it, id));
    else if (it.kind === 'table') box.append(tableItem(it, id));
    else if (it.kind === 'text' && /____/.test(it.q || '')) box.append(...[pics(it.imgs, !num), inlineItem(it, id, num)].filter(Boolean));
    else {
      box.append(...[qhead(it, num), pics(it.imgs, it.kind === 'text' && !num)].filter(Boolean));
      if (it.kind === 'pick' || it.kind === 'pickimg') box.append(pickItem(it, id));
      else box.append(textItem(id, it));
    }
    const refBox = h('div');
    box.append(refBox);
    if (it.kind !== 'table') showers.push(() => refBox.replaceChildren(...[].concat(it.ref).filter(Boolean).map((r, i) => refEl(r, it.kind === 'text'))));
    return box;
  }

  function pickItem(it, id) {
    const keys = dec(it.key);  // có thể nhiều đáp án đúng
    const short = it.letters || it.kind === 'pickimg' || it.options.every(o => o.length <= 6);
    const wrap = h('div', { class: 'opts' + (short ? '' : ' col') });
    const btns = it.options.map((o, i) => {
      const b = h('button', { type: 'button', class: 'opt' + (it.kind === 'pickimg' ? ' img' : ''), onclick: () => {
        if (state.done) return;
        answers[id] = i; save(); btns.forEach((x, j) => x.classList.toggle('sel', j === i)); updateProg();
      } }, it.letters ? h('b', {}, o) : [h('b', {}, LET[i] + '.'), it.kind === 'pickimg' ? h('img', { src: o, alt: 'Hình ' + LET[i] }) : h('span', {}, o)]);
      if (answers[id] === i) b.classList.add('sel');
      return b;
    });
    wrap.append(...btns);
    graders.push({ id, check: () => {
      const ok = keys.includes(answers[id]);
      btns.forEach((b, j) => { b.disabled = true; if (keys.includes(j)) b.classList.add('right'); else if (j === answers[id]) b.classList.add('wrong'); });
      wrap.after(h('span', { class: 'mark ' + (ok ? 'right' : 'wrong') }, ok ? '✓ Đúng' : '✗ Chưa đúng'));
      return [ok ? 1 : 0, 1];
    } });
    return wrap;
  }

  function fillItem(it, id, num) {
    const acc = dec(it.key);
    const parts = it.q.split('{{}}');
    const sels = [];
    const line = h('div', { class: 'qt' });
    parts.forEach((p, i) => {
      line.append(p);
      if (i < parts.length - 1) {
        const bid = id + '.' + i;
        const s = h('select', { class: 'blank', onchange: () => { answers[bid] = s.value; save(); updateProg(); } },
          h('option', { value: '' }, '……'), it.options.map(o => h('option', { value: o }, o)));
        s.value = answers[bid] || '';
        sels.push([s, bid, acc[i] || []]);
        line.append(s);
      }
    });
    sels.forEach(([, bid]) => graders.push({ id: bid, check: () => {
      const [s, , ok] = sels.find(x => x[1] === bid);
      const good = ok.includes(answers[bid]);
      s.disabled = true; s.classList.add(good ? 'right' : 'wrong');
      if (!good && ok.length) s.title = 'Đáp án: ' + ok.join(' / ');
      return [good ? 1 : 0, 1];
    } }));
    const row = h('div', { class: 'qline' });
    if (num) row.append(h('span', { class: 'qn' }, num));
    row.append(line);
    return h('div', {}, row, pics(it.imgs));
  }

  function orderItem(it, id) {
    const alts = dec(it.key);
    const cur = () => (answers[id] || '').split(' ').filter(Boolean);
    const out = h('div', { class: 'order-out' });
    const lab = n => it.lab ? it.lab[n - 1] : CIRC[n - 1];
    const btns = it.sents.map((s, i) => {
      const n = it.lab ? String(i + 1) : String(CIRC.indexOf(s[0]) + 1);
      return h('button', { type: 'button', class: 'opt', 'data-n': n, onclick: () => {
        if (state.done || cur().includes(n)) return;
        answers[id] = cur().concat(n).join(' '); save(); paint(); updateProg();
      } }, it.lab ? [h('b', {}, it.lab[i] + '.'), ' ' + s] : s);
    });
    const paint = () => {
      const c = cur();
      out.textContent = c.length ? c.map(n => lab(n)).join(' → ') : 'Bấm lần lượt từng câu theo thứ tự đúng…';
      btns.forEach(b => b.classList.toggle('used', c.includes(b.dataset.n)));
    };
    const clear = h('button', { type: 'button', class: 'linkbtn', onclick: () => { if (state.done) return; delete answers[id]; save(); paint(); updateProg(); } }, 'Xếp lại từ đầu');
    paint();
    graders.push({ id, check: () => {
      const ok = alts.includes(cur().join(' '));
      out.classList.add(ok ? 'right' : 'wrong'); clear.remove();
      return [ok ? 1 : 0, 1];
    } });
    return h('div', {}, h('div', { class: 'order-list' }, btns), out, clear);
  }

  function matchItem(it, id) {
    const key = dec(it.key);
    const cal = h('div', { class: 'cal' }, it.right.map((src, i) => h('figure', {}, h('img', { src, alt: 'Tờ lịch ' + (i + 1) }), 'Tờ lịch ' + (i + 1))));
    const rows = it.left.map((name, i) => {
      const bid = id + '.' + i;
      const s = h('select', { class: 'blank', onchange: () => { answers[bid] = s.value; save(); updateProg(); } },
        h('option', { value: '' }, '……'), it.right.map((_, j) => h('option', { value: String(j) }, 'Tờ lịch ' + (j + 1))));
      s.value = answers[bid] ?? '';
      graders.push({ id: bid, check: () => {
        const ok = answers[bid] === String(key[i]);
        s.disabled = true; s.classList.add(ok ? 'right' : 'wrong');
        return [ok ? 1 : 0, 1];
      } });
      return h('div', { class: 'match-row' }, h('span', { class: 'qn' }, i + 1), name, ' ↔ ', s);
    });
    return h('div', {}, cal, h('div', { class: 'match' }, rows));
  }

  function textItem(id, it) {
    const lines = Math.min(8, Math.max(2, (it.q || '').split('\n').length));
    const t = h('textarea', { rows: lines, placeholder: 'Viết câu trả lời của em…', oninput: () => { answers[id] = t.value; save(); updateProg(); } });
    t.value = answers[id] || '';
    showers.push(() => t.readOnly = true);
    return t;
  }

  // Chỗ trống ____ trong câu/hội thoại/đoạn văn: điền ngay tại chỗ như trên giấy
  function blankInput(id, k, ph) {
    const v = Array.isArray(answers[id]) ? answers[id] : [];
    const inp = h('input', { class: 'inl', type: 'text', placeholder: ph || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    inp.value = v[k] || '';
    const fit = () => { inp.style.width = Math.max(5, [...inp.value].length * 1.15 + 1.5) + 'em'; };
    inp.addEventListener('input', () => {
      const a = Array.isArray(answers[id]) ? answers[id] : []; a[k] = inp.value; answers[id] = a; save(); updateProg(); fit();
    });
    fit();
    showers.push(() => { inp.readOnly = true; });
    return inp;
  }
  function inlineItem(it, id, num) {
    let k = 0;
    const body = h('div', { class: 'qt inl-text' });
    String(it.q).split('____').forEach((part, i) => {
      if (i) body.append(blankInput(id, k++));
      body.append(...rich(part.replace(/^ /, '').replace(/ $/, '')));
    });
    const row = h('div', { class: 'qline inl-unit' });
    if (num) row.append(h('span', { class: 'qn' }, num));
    row.append(body);
    return row;
  }
  // Bảng như bản Word (phiếu 21 bài 四): dòng mẫu điền sẵn, các dòng khác có ô điền ở cột cuối
  function tableItem(it, id) {
    if (it.grid) return gridTable(it, id);
    const refs = [].concat(it.ref).filter(Boolean);
    let k = 0;
    const tb = h('table', { class: 'ptable' }, h('tr', {}, it.head.map(c => h('th', {}, c))),
      it.rows.map(r => {
        const last = r[r.length - 1];
        const cells = r.slice(0, -1).map(c => h('td', {}, c.split('\n').flatMap((x, i) => i ? [h('br'), x] : [x])));
        if (last) return h('tr', { class: 'sample' }, cells, h('td', {}, last));
        const ref = refs[k];
        const td = h('td', { class: 'inl-unit' }, blankInput(id, k++, 'Viết câu…'));
        if (ref) showers.push(() => td.append(refEl(ref, true)));
        return h('tr', {}, cells, td);
      }));
    return h('div', { class: 'ptable-wrap' }, tb);
  }

  // Bảng HSK1: mọi ô trống là ô điền; sau khi nộp, đáp án hiện ở dòng ngay dưới (hoặc dưới bảng)
  function gridTable(it, id) {
    const refs = [].concat(it.ref).filter(Boolean);
    const perRow = refs.length === it.rows.length;
    let k = 0;
    const tb = h('table', { class: 'ptable gtab' }, h('tr', {}, it.head.map(c => h('th', {}, c))));
    it.rows.forEach((r, ri) => {
      const tr = h('tr', {}, r.map(c => c ? h('td', {}, c.split('\n').flatMap((x, i) => i ? [h('br'), x] : [x]))
        : h('td', { class: 'inl-unit' }, blankInput(id, k++))));
      tb.append(tr);
      if (perRow) {
        const ans = h('tr', { class: 'ansrow', style: 'display:none' }, h('td', { colspan: r.length }, refEl(refs[ri], true)));
        showers.push(() => ans.style.display = '');
        tb.append(ans);
      }
    });
    const wrap = h('div', {}, it.q ? h('div', { class: 'intro' }, rich(it.q)) : null, h('div', { class: 'ptable-wrap' }, tb));
    if (!perRow) { const box = h('div'); showers.push(() => box.replaceChildren(...refs.map(r => refEl(r, true)))); wrap.append(box); }
    return wrap;
  }

  function refEl(r, isText) {
    if (!r || !r.ans) return null;
    const box = h('div', { class: 'ref' },
      h('div', { class: 'lab' }, isText ? 'Đáp án tham khảo' : 'Đáp án'),
      h('div', { class: 'ans' }, rich(r.ans.replace(/[【】]/g, ''))));
    if (r.pinyin) box.append(h('div', { class: 'py' }, r.pinyin));
    if (r.nghia) box.append(h('div', { class: 'ng' }, r.nghia));
    if (r.giai) box.append(h('details', {}, h('summary', {}, 'Giải thích'), r.giai));
    return box;
  }

  function counts() {
    const ids = [...document.querySelectorAll('textarea, input.inl')].length + graders.length;  // mỗi ô trống tính một
    const filled = Object.values(answers).map(v => Array.isArray(v) ? v.filter(x => x && x.trim()).length : (v !== '' && v != null ? 1 : 0)).reduce((a, b) => a + b, 0);
    return [Math.min(filled, ids), ids];
  }
  function updateProg() {
    const [f, t] = counts();
    $('#prog').textContent = state.done ? 'Đã nộp' : `Đã làm ${f}/${t}`;
  }

  function submit() {
    const [f, t] = counts();
    const ten = $('#w-ten').value.trim(), lop = $('#w-lop').value.trim();
    if (!ten) { alert('Em điền họ tên ở ô “Thông tin của em” rồi nộp lại nhé.'); $('#w-ten').focus(); return; }
    localStorage.setItem('pbt-who', JSON.stringify({ ten, lop }));
    if (f < t && !confirm(`Em còn ${t - f} chỗ chưa làm. Vẫn nộp bài chứ?`)) return;
    state.done = true; state.who = { ten, lop }; save();
    finish(true);
  }

  async function send(got, all) {
    const st = $('#sendst');
    const C = window.BG_CONFIG;
    if (!C) { st.textContent = ''; return; }
    st.textContent = 'Đang gửi điểm cho cô…';
    try {
      const r = await fetch(C.supabaseUrl + '/rest/v1/rpc/pbt_nop', {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey },
        body: JSON.stringify({ p_cap: CAP, p_so: +so, p_ten: state.who.ten, p_lop: state.who.lop, p_diem: got, p_tong: all, p_bai: answers })
      });
      if (!r.ok) throw new Error(r.status);
      state.sent = true; save();
      st.textContent = '✓ Đã gửi điểm cho cô.';
    } catch (e) {
      st.replaceChildren('Chưa gửi được điểm (mạng có vấn đề). ', h('button', { class: 'linkbtn', onclick: () => send(got, all) }, 'Gửi lại'));
    }
  }

  function finish(scroll) {
    let got = 0, all = 0;
    graders.forEach(g => { const [a, b] = g.check(); got += a; all += b; });
    showers.forEach(f => f());
    const pct = all ? got / all : 1;
    const msg = !all ? 'Phiếu này toàn tự luận: em so bài với đáp án tham khảo bên dưới nhé.' : pct === 1 ? 'Xuất sắc! Em làm đúng hết phần trắc nghiệm.' : pct >= .8 ? 'Giỏi lắm! Xem lại vài câu sai nhé.' : pct >= .5 ? 'Khá rồi! Đọc kỹ phần giải thích để nhớ lâu hơn.' : 'Cố lên! Xem đáp án và giải thích rồi làm lại nhé.';
    $('#result').replaceChildren(h('div', { class: 'result' },
      h('img', { class: 'hac', src: '../assets/hac.png', alt: '' }),
      h('div', {}, h('div', { class: 'score' }, `${got}/${all}`),
        h('p', {}, 'Phần trắc nghiệm đúng ' + got + ' trên ' + all + ' câu. ' + msg),
        h('p', { class: 'muted', style: 'font-size:.9em' }, 'Phần tự luận: so bài của em với đáp án tham khảo bên dưới từng câu.'),
        h('p', { class: 'sendst', id: 'sendst' }, state.sent ? '✓ Đã gửi điểm cho cô.' : ''))));
    if (state.who && !state.sent) send(got, all);
    document.querySelectorAll('.who input').forEach(i => { i.disabled = true; });
    $('#submit').style.display = 'none';
    $('#redo').style.display = '';
    updateProg();
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function redo() {
    if (!confirm('Xóa hết bài đã làm của phiếu này để làm lại?')) return;
    localStorage.removeItem(KEY);
    location.reload();
  }
})();
