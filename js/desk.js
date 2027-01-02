/* =========================================================
   🫧 야옹이의 작업실 — 틀 (모든 페이지 공용)
   · 위 제목줄 · 메뉴(폰 = 아래 탭 / PC = 왼쪽) · 🧩 위젯(PC = 오른쪽 / 폰 = 옆에서) · ⬆ TOP
   · 누를 때마다 하트 · 큰 버튼은 꾹 눌림
   · 페이지 이름·묶음은 아래 PAGES 만 고치면 돼요
   · common.js 바로 다음에 불러와요 (widget.js 보다 먼저)
   ========================================================= */
const Desk = (() => {
  /* 🔤 내 폰트가 붙을 때까지 글자를 잠깐 숨겨요 (Mona → 몽폰트로 바뀌는 깜빡임 없애기 · 최대 1.2초) */
  (() => {
    const H = document.documentElement;
    let on = false;
    try { on = !!(JSON.parse(localStorage.getItem('vault.cfg') || '{}') || {}).token && !!localStorage.getItem('myfonts.faces'); } catch (e) {}
    if (on && !H.classList.contains('dk-fok')) { H.classList.add('dk-fw'); setTimeout(() => H.classList.add('dk-fok'), 1200); }
    if (!window.MyFonts && !document.querySelector('script[src*="myfonts.js"]')) {
      const s = document.createElement('script'); s.src = 'js/myfonts.js?v=1221a'; document.head.appendChild(s);
    }
  })();
  /* [아이콘, 이름, 영어, 묶음] — 묶음 = 왼쪽 메뉴에서 켜질 칸 */
  const PAGES = {
    'workbench.html': ['🛠', '작업대', 'workbench', 'book'],
    'excerpt.html': ['✂️', '발췌', 'excerpt', 'book'],
    'excerpt-line.html': ['💬', '라인 발췌', 'line excerpt', 'book'],
    'post-queue.html': ['📮', '발행 대기함', 'post queue', 'book'],
    'inbox.html': ['📥', '우편함', 'inbox', 'book'],
    'scrap.html': ['📎', '스크랩', 'scrap', 'ooc'],
    'assets.html': ['🧺', '소재', 'assets', 'deco'],
    'cutout.html': ['🧪', '누끼 따기', 'cutout', 'deco'],
    'vault.html': ['🗂', '보관함', 'archive', 'book'],
    'view.html': ['🗂', '글 보기', 'view', 'book'],
    'fav.html': ['🔖', '북마크', 'bookmark', 'book'],
    'journal.html': ['📔', '관찰일지 · OOC', 'journal', 'ooc'],
    'news.html': ['📰', '뉴스', 'news', 'ooc'],
    '2ch.html': ['💬', '401ch', '401ch', 'ooc'],
    'mail-desk.html': ['✉️', '메일', 'mail', 'ooc'],
    'chat-seal.html': ['🔒', '대사 봉인함', 'seal', 'ooc'],
    'phone.html': ['📱', '쿄헤이 폰', 'phone', 'ooc'],
    'lab.html': ['🎨', '실험실', 'lab', 'deco'],
    'emoji.html': ['🖼', '이모지', 'emoji', 'deco'],
    'fonts.html': ['🔤', '폰트', 'fonts', 'deco'],
    'cal-deco.html': ['📅', '캘린더 꾸미기', 'calendar', 'deco'],
    'kim-tpl.html': ['🧾', '기밀문서 틀', 'template', 'deco'],
    'todo.html': ['✅', 'TO DO', 'to do', 'etc'],
    'commands.html': ['⌨', '명령어', 'commands', 'etc'],
    'links.html': ['🗃', '링크 모음', 'links', 'etc'],
    'ideas.html': ['💡', '아이디어 보관함', 'ideas', 'etc'],
  };
  const TABS = [['home', '🏠', '홈'], ['book', '📚', '책장'], ['ooc', '💌', 'OOC'], ['deco', '🎨', '꾸미기'], ['etc', '✨', 'ETC']];
  const WING = 'https://yokai.crd.co/assets/images/gallery03/58ed5769.gif?v=b4df531c';
  const HEART = 'https://64.media.tumblr.com/3b6be61e54d13f50c5a57d9738ebde92/tumblr_inline_mt19bkRcsz1qz4rgp.gif';

  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const home = file === 'index.html' || file === '';
  const page = PAGES[file] || null;
  const I = e => window.DeskIcons ? DeskIcons.of(e) : e;
  const body = document.body;
  // 🍓 팝업 장식 (딸기·생크림 줄 + 위아래 레이스) — common.js 의 Modal 이 md-box 안에 넣어요 · 위치는 desk.css
  const CAKE = {
    lace: 'https://64.media.tumblr.com/3e469409c0f5c52322625e2172f8c242/ed109873ef1837a6-6e/s400x600/fc8d9a050f2ced2290a318a083ccae4edf4d45a3.pnj',
    berry: 'https://64.media.tumblr.com/6bf6f2397ccdc6f4bac7b26311a68fad/adbb505bb12fd051-ad/s250x400/930efbb9b6916a82cabd6b7ca1f42e8db4445003.gifv',
    cream: 'https://64.media.tumblr.com/dabb628bbc0ab825d79391ba8b2fa45f/7c7c65348bf23477-55/s400x600/46750e267dbb5dd3c2fcd2c9620f9cbe119dcc23.gifv'
  };
  window.MD_DECO = '';   // 12/21: 딸기 케이크 장식 빼고 카드 팝업으로
  body.classList.add('dk');
  // 📱 아이폰: 글 칸을 누를 때 저절로 확대되는 것 막기 (손가락으로 벌려 확대하는 건 그대로 돼요)
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    const vp = document.querySelector('meta[name=viewport]');
    if (vp && !/maximum-scale/.test(vp.content)) vp.content += ', maximum-scale=1';
  }
  if (!home) body.classList.add('dk-sub');

  /* ---------- 위 제목줄 ---------- */
  const top = document.createElement('header');
  top.className = 'dk-top dk-ui';
  top.innerHTML = `${home ? '' : `<button class="dk-back" id="dkBack" title="뒤로">${I('◀')}</button>`}
    <h1><a href="index.html"><img class="text-emoji dk-wing" src="${WING}" alt=""></a><span id="dkTtl">${home ? '야옹이의 작업실' : esc(page ? page[1] : document.title.replace(/^.*♡\s*/, ''))}</span><small id="dkEn">${home ? 'workbench' : esc(page ? page[2] : '')}</small></h1>
    <button class="dk-ic dk-wg-btn" id="dkWgBtn" title="위젯">${I('🧩')}</button>`;
  body.prepend(top);
  const back = top.querySelector('#dkBack');
  if (back) back.onclick = () => {
    let same = false; try { same = document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    if (same && history.length > 1) history.back(); else location.href = 'index.html' + (page ? '#' + page[3] : '');
  };

  /* ---------- 메뉴 ---------- */
  const nav = document.createElement('nav');
  nav.className = 'dk-nav dk-ui';
  const curTab = home ? (location.hash.slice(1) || 'home') : (page ? page[3] : '');
  nav.innerHTML = TABS.map(([k, e, n]) => `<a class="dk-tb${k === curTab ? ' on' : ''}" href="index.html${k === 'home' ? '' : '#' + k}" data-go="${k}"><i>${I(e)}</i>${n}</a>`).join('');
  body.appendChild(nav);
  // 🫧 고른 탭 뒤 하늘색 박스 — 탭을 바꾸면 스르르 옮겨가요 (다른 페이지로 갔다 와도 전에 있던 자리에서 출발)
  const ind = document.createElement('span'); ind.className = 'dk-ind'; nav.prepend(ind);
  function moveInd(anim = true) {
    const on = nav.querySelector('.dk-tb.on');
    if (!on) { ind.style.opacity = 0; return; }
    if (!anim) ind.style.transition = 'none';
    ind.style.opacity = 1;
    ind.style.width = on.offsetWidth + 'px'; ind.style.height = on.offsetHeight + 'px';
    ind.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    try { sessionStorage.setItem('dk.ind', on.dataset.go); } catch (e) {}
    if (!anim) { ind.offsetWidth; ind.style.transition = ''; }
  }
  (() => {   // 처음: 전에 있던 탭 자리에 두고 → 지금 탭으로 미끄러지기
    let prev = ''; try { prev = sessionStorage.getItem('dk.ind') || ''; } catch (e) {}
    const now = nav.querySelector('.dk-tb.on'), from = prev && nav.querySelector(`.dk-tb[data-go="${prev}"]`);
    if (from && now && from !== now) { now.classList.remove('on'); from.classList.add('on'); moveInd(false); from.classList.remove('on'); now.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => moveInd())); }
    else moveInd(false);
  })();
  addEventListener('resize', () => moveInd(false));

  /* ---------- 🧩 위젯 ---------- */
  const dim = document.createElement('div'); dim.className = 'dk-wg-dim'; body.appendChild(dim);
  const wg = document.createElement('aside');
  wg.className = 'dk-wg dk-ui';
  wg.innerHTML = `<button class="dk-wg-x" id="dkWgX"><span class="dk-wg-tt"><img class="text-emoji" src="https://64.media.tumblr.com/0bd47ace6c57abceffd201629ec13718/9857ce15954efd5f-63/s75x75_c1/13761fdef1d24e4ffb7c4bd05553a2ea61f9ffb8.gif" alt="">위젯</span> <span>닫기 ›</span></button>
    <div class="dk-wgc"><h4><a href="todo.html"><i>${I('✅')}</i>TO DO</a><em>할 일</em></h4><div id="dkTodo"><small style="color:var(--mute)">불러오는 중…</small></div></div>
    <div class="dk-wgc dk-gal"><img src="gallery/1.jpg" alt="" loading="lazy"></div>
    <div class="dk-wgc"><h4><span><i>${I('📌')}</i>로그 현황</span><em>STATUS</em></h4><div id="dkStatus"><small style="color:var(--mute)">불러오는 중…</small></div></div>
    <div class="dk-wgc"><h4><span><i>${I('✍')}</i>메모 <small id="dkMemoState" style="color:var(--mute);font-size:10px"></small></span><em>MEMO</em></h4><textarea class="dk-memo" id="dkMemo" placeholder="아무거나 적어 두세요 ♪"></textarea></div>
    <div class="dk-wgc"><h4><span><i>${I('💽')}</i>저장 공간</span><em>STORAGE</em></h4><div id="dkSg"></div></div>`;
  body.appendChild(wg);
  const toggleWg = v => body.classList.toggle('dk-wgo', v);
  top.querySelector('#dkWgBtn').onclick = () => toggleWg();
  wg.querySelector('#dkWgX').onclick = () => toggleWg(false);
  dim.onclick = () => toggleWg(false);

  // ✅ TO DO (할일노트 data/todos.json)
  async function drawTodo() {
    let items = (store.json('todo.data', null) || {}).items;
    if (!items || !items.length) { try { items = (await (await fetch('data/todos.json?t=' + Date.now(), { cache: 'no-store' })).json()).items; } catch (e) { items = []; } }
    items = (items || []).filter(x => !x.del);
    const done = items.filter(x => x.done).length, left = items.filter(x => !x.done);
    const n = p => left.filter(x => (x.pri || 2) === p).length;
    const show = left.slice().sort((a, b) => (a.pri || 2) - (b.pri || 2) || (b.up || 0) - (a.up || 0)).slice(0, 5);
    wg.querySelector('#dkTodo').innerHTML = `<div class="dk-td-top"><div class="dk-ring" style="--p:${items.length ? Math.round(done / items.length * 100) : 0}"><b>${done}/${items.length}</b></div>
      <div class="dk-td-sum"><span><i class="p1"></i>먼저 <b>${n(1)}</b></span><span><i class="p2"></i>다음 <b>${n(2)}</b></span><span><i class="p3"></i>나중 <b>${n(3)}</b></span></div></div>` +
      (show.length ? show.map(x => `<a class="dk-td-it" href="todo.html"><span>${esc(x.text || x.t || '')}</span><em class="p${x.pri || 2}"></em></a>`).join('') : '<small style="color:var(--mute)">남은 할 일이 없어요 ♡</small>');
    window.dispatchEvent(new CustomEvent('desk-todo', { detail: { left: left.length, total: items.length } }));
  }
  // 💽 저장 공간
  function drawSg() {
    if (typeof Storage === 'undefined' || !Storage.list) return;
    const { total } = Storage.list(), p = Math.min(100, Math.round(total / (5 * 1024 * 1024) * 100));
    wg.querySelector('#dkSg').innerHTML = `<div class="dk-sg-bar${p >= 80 ? ' warn' : ''}"><i style="width:${Math.max(2, p)}%"></i></div>
      <div class="dk-st-row"><span>${Storage.kb(total)} / 5MB (${p}%)</span><button class="dk-mini" id="dkSgBtn">정리하기</button></div>
      <div class="dk-sg-bk"><button class="dk-mini pri" id="dkBkDn">⬇ 한 번에 백업</button><button class="dk-mini" id="dkBkUp">⬆ 불러오기</button></div>`;
    wg.querySelector('#dkSgBtn').onclick = () => Storage.show();
    if (typeof Backup !== 'undefined') { wg.querySelector('#dkBkDn').onclick = () => Backup.download(); wg.querySelector('#dkBkUp').onclick = () => Backup.restore(); }
  }

  /* ---------- ⬆ TOP ---------- */
  const tb = document.createElement('button');
  tb.className = 'dk-topbtn dk-ui'; tb.title = '맨 위로'; tb.innerHTML = I('⬆');
  body.appendChild(tb);
  tb.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  addEventListener('scroll', () => tb.classList.toggle('on', scrollY > 300), { passive: true });

  /* ---------- 💗 누를 때마다 하트 · 큰 버튼은 꾹 ---------- */
  document.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    for (let i = 0; i < 2; i++) {
      const h = document.createElement('img'); h.className = 'dk-heart'; h.src = HEART; h.alt = '';
      h.style.left = (e.clientX - 8 + (i ? 8 : -6)) + 'px'; h.style.top = (e.clientY - 18) + 'px';
      h.style.setProperty('--dx', (i ? 12 : -10) + 'px'); h.style.animationDelay = i * 90 + 'ms';
      body.appendChild(h); setTimeout(() => h.remove(), 1200);
    }
    const b = e.target.closest('.btn,.dk-tb,.dk-mini,.dk-ic,.hm-fv,.hm-cp,.step');
    if (!b || !b.animate) return;
    const t = b.matches('.dk-tb') ? b.querySelector('i') : b, big = b.matches('.hm-fv,.btn.big');
    t.animate([{ scale: '1' }, { scale: big ? '1.04 .92' : '1.08 .88' }, { scale: big ? '.98 1.03' : '.97 1.04' }, { scale: '1' }], { duration: 400, easing: 'ease-out' });
  }, { passive: true });

  /* ---------- 이어하기용: 마지막으로 연 곳 기억 ---------- */
  if (page && file !== 'view.html') store.setJson('desk.last', { href: file + location.hash, icon: page[0], title: page[1], at: Date.now() });
  else if (file === 'view.html') store.setJson('desk.last', { href: file + location.search, icon: '🗂', title: '글 보기', at: Date.now() });

  /* ---------- 필요한 것 불러오기 (선 아이콘 · 내 폰트 · 로그 현황) ---------- */
  const load = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = r; document.head.appendChild(s); });
  const has = n => { try { return typeof window.eval(n) !== 'undefined'; } catch (e) { return false; } };
  addEventListener('load', async () => {
    drawSg(); drawTodo();
    if (!window.__dkWidget) {   // widget.js 가 없는 페이지 → 로그 현황·메모를 위해 불러오기
      for (const [n, src] of [['Repo', 'js/repo.js'], ['Vault', 'js/vault.js'], ['Meta', 'js/meta.js']]) if (!has(n)) await load(src);
      if (!window.__dkWidget) await load('js/widget.js?v=1220b');
    }
  });
  addEventListener('storage', drawSg);

  /* 홈 화면에서 쓰는 도구 */
  return {
    home, page, PAGES, TABS, icon: I,
    setTitle(t, en) { top.querySelector('#dkTtl').textContent = t; top.querySelector('#dkEn').textContent = en || ''; },
    setTab(k) { nav.querySelectorAll('.dk-tb').forEach(a => a.classList.toggle('on', a.dataset.go === k)); moveInd(); },
    toggleWg, drawTodo, drawSg
  };
})();
