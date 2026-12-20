/* =========================================================
   🎀 작업대 — ① 붙여넣기·변환 화면 동작
   · 채팅방 카테고리 고르기 (★ 기본 / ＋ 추가 / ✎ 이름 바꾸기)
   · 붙여넣으면 자동 분류 (관찰일지·OOC → 서랍, 요약본 삭제) + 되돌리기
   · 변환 결과 미리보기 / HTML 복사
   ========================================================= */
const Workbench = (() => {
  const $ = id => document.getElementById(id);
  const input = $('input'), title = $('title'), catSel = $('catSel');

  /* =========================================================
     🏷 채팅방 카테고리
     ========================================================= */
  let currentCat = store.get('wb.cat', '') || Meta.defaultCat();

  function renderCats() {
    const cats = Meta.cats();
    if (!cats.some(c => c.id === currentCat)) currentCat = Meta.defaultCat();
    catSel.innerHTML = cats.map(c => `<option value="${c.id}" ${c.id === currentCat ? 'selected' : ''}>${c.id === Meta.defaultCat() ? '★ ' : ''}${esc(c.name)}</option>`).join('');
    const isDef = currentCat === Meta.defaultCat();
    $('catDefault').textContent = isDef ? '★ 기본' : '☆ 기본으로';
    $('catDefault').disabled = isDef;
    setNow();
  }
  // ⚙ 접힌 줄에 지금 고른 채팅방 · 상태창
  function setNow() {
    const el = $('wbSetNow'); if (!el) return;
    const t = typeof Templates !== 'undefined' && Templates.current();
    el.innerHTML = `🏷 ${esc(Meta.catName(currentCat))} <small>·</small> 🎨 ${esc(t ? t.name : '기본 디자인')}`;
  }
  catSel.onchange = () => { currentCat = catSel.value; store.set('wb.cat', currentCat); renderCats(); };

  $('catAdd').onclick = async () => {
    const r = await Modal.prompt('＋ 새 채팅방 카테고리', [{ name: 'name', label: '이름', placeholder: '예: 블루윙스' }], { ok: '추가 ♡' });
    if (!r || !r.name.trim()) return;
    currentCat = Meta.addCat(r.name.trim()); store.set('wb.cat', currentCat);
    renderCats(); toast('🏷 카테고리를 추가했어요');
  };
  $('catRename').onclick = async () => {
    const r = await Modal.prompt('✎ 채팅방 이름 바꾸기', [{ name: 'name', label: '새 이름', value: Meta.catName(currentCat) }]);
    if (!r || !r.name.trim()) return;
    Meta.renameCat(currentCat, r.name.trim()); toast('✎ 이름을 바꿨어요');
  };
  $('catDefault').onclick = async () => {
    if (!await Modal.confirm(`<b>${esc(Meta.catName(currentCat))}</b>을(를)<br>기본 카테고리로 할까요?<br><small>새로 담는 글과 현황 위젯에 쓰여요</small>`)) return;
    Meta.setDefault(currentCat); toast('★ 기본 카테고리로 정했어요');
  };
  $('catDel').onclick = async () => {
    if (Meta.cats().length < 2) return Modal.alert('카테고리가 하나뿐이라 지울 수 없어요');
    const name = Meta.catName(currentCat);
    const n = Drawer.all().filter(x => x.cat === currentCat).length;
    if (!await Modal.confirm(`<b>${esc(name)}</b> 카테고리를 지울까요?` + (n ? `<br><small>서랍 글 ${n}개는 ★ 기본 카테고리로 옮겨져요</small>` : ''), { ok: '지울래요' })) return;
    const old = currentCat;
    Meta.removeCat(old);
    Drawer.moveCat(old, Meta.defaultCat());
    currentCat = Meta.defaultCat(); store.set('wb.cat', currentCat);
    renderCats(); toast('🗑 카테고리를 지웠어요');
  };
  window.addEventListener('meta-changed', renderCats);
  renderCats();

  /* =========================================================
     🎨 상태창 틀 고르기 (templates/ 폴더의 html)
     ========================================================= */
  const tplSel = $('tplSel');
  function renderTpls() {
    const cur = Templates.current();
    tplSel.innerHTML = '<option value="">기본 디자인</option>' +
      Templates.cached().map(t => `<option value="${esc(t.file)}" ${cur && cur.file === t.file ? 'selected' : ''}>${esc(t.name)}</option>`).join('');
  }
  tplSel.onchange = () => { Templates.select(tplSel.value); setNow(); toast('🎨 상태창 디자인을 바꿨어요'); };
  async function reloadTpls(showToast) {
    try { const list = await Templates.refresh(); renderTpls(); setNow(); if (showToast) toast(`🎨 틀 ${list.length}개를 읽었어요`); }
    catch (e) { if (showToast) Modal.alert('🎨 ' + esc(e.message)); }
  }
  $('tplReload').onclick = () => reloadTpls(true);
  renderTpls();
  if (Repo.info()) reloadTpls(false);

  /* =========================================================
     👀 미리보기 (티스토리 스킨 본문과 비슷하게)
     ========================================================= */
  const PREVIEW_HEAD = `
<meta charset="UTF-8">
<style>
  @font-face { font-family: 'MonaTarget'; src: url('https://cdn.jsdelivr.net/gh/MonadABXY/mona-font@main/web/Mona12.woff2') format('woff2');
    unicode-range: U+3040-309F, U+30A0-30FF, U+4E00-9FFF, U+3000-303F, U+FF00-FFEF, U+1F300-1F9FF, U+2600-26FF, U+2700-27BF; }
  @font-face { font-family: "Mona12"; src: url("https://cdn.jsdelivr.net/gh/MonadABXY/mona-font@main/web/Mona12.woff2") format("woff2"); }
  :root { --c--palepink: #fdf7fa; --c-gray: #555; }
  html, body { margin: 0; }
  body { padding: 18px 22px 28px; background: #fff; color: #555; font-family: 'MonaTarget', 'Mona12', sans-serif; font-size: 13px; line-height: 1.8; word-break: keep-all; }
  img { max-width: 100%; }
</style>`;

  // 👀 미리보기 = 팝업 (서랍 ⋯ → 미리보기)
  function show(text, ttl, label) {
    if (!text.trim()) return toast('보여줄 글이 없어요 (｡•́︿•̀｡)');
    const { html } = LogConverter.convert(text, { title: ttl });
    Modal.open({ title: label || '👀 미리보기', html: '<div class="wb-pv"><iframe class="preview-frame" id="wbPv" sandbox="allow-same-origin" title="미리보기"></iframe></div>', buttons: [{ label: '닫기', value: true, cls: 'white' }] });
    setTimeout(() => {
      const box = [...document.querySelectorAll('.md-box')].pop(); if (box) box.classList.add('wide');
      const frame = $('wbPv'); if (!frame) return;
      frame.onload = () => {
        const fit = () => { try { frame.style.height = Math.min(frame.contentDocument.documentElement.scrollHeight, innerHeight * .62) + 'px'; } catch (e) {} };
        fit(); frame.contentDocument.querySelectorAll('img').forEach(img => img.addEventListener('load', fit)); setTimeout(fit, 600);
        if (window.Fav) Fav.attach(frame.contentDocument.body, () => ({ title: (ttl || '').trim(), date: Classifier.headerDate(text) || '' }), { frame });
      };
      frame.srcdoc = `<!DOCTYPE html><html><head>${PREVIEW_HEAD}</head><body>${html}</body></html>`;
    }, 0);
  }

  /* =========================================================
     🔍 자동 분류 (붙여넣을 때)
     ========================================================= */
  let undo = null;   // { input, ids }

  function autoClassify() {
    const r = Classifier.run(input.value);
    if (!r) return false;                       // 경계 표시가 없는 글 (예전 형식) → 그대로 둠
    const before = input.value;
    const name = t => (t.request || '').replace(/[📔\s]+/g, ' ').trim();
    if (r.ch2s && r.ch2s.length) store.setJson('2ch.pending', store.json('2ch.pending', []).concat(r.ch2s.map(x => x.text)));   // 📒 2ch 탭 들어가면 장부에 자동 반영
    const ids = Drawer.addMany([
      ...r.journals.map(j => ({ text: j.text, request: j.request, type: 'journal', storyDate: j.storyDate, base: '관찰일지' + (j.storyDate ? ' ' + j.storyDate : '') })),
      ...(r.exps || []).map(x => ({ text: x.text, request: x.request, type: 'exp', base: '실험 보고서' + (x.title ? ' · ' + x.title.slice(0, 20) : '') })),
      ...(r.paps || []).map(x => ({ text: x.text, request: x.request, type: 'pap', base: '학회 논문' + (x.title ? ' · ' + x.title.slice(0, 20) : '') })),
      ...(r.kims || []).map(x => ({ text: x.text, request: x.request, type: 'kim', base: '기밀 문서' + ((x.text.match(/^\s*제목\s*[:：]\s*(.+)$/m) || [])[1] ? ' · ' + x.text.match(/^\s*제목\s*[:：]\s*(.+)$/m)[1].trim().slice(0, 20) : '') })),
      ...(r.cals || []).map(x => ({ text: x.text, request: x.request, type: 'cal', base: '주간 일정' + ((x.text.match(/주간\s*일정\s*[·:：-]?\s*(.+)$/m) || [])[1] ? ' · ' + x.text.match(/주간\s*일정\s*[·:：-]?\s*(.+)$/m)[1].trim().slice(0, 24) : '') })),
      ...(r.clubs || []).map(x => ({ text: x.text, request: x.request, type: 'club', base: (/^\s*(?:```\s*)?\s*동호회\s*결성/.test(x.text) ? '🎌 결성' : '🎌 활동') + ((x.text.match(/^\s*모임명\s*[:：]\s*(.+)$/m) || [])[1] ? ' · ' + x.text.match(/^\s*모임명\s*[:：]\s*(.+)$/m)[1].trim().slice(0, 20) : '') })),
      ...(r.news || []).map(x => ({ text: x.text, request: x.request, type: 'news', base: '뉴스' + ((x.text.match(/^\s*\[제목\]\s*(.+)$/m) || [])[1] ? ' · ' + x.text.match(/^\s*\[제목\]\s*(.+)$/m)[1].trim().slice(0, 20) : '') })),
      ...(r.ch2s || []).map(x => ({ text: x.text, request: x.request, type: 'ch2', base: '401ch' + ((x.text.match(/^\s*\[스레\]\s*(.+)$/m) || [])[1] ? ' · ' + x.text.match(/^\s*\[스레\]\s*(.+)$/m)[1].trim().slice(0, 20) : '') })),
      ...r.oocs.map(o => ({ text: o.text, request: o.request, type: 'ooc', base: 'OOC' + (name(o) ? ' · ' + name(o).slice(0, 16) : '') }))
    ]);
    input.value = r.main;
    input.dispatchEvent(new Event('wb-changed'));
    undo = { input: before, ids };

    const parts = [`📖 본편 <b>${r.mainCount}</b>개는 여기 남았어요`];
    if (r.journals.length) parts.push(`📓 관찰일지 <b>${r.journals.length}</b>개`);
    if (r.exps && r.exps.length) parts.push(`🧪 실험 보고서 <b>${r.exps.length}</b>개`);
    if (r.paps && r.paps.length) parts.push(`📜 학회 논문 <b>${r.paps.length}</b>개`);
    if (r.kims && r.kims.length) parts.push(`🔒 기밀 문서 <b>${r.kims.length}</b>개`);
    if (r.cals && r.cals.length) parts.push(`📅 주간 일정 <b>${r.cals.length}</b>개`);
    if (r.clubs && r.clubs.length) parts.push(`🎌 동호회 <b>${r.clubs.length}</b>개`);
    if (r.news && r.news.length) parts.push(`📰 뉴스 <b>${r.news.length}</b>개`);
    if (r.ch2s && r.ch2s.length) parts.push(`📺 401ch <b>${r.ch2s.length}</b>개`);
    if (r.oocs.length) parts.push(`💬 OOC <b>${r.oocs.length}</b>개 → 서랍`);
    if (r.removed) parts.push(`🗑 요약본 <b>${r.removed}</b>개 삭제`);
    $('classifyBar').innerHTML = `<span>🔍 자동 분류: ${parts.join(' · ')}</span><button class="btn mini white" id="undoBtn">↩ 되돌리기</button>`;
    $('classifyBar').hidden = false;
    $('undoBtn').onclick = () => {
      if (!undo) return;
      Drawer.removeIds(undo.ids);
      input.value = undo.input; input.dispatchEvent(new Event('wb-changed'));
      undo = null; $('classifyBar').hidden = true;
      toast('↩ 분류 전으로 되돌렸어요');
    };
    { const first = ['journals:journal', 'exps:exp', 'paps:pap', 'kims:kim', 'cals:cal', 'clubs:club', 'news:news', 'ch2s:ch2', 'oocs:ooc'].map(x => x.split(':')).find(([k]) => r[k] && r[k].length); if (first) Drawer.showTab(first[1]); }
    return true;
  }

  input.addEventListener('paste', () => setTimeout(() => autoClassify(), 0));

  /* ---------- 버튼 ---------- */
  $('clearBtn').onclick = async () => {
    if (input.value && !await Modal.confirm('붙여넣은 로그를 지울까요?', { ok: '지울래요' })) return;
    input.value = ''; title.value = '';
    store.remove('wb.input'); store.remove('wb.title');
    $('classifyBar').hidden = true; undo = null;
  };
  /* ---------- 새로고침해도 남아 있게 저장 ---------- */
  input.value = store.get('wb.input');
  title.value = store.get('wb.title');
  let saveTimer;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { store.set('wb.input', input.value); store.set('wb.title', title.value); }, 300); };
  input.addEventListener('input', save);
  title.addEventListener('input', save);
  input.addEventListener('wb-changed', () => store.set('wb.input', input.value));

  /* ---------- 📥 우편함 (크랙에서 북마크로 보낸 로그) ---------- */
  function takeText(text) {
    if (!text) return;
    input.value = (input.value.trim() ? input.value.replace(/\s+$/, '') + '\n\n' : '') + text;
    store.set('wb.input', input.value);
    if (!autoClassify()) toast('📥 우편을 붙여넣기 칸에 넣었어요');
    else toast('📥 우편을 넣고 자동 분류했어요');
  }
  { const t = store.get('wb.inboxTake'); if (t) { store.remove('wb.inboxTake'); setTimeout(() => takeText(t), 300); } }
  async function inboxBanner() {
    const box = $('wbInbox');
    if (!box || typeof Inbox === 'undefined' || !Vault.configured()) return;
    let nw = [];
    try { nw = Inbox.fresh(await Inbox.list()); } catch (e) { return; }
    box.hidden = !nw.length;
    if (!nw.length) return;
    box.innerHTML = `<span>📥 새로 온 로그 <b>${nw.length}</b>통</span><button class="btn mini pink" id="wbInboxTake">가져오기</button><a class="btn mini white" href="inbox.html">우편함 ›</a>`;
    $('wbInboxTake').onclick = async e => {
      e.currentTarget.disabled = true;
      try { takeText(await Inbox.take(nw.map(x => x.id))); box.hidden = true; }
      catch (er) { e.currentTarget.disabled = false; Modal.alert('⚠️ ' + esc(er.message)); }
    };
  }
  inboxBanner();


  return {
    show(text, ttl, label) { show(text, ttl, label); },
    refresh() {},
    currentCat: () => currentCat
  };
})();
