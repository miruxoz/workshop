/* =========================================================
   🗄 서랍 — 글을 에피소드(글 하나) 단위로 나눠 담아두는 곳
   ---------------------------------------------------------
   · 서랍 10칸: 📖 본편 / 📓 관찰일지 / 🧪 실험 보고서 / 📜 학회 논문 / 🔒 기밀 문서 / 📅 주간 일정 / 🎌 동호회 / 📰 뉴스 / 📺 401ch / 💬 OOC
   · ✂ 여기까지!  : 붙여넣기 칸의 처음 ~ 커서가 있는 줄 끝까지를 본편 서랍에 담기
   · 📦 전부 담기  : 남은 글 전체를 본편 서랍에 담기
   · 로그를 붙여넣으면 관찰일지·OOC는 자동으로 각자 서랍에 들어가요 (workbench.js)
   · 같은 채팅방·같은 서랍·같은 제목이면 ①②③ 번호가 자동으로 붙어요
   · 서랍에는 '변환 전 글'을 보관하고, 복사할 때 변환해요
   · 이 브라우저(localStorage 'wb.drawer')에 저장 / 💾 누르면 깃허브 보관함에 저장
   ========================================================= */
const Drawer = (() => {
  const $ = id => document.getElementById(id);
  const KEY = 'wb.drawer';
  const TYPES = {
    main:    { icon: '📖', name: '본편' },
    journal: { icon: '📓', name: '관찰일지' },
    exp:     { icon: '🧪', name: '실험 보고서' },
    pap:     { icon: '📜', name: '학회 논문' },
    kim:     { icon: '🔒', name: '기밀 문서' },
    cal:     { icon: '📅', name: '주간 일정' },
    club:    { icon: '🎌', name: '동호회' },
    news:    { icon: '📰', name: '뉴스' },
    ch2:     { icon: '📺', name: '401ch' },
    ooc:     { icon: '💬', name: 'OOC' }
  };
  /* 📮 특별 로그 = 블로그에 「그냥 붙여넣기」 + 카테고리만 고르기 (11/30 통합) */
  const POST = { journal: '研究室 › 観察日記', exp: '研究室 › 実験レポート', pap: '研究室 › 学会論文', kim: '研究室 › 機密文書', cal: 'カレンダー', club: '同好会', news: 'にゃにゃニュース', ch2: '401ch' };
  const OPEN = { journal: ['journal.input', 'journal.html', '📔 일지'], news: ['news.input', 'news.html', '📰 뉴스'], ch2: ['2ch.input', '2ch.html', '📺 2ch'] };
  const rawOf = it => { let t = it.text.replace(/\r/g, '');
    // 📅 🎲 해프닝 추천도 같이 올려요 (블로그 글에선 자동으로 숨고, 캘린더 위클리·데일리에만 보여요)
    return t.split('\n').filter(l => !/^\s*```/.test(l) && !(it.type === 'ch2' && /^\s*\[스레\s*한\s*줄\s*요약\]/.test(l))).join('\n').trim(); };   // 2ch 한줄 요약은 장부용이라 블로그 글에선 빼요
  const ymd = s => { const m = String(s || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? { m: +m[2], d: +m[3] } : null; };
  const p2 = n => String(n).padStart(2, '0');
  // 🏷 블로그 글 제목 (본편은 {02/03} 까지만 · 나머지는 끝까지)
  function postTitle(it) {
    const t = it.text, g = re => { const m = t.match(re); return m ? m[1].trim() : ''; }, md = d => d ? `{${d.m}/${d.d}} ` : '';
    switch (it.type) {
      case 'main': { const d = ymd(it.storyDate || Classifier.headerDate(t)); return { t: d ? `{${p2(d.m)}/${p2(d.d)}} ` : '{00/00} ', miss: !d }; }
      case 'journal': { const tt = g(/^\s*제목\s*[:：]\s*(.+)$/m), jm = tt.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日/), d = ymd(Classifier.journalDate(t) || it.storyDate) || (jm ? { m: +jm[1], d: +jm[2] } : null);
        return { t: md(d) + (tt || (d ? `${d.m}月 ${d.d}日` : '관찰일지')) }; }
      case 'exp': return { t: md(ymd(g(/실험\s*기간\s*[:：]\s*(.+)/))) + (g(/실험\s*명\s*[:：]\s*(.+)/) || '실험 보고서') };
      case 'pap': return { t: g(/^\s*제목\s*[:：]\s*(.+)$/m) || '학회 논문' };
      case 'kim': { const tt = g(/^\s*제목\s*[:：]\s*(.+)$/m), m = tt.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
        return { t: (m ? `{${+m[1]}/${+m[2]}} ` : '') + (tt || '기밀 문서') }; }
      case 'cal': { const m = t.match(/(\d{4})\D(\d{1,2})\D(\d{1,2})\s*[~〜-]\s*(\d{1,2})\D(\d{1,2})/);   // 제목에 {날짜}를 안 붙여요 (작품 속 오늘이 앞서 나가지 않게)
        return { t: m ? `주간 일정 · ${+m[2]}/${+m[3]} ~ ${+m[4]}/${+m[5]}` : '주간 일정' }; }
      case 'club': { const nm = g(/^\s*모임명\s*[:：]\s*(.+)$/m), ab = g(/^\s*줄임말\s*[:：]\s*(.+)$/m), new1 = /^\s*(?:```\s*)?\s*동호회\s*결성/.test(t);
        const dm = (new1 ? g(/^\s*창립일\s*[:：]\s*(.+)$/m) : g(/^\s*날짜\s*[:：]\s*(.+)$/m)).match(/(\d{1,2})\s*[月\/.월]\s*(\d{1,2})/), d = dm ? `{${+dm[1]}/${+dm[2]}} ` : '';
        return { t: d + (new1 ? `${nm || '동호회'} 결성` : `[${ab || nm || '동호회'}] ${g(/^\s*제목\s*[:：]\s*(.+)$/m) || g(/^\s*글\s*종류\s*[:：]\s*(.+)$/m) || '활동'}`) }; }
      case 'news': return { t: md(ymd(g(/^\s*\[날짜\]\s*(.+)$/m))) + (g(/^\s*\[제목\]\s*(.+)$/m) || '뉴스') };
      case 'ch2': { const nos = (t.match(/^\s*(\d+)\s*:/gm) || []).map(x => parseInt(x, 10)), last = nos.length ? Math.max(...nos) : 0;
        return { t: md(ymd(g(/^\s*\d+\s*:.*?:\s*(\d{4}\/\d{1,2}\/\d{1,2})/m))) + (g(/^\s*\[스레\]\s*(.+)$/m) || '401ch') + (last ? ` (${last})` : '') }; }
    }
    return null;
  }
  const input = $('input'), title = $('title');

  let items = store.json(KEY, []);
  items.forEach(it => { it.type = it.type || 'main'; it.cat = it.cat || Meta.defaultCat(); });
  let tab = store.get('wb.drawerTab', 'main');
  const PIN = ['main', 'journal', 'kim'];
  let pickMode = false; const picked = new Set();

  const save = () => store.setJson(KEY, items);
  const CIRCLE = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  const circ = n => CIRCLE[n - 1] || `(${n})`;
  const sameGroup = (a, b) => a.cat === b.cat && a.type === b.type && a.base.trim() === b.base.trim();
  const nextNo = it => items.filter(x => x !== it && sameGroup(x, it)).reduce((m, x) => Math.max(m, x.no), 0) + 1;

  // 화면에 보일 제목: 같은 묶음이 2개 이상이면 번호 붙이기
  const fullTitle = it => {
    const base = it.base.trim();
    if (!base) return '';
    return items.filter(x => sameGroup(x, it)).length > 1 ? `${base} ${circ(it.no)}` : base;
  };

  // 글 요약: 상태창 수, 사진 수, 글자 수, 처음·끝 문장
  const summary = text => {
    const noFence = text.replace(/```[\s\S]*?```/g, '');
    const lines = noFence.split('\n').map(l => l.trim())
      .filter(l => l && !l.startsWith('![') && !/^\[.*\|.*\]$/.test(l) && !/^[─━]+$/.test(l));
    const clean = l => l.replace(/[*`=~]/g, '');
    return {
      status: (text.match(/^\s*\[[^\]]*\|[^\]]*\|[^\]]*\]\s*$/gm) || []).length,
      images: (text.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length,
      chars: text.replace(/\s/g, '').length,
      first: clean(lines[0] || ''),
      last: clean(lines[lines.length - 1] || '')
    };
  };

  // 담은 시각 (예전 글은 id 안의 시각으로)
  const addedAt = it => it.addedAt || parseInt(String(it.id).slice(0, -4), 36) || Date.now();

  /* ---------- 담기 ---------- */
  // obj: { text, base, type, cat, request, storyDate }
  function add(obj) {
    const it = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      base: (obj.base || '').trim(), no: 1, text: obj.text, type: obj.type || 'main',
      cat: obj.cat || Workbench.currentCat(), request: obj.request || '',
      storyDate: obj.storyDate || (obj.type === 'main' || !obj.type ? Classifier.headerDate(obj.text) : ''),
      done: false, bookmark: null, vaultAt: 0, addedAt: Date.now()
    };
    it.no = nextNo(it);
    items.push(it);
    return it.id;
  }
  function addMany(list) { const ids = list.map(add); save(); render(); return ids; }
  function removeIds(ids) { items = items.filter(x => !ids.includes(x.id)); save(); render(); }

  function setInput(value) {
    input.value = value;
    input.dispatchEvent(new Event('wb-changed'));
    Workbench.refresh();
  }

  $('cutBtn').onclick = () => {
    const v = input.value;
    if (!v.trim()) return toast('붙여넣은 로그가 없어요 (｡•́︿•̀｡)');
    let pos = input.selectionEnd;                      // 커서가 있는 줄의 끝까지 (문장 중간이 잘리지 않게)
    const nl = v.indexOf('\n', pos);
    pos = nl === -1 ? v.length : nl;
    const part = v.slice(0, pos).trim();
    if (!part) return toast('✂ 나누고 싶은 곳에 커서를 두고 눌러 주세요');
    add({ text: part, base: title.value, type: 'main' }); save(); showTab('main');
    setInput(v.slice(pos).replace(/^\s+/, ''));
    input.focus(); input.setSelectionRange(0, 0); input.scrollTop = 0;
    toast('🗄 본편 서랍에 담았어요!');
  };

  $('cutAllBtn').onclick = () => {
    if (!input.value.trim()) return toast('남은 로그가 없어요 (｡•́︿•̀｡)');
    add({ text: input.value.trim(), base: title.value, type: 'main' }); save(); showTab('main');
    setInput('');
    toast('📦 전부 본편 서랍에 담았어요!');
  };

  /* ---------- 서랍 그리기 ---------- */
  function showTab(t) { tab = t; store.set('wb.drawerTab', t); render(); }

  function render() {
    // 탭
    // 자주 쓰는 서랍(본편·관찰일지·기밀 문서)은 늘 · 나머지는 글이 있거나 지금 보고 있을 때만 · 전부는 ⋯ 기타
    const cnt = k => items.filter(x => x.type === k).length;
    const shown = Object.keys(TYPES).filter(k => PIN.includes(k) || k === tab || cnt(k));
    const rest = Object.keys(TYPES).filter(k => !shown.includes(k));
    $('drawerTabs').innerHTML = shown.map(k => {
      const t = TYPES[k], n = cnt(k), left = items.filter(x => x.type === k && !x.done).length;
      return `<button class="dtab ${k === tab ? 'on' : ''} ${n ? '' : 'zero'}" data-tab="${k}">${t.icon} ${t.name} <b>${n}</b>${left && left !== n ? `<small>안 올림 ${left}</small>` : ''}</button>`;
    }).join('') + (rest.length ? `<button class="dtab dtab-more" data-more="1">⋯ 기타 <small>${rest.length}</small></button>` : '');
    // 📮 아직 안 올린 것 한눈에
    let lf = $('drawerLeft');
    if (!lf) { lf = document.createElement('div'); lf.id = 'drawerLeft'; lf.className = 'dw-left'; $('drawerTabs').before(lf); }
    const lefts = Object.entries(TYPES).filter(([k]) => k !== 'ooc').map(([k, t]) => [k, t, items.filter(x => x.type === k && !x.done).length]).filter(x => x[2]);
    lf.innerHTML = lefts.length ? '📮 아직 안 올린 것 · ' + lefts.map(([k, t, n]) => `<button data-tab="${k}">${t.icon} ${t.name} <b>${n}</b></button>`).join(' ') : '📮 전부 올렸어요 ♡';
    lf.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); };

    const list = items.filter(x => x.type === tab).sort((a, b) => addedAt(a) - addedAt(b));   // 최근에 담은 게 맨 아래
    $('drawerEmpty').hidden = list.length > 0;
    $('drawerEmpty').innerHTML = tab === 'main'
      ? '본편 서랍이 비어 있어요 ♪<br><small>위에서 ✂ 여기까지! 를 누르면 커서까지의 글이 여기에 담겨요</small>'
      : `${TYPES[tab].name} 서랍이 비어 있어요 ♪<br><small>로그를 붙여넣으면 ${TYPES[tab].name}은(는) 자동으로 여기에 담겨요</small>`;

    $('drawer').innerHTML = list.map((it, i) => {
      const s = summary(it.text);
      const ft = fullTitle(it);
      return `
      <li class="dw ${it.done ? 'done' : ''} ${pickMode && picked.has(it.id) ? 'picked' : ''}" data-id="${it.id}">
        <div class="dw-no">${pickMode ? `<input type="checkbox" class="dw-chk" ${picked.has(it.id) ? 'checked' : ''} aria-label="고르기">` : String(i + 1).padStart(2, '0')}</div>
        <div class="dw-main">
          <div class="dw-top">
            <button class="dw-cat" data-act="cat" title="채팅방 바꾸기">🏷 ${esc(Meta.catName(it.cat))}</button>
            <input class="dw-title" value="${esc(it.base)}" placeholder="(제목 없음)" title="제목 고치기">
            <span class="dw-num">${ft && ft !== it.base.trim() ? circ(it.no) : ''}</span>
            ${it.done ? '<span class="dw-stamp">UP♡</span>' : ''}
            ${it.vaultAt ? `<span class="dw-saved" title="보관함 저장: ${fmt.date(it.vaultAt)}">💾</span>` : ''}
            ${it.bookmark != null ? '<span class="dw-saved" title="책갈피">🔖</span>' : ''}
            ${it.edited ? '<span class="dw-saved" title="편집함">✏</span>' : ''}
          </div>
          <div class="dw-meta"><span class="dw-added" title="서랍에 담은 시각">🕰 ${fmt.dateTime(addedAt(it))} 담음</span> · ${it.storyDate ? `📅 ${esc(it.storyDate)} · ` : ''}${it.type === 'main' ? `상태창 <b>${s.status}</b> · ` : ''}사진 <b>${s.images}</b> · <b>${s.chars.toLocaleString()}</b>자</div>
          ${POST[it.type] ? `<div class="dw-post">📮 그냥 붙여넣기 → <b>${POST[it.type]}</b></div>` : ''}
          ${it.request ? `<div class="dw-req"><span>내 요청</span>${esc(it.request.replace(/\s+/g, ' ').slice(0, 80))}${it.request.length > 80 ? '…' : ''}</div>` : ''}
          <div class="dw-peek"><span>처음</span>${esc(s.first.slice(0, 46))}${s.first.length > 46 ? '…' : ''}</div>
          <div class="dw-peek"><span>끝</span>${esc(s.last.slice(-46))}</div>
        </div>
        <div class="dw-btns">
          ${it.type === 'main' ? '<button class="btn mini pink" data-act="edit">✎ 편집</button>' : ''}
          ${it.type === 'main' ? '<button class="btn mini" data-act="back" title="붙여넣기 칸 맨 위로">↩ 되돌리기</button>' : ''}
          <button class="btn mini${it.type === 'main' ? ' white' : ' pink'}" data-act="copy" title="${POST[it.type] ? '블로그 일반 편집기에 그냥 붙여넣기' : '블로그에 바로 붙일 글 (HTML 모드)'}">📋 복사</button>
          <button class="btn mini white dw-more" data-act="more" title="제목 · 보기 · 보관함 · 옮기기 · 지우기">⋯</button>
        </div>
      </li>`;
    }).join('');
    // ✓ 올린 글 정리 = 고르기 모드
    $('drawerWin').classList.toggle('dw-picking', pickMode);
    let bar = $('dwPickBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'dwPickBar'; bar.className = 'dw-pickbar'; $('drawer').after(bar); }
    bar.hidden = !pickMode;
    if (pickMode) {
      const n = [...picked].filter(id => items.some(x => x.id === id)).length;
      bar.innerHTML = `<span class="dw-pick-n">✓ <b>${n}</b>개 골랐어요</span>
        <button class="btn mini white" data-pk="all">${list.length && list.every(x => picked.has(x.id)) ? '다 풀기' : '이 서랍 전부'}</button>
        <button class="btn mini pink" data-pk="done" ${n ? '' : 'disabled'}>✓ 올렸어요</button>
        <button class="btn mini white" data-pk="undone" ${n ? '' : 'disabled'}>↺ 안 올림</button>
        <button class="btn mini white" data-pk="del" ${n ? '' : 'disabled'}>🗑 지우기</button>
        <button class="btn mini white" data-pk="close">닫기</button>`;
    }
    $('drawerClear').textContent = pickMode ? '✕ 그만 고르기' : '✓ 올린 글 정리';
    window.dispatchEvent(new Event('drawer-changed'));
  }

  $('drawerTabs').addEventListener('click', async e => {
    if (e.target.closest('[data-more]')) {
      const pick = await Modal.choose('🗄 어느 서랍을 볼까요?', Object.entries(TYPES).map(([k, t]) => {
        const n = items.filter(x => x.type === k).length; return { value: k, label: `${t.icon} ${t.name} · ${n}개` }; }), tab);
      if (pick) showTab(pick);
      return;
    }
    const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab);
  });

  /* ---------- 글 하나 → 보관함용 정보 ---------- */
  const toPost = it => ({
    id: it.id, title: fullTitle(it), cat: it.cat, type: it.type, text: it.text, request: it.request,
    edited: it.edited || '', editedCss: it.editedCss, bookmark: it.bookmark,
    storyDate: it.storyDate, savedAt: Date.now(), stats: (({ status, images, chars }) => ({ status, images, chars }))(summary(it.text))
  });

  /* ---------- 서랍 안 버튼들 ---------- */
  $('drawer').addEventListener('click', async e => {
    if (pickMode) {
      const li = e.target.closest('.dw'); if (!li || e.target.closest('.dw-title')) return;
      const id = li.dataset.id; picked.has(id) ? picked.delete(id) : picked.add(id); render(); return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const it = items.find(x => x.id === btn.closest('.dw').dataset.id);
    if (!it) return;
    const name = `「${fullTitle(it) || '제목 없음'}」`;

    switch (btn.dataset.act) {
      case 'copy': {
        const structured = it.type !== 'journal' || (window.Journal && Object.keys(Journal.parse(it.text).sec).length >= 2);
        if (POST[it.type] && structured) {   // 📮 특별 로그 → 원문 그대로 (블로그가 첫 줄 표시 보고 알아서 그려요)
          toast(await copyText(rawOf(it)) ? `📋 ${name} 복사! 티스토리 일반 편집기에 그냥 붙여넣고 「${POST[it.type]}」 고르면 끝 ♪` : '⚠️ 복사가 안 됐어요');
          break;
        }
        const { html } = LogConverter.renderItem(it, fullTitle(it));
        toast(await copyText(html) ? `📋 ${name} 복사 완료!` : '⚠️ 복사가 안 됐어요');
        break;
      }
      case 'title': {
        const pt = postTitle(it); if (!pt) return;
        toast(await copyText(pt.t) ? (pt.miss ? '🏷 날짜를 못 찾아서 {00/00} 으로 복사했어요' : `🏷 ${pt.t.trim()} 복사!`) : '⚠️ 복사가 안 됐어요');
        break;
      }
      case 'open': {   // 원문 그대로 전용 탭 입력칸에 넣고 이동
        const o = OPEN[it.type]; if (!o) return;
        const had = store.get(o[0], '').trim();
        if (had && had !== it.text.trim() && !await Modal.confirm(`${o[2]} 탭에 쓰던 글이 있어요.<br>이 글로 바꿔서 열까요?`, { ok: '바꿔서 열기' })) return;
        store.set(o[0], it.text);
        location.href = o[1];
        break;
      }
      case 'view':
        if (it.edited) Steps.go(2, it.id);
        else Workbench.show(it.text, fullTitle(it), `${TYPES[it.type].icon} ${fullTitle(it) || '제목 없음'}`);
        break;
      case 'edit':
        Steps.go(2, it.id);
        break;
      case 'more': {
        const acts = [
          it.type !== 'ooc' && { value: 'title', label: '🏷 블로그 글 제목 복사' },
          OPEN[it.type] && { value: 'open', label: `✏ ${OPEN[it.type][2]} 탭에서 다듬기` },
          { value: 'view', label: '👀 미리보기' },
          { value: 'vault', label: it.vaultAt ? `💾 보관함에 다시 저장 (${fmt.date(it.vaultAt).slice(5)})` : '💾 보관함에 저장' },
          { value: 'done', label: it.done ? '↺ 안 올림으로' : '✓ 올렸어요' },
          it.type !== 'main' && { value: 'move', label: '🔀 다른 서랍으로 옮기기' },
          { value: 'cat', label: '🏷 채팅방 바꾸기' },
          { value: 'del', label: '🗑 서랍에서 지우기' }
        ].filter(Boolean);
        let a = null;
        const ask = Modal.open({ title: name, html: `<div class="wb-acts">${acts.map(x => `<button data-v="${x.value}" class="${x.value === 'del' ? 'wb-del' : ''}">${x.label}</button>`).join('')}</div>`, buttons: [{ label: '닫기', value: null, cls: 'white' }] });
        setTimeout(() => { const box = [...document.querySelectorAll('.md-box')].pop(); if (box) box.querySelector('.wb-acts').onclick = e => { const v = e.target.closest('[data-v]'); if (v) { a = v.dataset.v; box.querySelector('.md-x').click(); } }; }, 0);
        await ask;
        if (!a) return;
        const fake = document.createElement('button'); fake.dataset.act = a;
        const li = btn.closest('.dw'); li.appendChild(fake); fake.click(); fake.remove();
        break;
      }
      case 'done':
        it.done = !it.done; save(); render();
        break;
      case 'cat': {
        const pick = await Modal.choose('🏷 채팅방 고르기', Meta.cats().map(c => ({ value: c.id, label: c.name })), it.cat);
        if (!pick || pick === it.cat) return;
        if (!await Modal.confirm(`${name}의 카테고리를<br><b>${esc(Meta.catName(it.cat))}</b> → <b>${esc(Meta.catName(pick))}</b><br>(으)로 변경하시겠어요?`)) return;
        it.cat = pick; it.no = nextNo(it); save(); render();
        toast('🏷 카테고리를 바꿨어요');
        break;
      }
      case 'move': {
        const pick = await Modal.choose('🔀 어느 서랍으로 옮길까요?', Object.entries(TYPES).map(([k, t]) => ({ value: k, label: `${t.icon} ${t.name}` })), it.type);
        if (!pick || pick === it.type) return;
        it.type = pick; it.no = nextNo(it); save(); render();
        toast(`🔀 ${TYPES[pick].name} 서랍으로 옮겼어요`);
        break;
      }
      case 'back':
        if (!await Modal.confirm(`${name}을(를)<br>붙여넣기 칸 맨 위로 되돌릴까요?`)) return;
        setInput(it.text + (input.value.trim() ? '\n\n' + input.value : ''));
        items = items.filter(x => x !== it); save(); render();
        toast('↩ 붙여넣기 칸으로 되돌렸어요');
        break;
      case 'del':
        if (!await Modal.confirm(`${name}을(를) 서랍에서 지울까요?` + (it.vaultAt ? '<br><small>(보관함에 저장된 건 그대로 남아요)</small>' : ''), { ok: '지울래요' })) return;
        items = items.filter(x => x !== it); save(); render();
        break;
      case 'vault': {
        btn.disabled = true; btn.textContent = '⏳ 저장 중…';
        try { if (await saveToVault(it)) toast(`💾 ${name} 보관함에 저장했어요!`); }
        catch (err) { Modal.alert('⚠️ 보관함 저장 실패<br><small>' + esc(err.message) + '</small>'); render(); }
        break;
      }
    }
  });

  // 제목 고치기
  $('drawer').addEventListener('change', e => {
    if (!e.target.classList.contains('dw-title')) return;
    const it = items.find(x => x.id === e.target.closest('.dw').dataset.id);
    if (!it) return;
    const base = e.target.value.trim();
    if (base !== it.base) { it.base = base; it.no = nextNo(it); save(); render(); }
  });

  // ✓ 올린 글 정리 = 체크박스로 골라서 한꺼번에 「올렸어요」 · 「안 올림」 · 지우기
  $('drawerClear').onclick = () => { pickMode = !pickMode; picked.clear(); render(); };
  document.addEventListener('click', async e => {
    const b = e.target.closest('#dwPickBar [data-pk]'); if (!b) return;
    const sel = items.filter(x => picked.has(x.id));
    switch (b.dataset.pk) {
      case 'close': pickMode = false; picked.clear(); render(); break;
      case 'all': {
        const list = items.filter(x => x.type === tab), allOn = list.length && list.every(x => picked.has(x.id));
        list.forEach(x => allOn ? picked.delete(x.id) : picked.add(x.id)); render(); break;
      }
      case 'done': case 'undone':
        sel.forEach(x => x.done = b.dataset.pk === 'done'); save();
        toast(b.dataset.pk === 'done' ? `✓ ${sel.length}개 UP♡ 도장 꾹!` : `↺ ${sel.length}개를 안 올림으로`);
        pickMode = false; picked.clear(); render(); break;
      case 'del': {
        const fv = window.Fav ? Fav.fromDrawer(sel, true) : 0;
        if (fv) {   // ⭐ 표시만 하고 즐겨찾기엔 아직 안 담은 곳이 있으면 먼저 옮기기
          const r = await Modal.open({ title: '⭐ 잠깐만요!', html: `<p class="md-msg">지울 글 안에 <b>⭐ 표시만 하고 즐겨찾기엔 안 담은 곳 ${fv}개</b>가 있어요.<br>서랍에서 지우면 같이 사라져요!</p>`,
            buttons: [{ label: '취소', value: null, cls: 'white' }, { label: '그냥 지우기', value: 'skip', cls: 'white' }, { label: '⭐ 옮기고 지우기', value: 'move', cls: 'pink', primary: true }] });
          if (!r) return;
          if (r === 'move') toast(`⭐ ${Fav.fromDrawer(sel)}개 즐겨찾기로 옮겼어요`);
        } else if (!await Modal.confirm(`고른 글 ${sel.length}개를 서랍에서 지울까요?` + (sel.some(x => x.vaultAt) ? '<br><small>(보관함에 저장된 건 그대로 남아요)</small>' : ''), { ok: '지울래요' })) return;
        items = items.filter(x => !picked.has(x.id)); save();
        pickMode = false; picked.clear(); render(); break;
      }
    }
  });

  window.addEventListener('meta-changed', render);
  render();

  // 다른 곳(편집기·복사 단계)에서 쓰는 도구
  async function saveToVault(it) {
    if (!Vault.configured()) {
      if (await Modal.confirm('깃허브 보관함이 아직 연결되지 않았어요.<br>보관함 페이지에서 연결할까요?', { ok: '연결하러 가기' })) location.href = 'vault.html';
      return false;
    }
    await Vault.savePost(toPost(it));
    it.vaultAt = Date.now(); save(); render();
    return true;
  }

  return {
    addMany, removeIds, showTab, fullTitle, saveToVault, postTitle,
    all: () => items,
    get: id => items.find(x => x.id === id),
    persist() { save(); render(); },
    quietSave() { save(); },
    moveCat(from, to) { items.forEach(x => { if (x.cat === from) { x.cat = to; } }); items.forEach(x => x.no = x.no || 1); save(); render(); },
    bookmarked: () => items.filter(x => x.bookmark != null),
    TYPES
  };
})();
