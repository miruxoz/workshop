/* =========================================================
   ⭐ 즐겨찾기 페이지 (fav.html)
   · 찾기 · 누가 · 분위기 · 공개 여부로 골라 보기 / 한 페이지 15개
   · 카드마다 🌐 공개 켜고 끄기 · ✎ 고치기 · 📋 복사 · 🗑 지우기
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const PER = 15;
  const F = { q: '', who: [], mood: [], pub: 'all', sort: store.get('fav.sort', 'new'), page: 1 };
  let seed = Math.random();

  /* ---------- 저장 상태 ---------- */
  const ST = { local: ['🔌 보관함이 연결 안 돼서 이 브라우저에만 있어요 (🗂 보관함에서 연결)', 'bad'], loading: ['☁ 불러오는 중…', ''], saving: ['💾 저장 중…', ''], ok: ['✓ 깃허브에 저장됨', 'ok'] };
  function showState(s) {
    const el = $('fpSt'); s = s || Fav.state();
    const v = s.startsWith('err:') ? ['⚠️ ' + s.slice(4), 'bad'] : ST[s] || ['', ''];
    el.textContent = v[0]; el.className = 'fp-st ' + v[1];
  }
  window.addEventListener('fav-state', e => showState(e.detail));

  /* ---------- 글 → 보기 좋게 (대사·지문 나눠서) ---------- */
  function bodyHtml(t) {
    return t.split('\n').map(l => {
      const s = l.trim();
      if (!s) return '<p class="e"></p>';
      if (/^\*.*\*$/.test(s)) return `<p class="n">${esc(s.slice(1, -1))}</p>`;
      if (/「|」|『|^"|^“|[｜|]\s*「/.test(s)) return `<p class="d">${esc(s)}</p>`;
      return `<p>${esc(s)}</p>`;
    }).join('');
  }
  const link = it => it.url || (it.title ? 'https://anonekyohei.tistory.com/search/' + encodeURIComponent(it.title) : '');

  /* ---------- 고르기 칸 ---------- */
  function drawFilter() {
    const items = Fav.all(), cnt = k => { const m = {}; items.forEach(x => (x[k] || []).forEach(v => m[v] = (m[v] || 0) + 1)); return m; };
    const wc = cnt('who'), mc = cnt('mood');
    const whoList = Fav.WHO.concat(Object.keys(wc).filter(w => !Fav.WHO.includes(w)).sort((a, b) => wc[b] - wc[a]));
    const moodList = Fav.MOOD.filter(m => mc[m]).concat(Object.keys(mc).filter(m => !Fav.MOOD.includes(m)));
    $('fpWho').innerHTML = '<b>🙋 누가</b>' + whoList.map(w => `<button class="fp-chip${F.who.includes(w) ? ' on' : ''}" data-who="${esc(w)}">${esc(w)}<small>${wc[w] || 0}</small></button>`).join('');
    $('fpMood').innerHTML = '<b>🫧 분위기</b>' + (moodList.length ? moodList.map(m => `<button class="fp-chip${F.mood.includes(m) ? ' on' : ''}" data-mood="${esc(m)}">${esc(m)}<small>${mc[m]}</small></button>`).join('') : '<small style="color:#bbb">아직 없어요</small>');
    document.querySelectorAll('[data-pub]').forEach(b => b.classList.toggle('on', b.dataset.pub === F.pub));
    $('fpSort').value = F.sort;
  }
  document.querySelector('.fp-filter').addEventListener('click', e => {
    const b = e.target.closest('.fp-chip'); if (!b) return;
    const tog = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : arr.concat(v);
    if (b.dataset.who) F.who = tog(F.who, b.dataset.who);
    else if (b.dataset.mood) F.mood = tog(F.mood, b.dataset.mood);
    else if (b.dataset.pub) F.pub = b.dataset.pub;
    F.page = 1; render();
  });
  let qt; $('fpQ').oninput = () => { clearTimeout(qt); qt = setTimeout(() => { F.q = $('fpQ').value.trim().toLowerCase(); F.page = 1; render(); }, 200); };
  $('fpSort').onchange = () => { F.sort = $('fpSort').value; store.set('fav.sort', F.sort); seed = Math.random(); F.page = 1; render(); };

  function filtered() {
    let a = Fav.all().filter(x =>
      (!F.q || [x.body, x.title, x.memo, x.date, (x.who || []).join(' '), (x.mood || []).join(' ')].join('\n').toLowerCase().includes(F.q)) &&
      F.who.every(w => (x.who || []).includes(w)) &&
      F.mood.every(m => (x.mood || []).includes(m)) &&
      (F.pub === 'all' || (F.pub === '1') === (x.pub !== false)));
    const dk = x => (x.date || '').replace(/[^\d]/g, '') || '99999999';
    if (F.sort === 'old') a = a.slice().sort((p, q) => p.at - q.at);
    else if (F.sort === 'story') a = a.slice().sort((p, q) => dk(p).localeCompare(dk(q)) || p.at - q.at);
    else if (F.sort === 'rand') { const h = s => { let n = 0; for (const c of s + seed) n = (n * 31 + c.charCodeAt(0)) | 0; return n; }; a = a.slice().sort((p, q) => h(p.id) - h(q.id)); }
    return a;
  }

  /* ---------- 카드 ---------- */
  function card(it) {
    const u = link(it), long = it.body.split('\n').length > 9 || it.body.length > 420;
    return `<article class="fp-card${it.pub === false ? ' priv' : ''}${long ? ' fold' : ''}" data-id="${it.id}">
      <div class="fp-body">${bodyHtml(it.body)}</div>
      ${long ? '<button class="fp-more" data-act="more">▼ 펼쳐 보기</button>' : ''}
      ${it.memo ? `<div class="fp-memo">${esc(it.memo)}</div>` : ''}
      <div class="fp-meta">
        ${it.title ? `<span>📖 ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(it.title)}</a>` : esc(it.title)}</span>` : '<span>📖 (로그 이름 없음)</span>'}
        ${it.date ? `<span>📅 ${esc(it.date)}</span>` : ''}
        ${(it.who || []).map(w => `<span class="fp-tag w">${esc(w)}</span>`).join('')}
        ${(it.mood || []).map(m => `<span class="fp-tag">${esc(m)}</span>`).join('')}
        <span class="fp-acts">
          <button class="pub${it.pub !== false ? ' on' : ''}" data-act="pub" title="블로그에 보이기 켜고 끄기">${it.pub !== false ? '🌐 공개' : '🔒 작업대만'}</button>
          <button data-act="edit">✎</button><button data-act="copy">📋</button><button data-act="del">🗑</button>
        </span>
      </div>
    </article>`;
  }

  function render() {
    drawFilter();
    const all = Fav.all(), list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER));
    F.page = Math.min(F.page, pages);
    $('fpTotal').textContent = `(${all.length}개 · 🌐 ${all.filter(x => x.pub !== false).length})`;
    $('fpCount').textContent = list.length === all.length ? '' : `골라 보는 중: ${list.length}개`;
    $('fpList').innerHTML = list.slice((F.page - 1) * PER, F.page * PER).map(card).join('');
    $('fpEmpty').hidden = !!list.length;
    $('fpEmpty').innerHTML = all.length ? '조건에 맞는 게 없어요 (｡•́︿•̀｡)' : '아직 담은 게 없어요 ☆<br><small>작업대에서 좋아하는 문장을 드래그하고 ⭐ 담기를 눌러 보세요</small>';
    $('fpPager').innerHTML = pages < 2 ? '' : `<button data-pg="${F.page - 1}" ${F.page < 2 ? 'disabled' : ''}>◀</button>` +
      Array.from({ length: pages }, (_, i) => `<button data-pg="${i + 1}" class="${i + 1 === F.page ? 'on' : ''}">${i + 1}</button>`).join('') +
      `<button data-pg="${F.page + 1}" ${F.page >= pages ? 'disabled' : ''}>▶</button>`;
  }
  $('fpPager').onclick = e => { const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; F.page = +b.dataset.pg; render(); $('fpList').scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  $('fpList').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const c = b.closest('.fp-card'), it = Fav.get(c.dataset.id); if (!it) return;
    switch (b.dataset.act) {
      case 'more': c.classList.remove('fold'); b.remove(); break;
      case 'pub': Fav.update(it.id, { pub: it.pub === false }); toast(it.pub !== false ? '🌐 블로그에 보이게 했어요' : '🔒 작업대에서만 보여요'); break;
      case 'edit': await Fav.dialog({}, it.id); break;
      case 'copy': toast(await copyText(it.body) ? '📋 복사했어요' : '⚠️ 복사 실패'); break;
      case 'del':
        if (await Modal.confirm('이 즐겨찾기를 지울까요?<br><small>⚠ 되돌릴 수 없어요</small>', { ok: '지울래요' })) { Fav.remove(it.id); toast('🗑 지웠어요'); }
        break;
    }
  });

  /* ---------- 위 버튼들 ---------- */
  $('fpNew').onclick = () => Fav.dialog({ body: '' });
  $('fpPull').onclick = () => Fav.pull();
  $('fpImport').onclick = async () => {
    const items = store.json('wb.drawer', []) || [], n = Fav.fromDrawer(items, true);
    if (!n) return Modal.alert('서랍에 아직 안 가져온 ⭐ 표시가 없어요 ♪<br><small>(② 편집의 ⭐ 즐겨찾기로 표시한 곳 · 이미 담은 건 빼고 세요)</small>');
    if (!await Modal.confirm(`서랍 글에 ⭐ 표시한 곳 <b>${n}개</b>를 즐겨찾기로 가져올까요?<br><small>누가는 자동으로 찾아 넣고, 분위기는 나중에 ✎ 로 달면 돼요</small>`, { ok: '가져올래요' })) return;
    toast(`📥 ${Fav.fromDrawer(items)}개 가져왔어요!`);
  };

  window.addEventListener('fav-changed', render);
  render(); showState(); Fav.pull();
})();
