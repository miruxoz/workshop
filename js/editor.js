/* =========================================================
   ✎ 작업대 ②③④ 단계 — 편집 · 미리보기 · 복사
   ---------------------------------------------------------
   · 서랍 글 하나를 골라서 완성 모습 위에서 바로 손봐요
   · 👆 보기 / ✏ 글 고치기 / 🖍 형광펜(3색, 드래그하면 바로) / 🧽 지우개 / 📸 발췌 펜 / 🔖 책갈피
   · 📝 메모 넣기(글에 보이는 노란 메모지) / 🖼 GIF 이모지 넣기
   · 고친 내용은 서랍 글에 자동 저장 (it.edited) → 복사·보관함에 그대로
   ========================================================= */
const Steps = (() => {
  const $ = id => document.getElementById(id);
  const COLORS = ['#fff6fe', '#fcfade', '#eaf3fb'];         // 형광펜 색: 핑크 · 노랑 · 파랑 (발췌하기 excerpt.js 의 HL 도 같이 바꿔요)
  let step = 1, curId = store.get('wb.pick', ''), mode = 'read';
  let color = store.get('ed.color', COLORS[0]);
  if (['#fdf7fa', '#fcd9e8', '#fce6f2', '#ffebf6'].includes(color)) color = COLORS[0];   // 예전 핑크를 고르던 사람도 새 핑크로 (12/21: #fff6fe)

  const cur = () => (curId ? Drawer.get(curId) : null);
  const titleOf = it => Drawer.fullTitle(it) || '제목 없음';

  /* =========================================================
     단계 전환
     ========================================================= */
  function go(n, id) {
    if (id) { curId = id; store.set('wb.pick', id); }
    step = n;
    document.body.classList.remove('wb-s1', 'wb-s2', 'wb-s4', 'wb-s5'); document.body.classList.add('wb-s' + n);
    document.querySelectorAll('#steps .step').forEach(b => b.classList.toggle('on', +b.dataset.step === n));
    [1, 2, 3, 4, 5].forEach(i => { if ($('step' + i)) $('step' + i).hidden = i !== n; });
    $('pickBar').hidden = n === 1 || n === 5;
    renderPick();
    if (n === 2) loadEditor();
    if (n === 4) renderCopy();
    if (n === 5 && typeof Excerpt !== 'undefined') setTimeout(() => Excerpt.quick(), 0);   // 📸 발췌하기 = 스튜디오 바로
    window.scrollTo({ top: $('steps').offsetTop - 8, behavior: 'smooth' });
  }
  document.body.classList.add('wb', 'wb-s' + step);
  $('steps').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) go(+b.dataset.step); });

  function renderPick() {
    const items = Drawer.all();
    if (curId && !items.some(x => x.id === curId)) curId = '';
    $('pickSel').innerHTML = '<option value="">— 서랍에서 고르기 —</option>' + items.map(it =>
      `<option value="${it.id}" ${it.id === curId ? 'selected' : ''}>${Drawer.TYPES[it.type].icon} ${esc(titleOf(it))}${it.edited ? ' ✏' : ''}${it.bookmark != null ? ' 🔖' : ''}${it.done ? ' (올림)' : ''}</option>`).join('');
  }
  $('pickSel').onchange = () => { curId = $('pickSel').value; store.set('wb.pick', curId); go(step); };
  window.addEventListener('drawer-changed', () => { if (step !== 1) renderPick(); });

  /* =========================================================
     ✎ 편집기
     ========================================================= */
  const body = $('edBody');
  let css = '';

  // 페이지에 로그 서식 넣기 (편집 화면에서도 완성 모습으로 보이게)
  const styleEl = document.createElement('style'); document.head.appendChild(styleEl);
  const HL_CSS = `
    .ed-body { --c--palepink: #fdf7fa; --c-gray: #555; }
    .ed-body .hl-comment { padding: 1px 3px; border-radius: 2px; cursor: pointer; position: relative; }
    .ed-body .hl-popup { position: absolute; bottom: calc(100% + 10px); left: 50%; transform: translateX(-50%); background: var(--c--palepink); border: 1px solid #cdcdcd; border-radius: 8px; padding: 6px 10px; font-size: 10px; color: var(--c-gray); box-shadow: 2px 2px 0 rgba(0,0,0,.1); display: none; z-index: 100; font-weight: normal; white-space: pre-wrap; word-break: keep-all; width: max-content; min-width: 120px; max-width: 300px; line-height: 1.5; }
    .ed-body .hl-comment:hover .hl-popup { display: block; }
    .ed-body .cl-bm, .ed-body .cl-bmp { box-shadow: inset 0 -2px 0 #e8a0bb; }   /* cl-bmp = 같은 묶음의 나머지 조각 (01/02) */
    .ed-body .cl-bm::before { content: '📑'; font-size: 10px; margin-right: 2px; }
    .ed-body .fav { position: relative; background: #fffbe0; box-shadow: -8px 0 0 #fffbe0, 8px 0 0 #fffbe0; outline: 1px solid #f2c94c; outline-offset: 4px; }
    .ed-body .fav::before { content: '⭐'; position: absolute; left: -22px; top: 0; font-size: 12px; }
    .ed-body[data-mode="fav"] .cl-log > * { cursor: pointer; }
    .ed-body[data-mode="fav"] .cl-log > *:hover { outline: 1px solid #f2c94c; outline-offset: 3px; }
    @font-face{font-family:KpEmoji;src:local("Apple Color Emoji"),local("Segoe UI Emoji"),local("Noto Color Emoji");unicode-range:U+2600-27BF,U+FE0F,U+200D,U+1F000-1FAFF}
    .cl-ln{max-width:440px;margin:26px auto;padding:0 14px 18px;border:1px solid #dbe5ee;border-radius:18px;background:#e8f0f8;font-family:KpEmoji,Mona12,sans-serif;font-size:12.5px;line-height:1.55;text-align:left;color:#000;overflow:hidden}
    .cl-ln .ln-hd{display:flex;align-items:center;gap:6px;margin:0 -14px 14px;padding:9px 14px;border-bottom:1px solid #dbe5ee;background:#fff;font-size:11.5px}
    .cl-ln .ln-hd:before{content:"";width:15px;height:15px;background:#6d8399;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/%3E%3C/svg%3E") center/contain no-repeat}
    .cl-ln .ln-m{display:flex;align-items:flex-end;gap:5px;margin-top:3px;padding-left:44px;position:relative}
    .cl-ln .ln-m.first{margin-top:18px}
    .cl-ln .ln-hd+.ln-m{margin-top:0}
    .cl-ln .ln-av{position:absolute;left:0;top:0;width:36px;height:36px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:11px;background:#fff;border:1px solid #e3e8ee;overflow:hidden}
    .cl-ln .kp-dav{display:flex;align-items:flex-end;justify-content:center;width:100%;height:100%;background:#c9d3dd;overflow:hidden}
    .cl-ln .kp-dav svg{width:78%;height:78%;margin-bottom:-6%;fill:#fff;stroke:#fff;stroke-width:1.5;stroke-linejoin:round}
    .cl-ln .ln-av img{width:100%;height:100%;object-fit:cover;display:block;margin:0}
    .cl-ln .ln-col{display:flex;flex-direction:column;align-items:flex-start;max-width:80%;min-width:0}
    .cl-ln .ln-nm{font-size:10.5px;color:#333;margin:0 0 3px 2px}
    .cl-ln .ln-b{padding:8px 11px;border-radius:16px;background:#fff;border:1px solid rgba(0,0,0,.05);word-break:break-word;overflow-wrap:anywhere}
    .cl-ln .ln-m.first .ln-b{border-top-left-radius:4px}
    .cl-ln .ln-jp{display:block}
    .cl-ln .ln-ko{display:block;margin-top:6px;padding-top:6px;border-top:1px solid rgba(0,0,0,.1);font-size:11.5px}
    .cl-ln .ln-tm{flex:none;font-size:9.5px;color:#7d8c99;line-height:1.3}
    .cl-ln .ln-m.me{padding-left:0;flex-direction:row-reverse}
    .cl-ln .ln-m.me .ln-col{align-items:flex-end}
    .cl-ln .ln-m.me .ln-b{background:#cfe6fa}
    .cl-ln .ln-m.me.first{margin-top:30px}
    .cl-ln .ln-m.me.first .ln-b{border-top-left-radius:16px;border-top-right-radius:4px}
    .cl-ln .ln-sys{margin:12px auto;max-width:86%;padding:4px 12px;border-radius:99px;background:rgba(70,100,130,.16);color:#3d5368;font-size:10.5px;text-align:center}
    .cl-ln .ln-ph{width:200px;padding:0;overflow:hidden}
    .cl-ln .ln-ph .ln-pi{display:block;height:90px;background:repeating-linear-gradient(45deg,#f1f4f7 0 8px,#e8edf2 8px 16px)}
    .cl-ln .ln-ph .ln-pc{display:block;padding:7px 9px;font-size:11px}`;

  function loadEditor() {
    const it = cur();
    $('edEmpty').hidden = !!it; body.parentElement.hidden = !it; $('edTools').hidden = !it;
    $('edState').textContent = it ? `— ${titleOf(it)}${it.edited ? ' · 고친 적 있음' : ''}` : '';
    if (!it) { body.innerHTML = ''; return; }
    if (it.edited) { body.innerHTML = it.edited; css = it.editedCss != null ? it.editedCss : (window.LOG_CSS || ''); }
    else { const r = LogConverter.renderItem(it, Drawer.fullTitle(it)); body.innerHTML = r.body; css = r.css; }
    styleEl.textContent = css + HL_CSS;
    // 책갈피 표시
    body.querySelectorAll('.bm').forEach(x => x.classList.remove('bm'));
    const blocks = blockList();
    if (it.bookmark != null && blocks[it.bookmark]) blocks[it.bookmark].classList.add('bm');
    setMode(mode);
  }

  // 책갈피를 꽂을 수 있는 덩어리들 (본문 문단·상태창·사진·메모)
  const root = () => body.querySelector('.cl-log') || body;
  const blockList = () => [...root().children];
  const blockOf = node => { let n = node && (node.nodeType === 1 ? node : node.parentElement); while (n && n.parentElement !== root()) n = n.parentElement; return n && n.parentElement === root() ? n : null; };

  let saveTimer;
  function save(now) {
    clearTimeout(saveTimer);
    const doit = () => {
      const it = cur(); if (!it) return;
      // 저장할 땐 복사본에서만 contenteditable 을 빼요 (원본에서 빼면 커서가 사라져요 · 01/01)
      const cp = body.cloneNode(true), cr = cp.querySelector('.cl-log') || cp; cr.removeAttribute('contenteditable');
      it.edited = cp.innerHTML; it.editedCss = css;
      Drawer.quietSave();
      $('edState').textContent = `— ${titleOf(it)} · 저장됨 ♡`;
    };
    if (now) doit(); else saveTimer = setTimeout(doit, 500);
  }

  /* ---------- 모드 ---------- */
  function setMode(m) {
    mode = m;
    document.querySelectorAll('#edTools .ed-mode').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    document.querySelectorAll('#edTools .ed-sub').forEach(s => s.hidden = s.dataset.for !== m);
    body.dataset.mode = m;
    if (root() !== body || body.firstElementChild) {
      if (m === 'type') root().setAttribute('contenteditable', 'true'); else root().removeAttribute('contenteditable');
    }
  }
  document.querySelectorAll('#edTools .ed-mode').forEach(b => b.onclick = () => setMode(b.dataset.mode));

  $('edColors').innerHTML = COLORS.map(c => `<button class="ed-color" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('');
  const paintColors = () => document.querySelectorAll('.ed-color').forEach(b => b.classList.toggle('on', b.dataset.c === color));
  $('edColors').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; color = b.dataset.c; store.set('ed.color', color); paintColors(); };
  paintColors();

  /* ---------- 선택 영역 감싸기 (형광펜·발췌) ---------- */
  const isHL = el => el && el.tagName === 'SPAN' && (el.classList.contains('hl-comment') || /background-color/i.test(el.getAttribute('style') || '')) && !el.classList.contains('xp');
  const unwrap = el => { el.querySelectorAll(':scope > .hl-popup').forEach(p => p.remove()); el.replaceWith(...el.childNodes); };

  function selRange() {
    const sel = window.getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return null;
    const r = sel.getRangeAt(0);
    return body.contains(r.commonAncestorContainer) ? r : null;
  }
  function textNodes(range) {
    const rootNode = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;
    const w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
      acceptNode: n => range.intersectsNode(n) && n.nodeValue.trim() && !n.parentElement.closest('.hl-popup') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const out = []; while (w.nextNode()) out.push(w.currentNode); return out;
  }
  function wrap(range, make) {
    const nodes = textNodes(range);
    nodes.forEach(n => {
      let s = 0, e = n.nodeValue.length;
      if (n === range.startContainer) s = range.startOffset;
      if (n === range.endContainer) e = range.endOffset;
      if (s >= e) return;
      let t = n;
      if (e < t.nodeValue.length) t.splitText(e);
      if (s > 0) t = t.splitText(s);
      const w = make(); t.parentNode.insertBefore(w, t); w.appendChild(t);
    });
    window.getSelection().removeAllRanges();
    return nodes.length;
  }

  /* 🖍 형광펜 메뉴 (01/01): 칠하거나 칠한 곳을 누르면 글을 가리지 않게 살짝 떨어진 곳에 떠요 · 고치는 대로 바로 저장 */
  let hlm = null;
  function hlClose() { if (hlm) { hlm.remove(); hlm = null; } }
  function hlMenu(target, spans) {
    hlClose();
    spans = spans || [target];
    const old = target.querySelector(':scope > .hl-popup');
    const m = hlm = document.createElement('div'); m.className = 'edm-menu';
    m.innerHTML = `<div class="edm-hd"><span>🖍 형광펜</span><button type="button" class="edm-x" title="닫기">✕</button></div>
      <input class="edm-t" type="text" placeholder="목록 제목 (비우면 칠한 문장 그대로)">
      <textarea class="edm-c" rows="2" placeholder="💬 누르면 뜨는 말풍선 (비우면 형광펜만)"></textarea>
      <label class="edm-ck"><input type="checkbox" class="edm-bm"> 📑 블로그 글 맨 위 목록에 넣기</label>
      <div class="edm-cat"><span>분류</span><button type="button" data-c="♡">♡</button><button type="button" data-c="☆">☆</button><button type="button" data-c="♪">♪</button></div>`;
    const $c = m.querySelector('.edm-c'), $b = m.querySelector('.edm-bm'), $t = m.querySelector('.edm-t');
    $c.value = old ? old.textContent : ''; $b.checked = target.classList.contains('cl-bm'); $t.value = target.getAttribute('data-bm') || '';
    $t.disabled = !$b.checked;
    // ♡ ☆ ♪ 분류 (01/01) — data-bmc · 안 고르면 ☆
    let cat = target.getAttribute('data-bmc') || '☆';
    const catBtns = [...m.querySelectorAll('.edm-cat button')];
    const catSync = () => { catBtns.forEach(b => b.classList.toggle('on', b.dataset.c === cat)); m.querySelector('.edm-cat').classList.toggle('off', !$b.checked); };
    catBtns.forEach(b => b.onclick = () => { if (!$b.checked) { $b.checked = true; $t.disabled = false; } cat = b.dataset.c; catSync(); apply(); });
    let tm = 0;
    const apply = () => {
      const p0 = target.querySelector(':scope > .hl-popup'); if (p0) p0.remove();
      const c = $c.value.trim(), t = $t.value.trim();
      if (c) { target.classList.add('hl-comment'); const p = document.createElement('span'); p.className = 'hl-popup'; p.textContent = c; target.appendChild(p); }
      else target.classList.remove('hl-comment');
      // 📑 목록에 넣기 (12/21): class="cl-bm" + data-bm="제목" → 블로그(kyonya.js)가 글 맨 위 목록을 만들어요
      if ($b.checked) { target.classList.add('cl-bm'); if (t) target.setAttribute('data-bm', t); else target.removeAttribute('data-bm'); target.setAttribute('data-bmc', cat); }
      else { target.classList.remove('cl-bm'); target.removeAttribute('data-bm'); target.removeAttribute('data-bmc'); }
      if (!target.className) target.removeAttribute('class');
      spans.forEach(x => { if (x === target) return; x.classList.toggle('cl-bmp', $b.checked); if (!x.className) x.removeAttribute('class'); });   // 묶음 전체에 밑줄
      clearTimeout(tm); tm = setTimeout(() => save(), 300);
    };
    $c.oninput = $t.oninput = apply;
    $b.onchange = () => { $t.disabled = !$b.checked; catSync(); apply(); toast($b.checked ? '📑 목록에 넣었어요' : '📑 목록에서 뺐어요'); };
    m.querySelector('.edm-x').onclick = () => { apply(); hlClose(); };
    m.addEventListener('keydown', e => { if (e.key === 'Escape') { apply(); hlClose(); } });
    catSync(); if ($b.checked && !target.getAttribute('data-bmc')) apply();
    document.body.appendChild(m);
    // 자리: 칠한 곳 아래로 18px 떨어져서 (아래가 좁으면 위로) · 화면 밖으로 안 나가게
    const rs = spans.map(x => x.getBoundingClientRect()).filter(x => x.width);
    const top = Math.min(...rs.map(x => x.top)), bot = Math.max(...rs.map(x => x.bottom));
    const left = Math.min(...rs.map(x => x.left));
    const W = m.offsetWidth, H = m.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight, GAP = 18;
    let y = bot + GAP; if (y + H > vh - 90 && top - GAP - H > 10) y = top - GAP - H;
    const x = Math.max(10, Math.min(vw - W - 10, left));
    m.style.left = (x + window.scrollX) + 'px'; m.style.top = (y + window.scrollY) + 'px';
  }
  document.addEventListener('mousedown', e => { if (hlm && !hlm.contains(e.target) && !e.target.closest('.ed-body span')) { hlm.querySelector('.edm-x').click(); } }, true);
  document.addEventListener('touchstart', e => { if (hlm && !hlm.contains(e.target) && !e.target.closest('.ed-body span')) { hlm.querySelector('.edm-x').click(); } }, { capture: true, passive: true });

  let xpSeq = Date.now();
  function paint() {
    const r = selRange(); if (!r) return false;
    const made = [];
    const n = wrap(r, () => { const s = document.createElement('span'); s.setAttribute('style', `background-color: ${color};`); made.push(s); return s; });
    if (n && made[0]) made[0].classList.add('cl-bm');   // 📑 목록에 넣기는 기본으로 체크 (01/01)
    made.slice(1).forEach(x => x.classList.add('cl-bmp'));
    if (made.length > 1) { const g = 'g' + Date.now().toString(36); made.forEach(x => x.setAttribute('data-hg', g)); }   // 한 번에 칠한 조각끼리 한 묶음 (목록엔 전체 문장이 들어가요 · 01/02)
    if (n) { save(); if (made[0]) hlMenu(made[0], made); }
    return n > 0;
  }
  function markXp() {
    const r = selRange(); if (!r) return false;
    const id = ++xpSeq;
    const n = wrap(r, () => { const s = document.createElement('span'); s.className = 'xp'; s.dataset.xp = id; return s; });
    if (n) save();
    return n > 0;
  }
  function erase() {
    const r = selRange(); if (!r) return false;
    const hits = [...body.querySelectorAll('span')].filter(s => (isHL(s) || s.classList.contains('xp')) && r.intersectsNode(s));
    hits.forEach(unwrap); window.getSelection().removeAllRanges();
    if (hits.length) save();
    return hits.length > 0;
  }

  // 드래그가 끝나면 바로 (폰은 손을 뗀 뒤 잠깐 기다렸다가)
  const afterSelect = () => {
    if (mode === 'pen') paint();
    else if (mode === 'xp') markXp();
    else if (mode === 'erase') erase();
    else if (mode === 'fav') favQuick();
  };
  body.addEventListener('mouseup', () => setTimeout(afterSelect, 0));
  body.addEventListener('touchend', () => setTimeout(afterSelect, 450));
  $('edApply').onclick = () => { if (!paint()) toast('칠할 곳을 먼저 드래그해 주세요'); };
  $('edApplyXp').onclick = () => { if (!markXp()) toast('발췌할 곳을 먼저 드래그해 주세요'); };
  // 버튼을 눌러도 선택이 풀리지 않게
  ['edApply', 'edApplyXp'].forEach(id => $(id).addEventListener('mousedown', e => e.preventDefault()));

  /* ---------- ⭐ 즐겨찾기 담기 ---------- */
  const favCtx = () => { const it = cur(); return it ? { title: titleOf(it) === '제목 없음' ? '' : titleOf(it), date: it.storyDate || '' } : {}; };
  function blockText(b) {
    const c = b.cloneNode(true);
    c.querySelectorAll('style, script, .hl-popup').forEach(x => x.remove());
    c.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    c.querySelectorAll('p, div, li, tr, h1, h2, h3, h4').forEach(x => x.append('\n'));
    return c.textContent;
  }
  const markFav = range => {   // 걸친 칸에 ⭐ 표시 (그림만 있는 칸은 빼요)
    const bs = blockList().filter(b => range.intersectsNode(b) && blockText(b).trim());
    if (bs.length) { bs.forEach(b => b.classList.add('fav')); save(true); }
  };
  // 👆 보기 모드에서 드래그하면 ⭐ 담기 버튼 (담기 창이 떠요)
  if (window.Fav) Fav.attach(body, favCtx, { when: () => mode === 'read', done: (it, p) => markFav(p.range) });
  // ⭐ 즐겨찾기 모드: 드래그하면 창 없이 바로 담겨요 · 중간에 그림(이미지·GIF)이 있으면 빼고 글자만
  function favQuick() {
    if (!window.Fav) return;
    const s = window.getSelection(); if (!s.rangeCount || s.isCollapsed) return;
    const r = s.getRangeAt(0); if (!body.contains(r.commonAncestorContainer)) return;
    const c = document.createElement('div'); c.appendChild(r.cloneContents());
    c.querySelectorAll('img, picture, figure, svg, video, canvas, iframe').forEach(x => x.remove());
    const text = Fav.clean(blockText(c));
    if (!text) { toast('🖼 그림만 골랐어요 · 글자를 드래그해 주세요'); s.removeAllRanges(); return; }
    const rc = r.cloneRange(); s.removeAllRanges();
    if (Fav.has(text)) { markFav(rc); toast('⭐ 이미 담긴 글이에요'); return; }
    Fav.add({ body: text, ...favCtx(), who: Fav.guessWho(text) });
    markFav(rc);
    toast(`⭐ 담았어요! (${Fav.all().length}개) · 고치기는 ⭐ 즐겨찾기 페이지에서`);
  }

  /* ---------- 누르기 (코멘트·지우개·책갈피) ---------- */
  body.addEventListener('click', async e => {
    if (mode === 'type') return;
    if (!window.getSelection().isCollapsed) return;
    const hl = e.target.closest('span');
    if (mode === 'erase') {
      const t = hl && (isHL(hl) ? hl : hl.closest('.xp') || (isHL(hl.parentElement) ? hl.parentElement : null));
      if (t) { unwrap(t); save(); }
      return;
    }
    if (mode === 'fav') {   // ⭐ 즐겨찾기: 담기는 드래그로 · ⭐ 표시된 곳을 누르면 표시만 빼기
      const b = blockOf(e.target); if (!b || !b.classList.contains('fav')) return;
      if (!await Modal.confirm('여기 ⭐ 표시를 뺄까요?<br><small>즐겨찾기에 담은 건 그대로 남아요 (지우려면 ⭐ 즐겨찾기 페이지에서)</small>', { ok: '표시 빼기' })) return;
      b.classList.remove('fav'); save(true); toast('☆ 표시를 뺐어요');
      return;
    }
    if (mode === 'bm') {
      const b = blockOf(e.target); if (!b) return;
      const it = cur(); const idx = blockList().indexOf(b);
      blockList().forEach(x => x.classList.remove('bm'));
      if (it.bookmark === idx) it.bookmark = null; else { it.bookmark = idx; b.classList.add('bm'); }
      save(true); Drawer.persist();
      toast(it.bookmark == null ? '🔖 책갈피를 뺐어요' : '🔖 여기까지! 책갈피를 꽂았어요');
      return;
    }
    if (mode === 'pen') {
      const target = hl && (isHL(hl) ? hl : (hl.classList.contains('hl-popup') ? hl.parentElement : null));
      if (!target) return;
      const g = target.getAttribute('data-hg'), grp = g ? [...body.querySelectorAll('span[data-hg="' + g + '"]')] : [target];
      hlMenu(grp.find(x => x.classList.contains('cl-bm')) || grp[0], grp);   // 묶음 중 어디를 눌러도 같은 메뉴
    }
  });

  /* ---------- 글 고치기 ---------- */
  body.addEventListener('input', () => { if (mode === 'type') save(); });
  body.addEventListener('paste', e => {   // 붙여넣기는 글자만
    if (mode !== 'type') return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });
  body.addEventListener('keydown', e => { if (mode !== 'type' && !e.ctrlKey && !e.metaKey && e.key.length === 1) e.preventDefault(); });

  /* ---------- 📝 메모 · 🖼 이모지 · 🔖 이동 · ↺ ---------- */
  let lastCaretBlock = null;
  document.addEventListener('selectionchange', () => {
    const s = window.getSelection();
    if (s.rangeCount && body.contains(s.anchorNode)) lastCaretBlock = blockOf(s.anchorNode);
  });

  /* ---------- 💬 단톡으로: 드래그한 「이름 | 「대사」 / (번역)」 줄 → 본문 LINE 상자 · 쿄헤이 폰 저장 ---------- */
  const LN_RE = /^\s*(?:(?:\[\d{1,2}:\d{2}\]\s*)?[^|｜「(（\s][^|｜「(（]{0,11}?\s*[|｜]|\[\d{1,2}:\d{2}\s+[^\]]+\]\s*$)/;   // 이름 | 「대사」 · 세이 [21:00 내용]
  let lnRange = null;
  document.addEventListener('selectionchange', () => { const r = selRange(); if (r) lnRange = r.cloneRange(); });
  // 덩어리 하나 → 줄마다 [html, 글자]
  const linesOf = el => el.innerHTML.split(/<br\s*\/?>/i).map(h => { const d = document.createElement('div'); d.innerHTML = h; return [h, d.textContent.replace(/\u00a0/g, ' ')]; });
  function lnHtml(p, set) {
    const AV = Object.assign({ '쿄헤이': '恭', '레이': '怜', '이쿠토': '幾', '타케루': '猛', '료': '遼', '키타가와': '北', '세이': 'セ' }, (set && set.av) || {});
    const av = w => KyPhone.avMark(AV[w] || w.charAt(0));
    let h = '<div class="ln-hd">LINE</div>', prev = null;
    p.msgs.forEach((m, i) => {
      if (m.k === 'sys') { h += `<div class="ln-sys">${esc(m.x)}</div>`; prev = null; return; }
      const first = !prev || prev.who !== m.who, nx = p.msgs[i + 1], end = !nx || nx.k === 'sys' || nx.who !== m.who || nx.t !== m.t, me = m.who === '쿄헤이';
      const b = m.k === 'ph' ? `<div class="ln-b ln-ph"><span class="ln-pi"></span><span class="ln-pc">📷 ${esc(m.x)}</span></div>`
        : m.k === 'stk' ? `<div class="ln-b">🧸 ${esc(m.x)}</div>`
        : `<div class="ln-b"><span class="ln-jp">${esc(m.x).replace(/\n/g, '<br>')}</span>${m.ko ? `<span class="ln-ko">${esc(m.ko).replace(/\n/g, '<br>')}</span>` : ''}</div>`;
      h += `<div class="ln-m${first ? ' first' : ''}${me ? ' me' : ''}">${first && !me ? `<span class="ln-av">${av(m.who)}</span>` : ''}<div class="ln-col">${first && !me ? `<span class="ln-nm">${esc(m.who)}</span>` : ''}${b}</div>${end && m.t ? `<span class="ln-tm">${esc(m.t)}</span>` : ''}</div>`;
      prev = m;
    });
    return h;
  }
  const titleDay = it => { const t = Drawer.fullTitle(it) || '', m = t.match(/[【{｛]\s*\*?\s*(?:(\d{4})\D)?(\d{1,2})\D(\d{1,2})/); if (!m) return ''; const y = m[1] || 2014; return `${y}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`; };
  if ($('edLine')) $('edLine').onclick = async () => {
    const it = cur(); if (!it) return;
    const r = selRange() || (lnRange && body.contains(lnRange.commonAncestorContainer) ? lnRange : null);
    if (!r) { toast('💬 채팅 줄들을 먼저 드래그해 주세요'); return; }
    const all = blockList(), a = all.indexOf(blockOf(r.startContainer)), z = all.indexOf(blockOf(r.endContainer));
    if (a < 0 || z < 0) { toast('본문 안에서 드래그해 주세요'); return; }
    const blocks = all.slice(a, z + 1), rows = [];
    blocks.forEach((bl, bi) => { if (bl.classList.contains('cl-ln')) return; linesOf(bl).forEach(x => rows.push({ h: x[0], t: x[1], bl: bi })); });
    const f = rows.findIndex(x => LN_RE.test(x.t)); let l = -1; rows.forEach((x, i) => { if (LN_RE.test(x.t) || (i > f && f >= 0 && /^\s*[(（][\s\S]*[)）]\s*$/.test(x.t))) l = i; });
    if (f < 0) { toast('「이름 | 「대사」」 모양 줄을 못 찾았어요'); return; }
    const chatTxt = rows.slice(f, l + 1).map(x => x.t.trim()).filter(Boolean).join('\n');
    const p = KyPhone.parse(chatTxt);
    if (!p.msgs.length) { toast('채팅 줄을 못 읽었어요'); return; }
    const day = titleDay(it), seiIn = p.msgs.some(m => m.who === '세이');
    const res = await Modal.open({ title: '💬 단톡으로', html: `<p class="md-msg">메시지 <b>${p.msgs.length}</b>개를 찾았어요 (${[...new Set(p.msgs.filter(m => m.who).map(m => m.who))].map(esc).join(', ')})</p>
      <label class="md-field" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" name="body" checked style="width:auto"> 본문에서 LINE 상자로 바꾸기</label>
      <label class="md-field" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" name="phone" style="width:auto"> 📱 쿄헤이 폰에도 저장</label>
      <label class="md-field"><span>폰에 넣을 방</span><select name="room" class="tx"><option value="${seiIn ? 'sei' : 'bw'}">${seiIn ? 'セイ (세이와 1:1)' : 'ブルーウィングス'}</option><option value="${seiIn ? 'bw' : 'sei'}">${seiIn ? 'ブルーウィングス' : 'セイ (세이와 1:1)'}</option></select></label>
      <label class="md-field"><span>날짜 (제목에서 가져왔어요)</span><input type="date" name="day" class="tx" value="${day}"></label>`,
      buttons: [{ label: '그만두기', value: null, cls: 'white' }, { label: '바꾸기 ♡', value: 'form', cls: 'pink', primary: true }] });
    if (!res || (!res.body && !res.phone)) return;
    let set = null, data = null;
    if (res.phone) {
      if (!res.day) { toast('📅 날짜를 넣어 주세요'); return; }
      try {
        data = await LineStore.pull(); set = data.set;
        set.rooms = set.rooms && Object.keys(set.rooms).length ? set.rooms : JSON.parse(JSON.stringify(KyPhone.defaults.rooms));
        if (!set.rooms[res.room]) set.rooms[res.room] = res.room === 'sei' ? { name: 'セイ', title: '세이 톡', who: '세이' } : { name: res.room, title: '', who: '' };
        const [y, mo, dd] = res.day.split('-').map(Number), id = res.room + '-' + res.day.replace(/-/g, '');
        const ex = data.list.find(x => x.id === id);
        if (ex) { if (!ex.txt.includes(chatTxt)) ex.txt += '\n\n' + chatTxt; }
        else data.list.push({ id, room: res.room, d: res.day, txt: `날짜: ${y}년 ${mo}월 ${dd}일\n---\n${chatTxt}` });
        await LineStore.push(data, `📱 쿄헤이 폰: ${res.day} ${set.rooms[res.room].name} (로그에서)`);
        toast('📱 쿄헤이 폰에 저장했어요 · 1~2분 뒤 블로그 반영');
      } catch (er) { toast('⚠ ' + er.message); if (!res.body) return; }
    }
    if (res.body) {
      if (!set) { try { set = (await LineStore.pull()).set; } catch (e) {} }
      const box = document.createElement('div'); box.className = 'cl-ln'; box.innerHTML = lnHtml(p, set);
      const cls = blocks.find(b => !b.classList.contains('cl-ln'))?.className || 'cl-text';
      const mk = rs => { if (!rs.length || !rs.some(x => x.t.trim())) return null; const d = document.createElement('div'); d.className = cls; d.innerHTML = rs.map(x => x.h).join('<br>'); return d; };
      const before = mk(rows.slice(0, f)), after = mk(rows.slice(l + 1));
      const at = blocks[0]; at.before(...[before, box, after].filter(Boolean));
      blocks.forEach(b => { if (!b.classList.contains('cl-ln')) b.remove(); });
      window.getSelection().removeAllRanges(); lnRange = null;
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      save(true); toast('💬 LINE 상자로 바꿨어요 (되돌리려면 ↺ 원래대로)');
    }
  };

  $('edMemo').onclick = async () => {
    if (!cur()) return;
    const r = await Modal.prompt('📝 메모 넣기', [{ name: 't', label: '글에 노란 메모지로 보여요', type: 'textarea', rows: 4 }],
      { msg: '<small>마지막으로 누른 곳 바로 아래에 들어가요 (없으면 맨 끝)</small>', ok: '넣기 ♡' });
    if (!r || !r.t.trim()) return;
    const m = document.createElement('div'); m.className = 'cl-memo';
    m.innerHTML = esc(r.t.trim()).replace(/\n/g, '<br>');
    const after = (lastCaretBlock && root().contains(lastCaretBlock)) ? lastCaretBlock : null;
    if (after) after.after(m); else root().appendChild(m);
    m.scrollIntoView({ behavior: 'smooth', block: 'center' });
    save(true); toast('📝 메모를 넣었어요 (지우려면 ✏ 글 고치기에서 지우면 돼요)');
  };

  $('edEmoji').addEventListener('mousedown', e => e.preventDefault());
  $('edEmoji').onclick = async () => {
    const s = window.getSelection();
    const range = s.rangeCount && body.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
    const url = await EmojiPicker.pick();
    if (!url) return;
    const img = document.createElement('img'); img.className = 'text-emoji'; img.src = url;
    if (range) { range.collapse(false); range.insertNode(img); } else (lastCaretBlock || root()).appendChild(img);
    save(true);
  };

  $('edTop') && ($('edTop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' }));   // ▲ TOP (PC만 보여요)
  $('edGoBm').onclick = () => {
    const b = body.querySelector('.bm');
    if (!b) return toast('🔖 꽂힌 책갈피가 없어요');
    b.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  $('edReset').onclick = async () => {
    const it = cur(); if (!it || !it.edited) return toast('고친 내용이 없어요');
    if (!await Modal.confirm('고친 내용(형광펜·메모·오타 수정)을 전부 지우고<br>처음 변환한 모습으로 되돌릴까요?', { ok: '되돌릴래요' })) return;
    delete it.edited; delete it.editedCss; it.bookmark = null; Drawer.persist(); loadEditor(); toast('↺ 원래대로 되돌렸어요');
  };

  $('edMakeXp').onclick = () => { save(true); Excerpt.open(cur()); };

  /* =========================================================
     👀 ③ 미리보기
     ========================================================= */
  let pvW = +store.get('pv.w', '375');
  const PV_HEAD = `<meta charset="UTF-8"><style>
    @font-face { font-family: 'MonaTarget'; src: url('https://cdn.jsdelivr.net/gh/MonadABXY/mona-font@main/web/Mona12.woff2') format('woff2');
      unicode-range: U+3040-309F, U+30A0-30FF, U+4E00-9FFF, U+3000-303F, U+FF00-FFEF, U+1F300-1F9FF, U+2600-26FF, U+2700-27BF; }
    @font-face { font-family: "Mona12"; src: url("https://cdn.jsdelivr.net/gh/MonadABXY/mona-font@main/web/Mona12.woff2") format("woff2"); }
    :root { --c--palepink: #fdf7fa; --c-gray: #555; }
    html, body { margin: 0; } body { padding: 16px 18px 26px; background: #fff; color: #555; font-family: 'MonaTarget', 'Mona12', sans-serif; font-size: 13px; line-height: 1.8; word-break: keep-all; }
    img { max-width: 100%; }
    .hl-comment { padding: 1px 3px; border-radius: 2px; position: relative; } .hl-popup { display: none; }
  </style>`;
  function renderPreview() {
    const it = cur();
    $('pvEmpty').hidden = !!it; $('pvFrame').parentElement.hidden = !it;
    if (!it) return;
    const { html } = LogConverter.renderItem(it, Drawer.fullTitle(it));
    const f = $('pvFrame');
    f.style.maxWidth = pvW + 'px';
    f.onload = () => { const fit = () => { try { f.style.height = f.contentDocument.documentElement.scrollHeight + 'px'; } catch (e) {} }; fit(); f.contentDocument.querySelectorAll('img').forEach(i => i.addEventListener('load', fit)); setTimeout(fit, 600); };
    const picsOff = document.body.classList.contains('pics-off')
      ? '<style>img:not(.text-emoji){object-position:-99999px 0;background:repeating-linear-gradient(45deg,#f3e3ea 0 6px,#fbf1f5 6px 12px);outline:1px solid #e5b3c8;outline-offset:-1px;min-width:40px;min-height:40px}[style*="background-image"]{background-image:none!important}</style>' : '';
    f.srcdoc = `<!DOCTYPE html><html><head>${PV_HEAD}${picsOff}</head><body>${html}</body></html>`;
    document.querySelectorAll('#step3 [data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === pvW));
  }
  document.querySelectorAll('#step3 [data-w]').forEach(b => b.onclick = () => { pvW = +b.dataset.w; store.set('pv.w', pvW); renderPreview(); });
  /* 🙈 사진 숨기기 (켜 두면 다음에 와도 그대로) */
  function pics(on) {
    document.body.classList.toggle('pics-off', on); store.set('ed.picsOff', on ? '1' : '');
    document.querySelectorAll('[data-pics]').forEach(b => { b.classList.toggle('on', on); b.textContent = on ? '🙉 사진 보이기' : '🙈 사진 숨기기'; });
  }
  document.querySelectorAll('[data-pics]').forEach(b => b.onclick = () => { pics(!document.body.classList.contains('pics-off')); if ($('step3') && !$('step3').hidden) renderPreview(); });
  pics(store.get('ed.picsOff', '') === '1');

  /* =========================================================
     📋 ④ 복사
     ========================================================= */
  function renderCopy() {
    const it = cur();
    $('cpEmpty').hidden = !!it; $('cpBox').hidden = !it;
    if (!it) return;
    const { html, stats } = LogConverter.renderItem(it, Drawer.fullTitle(it));
    $('cpCode').value = html;
    const tmp = document.createElement('div'); tmp.innerHTML = it.edited || '';
    const hl = tmp.querySelectorAll('span[style*="background-color"]').length, cm = tmp.querySelectorAll('.hl-comment').length, xp = new Set([...tmp.querySelectorAll('.xp')].map(x => x.dataset.xp)).size;
    // 글자 수 = 블로그에 보이는 글자 (HTML·스타일 빼고)
    const txt = document.createElement('div'); txt.innerHTML = html; txt.querySelectorAll('style,script').forEach(x => x.remove());
    const plain = (txt.textContent || '').replace(/[ \t]+\n/g, '\n').trim(), all = plain.replace(/\n/g, '').length, noSp = plain.replace(/\s/g, '').length;
    $('cpHead').innerHTML = `<span class="cp-ic">${Drawer.TYPES[it.type].icon}</span><b>${esc(titleOf(it))}</b>` +
      (it.done ? '<em class="cp-up">UP♡</em>' : '') + (it.vaultAt ? `<em class="cp-sv">💾 ${fmt.date(it.vaultAt).slice(5)}</em>` : '');
    $('cpStats').innerHTML = `<span>글자 <b>${all.toLocaleString()}</b>자 <small>공백 빼고 ${noSp.toLocaleString()}</small></span><span>사진 <b>${stats.images || 0}</b></span><span>형광펜 <b>${hl}</b> · 코멘트 <b>${cm}</b></span>`;
    $('cpDone').textContent = it.done ? '↺ 안 올림으로' : '✓ 올렸어요';
    renderFav(it);
  }
  // ⭐ 즐겨찾기 칸: 표시한 덩어리(이어진 것끼리 한 묶음)를 따로 복사
  function renderFav(it) {
    const box = $('cpFav'); if (!box) return;
    const parts = LogConverter.favParts(it);
    box.hidden = !parts.length;
    box.innerHTML = parts.length ? '<div class="cp-fav-h">⭐ 즐겨찾기 표시한 곳 <small>편집에서 ⭐ 표시한 곳 · 이어진 칸끼리 한 묶음 · HTML로 복사</small></div>' + parts.map((p, i) =>
      `<div class="cp-fav"><span class="n">${i + 1}</span><span class="tx">${esc(p.preview)}…<small>${p.n}칸</small></span><button class="btn mini pink" data-fav="${i}">📋 복사</button></div>`).join('') : '';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('#cpFav [data-fav]'); if (!b) return;
    const p = LogConverter.favParts(cur())[+b.dataset.fav]; if (!p) return;
    toast(await copyText(p.html) ? '⭐ 복사 완료! 티스토리 HTML 모드에 붙여넣으세요 ♪' : '⚠️ 복사 실패');
  });
  $('cpTitle').onclick = async () => {   // 🏷 첫 상태창 날짜 → {02/03}
    const it = cur(); if (!it) return;
    const pt = Drawer.postTitle(it); if (!pt) return;
    toast(await copyText(pt.t) ? (pt.miss ? '🏷 날짜를 못 찾아서 {00/00} 으로 복사했어요' : `🏷 ${pt.t.trim()} 복사! 뒤에 제목만 쓰면 돼요`) : '⚠️ 복사가 안 됐어요');
  };
  // 📸 메뉴의 「발췌하기」로 들어오면 바로 발췌 단계
  if (location.hash === '#excerpt') setTimeout(() => go(5), 0);
  window.addEventListener('hashchange', () => { if (location.hash === '#excerpt') go(5); });
  // 📮 발행 대기함에 넣기 (post-queue.html · 작중 날짜별로 모아 두기)
  if ($('cpQueue')) $('cpQueue').onclick = async () => {
    const it = cur(); if (!it || typeof PQ === 'undefined') return;
    const TYM = { main: 'log', journal: 'jn', exp: 'lab', pap: 'lab', kim: 'lab', cal: 'cal', club: 'club', news: 'news', ch2: 'ch', ooc: 'etc' };
    const pt = Drawer.postTitle(it), name = (Drawer.fullTitle(it) || '').replace(/^\s*[{【｛][^}】｝]*[}】｝]\s*/, '').trim();
    let t = pt && !pt.miss ? pt.t : '';
    if (it.type === 'main' || !t.replace(/^\s*\{[^}]*\}\s*/, '').trim()) t = (t + ' ' + name).replace(/\s+/g, ' ').trim();
    const ot = PQ.title(it.text || '', TYM[it.type]);   // 내용에 「제목:」 줄이 있으면 그걸로
    if (ot) t = (pt && !pt.miss ? pt.t : '') + ' ' + ot;
    await PQ.quick({ ty: TYM[it.type], t, c: LogConverter.renderItem(it, Drawer.fullTitle(it)).html });
  };
  $('cpCopy').onclick = async () => { const it = cur(); if (!it) return; toast(await copyText(LogConverter.renderItem(it, Drawer.fullTitle(it)).html) ? '📋 복사 완료! 티스토리 HTML 모드에 붙여넣으세요 ♪' : '⚠️ 복사 실패'); };
  $('cpDone').onclick = () => { const it = cur(); if (!it) return; it.done = !it.done; Drawer.persist(); renderCopy(); toast(it.done ? '✓ UP♡ 도장 꾹!' : '↺ 안 올림으로 바꿨어요'); };
  $('cpVault').onclick = async () => {
    const it = cur(); if (!it) return;
    $('cpVault').disabled = true; $('cpVault').textContent = '⏳ 저장 중…';
    try { if (await Drawer.saveToVault(it)) toast('💾 보관함에 저장했어요!'); } catch (e) { Modal.alert('⚠️ ' + esc(e.message)); }
    $('cpVault').disabled = false; $('cpVault').textContent = '💾 보관함에 저장'; renderCopy();
  };
  $('cpXp').onclick = () => Excerpt.open(cur());

  // 🔍 홈 찾기에서 서랍 글을 누르면 그 글 보기 단계로
  if (location.hash === '#read') setTimeout(() => go(2), 50);
  if (location.hash === '#bookmark') setTimeout(() => { go(2); setTimeout(() => $('edGoBm').click(), 200); }, 50);

  return { go, current: cur, setMode };
})();

/* =========================================================
   🖼 GIF 이모지 고르기 창 (편집기에서 사용)
   ========================================================= */
const EmojiPicker = {
  async pick() {
    let list = Emoji.cached();
    if (!list.length && Repo.info()) { try { list = await Emoji.refresh(); } catch (e) {} }
    if (!list.length) { Modal.alert('🖼 등록된 GIF 이모지가 없어요<br><small>저장소의 emoji/ 폴더에 txt 파일을 넣어 주세요 (🖼 이모지 페이지 참고)</small>'); return null; }
    const groups = [...new Set(list.map(x => x.group))];
    return new Promise(resolve => {
      Modal.open({
        title: '🖼 GIF 이모지 고르기',
        html: `<input class="tx" id="epQ" placeholder="이름으로 찾기">` +
          groups.map(g => `<div class="ep-g"><small>${esc(g)}</small><div class="ep-grid">` +
            list.filter(x => x.group === g).map(x => `<button class="ep-it" data-url="${esc(x.url)}" title="${esc(x.name)}"><img src="${esc(x.url)}" alt="" loading="lazy"></button>`).join('') + '</div></div>').join(''),
        buttons: [{ label: '닫기', value: null, cls: 'white' }]
      }).then(() => resolve(picked));
      let picked = null;
      const box = document.querySelector('.md-overlay:last-child');
      box.querySelector('.md-box').classList.add('wide');
      box.addEventListener('click', e => {
        const b = e.target.closest('.ep-it'); if (!b) return;
        picked = b.dataset.url; box.querySelector('.md-f .btn').click();
      });
      box.querySelector('#epQ').addEventListener('input', e => {
        const q = e.target.value.trim();
        box.querySelectorAll('.ep-it').forEach(b => b.hidden = q && !b.title.includes(q));
      });
    });
  }
};

/* 📱 ② 편집 도구: 폰에서 키보드가 뜨면 키보드 바로 위에 붙어 있게 (iOS 는 sticky 가 키보드 뒤로 숨어서 매 프레임 따라가요) */
(() => {
  const tb = document.getElementById('edTools'), ed = document.getElementById('edBody');
  if (!tb || !ed || !window.visualViewport) return;
  const vv = window.visualViewport, wb = tb.parentElement;
  let on = false, raf = 0;
  const typing = () => { const a = document.activeElement; return !!a && ed.contains(a) && a.isContentEditable; };
  const tick = () => {
    raf = 0;
    const kb = innerHeight - vv.height > 120;                 // 키보드가 떠 있어요
    const want = kb && typing() && !tb.hidden && innerWidth < 1100;
    if (want) {
      if (!on) { on = true; tb.classList.add('ed-float'); }
      const h = tb.offsetHeight;
      tb.style.top = Math.round(vv.offsetTop + vv.height - h - 6) + 'px';
      wb.style.paddingBottom = (h + 30) + 'px';
      raf = requestAnimationFrame(tick);
    } else if (on) {
      on = false; tb.classList.remove('ed-float'); tb.style.top = ''; wb.style.paddingBottom = '';
    }
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  vv.addEventListener('resize', go); vv.addEventListener('scroll', go);
  document.addEventListener('focusin', go); document.addEventListener('focusout', () => setTimeout(go, 50));
  tb.addEventListener('mousedown', e => { if (on && !e.target.closest('input,select,textarea')) e.preventDefault(); });   // 도구 눌러도 키보드 안 내려가게
})();
