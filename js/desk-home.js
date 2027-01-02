/* =========================================================
   🏠 홈 화면 (index.html)
   · 메뉴 묶음·이름·주소는 아래 표(GROUPS · OOC_SEC · QUICK · OOC_POP · LINKS)만 고치면 돼요
   · 화면: 홈 / 책장 / OOC / 꾸미기 / ETC / 빠른 메뉴 (아래 탭·왼쪽 메뉴로 전환)
   ========================================================= */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const hm = $('#hm');
  const I = e => DeskIcons.of(e);
  const hop = t => [...t].map((c, i) => `<span style="--c:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');

  /* ---------- 메뉴 표 ---------- [아이콘, 이름, 설명, 할 일]
     할 일: 'page.html' = 그 페이지로 · '#ooc' = 홈 안 화면 · '@bk' 같은 @ = 팝업 · '!' = 아직 준비 중 */
  const GROUPS = {
    book: { name: '책장', en: 'log', items: [['🛠', '작업대', '로그 붙여넣기 · 정리 · 변환', 'workbench.html'], ['📮', '발행 대기함', '티스토리에 올릴 글 · 작중 날짜별', 'post-queue.html'], ['✂️', '발췌', '로그 → 예쁜 그림', 'excerpt.html'], ['💬', '라인 발췌', '라인 줄 → 대화창 그림', 'excerpt-line.html'], ['📥', '우편함', '크랙에서 보낸 로그', 'inbox.html'], ['🗂', '보관함', '정리한 로그 · 글 보기', 'vault.html'], ['🔖', '북마크', '좋아하는 문장 모음', 'fav.html']] },
    deco: { name: '꾸미기', en: 'deco', items: [['🎨', '실험실', '블로그 꾸미기 실험', 'lab.html'], ['🖼', '이모지', 'GIF 이모지 모음', 'emoji.html'], ['🧺', '소재', '스티커 · 배경 · 테두리 · 폰트', 'assets.html'], ['📅', '캘린더 꾸미기', '캘린더 다꾸', 'cal-deco.html'], ['🧾', '기밀문서 틀', '기밀문서 양식', 'kim-tpl.html']] },
    etc: { name: 'ETC', en: 'etc', items: [['✅', 'TO DO', '할일노트', 'todo.html'], ['🔗', '바로가기', 'GitHub · Gmail · 티스토리 · Pinterest', '@lk'], ['⌨', '명령어', '백업 · 요약 명령어 모음', 'commands.html'], ['🗃', '링크 모음', '', 'links.html'], ['💡', '아이디어 보관함', '나중에 쓸 시안', 'ideas.html']] }
  };
  const OOC_ITEMS = {
    '관찰일지': ['📔', 'OOC 복사 · 일지 변환', 'journal.html'], '기밀문서': ['🔐', '감정선 · 무의식', 'journal.html#exp'], '주간 일정': ['🗓', '캘린더', 'journal.html#exp'],
    '실험': ['🧪', '시작 · 보고서', 'journal.html#exp'], '논문': ['📄', '학회 논문', 'journal.html#exp'],
    '뉴스': ['📰', '2014 인터넷 뉴스', 'news.html'], '401ch': ['💬', '스레 · 장부', '2ch.html'], '메일': ['✉️', '메일 책상', 'mail-desk.html'], '동호회': ['🏫', '결성 · 모임 글', 'journal.html#exp'], '대사 봉인함': ['🔒', 'CHAT 대사 봉인', 'chat-seal.html'], '쿄헤이 폰': ['📱', '단톡 저장 · LINE', 'phone.html'],
    '스크랩': ['📎', 'OOC 모아 두기 · 복사', 'scrap.html']
  };
  const OOC_SEC = [['즐겨찾기', 'favorite', ['스크랩', '관찰일지', '주간 일정', '기밀문서']], ['연구실', 'lab', ['실험', '논문']], ['커뮤니티', 'community', ['뉴스', '401ch', '메일', '동호회', '대사 봉인함', '쿄헤이 폰']]];
  const QUICK = [['📋', '요약·압축', '20~30턴마다', '@sum', '복사'], ['💾', '로그 백업', 'STOP 문장 확인 → 복사', '@bk', '확인'], ['📔', 'OOC', '일지 · 연구실 · 커뮤니티', '@ooc', '고르기'], ['💌', 'OOC 메뉴', '관찰일지 · 기밀문서 · 뉴스 …', '#ooc', '열기']];
  /* OOC 고르기 팝업: [아이콘, 이름, 작은 글씨, 복사할 OOC(window 이름) 또는 열 페이지, 복사 후 알림] */
  const OOC_POP = [
    ['즐겨찾기', [['📔', '관찰일지', '', 'JOURNAL_OOC', '📔 관찰일지 OOC 복사!'], ['🗓', '주간 일정', '', 'CAL_OOC', '📅 주간 일정 OOC 복사! 시작일만 채워 주세요'],
      ['🔐', '감정선', '기밀문서', 'KIMITSU_OOC_A', '🔒 감정선 분석 OOC 복사! 분석 범위만 채워 주세요'], ['🔐', '무의식', '기밀문서', 'KIMITSU_OOC_C', '🧠 무의식 열람 OOC 복사!']]],
    ['연구실', [['🧪', '실험 시작', '', 'EXP_OOC_START', '🤫 시작 OOC 복사! 무슨 실험인지는 비밀이에요'], ['🧪', '실험 보고서', '', 'EXP_OOC_END', '📝 보고서 OOC 복사!'], ['📄', '논문', '', 'PAP_OOC', '📜 논문 OOC 복사!']]],
    ['커뮤니티', [['📰', '뉴스', '', 'news.html'], ['💬', '401ch', '', '2ch.html'], ['✉️', '메일', '', 'mail-desk.html'],
      ['🏫', '동호회', '결성', 'CLUB_OOC_NEW', '🎌 동호회 결성 OOC 복사! 계기만 채워 주세요'], ['🏫', '동호회', '모임 글', 'CLUB_OOC_POST', '✏ 모임 글 OOC 복사! 명부 요약 + 글 종류를 채워 주세요'], ['🔒', '대사 봉인함', '', 'chat-seal.html'], ['📱', '쿄헤이 폰', '', 'phone.html'],
      ['📔', '블로그', '비공개 글', 'BLOG_OOC_POST', '📓 블로그 글 OOC 복사!'], ['📔', '블로그', '백문백답', 'BLOG_OOC_QA', '🎌 백문백답 OOC 복사! 질문 번호만 바꿔 주세요']]]
  ];
  const LINKS = [['GitHub', 'https://github.com/', '#24292f'], ['Gmail', 'https://mail.google.com/', '#d9534f'], ['티스토리', 'https://anonekyohei.tistory.com/manage', '#f06a32'], ['Pinterest', 'https://www.pinterest.com/', '#e60023']];

  /* ---------- 그리기 ---------- */
  const act = to => to.startsWith('@') ? `data-pop="${to.slice(1)}"` : to.startsWith('#') ? `data-go="${to.slice(1)}"` : to === '!' ? 'data-soon="1"' : `href="${to}"`;
  const tag = to => /^[@#!]/.test(to) ? 'button' : 'a';
  const li = it => `<${tag(it[3])} class="hm-li" ${act(it[3])}><i>${I(it[0])}</i><b>${hop(it[1])}</b><small>${esc(it[2])}</small></${tag(it[3])}>`;
  const lst = (k, home) => `<div${home ? ' class="hm-book"' : ''}><div class="hm-lb hm-pp">${GROUPS[k].name} <em>${GROUPS[k].en}</em></div><div class="hm-cd hm-lst hm-pp">${GROUPS[k].items.filter(it => !(home && ['inbox.html', 'excerpt.html', 'excerpt-line.html'].includes(it[3]))).map(li).join('')}</div></div>`;   // 홈 책장 칸: 우편함(위젯에 있음) · 발췌 · 라인 발췌(위 큰 카드·책장 탭에 있음)는 빼요
  const quick = () => `<div><div class="hm-lb hm-pp">빠른 메뉴 <em>quick</em></div><div class="hm-cp4 hm-pp">${QUICK.map(q => `<button class="hm-cd hm-cp" ${act(q[3])}><i>${I(q[0])}</i><b>${hop(q[1])}</b><small>${q[2]}</small><span>${q[4]}</span></button>`).join('')}</div></div>`;
  const row = (it, to) => `<${tag(to)} class="hm-cd hm-row hm-pp" ${act(to)}><i>${I(it[0])}</i><div><b>${hop(it[1])}</b><span>${esc(it[2] || '')}</span></div><span class="btn">${to === '!' ? '준비 중' : '열기'}</span></${tag(to)}>`;

  /* ---------- 🕐 프로필 위젯 (프사 · 한마디 · 디데이 · 이어하기/책갈피/우편 · 메모) ---------- */
  const DDAY0 = '2026-03-27';    // 쿄헤이랑 1일째 (위젯에서 D+ 를 눌러 바꿀 수 있어요)
  const PROF0 = 'apple-touch-icon.png';
  const MOTTO = '一生分の好きを全部あげるよ <img class="text-emoji" src="https://mocha.crd.co/assets/images/gallery23/64ccbf75.gif?v=667e73fe" alt="">';
  function cont() {
    const L = store.json('desk.last', null);
    const start = store.get('desk.dday') || DDAY0;
    const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(start + 'T00:00:00').getTime()) / 864e5) + 1;
    const bm = (store.json('wb.drawer', []) || []).filter(x => x.bookmark != null).pop();
    return `<div class="hm-cd hm-ct hm-pp"><span class="hm-spark">✦</span><span class="hm-spark">✦</span>
      <div class="hm-pf-row"><img class="hm-pf" src="${esc(store.get('desk.prof') || PROF0)}" alt="" title="눌러서 사진 바꾸기">
        <div class="hm-pf-tx"><div class="hm-motto">${MOTTO}</div><div class="hm-dday" title="눌러서 시작한 날 바꾸기">D+${days}日</div><div class="hm-dsince">${start.slice(2).replace(/-/g, '.')}~</div></div></div>
      <div class="hm-go3">
        <a href="${esc(L ? L.href : 'workbench.html')}"><i>${I('🕐')}</i><b>이어하기</b><small>${esc(L ? L.title : '작업대')}</small></a>
        <a href="workbench.html#bookmark" class="${bm ? '' : 'off'}" data-bm="${bm ? esc(bm.id) : ''}"><i>${I('🔖')}</i><b>책갈피</b><small>${bm ? esc(bm.base || '제목 없음') : '없음'}</small></a>
        <a href="inbox.html"><i>${I('📥')}</i><b>우편함</b><small class="hm-inbox-n">${inboxN == null ? '…' : inboxN ? `새 로그 ${inboxN}통` : '새 로그 없음'}</small></a></div>
      <textarea class="hm-memo" rows="2" placeholder="✎ 다음에 이어할 것 메모">${esc(store.get('desk.cont', ''))}</textarea></div>`;
  }
  let inboxN = null;
  function inboxCount() {
    const set = () => $$('.hm-inbox-n').forEach(x => x.textContent = inboxN ? `새 로그 ${inboxN}통` : '새 로그 없음');
    if (typeof Inbox === 'undefined' || typeof Vault === 'undefined' || !Vault.configured()) { inboxN = 0; return set(); }
    Inbox.list().then(l => { inboxN = Inbox.fresh(l).length; set(); }).catch(() => { inboxN = 0; set(); });
  }
  document.addEventListener('click', e => {
    const pf = e.target.closest('.hm-pf'), dd = e.target.closest('.hm-dday'), bm = e.target.closest('.hm-go3 [data-bm]');
    if (pf) {
      Modal.prompt('🖼 프로필 사진', [{ name: 'u', label: '사진 주소 (https://…) · 비우면 기본 사진', value: store.get('desk.prof') || '' }]).then(r => {
        if (!r) return; const u = r.u.trim();
        if (u && !/^https:\/\//.test(u)) return toast('⚠️ https:// 로 시작하는 주소를 넣어 주세요');
        u ? store.set('desk.prof', u) : store.remove('desk.prof'); drawHome();
      });
    }
    if (dd) {
      Modal.prompt('♡ 디데이', [{ name: 'd', label: '1일째 날짜 (예: 2026-03-27)', value: store.get('desk.dday') || DDAY0 }]).then(r => {
        if (!r) return; const d = r.d.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(new Date(d + 'T00:00:00'))) return toast('⚠️ 2026-03-27 처럼 써 주세요');
        store.set('desk.dday', d); drawHome();
      });
    }
    if (bm) { if (!bm.dataset.bm) { e.preventDefault(); toast('🔖 꽂힌 책갈피가 없어요'); return; } store.set('wb.pick', bm.dataset.bm); }
  });
  const favPh = () => `<div class="hm-lb hm-pp">즐겨찾기 <em>favorite</em></div><div class="hm-fav">
    <a class="hm-cd hm-fv hm-pp" href="excerpt.html"><em>EXCERPT</em><div><i>${I('✂️')}</i><b>${hop('발췌')}</b></div><span>로그를 예쁜 그림으로<br>말풍선 · 형광펜 · 메모지</span></a>
    <button class="hm-cd hm-fv hm-pp" data-pop="sum"><em>COPY</em><i>${I('📋')}</i><b>${hop('요약·압축')}</b><span>누르면 바로 복사</span></button>
    <button class="hm-cd hm-fv hm-pp" data-pop="ooc"><em>OOC</em><i>${I('📔')}</i><b>${hop('OOC')}</b><span>골라서 복사</span></button></div>`;
  const favPc = () => `<div class="hm-pc-fv">
    <button class="hm-cd hm-fv wide hm-pp" data-pop="bk"><em>BACKUP</em><i>${I('💾')}</i><div><b>${hop('로그 백업')}</b><span>STOP 문장 확인하고<br>크랙 콘솔 명령어 복사</span></div></button>
    <a class="hm-cd hm-fv hm-pp" href="workbench.html"><em>WORKBENCH</em><i>${I('🛠')}</i><b>${hop('작업대')}</b><span>붙여넣기 · 정리 · 변환</span></a>
    <button class="hm-cd hm-fv hm-pp" data-pop="ooc"><em>OOC</em><i>${I('📔')}</i><b>${hop('OOC')}</b><span>골라서 복사</span></button></div>`;

  function drawHome() {
    $('#hmHome').innerHTML =
      `<div class="hm-ph">${cont()}${favPh()}<div class="hm-qb">${lst('book', true)}${quick()}</div>${Find.box()}<div class="hm-lists">${lst('deco')}${lst('etc')}</div></div>` +
      `<div class="hm-pc"><div class="hm-top">${cont()}${favPc()}</div><div class="hm-2 eq">${lst('book', true)}${quick()}</div>${Find.box()}<div class="hm-2">${lst('deco')}${lst('etc')}</div></div>`;
    $$('#hmHome .hm-memo').forEach(m => m.addEventListener('input', () => { store.set('desk.cont', m.value); $$('#hmHome .hm-memo').forEach(o => o !== m && (o.value = m.value)); }));
    todoN();
    if (inboxN == null) inboxCount();
    Find.paint();
  }
  function drawSubs() {
    ['book', 'deco', 'etc'].forEach(k => {
      $(`.hm-scr[data-s="${k}"]`).innerHTML = `<div class="hm-lb hm-pp">${GROUPS[k].name} <em>${GROUPS[k].en}</em></div><div class="hm-rows">${GROUPS[k].items.map(it => row(it, it[3])).join('')}</div>`;
    });
    $('.hm-scr[data-s="ooc"]').innerHTML = '<p class="hm-note hm-pp">블로그에 올릴 글 만들기 · OOC 복사 + 결과 정리</p>' + OOC_SEC.map(([n, en, ks]) =>
      `<div class="hm-lb hm-pp">${n} <em>${en}</em></div><div class="hm-rows">${ks.map(k => { const o = OOC_ITEMS[k]; return row([o[0], k, o[1]], o[2]); }).join('')}</div>`).join('');
    $('.hm-scr[data-s="quick"]').innerHTML = quick();
  }
  const num = s => s.querySelectorAll('.hm-pp').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 12)));
  let todoLeft = null;
  const todoN = () => $$('.hm-todo-n').forEach(x => x.textContent = todoLeft == null ? '남은 할 일 …' : `남은 할 일 ${todoLeft}개`);
  window.addEventListener('desk-todo', e => { todoLeft = e.detail.left; todoN(); });

  /* ---------- 화면 바꾸기 (탭은 방향 따라 옆에서 · 나머지는 위에서) ---------- */
  const TT = { home: ['야옹이의 작업실', 'workbench'], book: ['책장', 'log'], ooc: ['OOC', 'blog'], deco: ['꾸미기', 'deco'], etc: ['ETC', 'etc'], quick: ['빠른 메뉴', 'quick'] };
  const ORDER = Desk.TABS.map(t => t[0]);
  let cur = '';
  function go(s, fromTab) {
    if (!TT[s]) s = 'home';
    if (s === cur) return;
    const a = ORDER.indexOf(cur), b = ORDER.indexOf(s);
    if (fromTab && a >= 0 && b >= 0) hm.dataset.now = b > a ? 'R' : 'L'; else delete hm.dataset.now;
    if (s === 'home') drawHome();
    $$('.hm-scr').forEach(x => x.classList.toggle('on', x.dataset.s === s));
    const el = $(`.hm-scr[data-s="${s}"]`); num(el);
    cur = s; Desk.setTitle(...TT[s]); Desk.setTab(ORDER.includes(s) ? s : '');
    history.replaceState(null, '', s === 'home' ? location.pathname : '#' + s);
    scrollTo(0, 0);
  }

  /* ---------- 팝업 ---------- */
  const wide = () => setTimeout(() => { const b = $$('.md-box').pop(); if (b) b.classList.add('hm-mdw'); }, 0);
  const cmds = () => [...(window.DEFAULT_COMMANDS || []), ...(typeof Meta !== 'undefined' ? Meta.commands() : [])];
  const fill = code => { const s = Meta.stop(Meta.defaultCat()); return code.replace(/{{STOP}}/g, s && s.text ? JSON.stringify(s.text).slice(1, -1) : ''); };
  const POP = {
    async sum() {   // 📋 요약·압축 = 명령어 모음에서 「요약」·「압축」이 들어간 것
      // 이름 → 태그·설명 → 명령어 본문 순서로 찾아요 (여러 개면 골라요)
      const RX = /요약|압축/, all = cmds();
      let hits = all.filter(x => RX.test(x.title || ''));
      if (!hits.length) hits = all.filter(x => RX.test([...(x.tags || []), x.desc || ''].join(' ')));
      if (!hits.length) hits = all.filter(x => !(window.DEFAULT_COMMANDS || []).includes(x) && RX.test(x.code || ''));
      let c = hits[0];
      if (hits.length > 1) { const id = await Modal.choose('📋 어떤 명령어를 복사할까요?', hits.map(x => ({ value: x.id, label: x.title || '이름 없음' }))); if (!id) return; c = hits.find(x => x.id === id); }
      if (!c) { if (await Modal.confirm('명령어 모음에 「요약」·「압축」이 들어간 명령어가 없어요<br><small>⌨ 명령어에서 ＋ 내 명령어로 넣어 두면 여기서 바로 복사돼요</small>', { ok: '명령어로 갈래요' })) location.href = 'commands.html'; return; }
      toast(await copyText(fill(c.code || '')) ? `📋 「${c.title}」 복사 완료!` : '⚠️ 복사 실패');
    },
    async bk() {    // 💾 로그 백업 = STOP 문장 확인(새로 넣기) → 크랙 백업 명령어 복사
      const cat = Meta.defaultCat(), s = Meta.stop(cat), old = s && s.text ? s.text : '';
      const r = await Modal.prompt('💾 로그 백업', [{ name: 'text', label: '지금 STOP 문장 (고쳐 쓰면 새 문장으로 바뀌어요 · 비우면 처음부터)', type: 'textarea', rows: 3, value: old }],
        { ok: '📋 복사', msg: `<span class="hm-bk-cat">★ ${esc(Meta.catName(cat))} 채팅방 · 크랙 F12 → 콘솔에 붙여넣기</span>` });
      if (!r) return;
      const t = r.text.trim();
      if (t !== old) Meta.setStop(cat, t);
      const c = cmds().find(x => x.id === 'crack-backup') || cmds().find(x => /{{STOP}}/.test(x.code || ''));
      if (!c) return toast('⚠️ 백업 명령어를 못 찾았어요');
      toast(await copyText(fill(c.code)) ? (t !== old ? '📌 STOP 저장 + 💾 백업 명령어 복사!' : '💾 백업 명령어 복사 완료!') : '⚠️ 복사 실패');
    },
    ooc() {
      Modal.open({ title: '📔 OOC', html: '<p class="md-msg"><small>누르면 바로 복사돼요</small></p>' + OOC_POP.map(([n, its], gi) =>
        `<div class="hm-oc-h g${gi}">${n}</div><div class="hm-oc-gr">${its.map(t => {
          const pg = /\.html/.test(t[3]);
          return `<button class="hm-oc-b g${gi}${pg ? ' go' : ''}" ${pg ? `data-href="${t[3]}"` : `data-ooc="${t[3]}" data-msg="${esc(t[4])}"`}><i>${I(t[0])}</i><span>${t[1]}${t[2] ? ` <small>${t[2]}</small>` : ''}</span><em>${pg ? '열기 ›' : '복사'}</em></button>`;
        }).join('')}</div>`).join(''), buttons: [{ label: '닫기', value: null, cls: 'white', primary: true }] });
      wide();
    },
    lk() {
      const mine = typeof Meta !== 'undefined' ? (Meta.get().links || []) : [];
      Modal.open({ title: '🔗 바로가기', html: '<p class="md-msg"><small>자주 가는 곳</small></p><div class="hm-lk">' +
        LINKS.map(l => `<a class="hm-lk-a" href="${l[1]}" target="_blank" rel="noopener"><i style="background:${l[2]}">${l[0][0]}</i>${l[0]}</a>`).join('') +
        mine.map(l => `<a class="hm-lk-a" href="${esc(l.url)}" target="_blank" rel="noopener"><i>${esc(l.name[0] || '♡')}</i>${esc(l.name)}<button data-ldel="${l.id}" title="지우기">✕</button></a>`).join('') +
        '<button class="hm-lk-a add" data-ladd="1">＋ 링크 추가</button></div>', buttons: [{ label: '닫기', value: null, cls: 'white', primary: true }] });
      wide();
    }
  };
  const closeMd = () => { const x = $$('.md-overlay .md-x').pop(); if (x) x.click(); };

  document.addEventListener('click', async e => {
    const t = e.target;
    const g = t.closest('[data-go]');
    if (g && (g.closest('.dk-nav') || g.closest('#hm'))) { e.preventDefault(); return go(g.dataset.go, !!g.closest('.dk-nav')); }
    const p = t.closest('[data-pop]'); if (p) return POP[p.dataset.pop]();
    if (t.closest('[data-soon]')) return toast('📥 스크랩은 곧 만들 거예요 (˶ᵔ ᵕ ᵔ˶)');
    const o = t.closest('[data-ooc]');
    if (o) { const txt = window[o.dataset.ooc]; return toast(txt && await copyText(txt) ? o.dataset.msg : '⚠️ 복사 실패'); }
    const h = t.closest('[data-href]'); if (h) { closeMd(); location.href = h.dataset.href; return; }
    const ld = t.closest('[data-ldel]');
    if (ld) { e.preventDefault(); const l = Meta.get().links.find(x => x.id === ld.dataset.ldel); closeMd(); if (l && await Modal.confirm(`「${esc(l.name)}」 링크를 지울까요?`, { ok: '지울래요' })) Meta.removeLink(l.id); return POP.lk(); }
    if (t.closest('[data-ladd]')) {
      closeMd();
      const r = await Modal.prompt('🔗 바로가기 추가', [{ name: 'name', label: '이름', placeholder: '예: 내 티스토리' }, { name: 'url', label: '주소', placeholder: 'https://' }], { ok: '추가 ♡' });
      if (r && r.name.trim() && r.url.trim()) { let u = r.url.trim(); if (!/^https?:\/\//i.test(u)) u = 'https://' + u; Meta.addLink(r.name.trim(), u); toast('🔗 추가했어요!'); }
      return POP.lk();
    }
  });
  window.addEventListener('meta-changed', () => { if (cur === 'home') { /* 이어하기 메모는 그대로 */ } });

  drawSubs();
  go(location.hash.slice(1) || 'home');
})();
