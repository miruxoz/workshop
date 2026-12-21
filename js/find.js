/* =========================================================
   🔍 전체 찾기 (홈 · 책장 아래)
   · 서랍(wb.drawer) · 보관함(제목 = vault.index / 본문 = 버튼 누르면 불러와서) · 북마크(fav.list) · 스크랩(scrap.items)
   · 홈 화면은 폰용·PC용 칸이 둘 다 있어서, 같은 칸을 여러 개 그려도 서로 맞춰져요
   · 누르면: 서랍 → 작업대에서 그 글 열기 / 보관함 → 글 보기 / 북마크·스크랩 → 바로 복사
   ========================================================= */
const Find = (() => {
  const SRC = [['all', '전부'], ['dr', '서랍'], ['vt', '보관함'], ['fv', '북마크'], ['sc', '스크랩']];
  const ICON = { dr: '🛠', vt: '🗂', fv: '🔖', sc: '📎' };
  const NAME = { dr: '서랍', vt: '보관함', fv: '북마크', sc: '스크랩' };
  const MORE = 4;   // 묶음마다 처음에 보일 개수
  let q = '', src = 'all', open = {}, timer = null;
  const vtBody = new Map();   // 보관함 본문 (이 페이지 열려 있는 동안만 기억)
  let vtLoading = false, vtDone = false;

  const I = e => window.DeskIcons ? DeskIcons.of(e) : e;
  const norm = s => String(s || '').toLowerCase();
  const all = s => document.querySelectorAll(s);

  /* ---------- 찾을 거리 모으기 ---------- */
  function pool() {
    const out = [];
    const dr = store.json('wb.drawer', []) || [];
    const circ = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
    const drIds = new Set();
    dr.forEach(it => {
      drIds.add(it.id);
      const t = (it.base || '').trim(), title = t ? (dr.filter(x => x.base === it.base && x.type === it.type && x.cat === it.cat).length > 1 ? `${t} ${circ[(it.no || 1) - 1] || ''}` : t) : '제목 없음';
      out.push({ s: 'dr', id: it.id, title, text: it.text || '', meta: [it.storyDate, `${(it.text || '').length}자`].filter(Boolean).join(' · ') });
    });
    const vi = (store.json('vault.index', { posts: [] }) || {}).posts || [];
    vi.forEach(p => out.push({ s: 'vt', id: p.id, title: p.title || '제목 없음', text: vtBody.get(p.id) || '', meta: [p.storyDate, p.savedAt ? fmt.date(p.savedAt) + ' 저장' : ''].filter(Boolean).join(' · '), inDr: drIds.has(p.id) }));
    const fv = (store.json('fav.list', null) || {}).items || [];
    fv.forEach(f => out.push({ s: 'fv', id: f.id, title: [f.title, (f.who || []).join('·')].filter(Boolean).join(' · ') || '북마크', text: [f.body, f.memo].filter(Boolean).join('\n'), copy: f.body, meta: f.date || '' }));
    const sc = store.json('scrap.items', []) || [];
    sc.forEach(x => out.push({ s: 'sc', id: x.id, title: x.name || '이름 없음', text: x.text || '', copy: x.text, meta: x.cat || '' }));
    return out;
  }

  // 찾은 곳 앞뒤 조금만 잘라서 보여 주기
  function snip(text, k) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    const i = norm(t).indexOf(k);
    if (i < 0) return '';
    const a = Math.max(0, i - 28), b = Math.min(t.length, i + k.length + 46);
    return (a ? '…' : '') + esc(t.slice(a, i)) + '<mark>' + esc(t.slice(i, i + k.length)) + '</mark>' + esc(t.slice(i + k.length, b)) + (b < t.length ? '…' : '');
  }
  const hl = (s, k) => { const i = norm(s).indexOf(k); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + k.length)) + '</mark>' + esc(s.slice(i + k.length)); };

  /* ---------- 그리기 ---------- */
  function box() {
    return `<div class="hm-find"><div class="hm-lb hm-pp">찾기 <em>search</em></div><div class="hm-cd hm-fd hm-pp">
      <label class="hm-fd-in"><i>${I('🔍')}</i><input type="search" class="hm-fd-q" placeholder="서랍 · 보관함 · 북마크 · 스크랩에서 찾기" value="${esc(q)}" autocomplete="off" enterkeyhint="search"><button class="hm-fd-x" title="지우기" ${q ? '' : 'hidden'}>✕</button></label>
      <div class="hm-fd-src">${SRC.map(([k, n]) => `<button data-fsrc="${k}" class="${k === src ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="hm-fd-res"></div></div></div>`;
  }
  function results() {
    const k = norm(q.trim());
    if (!k) return '';
    const hits = pool().filter(x => (src === 'all' || x.s === src) && (norm(x.title).includes(k) || norm(x.text).includes(k)));
    const groups = ['dr', 'vt', 'fv', 'sc'].filter(s => src === 'all' || s === src);
    let html = '';
    groups.forEach(s => {
      const g = hits.filter(x => x.s === s);
      const vtBtn = s === 'vt' && !vtDone && typeof Vault !== 'undefined' && Vault.configured()
        ? `<button class="hm-fd-vt" data-fvt="1" ${vtLoading ? 'disabled' : ''}>${vtLoading ? '⏳ 불러오는 중…' : '본문까지 찾기'}</button>` : '';
      if (!g.length && !vtBtn) return;
      const shown = open[s] ? g : g.slice(0, MORE);
      html += `<div class="hm-fd-g"><div class="hm-fd-gh"><i>${I(ICON[s])}</i>${NAME[s]} <small>${g.length}</small>${vtBtn}</div>` +
        shown.map(x => `<button class="hm-fd-it" data-fs="${s}" data-fid="${esc(x.id)}"><b>${hl(x.title, k)}</b>${snip(x.text, k) ? `<span>${snip(x.text, k)}</span>` : ''}<small>${esc(x.meta)}${x.copy != null ? ' · 누르면 복사' : ''}</small></button>`).join('') +
        (g.length > shown.length ? `<button class="hm-fd-more" data-fmore="${s}">＋ ${g.length - shown.length}개 더 보기</button>` : '') + '</div>';
    });
    return html || '<p class="hm-fd-none">찾는 글이 없어요 (｡•́︿•̀｡)</p>';
  }
  function paint() {
    const r = results();
    all('.hm-fd-res').forEach(el => { el.innerHTML = r; el.hidden = !r; });
    all('.hm-fd-x').forEach(b => b.hidden = !q);
    all('.hm-fd-src button').forEach(b => b.classList.toggle('on', b.dataset.fsrc === src));
  }

  /* ---------- 보관함 본문 불러오기 ---------- */
  async function loadVault() {
    if (vtLoading || typeof Vault === 'undefined' || !Vault.configured()) return;
    vtLoading = true; paint();
    try {
      const idx = await Vault.loadIndex();
      const dr = new Map((store.json('wb.drawer', []) || []).map(x => [x.id, x.text]));
      const todo = (idx.posts || []).filter(p => !vtBody.has(p.id));
      todo.forEach(p => { if (dr.has(p.id)) vtBody.set(p.id, dr.get(p.id)); });
      const rest = todo.filter(p => !vtBody.has(p.id));
      let n = 0;
      const worker = async () => { while (rest.length) { const p = rest.shift(); try { const d = await Vault.getPost(p.id); vtBody.set(p.id, (d && d.text) || ''); } catch (e) {} if (++n % 6 === 0) toast(`🗂 보관함 글 읽는 중… ${n}/${n + rest.length}`); } };
      await Promise.all([worker(), worker(), worker(), worker()]);
      vtDone = true;
    } catch (e) { toast('⚠️ 보관함을 못 읽었어요: ' + e.message); }
    vtLoading = false; paint();
  }

  /* ---------- 누르기 ---------- */
  document.addEventListener('input', e => {
    if (!e.target.classList.contains('hm-fd-q')) return;
    q = e.target.value; open = {};
    all('.hm-fd-q').forEach(i => i !== e.target && (i.value = q));
    clearTimeout(timer); timer = setTimeout(paint, 180);
  });
  document.addEventListener('keydown', e => { if (e.target.classList && e.target.classList.contains('hm-fd-q') && e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); paint(); e.target.blur(); } });
  document.addEventListener('click', async e => {
    const t = e.target;
    if (t.closest('.hm-fd-x')) { q = ''; open = {}; all('.hm-fd-q').forEach(i => i.value = ''); return paint(); }
    const s = t.closest('[data-fsrc]'); if (s) { src = s.dataset.fsrc; open = {}; return paint(); }
    const m = t.closest('[data-fmore]'); if (m) { open[m.dataset.fmore] = true; return paint(); }
    if (t.closest('[data-fvt]')) return loadVault();
    const it = t.closest('.hm-fd-it'); if (!it) return;
    const id = it.dataset.fid, k = it.dataset.fs;
    if (k === 'dr') { store.set('wb.pick', id); location.href = 'workbench.html#read'; }
    else if (k === 'vt') location.href = 'view.html?id=' + encodeURIComponent(id);
    else {
      const x = pool().find(y => y.s === k && y.id === id);
      if (x) toast(await copyText(x.copy || '') ? `📋 「${x.title}」 복사했어요!` : '⚠️ 복사 실패');
    }
  });

  return { box, paint };
})();
