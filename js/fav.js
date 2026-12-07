/* =========================================================
   ⭐ 즐겨찾기 (좋아하는 대사·지문 모아두기)
   ---------------------------------------------------------
   · 서랍이랑 따로 저장돼요 → 서랍을 비워도 안 없어져요
   · 원본: 비공개 보관함 저장소의 favs.json  (+ 이 브라우저 'fav.list' 에 임시 보관)
   · 블로그용: 작업대 저장소 kyonya/kyonya-fav.js  ← 🌐 블로그에 보이기 켠 것만 내보내요
   · 바꾸면 2초 뒤 자동으로 깃허브에 저장
   · 다른 페이지에서 쓰는 법
       Fav.attach(글 칸, () => ({ title, date }))   → 드래그하면 ⭐ 담기 버튼이 떠요
       Fav.dialog({ body, title, date })            → 담기 창 바로 열기
   ========================================================= */
const Fav = (() => {
  const KEY = 'fav.list', FILE = 'favs.json', PUB = 'kyonya/kyonya-fav.js';
  const WHO = ['쿄헤이', '세이', '료', '이쿠토', '레이', '타케루'];   // 버튼으로 둘 인물 (쿄헤이는 늘 맨 앞)
  const MOOD = ['💗 설렘', '😂 웃김', '🥺 찡', '😳 당황', '🔥 멋짐', '🌙 잔잔', '😈 짓궂음', '🍰 달달'];

  /* ---------- 데이터 ---------- */
  // { items:[{ id, body, title, date, url, who:[], mood:[], memo, pub, at, up }], del:{ id: 지운 시각 }, dirty, pubSig }
  let D = store.json(KEY, null) || { items: [], del: {}, dirty: false, pubSig: '' };
  D.items = D.items || []; D.del = D.del || {};
  const save = () => store.setJson(KEY, D);
  const fire = () => window.dispatchEvent(new Event('fav-changed'));
  const uid = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const sortWho = w => [...new Set(w)].sort((a, b) => (WHO.indexOf(a) < 0 ? 99 : WHO.indexOf(a)) - (WHO.indexOf(b) < 0 ? 99 : WHO.indexOf(b)));
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();

  function all() { return D.items; }
  function get(id) { return D.items.find(x => x.id === id); }
  function has(body) { const b = norm(body); return D.items.some(x => norm(x.body) === b); }
  function add(o) {
    const it = { id: uid(), body: (o.body || '').trim(), title: o.title || '', date: o.date || '', url: o.url || '', who: sortWho(o.who || []), mood: o.mood || [], memo: o.memo || '', pub: o.pub !== false, at: Date.now(), up: Date.now() };
    D.items.unshift(it); changed(); return it;
  }
  function update(id, patch) { const it = get(id); if (!it) return; Object.assign(it, patch, { up: Date.now() }); if (patch.who) it.who = sortWho(patch.who); changed(); return it; }
  function remove(id) { D.items = D.items.filter(x => x.id !== id); D.del[id] = Date.now(); changed(); }

  /* ---------- 깃허브 저장 (2초 모아서) ---------- */
  let timer = null, busy = false, again = false, state = '';
  function changed() { D.dirty = true; save(); fire(); clearTimeout(timer); timer = setTimeout(sync, 2000); }
  const setState = s => { state = s; window.dispatchEvent(new CustomEvent('fav-state', { detail: s })); };

  function merge(remote) {
    remote = remote || { items: [], del: {} };
    const del = Object.assign({}, remote.del || {}, D.del), map = {};
    (remote.items || []).concat(D.items).forEach(x => { if (!map[x.id] || (x.up || 0) > (map[x.id].up || 0)) map[x.id] = x; });
    const items = Object.values(map).filter(x => !(del[x.id] && del[x.id] >= (x.up || 0))).sort((a, b) => b.at - a.at);
    return { items, del };
  }

  async function sync() {
    if (typeof Vault === 'undefined' || !Vault.configured()) { setState('local'); return false; }
    if (busy) { again = true; return; }
    busy = true; setState('saving');
    try {
      const next = await Vault.update(FILE, cur => merge(cur), D.dirty ? `⭐ 즐겨찾기 ${D.items.length}개` : '⭐ sync', { items: [], del: {} });
      D.items = next.items; D.del = next.del; D.dirty = false; save(); fire();
      await exportPub();
      setState('ok');
    } catch (e) { console.warn(e); setState('err:' + e.message); }
    busy = false;
    if (again) { again = false; sync(); }
  }
  // 깃허브에서 새로 받기만 (페이지 열 때)
  async function pull() {
    if (typeof Vault === 'undefined' || !Vault.configured()) { setState('local'); return; }
    setState('loading');
    try {
      const r = await Vault.getJson(FILE);
      const m = merge(r && r.data); D.items = m.items; D.del = m.del; save(); fire();
      if (D.dirty || !r) await sync(); else setState('ok');
    } catch (e) { setState('err:' + e.message); }
  }

  /* ---------- 블로그용 공개 파일 (🌐 켠 것만) ---------- */
  const pubList = () => D.items.filter(x => x.pub !== false).map(x => ({ id: x.id, b: x.body, t: x.title, d: x.date, u: x.url, w: x.who, m: x.mood, c: x.memo }));
  const pubText = () => '/* ⭐ 즐겨찾기 공개 파일 — 작업대 「⭐ 즐겨찾기」가 자동으로 새로 써요 (직접 안 고쳐도 돼요) · 🌐 블로그에 보이기 켠 것만 들어가요 */\n' +
    'window.KY = window.KY || {};\nKY.FAVS = ' + JSON.stringify(pubList()) + ';\n';
  const enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  async function pubApi(opts = {}) {
    const cfg = store.json('vault.cfg', null) || {}, tok = cfg.token;
    const t = (typeof Repo !== 'undefined' && Repo.info()) || (cfg.owner ? { owner: cfg.owner, repo: 'workshop' } : null);
    if (!tok || !t) throw new Error('작업대 저장소를 못 찾았어요');
    return fetch(`https://api.github.com/repos/${t.owner}/${t.repo}/contents/${PUB}`, { ...opts,
      headers: { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  }
  async function exportPub(force) {
    const txt = pubText(), sig = String(txt.length) + ':' + [...txt].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
    if (!force && sig === D.pubSig) return;
    const got = await pubApi(); let sha;
    if (got.ok) sha = (await got.json()).sha; else if (got.status !== 404) throw new Error(`공개 파일을 못 읽었어요 (${got.status}) · 토큰에 작업대 저장소 권한이 있는지 확인`);
    const put = await pubApi({ method: 'PUT', body: JSON.stringify({ message: `⭐ 즐겨찾기 공개 ${pubList().length}개`, content: enc(txt), ...(sha ? { sha } : {}) }) });
    if (!put.ok) throw new Error(`공개 파일 저장 실패 (${put.status})`);
    D.pubSig = sig; save();
  }

  /* ---------- 글자 정리 · 누가 말했는지 찾기 ---------- */
  function clean(t) {
    return String(t || '').replace(/ /g, ' ').split(/\r?\n/).map(l => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function guessWho(t) {
    const out = [];
    WHO.forEach(n => { if (new RegExp('(^|\\n)\\s*' + n + '\\s*[｜|:：]', '').test(t)) out.push(n); });
    return out;
  }

  /* ---------- 📥 서랍 글에 ⭐ 표시해 둔 곳 → 즐겨찾기로 (이어진 칸끼리 하나) ---------- */
  function drawerParts(it) {
    if (!it || !it.edited || !/\bfav\b/.test(it.edited)) return [];
    const d = document.createElement('div'); d.innerHTML = it.edited;
    d.querySelectorAll('style, script, .hl-popup, .memo-x').forEach(x => x.remove());
    const root = d.querySelector('.cl-log') || d, groups = []; let g = null;
    [...root.children].forEach(b => { if (b.classList.contains('fav')) { if (!g) groups.push(g = []); g.push(b); } else g = null; });
    const txt = el => { el.querySelectorAll('br').forEach(br => br.replaceWith('\n')); el.querySelectorAll('p, div, li, tr, h1, h2, h3, h4').forEach(x => x.append('\n')); return el.textContent; };
    return groups.map(bs => clean(bs.map(txt).join('\n'))).filter(Boolean);
  }
  const drawerTitle = it => (it.base || '').trim() + (it.no > 1 ? ' ' + '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'[it.no - 1] : '');
  // 아직 안 담은 것만 세기 / 담기
  function fromDrawer(items, dry) {
    let n = 0;
    (items || []).forEach(it => drawerParts(it).forEach(body => {
      if (has(body)) return; n++;
      if (!dry) D.items.unshift({ id: uid(), body, title: drawerTitle(it), date: it.storyDate || '', url: '', who: sortWho(guessWho(body)), mood: [], memo: '', pub: true, at: Date.now(), up: Date.now() });
    }));
    if (n && !dry) changed();
    return n;
  }

  /* ---------- 💌 담기 창 ---------- */
  injectCss();
  function chipRow(name, list, on, extra) {
    return `<div class="fv-chips" data-g="${name}">${list.map(v => `<button type="button" class="fv-chip${on.includes(v) ? ' on' : ''}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}${extra || ''}</div>`;
  }
  async function dialog(o = {}, editId) {
    const it = editId ? get(editId) : null;
    const v = it || { body: clean(o.body), title: o.title || '', date: o.date || '', url: o.url || '', who: o.who || guessWho(o.body || ''), mood: [], memo: '', pub: o.pub !== false };
    const extraWho = (v.who || []).filter(w => !WHO.includes(w)), extraMood = (v.mood || []).filter(m => !MOOD.includes(m));
    const html = `<div class="fv-dlg">
      <label class="md-field"><span>📝 담을 글 <small>대사·지문 섞여도 OK · 고쳐도 돼요</small></span><textarea class="tx" name="body" rows="7">${esc(v.body)}</textarea></label>
      <div class="fv-two">
        <label class="md-field"><span>📖 어느 로그</span><input class="tx" name="title" value="${esc(v.title)}" placeholder="로그 제목 (블로그 글 제목이랑 같게)"></label>
        <label class="md-field fv-d"><span>📅 이야기 날짜</span><input class="tx" name="date" value="${esc(v.date)}" placeholder="2014.02.14"></label>
      </div>
      <div class="md-field"><span>🙋 누가</span>${chipRow('who', WHO.concat(extraWho), v.who || [], '<input class="tx fv-add" data-add="who" placeholder="＋ 모브 이름 엔터">')}</div>
      <div class="md-field"><span>🫧 분위기</span>${chipRow('mood', MOOD.concat(extraMood), v.mood || [], '<input class="tx fv-add" data-add="mood" placeholder="＋ 직접 쓰고 엔터">')}</div>
      <label class="md-field"><span>💬 내 코멘트 <small>(선택)</small></span><input class="tx" name="memo" value="${esc(v.memo)}" placeholder="여기서 웃겨 죽는 줄…"></label>
      <details class="fv-more"${v.url ? ' open' : ''}><summary>🔗 링크 직접 넣기 <small>(비우면 블로그에서 같은 제목 글을 찾아가요)</small></summary>
        <input class="tx" name="url" value="${esc(v.url)}" placeholder="https://anonekyohei.tistory.com/123"></details>
      <label class="fv-pub"><input type="checkbox" class="fv-pubck" ${v.pub !== false ? 'checked' : ''}> 🌐 블로그에 보이기 <small>(끄면 작업대에서만 보여요 · 보호글 장면은 꺼 두세요)</small></label>
      <input type="hidden" name="who" value="${esc((v.who || []).join(','))}"><input type="hidden" name="mood" value="${esc((v.mood || []).join(','))}"><input type="hidden" name="pub" value="${v.pub !== false ? '1' : ''}">
    </div>`;
    const p = Modal.open({ title: editId ? '⭐ 즐겨찾기 고치기' : '⭐ 즐겨찾기에 담기', html, focus: 'textarea',
      buttons: [{ label: '취소', value: null, cls: 'white' }, { label: editId ? '고치기 ♡' : '⭐ 담기 ♡', value: 'form', cls: 'pink', primary: true }] });
    // 칩 누르기 → 숨은 칸에 적어 두기
    const box = [...document.querySelectorAll('.fv-dlg')].pop(); box.closest('.md-box').classList.add('fv-box');
    const sync = g => { box.querySelector(`input[name="${g}"]`).value = [...box.querySelectorAll(`[data-g="${g}"] .fv-chip.on`)].map(b => b.dataset.v).join(','); };
    box.addEventListener('click', e => { const c = e.target.closest('.fv-chip'); if (!c) return; c.classList.toggle('on'); sync(c.parentElement.dataset.g); });
    box.querySelectorAll('.fv-add').forEach(inp => inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return; e.preventDefault(); e.stopPropagation();
      const t = inp.value.trim(); if (!t) return; const g = inp.dataset.add;
      let c = [...box.querySelectorAll(`[data-g="${g}"] .fv-chip`)].find(b => b.dataset.v === t);
      if (!c) { c = document.createElement('button'); c.type = 'button'; c.className = 'fv-chip'; c.dataset.v = t; c.textContent = t; inp.before(c); }
      c.classList.add('on'); inp.value = ''; sync(g);
    }));
    box.querySelector('.fv-pubck').onchange = e => { box.querySelector('input[name="pub"]').value = e.target.checked ? '1' : ''; };
    const r = await p; if (!r) return null;
    if (!r.body.trim()) { toast('담을 글이 비어 있어요'); return null; }
    const split = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
    const out = { body: clean(r.body), title: r.title.trim(), date: r.date.trim(), url: r.url.trim(), who: split(r.who), mood: split(r.mood), memo: r.memo.trim(), pub: !!r.pub };
    if (!out.who.length) out.who = guessWho(out.body);   // 누가를 비워 두면 「이름｜」 줄에서 찾아 넣기
    if (editId) { update(editId, out); toast('⭐ 고쳤어요'); return get(editId); }
    if (has(out.body) && !await Modal.confirm('똑같은 글이 이미 즐겨찾기에 있어요.<br>한 번 더 담을까요?', { ok: '담을래요' })) return null;
    const it2 = add(out); toast(`⭐ 즐겨찾기에 담았어요! (${D.items.length}개)`); return it2;
  }

  /* ---------- 드래그하면 뜨는 ⭐ 담기 버튼 ---------- */
  let btn = null, pending = null;
  function ensureBtn() {
    if (btn) return btn;
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fv-float'; btn.textContent = '⭐ 담기'; btn.hidden = true;
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.onclick = async () => { const p = pending; hideBtn(); if (!p) return; const it = await dialog({ body: p.text, ...(p.ctx() || {}) }); if (it && p.done) p.done(it, p); };
    document.body.appendChild(btn);
    document.addEventListener('mousedown', e => { if (e.target !== btn) setTimeout(() => { const s = window.getSelection(); if (!s || s.isCollapsed) hideBtn(); }, 0); });
    window.addEventListener('scroll', hideBtn, { passive: true });
    return btn;
  }
  function hideBtn() { if (btn) btn.hidden = true; pending = null; }
  // root: 글 칸 (iframe 안의 body 도 OK) · ctx(): { title, date } · opt: { frame, when(), done(it, {range}) }
  function attach(root, ctx, opt = {}) {
    const doc = root.ownerDocument, win = doc.defaultView;
    const check = () => setTimeout(() => {
      if (opt.when && !opt.when()) return;
      const s = win.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return;
      const r = s.getRangeAt(0); if (!root.contains(r.commonAncestorContainer)) return;
      const text = s.toString(); if (!text.trim()) return;
      const rect = r.getBoundingClientRect(), off = opt.frame ? opt.frame.getBoundingClientRect() : { left: 0, top: 0 };
      const b = ensureBtn(); pending = { text, ctx, done: opt.done, range: r.cloneRange() };
      b.hidden = false;
      b.style.left = Math.min(window.innerWidth - 90, Math.max(6, off.left + rect.right - 30)) + 'px';
      b.style.top = Math.min(window.innerHeight - 40, Math.max(6, off.top + rect.bottom + 8)) + 'px';
    }, 10);
    root.addEventListener('mouseup', check);
    root.addEventListener('touchend', check);
    if (opt.frame) { doc.addEventListener('mousedown', () => setTimeout(() => { if (win.getSelection().isCollapsed) hideBtn(); }, 0)); win.addEventListener('scroll', hideBtn, { passive: true }); }
  }

  function injectCss() {
    if (document.getElementById('fvCss')) return;
    const st = document.createElement('style'); st.id = 'fvCss';
    st.textContent = `
      .fv-float{position:fixed;z-index:9000;padding:5px 12px;font:12px Mona12,sans-serif;color:#7a5a00;background:#fffbe0;border:1px solid #e8c34a;border-radius:14px;box-shadow:2px 2px 0 #f6e7a8;cursor:pointer}
      .fv-float:hover{background:#fff4b8}.fv-float[hidden]{display:none}
      .fv-box{width:min(600px,94vw)!important;max-width:none!important}
      .fv-dlg{display:flex;flex-direction:column;gap:14px}
      .fv-dlg .md-field{margin:0}.fv-dlg .md-field small{color:#aaa;font-size:10px}
      .fv-dlg textarea{line-height:1.8;min-height:130px}
      .fv-two{display:grid;grid-template-columns:1fr 130px;gap:10px}
      .fv-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:2px}
      .fv-chip{padding:3px 11px;font:12px Mona12,sans-serif;background:#fff;border:1px solid #ddd;border-radius:12px;cursor:pointer;color:#333}
      .fv-chip:hover{border-color:#f2a0bb}.fv-chip.on{background:#fdeef4;border-color:#e07fa3;color:#b4436f}
      .fv-chips .fv-add{width:130px;padding:3px 8px;font-size:11px;border-radius:12px}
      .fv-more summary{font-size:12px;cursor:pointer;color:#666}.fv-more summary small{color:#aaa;font-size:10px}.fv-more input{margin-top:6px;width:100%}
      .fv-pub{font-size:12px;display:flex;align-items:center;gap:6px}.fv-pub small{color:#aaa;font-size:10px}`;
    document.head.appendChild(st);
  }

  return { all, get, add, update, remove, has, dialog, fromDrawer, drawerParts, attach, sync, pull, exportPub, state: () => state, WHO, MOOD, clean, guessWho, pubList };
})();
window.Fav = Fav;   // 다른 파일에서 window.Fav 로 있는지 확인할 수 있게
