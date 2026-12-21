/* =========================================================
   🎌 同好会 — kyonya-club.js  (同好会 카테고리 목록 → 화면 전체 「비공식 동호회 포털」)
   · 스킨 HTML에서 불러도 되고, 없으면 kyonya.js 가 同好会 화면일 때 대신 불러요
   · 글: 同好会 카테고리에 붙여 넣은 「동호회 결성」 · 「동호회 활동」 글을 읽어서 화면을 만들어요
   · 주소 뒤 #c=사삽모 → 그 동호회 페이지 · #c=사삽모&v=mem|log|news|join · #c=사삽모&p=3 → 글 보기
   · 모임마다 색·마스코트·스티커는 kyonya-data.js 의 CLUB_SET 으로 바꿀 수 있어요 (아래 SET 참고)
   ========================================================= */
(function () {
  if (window.KyClub) return;   // 두 번 불려도 한 번만 (12/21)
  window.KyClub = 1;
  var KY = window.KY || {};
  var CAT = KY.CLUB_CAT || '同好会';
  var path = decodeURIComponent(location.pathname);
  if (path.indexOf('/category/' + CAT) < 0) { document.documentElement.classList.remove('club-wait'); return; }

  var R = 'https://cdn.jsdelivr.net/gh/miruxoz/workshop@main/stickers/';
  var NYA = R + 'nya.gif';
  /* ✏ 모임별 꾸미기 — 키는 줄임말 또는 모임명 (kyonya-data.js 의 CLUB_SET 이 있으면 덮어써요)
       title: 헤더 제목 (\n 에서 줄바꿈, 둘째 줄이 포인트 색) · tag: 띠 가운데 문구 · color: 모임 색
       mascot: 마스코트 그림 · cat: 포털 분류 · stickers: [[그림 주소, '위치'], …] (사이트 상자 왼쪽 위 기준) */
  var SET = {
    '사삽모': {
      title: '사쿠라바 캡틴의 눈물겨운 삽질을\n묵묵히 지켜보는 모임', tag: '캡틴의 무자각을 조용히 지켜보는 모임',
      color: '#abbfe0', mascot: NYA, cat: '선수·팀',
      stickers: [[NYA, 'width:220px;left:580px;top:0px'],
        ['https://64.media.tumblr.com/5b01ae3a30d80951f7303271df78de78/tumblr_inline_pgu3djyor31sr9by4_75sq.png', 'left:164px;top:37px'],
        ['https://64.media.tumblr.com/07392b91c500aae59055a7ce1f525bad/f5e86e8c620fd728-51/s75x75_c1/cabc393e3b335ab4b26b2820cf064dd8e2c38a66.gifv', 'left:18px;top:315px']]
    }
  };
  var US = KY.CLUB_SET || {}; for (var k0 in US) SET[k0] = US[k0];
  /* ✏ 포털 꾸미기 (kyonya-data.js 의 CLUB_PORTAL 로 덮어쓰기) — 스티커 위치는 포털 상자 왼쪽 위 기준 */
  var PORTAL = { bg: '', dog: 'https://64.media.tumblr.com/b835485c0cda8102ad72a02088cbf905/68f31a1e262c44bd-f1/s75x75_c1/b0f01fa3988e40e443208d9e1d88d025106f291a.gifv', stickers: [] };   // dog: 타이틀 바로 옆 그림 ('' = 없음)
  if (KY.CLUB_PORTAL) for (var k1 in KY.CLUB_PORTAL) PORTAL[k1] = KY.CLUB_PORTAL[k1];
  var CATS = KY.CLUB_CATS || ['선수·팀', '구장·캠프지', '숙소', '먹거리', '팬·기타'];
  var COLORS = { '하늘': '#abbfe0', '파랑': '#9ab8e2', '파란': '#9ab8e2', '분홍': '#e7b3c6', '핑크': '#e7b3c6', '빨강': '#e59a9a', '빨간': '#e59a9a', '노랑': '#e3cf86', '노란': '#e3cf86',
    '주황': '#efbf8a', '초록': '#9fc58f', '연두': '#b9cc96', '민트': '#a6d6c6', '보라': '#c4b3e0', '라벤더': '#c4b3e0', '갈색': '#c9ab8f', '베이지': '#d8c7a8', '회색': '#b5b5b5', '검정': '#9a9a9a', '검은': '#9a9a9a' };
  var KC = { '목격 정보': '#6fb8e8', '결성': '#e2455f', '활동 보고': '#9fb37c', '회보': '#e7a0b8', '회의록': '#c9a46b', '신입 회원': '#b39ddb', '공지': '#aaaaaa' };
  var Y0 = (KY.CAL_FROM || [2014])[0];

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var EMO = /(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[⌀-⏿☀-➿⬀-⯿])(?:️|‍(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿]))*/g;
  var emo = function (t) { return esc(t).replace(EMO, '<i class="cz-e">$&</i>'); };
  var norm = function (s) { return String(s || '').replace(/[\s·・「」『』"'()（）]/g, ''); };
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  function md(s) { var m = String(s || '').match(/(\d{1,2})\s*[月\/.월]\s*(\d{1,2})/); return m ? [+m[1], +m[2]] : null; }
  function mdS(a) { return a ? (a[0] < 10 ? '0' : '') + a[0] + '/' + (a[1] < 10 ? '0' : '') + a[1] : ''; }
  function mdK(a) { return a ? a[0] * 100 + a[1] : 0; }
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    var m = function (c) { return Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f); };
    return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1); }

  /* ---------- 글 읽기 ---------- */
  function parse(text) {
    var L = String(text).replace(/\r/g, '').split('\n').map(function (s) { return s.replace(/^\s*```\s*$/, '').trim(); });
    while (L.length && !L[0]) L.shift();
    var first = L.shift() || '', head = {}, sec = {}, order = [], cur = null;
    L.forEach(function (l) {
      var m = l.match(/^\[(.+?)\]\s*(.*)$/);
      if (m) { cur = m[1].trim(); if (!sec[cur]) { sec[cur] = []; order.push(cur); } if (m[2]) sec[cur].push(m[2]); return; }
      if (!l) return;
      if (cur === null) { var h = l.match(/^([^:：]{1,10})\s*[:：]\s*(.*)$/); if (h) head[h[1].trim()] = h[2].trim(); return; }
      sec[cur].push(l);
    });
    return { first: first, head: head, sec: sec, order: order };
  }
  function memLine(l) { var m = l.match(/^No\.?\s*(\d+)\s*([^|｜]+?)\s*[|｜]\s*([^|｜]*?)\s*(?:[|｜]\s*(.*))?$/); return m ? [m[1], m[2].trim(), m[3].trim(), (m[4] || '').trim()] : null; }
  function toClub(d, href) {
    var h = d.head, why = h['창립 계기'] || '', q = why.match(/「([^」]+)」/);
    var kyo = (d.sec['쿄헤이의 입장'] || [''])[0].split(/\s*[|｜]\s*/);
    var cm = (d.sec['모임 색과 마스코트'] || [''])[0];
    var c = { name: h['모임명'] || '이름 없는 모임', ab: h['줄임말'] || '', target: h['대상'] || '', secret: h['비밀 여부'] || '',
      founder: h['창립자'] || '', date: md(h['창립일']), why: why.replace(/「[^」]+」/, '').replace(/\s+/g, ' ').trim(), quote: q ? q[1] : '',
      rules: (d.sec['회칙'] || []).map(function (r) { return r.replace(/^제\s*\d+\s*조\s*/, ''); }),
      members: (d.sec['회원 명부'] || []).map(memLine).filter(Boolean),
      acts: (d.sec['활동 내용'] || []).map(function (a) { return a.replace(/^[-・•*]\s*/, ''); }),
      kyo: [kyo[0] || '', kyo.slice(1).join(' ')],
      colorWord: (cm.match(/대표\s*색\s*[:：]\s*([^|｜]+)/) || [])[1] || '', mascotDesc: (cm.match(/마스코트\s*[:：]\s*(.+)$/) || [])[1] || '',
      href: href, posts: [] };
    c.key = norm(c.ab || c.name);
    var st = SET[c.ab] || SET[c.name] || {};
    var col = st.color; if (!col) { for (var w in COLORS) if (c.colorWord.indexOf(w) >= 0) { col = COLORS[w]; break; } }
    c.st = st; c.ac = col || '#abbfe0'; c.acd = shade(c.ac, -.25); c.acl = shade(c.ac, .82);
    c.mascot = st.mascot || NYA; c.cat = st.cat || CATS[0];
    c.title = st.title || c.name; c.tag = st.tag || ((c.acts[0] || '').slice(0, 30));
    return c;
  }
  function toPost(d, href) {
    var h = d.head;
    return { club: h['모임명'] || '', kind: (h['글 종류'] || '활동').trim(), title: h['제목'] || h['글 종류'] || '활동', date: md(h['날짜']),
      by: (h['작성자'] || '').replace(/^No\.?\s*\d+\s*/, ''), d: d, href: href };
  }

  /* ---------- 상태 ---------- */
  var CLUBS = [], ALL = [], loaded = false;
  var JOIN = ls.get('club.join') || {};
  function findClub(k) { k = norm(k); for (var i = 0; i < CLUBS.length; i++) if (CLUBS[i].key === k || norm(CLUBS[i].name) === k || norm(CLUBS[i].ab) === k) return CLUBS[i];
    for (i = 0; i < CLUBS.length; i++) { var n = norm(CLUBS[i].name); if (k && (n.indexOf(k) >= 0 || k.indexOf(n) >= 0)) return CLUBS[i]; } return null; }
  function build(items) {
    CLUBS = []; ALL = []; items.forEach(function (it, i) { it.seq = i; });
    items.forEach(function (it) { var d = parse(it.text); if (!/^동호회\s*결성/.test(d.first)) return; var c = toClub(d, it.href); c.seq = it.seq; CLUBS.push(c); });
    items.forEach(function (it) { var d = parse(it.text); if (!/^동호회\s*활동/.test(d.first)) return;
      var p = toPost(d, it.href), c = findClub(p.club); p.seq = it.seq; if (!c) return; p.c = c; c.posts.push(p);
      if (/신입/.test(p.kind)) (d.sec['새 회원'] || []).map(memLine).filter(Boolean).forEach(function (m) { if (!c.members.some(function (x) { return x[0] === m[0]; })) c.members.push(m); });
    });
    CLUBS.forEach(function (c) {
      c.posts.sort(function (a, b) { return mdK(b.date) - mdK(a.date) || a.seq - b.seq; });
      ALL.push({ c: c, kind: '결성', title: c.name, date: c.date, seq: c.seq });
      c.posts.forEach(function (p, i) { ALL.push({ c: c, p: p, i: i, kind: p.kind, title: '[' + (c.ab || c.name) + '] ' + p.title, date: p.date, seq: p.seq }); });
    });
    CLUBS.sort(function (a, b) { return mdK(b.date) - mdK(a.date) || a.seq - b.seq; });
    ALL.sort(function (a, b) { return mdK(b.date) - mdK(a.date) || a.seq - b.seq; });
  }

  /* ---------- 화면 틀 ---------- */
  var scr = document.createElement('div'); scr.id = 'clubScreen';
  var mod = document.createElement('div'); mod.className = 'cz-modal';
  mod.innerHTML = '<div class="cz-mwin"><div class="tt"><span>입회 접수</span><i data-x>✕</i></div><div class="in"></div></div>';
  document.body.appendChild(scr); document.body.appendChild(mod);
  document.body.classList.add('club-mode');
  function route() { var o = {}; location.hash.replace(/^#/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) o[p[0]] = decodeURIComponent(p[1] || ''); }); return o; }
  function go(o) { var h = []; for (var k in o) if (o[k] != null && o[k] !== '') h.push(k + '=' + encodeURIComponent(o[k])); location.hash = h.join('&'); }
  function cnt(i) { var e = document.querySelectorAll('.kcnt-d')[i]; return e ? +(e.getAttribute('data-n') || 0) : 0; }
  function dg(n, len) { return String(n).padStart(len, '0').split('').map(function (d) { return '<span>' + d + '</span>'; }).join(''); }
  function tagK(k) { return '<span class="cz-k" style="background:' + (KC[k] || '#9fb37c') + '">' + esc(k) + '</span>'; }
  function b88(c) { return '<a class="cz-b88" data-c="' + esc(c.ab || c.name) + '"><img src="' + esc(c.mascot) + '" alt=""><span>' + esc(c.ab || c.name) + '<br>응원 중♡</span></a>'; }
  function stk(list) { return (list || []).map(function (s) { return '<img class="cz-stk" src="' + esc(s[0]) + '" style="' + esc(s[1]) + '" alt="">'; }).join(''); }
  function myNo() { for (var k in JOIN) return JOIN[k]; return null; }

  /* ---------- 🏛 포털 ---------- */
  function portal() {
    var tot = cnt(0), td = cnt(1), yd = cnt(2), pick = CLUBS[0], me = myNo();
    var catN = {}; CLUBS.forEach(function (c) { catN[c.cat] = (catN[c.cat] || 0) + 1; });
    var rank = CLUBS.slice().sort(function (a, b) { return b.members.length - a.members.length; });
    var news = ALL.slice(0, 8), tick = ALL.slice(0, 5).map(function (a) { return '★ ' + mdS(a.date).replace(/^0/, '') + ' ' + (a.kind === '결성' ? '「' + a.c.name + '」 결성!!' : a.title); }).join(' ') || '★ 동호회 결성 접수 중 ★';
    var h = '<div class="cz-P"' + (PORTAL.bg ? ' style="--pbg:url(' + esc(PORTAL.bg) + ')"' : '') + '><div class="cz-wrap">' +
      '<div class="cz-util"><a href="#">처음 오신 분께</a>｜<a href="#">사이트맵</a>｜<a href="#">도움말</a>｜<a href="/">쿄냐통신으로 돌아가기</a></div>' +
      '<div class="cz-hdr"><div class="cz-lg"><b>ブルーウィングス周辺<br><span>非公式同好会</span>ポータル</b><small>블루윙스 비공식 동호회 포털 since 2014.02.10</small></div>' + (PORTAL.dog ? '<img class="cz-dog" src="' + esc(PORTAL.dog) + '" alt="">' : '') + '' +
      '<div class="cz-srch"><div class="r"><input placeholder="동호회 찾기" id="czQ"><button data-q>검색</button></div><div class="tg">인기 검색어: <a data-q="캡틴">캡틴</a><a data-q="오키나와">오키나와</a><a data-q="타월">타월</a></div></div></div>' +
      '<div class="cz-gnav"><a class="on" href="#">포털 홈</a><a data-sec="list">동호회 목록</a><a data-sec="news">새 활동</a><a data-sec="rank">순위</a><a data-sec="guide">결성 안내</a></div>' +
      '<div class="cz-tick"><b>소식</b><div class="mq"><span>' + emo(tick) + ' ★ 대상 본인에게는 절대 비밀로 ★</span></div></div>' +
      '<div class="cz-cols"><div>' +
        '<div class="cz-bx" id="czList"><h3>분류</h3><ul class="cz-dir">' + CATS.map(function (c) { return '<li><a>' + esc(c) + '</a><i>(' + (catN[c] || 0) + ')</i></li>'; }).join('') + '</ul></div>' +
        '<div class="cz-bx" id="czRank"><h3 class="pk">회원 수 순위</h3><ol class="cz-rank">' + [0, 1, 2].map(function (i) { var c = rank[i];
          return '<li><b>' + (i + 1) + '.</b>' + (c ? '<a data-c="' + esc(c.ab || c.name) + '">' + esc(c.ab || c.name) + '</a> <span class="cz-dim">' + c.members.length + '명</span>' : '<span class="cz-dim">- 결성 대기 -</span>') + '</li>'; }).join('') + '</ol></div>' +
        '<div class="cz-bx"><div class="cz-cnt"><small>방문자</small><div class="cz-dg">' + dg(tot, 6) + '</div><small>오늘 ' + String(td).padStart(3, '0') + ' / 어제 ' + String(yd).padStart(3, '0') + '</small></div></div></div>' +
      '<div>' +
        '<div class="cz-bx"><h3>이번 주 추천 동호회</h3>' + (pick ? '<div class="cz-pick"><div class="im"><img src="' + esc(pick.mascot) + '" alt=""></div><div>' +
          '<h4><a data-c="' + esc(pick.ab || pick.name) + '">' + esc(pick.name) + '</a></h4><div class="meta">' + esc(pick.ab) + ' · 회원 ' + pick.members.length + '명 · ' + (pick.date ? pick.date[0] + '월 ' + pick.date[1] + '일 결성' : '') + (pick.target ? ' · 대상: ' + esc(pick.target) : '') + '</div>' +
          '<p>' + esc(pick.acts[0] || '') + (pick.acts[0] ? ' 등을 하는 모임이에요. ' : '') + (/비밀/.test(pick.secret) ? '<span class="sec">대상 본인에게는 비밀!</span>' : '') + '</p><a class="cz-go" data-c="' + esc(pick.ab || pick.name) + '">» 동호회 페이지로</a></div></div>'
          : '<div class="cz-in cz-dim">' + (loaded ? '아직 결성된 동호회가 없어요' : '불러오는 중…') + '</div>') + '</div>' +
        '<div class="cz-bx" id="czNews"><h3>새 활동</h3><table class="cz-lst">' + (news.map(function (a, i) {
          return '<tr><td class="d">' + mdS(a.date) + '</td><td class="k">' + tagK(a.kind) + '</td><td><a ' + (a.p ? 'data-c="' + esc(a.c.ab || a.c.name) + '" data-p="' + a.i + '"' : 'data-c="' + esc(a.c.ab || a.c.name) + '"') + '>' + esc(a.title) + '</a>' + (i < 2 ? '<span class="cz-new">NEW</span>' : '') + '</td></tr>'; }).join('') || '<tr><td class="cz-dim">' + (loaded ? '아직 활동이 없어요' : '불러오는 중…') + '</td></tr>') + '</table></div>' +
        '<div class="cz-bx" id="czGuide"><h3>결성 대기 중</h3><div class="cz-in cz-wait"><div>＋ 빈자리</div><div>＋ 빈자리</div></div></div></div>' +
      '<div>' +
        '<div class="cz-bx cz-login"><h3>회원 로그인</h3><div class="cz-in">' + (me ? '<div class="cz-card">🎫 회원 No.' + esc(me.no) + '<br>' + esc(me.nick) + ' 님 로그인 중 ♡</div>'
          : '회원 번호<input placeholder="No.000">비밀번호<input type="password" disabled placeholder="(꾸미기용이에요)"><a class="cz-btn" data-join="portal">처음이면 입회하기 <i>▶</i></a>') + '</div></div>' +
        '<div class="cz-bx"><h3 class="pk">동맹 배너</h3><div class="cz-wall">' + CLUBS.slice(0, 4).map(b88).join('') + new Array(Math.max(0, 4 - Math.min(4, CLUBS.length)) + 1).join('<span class="cz-b88 x">모집 중</span>') + '</div></div>' +
        '<div class="cz-bx"><h3>공지</h3><div class="cz-in" style="font-size:11px;line-height:1.9">・링크는 자유롭게 걸어 주세요<br>・대상에게 고자질 절대 금지</div></div></div>' +
      '</div>' +
      '<div class="cz-ftr"><a href="#">이용 약관</a>｜<a href="#">개인정보</a>｜<a href="#">문의하기</a><br>Copyright (C) 2014 블루윙스 주변 비공식 동호회 포털</div>' +
      stk(PORTAL.stickers) + '</div></div>';
    return h;
  }

  /* ---------- 🐱 동호회 페이지 ---------- */
  function body(p) {
    var d = p.d, out = '';
    d.order.forEach(function (s) {
      var L = d.sec[s]; if (/명부\s*요약/.test(s) || norm(s) === norm(p.kind) || !L.length) return;
      var boss = /회장|환영\s*인사/.test(s);
      var rows = L.map(function (l) {
        var m = memLine(l);
        if (m) return '<div class="cz-res"><div class="rh"><b>No.' + esc(m[0]) + ' ' + esc(m[1]) + '</b>' + (m[3] ? '：<i>' + esc(m[2]) + '</i>' : '') + '</div><div class="tx">' + emo(m[3] || m[2]) + '</div></div>';
        var sp = /발언/.test(s) && l.match(/^([^:：]{1,14})\s*[:：]\s*(.+)$/);
        if (sp) return '<div class="cz-res"><div class="rh"><b>' + esc(sp[1]) + '</b></div><div class="tx">' + emo(sp[2]) + '</div></div>';
        return '<div class="cz-p">' + emo(l) + '</div>';
      }).join('');
      if (boss) out += '<div class="cz-res boss"><div class="rh">★ ：<b>' + esc(s) + '</b></div><div class="tx">' + L.map(emo).join('<br>') + '</div></div>';
      else out += (/제보/.test(s) ? '' : '<div class="cz-sh">' + esc(s) + '</div>') + rows;
    });
    return out;
  }
  function club(c, v, pi) {
    var me = JOIN[c.key], menu = [['top', '처음'], ['mem', '회원 명부'], ['log', '활동 기록'], ['news', '회보'], ['join', '입회하기']];
    var ab = c.ab || c.name, logs = c.posts.filter(function (p) { return !/회보/.test(p.kind); }), news = c.posts.filter(function (p) { return /회보/.test(p.kind); });
    var t = { top: '어서 오세요', mem: '회원 명부 · ' + (c.members.length + (me ? 1 : 0)) + '명', log: '활동 기록', news: '회보', join: '입회 신청' }[v] || '활동 기록', b = '';
    function list(arr) { return arr.length ? '<table class="cz-bl"><tr><th style="width:40px">번호</th><th style="width:76px">종류</th><th>제목</th><th>글쓴이</th><th>날짜</th></tr>' +
      arr.map(function (p, i) { var ix = c.posts.indexOf(p); return '<tr><td>' + (arr.length - i) + '</td><td>' + tagK(p.kind) + '</td><td class="t"><a data-c="' + esc(ab) + '" data-p="' + ix + '">' + esc(p.title) + '</a>' + (ix === 0 ? '<span class="cz-new">NEW</span>' : '') +
        '</td><td class="w">' + esc(p.by) + '</td><td class="d">' + mdS(p.date) + '</td></tr>'; }).join('') + '</table>' : '<div class="cz-emp">아직 글이 없어요 (´・ω・`)</div>'; }
    if (pi != null && c.posts[pi]) {
      var p = c.posts[pi]; t = /회보/.test(p.kind) ? '회보' : '활동 기록'; v = /회보/.test(p.kind) ? 'news' : 'log';
      b = '<div class="cz-bh">' + tagK(p.kind) + esc(p.title) + '<small>' + mdS(p.date) + ' · ' + esc(p.by) + '</small></div>' + body(p) +
        '<div class="cz-bnav"><a class="cz-bbtn" data-c="' + esc(ab) + '" data-v="' + v + '">☰ 목록으로</a>' + (pi > 0 ? '<a class="cz-bbtn" data-c="' + esc(ab) + '" data-p="' + (pi - 1) + '">다음 글 ▶</a>' : '<span></span>') + '</div>';
    } else if (v === 'mem') b = '<div class="cz-mcs">' + c.members.map(function (m, i) { return '<div class="cz-mc' + (i === 0 ? ' boss' : '') + '"><div class="mt">No.' + esc(m[0]) + (i === 0 ? '<i>회장</i>' : '') + '</div><div class="nm">' + esc(m[1]) + '</div><div class="pf">' + esc(m[2]) + '</div><p>' + esc(m[3]) + '</p></div>'; }).join('') +
        (me ? '<div class="cz-mc you"><div class="mt">No.' + esc(me.no) + '<i>일반</i></div><div class="nm">' + esc(me.nick) + '</div><div class="pf">일반 회원</div><p>' + esc(me.why || '오늘부터 같이 지켜볼게요 ♡') + '</p></div>' : '') + '</div>';
    else if (v === 'log') b = list(logs);
    else if (v === 'news') b = list(news);
    else if (v === 'join') b = '<table class="cz-tbl"><tr><th>닉네임</th><td><input id="czNick" value="' + esc(me ? me.nick : '') + '" placeholder="닉네임"></td></tr>' +
        '<tr><th>입회 이유</th><td><select id="czWhy"><option>그냥 재밌어 보여서</option><option>비밀 엄수 자신 있음</option><option>회원들 활동이 궁금해서</option></select></td></tr>' +
        '<tr><th>서약</th><td><label><input type="checkbox" checked> 대상 본인에게 절대 말하지 않겠습니다</label></td></tr></table><button class="cz-jbtn" data-join="' + esc(c.key) + '">입회하기 ▶</button>';
    else { v = 'top'; b = '<table class="cz-tbl"><tr><th>환영해요</th><td>여기는 <span class="cz-hl">' + esc(c.name) + '</span>의 비공식 활동 거점이에요 (*´▽`*)' + (/비밀/.test(c.secret) ? '<br><span class="cz-warn">⚠ 이 모임의 존재는 ' + esc(c.target) + ' 본인에게 절대 비밀!</span>' : '') + '</td></tr></table>' +
        '<table class="cz-tbl"><tr><th>대상</th><td>' + esc(c.target) + (c.secret ? ' (' + esc(c.secret) + ')' : '') + '</td></tr><tr><th>창립자</th><td>' + esc(c.founder) + '</td></tr>' +
        '<tr><th>창립일</th><td>' + (c.date ? c.date[0] + '월 ' + c.date[1] + '일' : '') + '</td></tr><tr><th>결성 계기</th><td>' + emo(c.why) + (c.quote ? '<div class="cz-qt">「' + emo(c.quote) + '」</div>' : '') + '</td></tr>' +
        '<tr><th>활동 내용</th><td>' + c.acts.map(function (a) { return '・' + emo(a); }).join('<br>') + '</td></tr>' +
        (c.kyo[0] ? '<tr><th>쿄헤이 입장</th><td><span class="cz-hl">' + esc(c.kyo[0]) + '</span>' + (c.kyo[1] ? ' — ' + esc(c.kyo[1]) : '') + '</td></tr>' : '') + '</table>'; }
    var tl = c.title.split('\n'), lp = c.posts[0];
    return '<div class="cz-K" style="--ac:' + c.ac + ';--acd:' + c.acd + ';--acl:' + c.acl + '"><div class="cz-site">' +
      '<div class="cz-hdr"><div><h1>' + esc(tl[0]) + (tl[1] ? '<br><span>' + esc(tl[1]) + '</span>' : '') + '</h1></div></div>' +
      '<div class="cz-tag">' + (c.date ? Y0 + '.' + mdS(c.date).replace('/', '.') + ' 결성 ｜ ' : '') + esc(c.tag) + (/비밀/.test(c.secret) ? ' ｜ <b>본인에게는 비밀</b>' : '') + '</div>' +
      '<div class="cz-cols"><div class="cz-side">' +
        '<div class="cz-bx"><h3>메뉴</h3><ul class="cz-nav">' + menu.map(function (m) { return '<li><a data-c="' + esc(ab) + '" data-v="' + m[0] + '" class="' + (v === m[0] ? 'on' : '') + '">' + m[1] + '</a></li>'; }).join('') + '<li><a href="#">포털로 돌아가기</a></li></ul></div>' +
        '<div class="cz-bx cz-rbx"><h3 class="ac">회칙</h3><div class="cz-rules">' + c.rules.map(function (r, i) { return '<p><b>제' + (i + 1) + '조</b>' + emo(r) + '</p>'; }).join('') + '</div></div>' +
      '</div><div class="cz-bx cz-main"><h3>' + esc(t) + '</h3><div class="cz-mb" id="czMb">' + b + '</div>' +
        '<div class="cz-latest">' + (lp ? '최신 글 : <a data-c="' + esc(ab) + '" data-p="0">[' + esc(ab) + '] ' + esc(lp.title) + '</a> ' + mdS(lp.date).replace(/^0/, '') : '아직 글이 없어요') + '</div></div></div>' +
      '<div class="cz-ftr"><span class="bns">' + b88(c) + '<a class="cz-b88 t" href="#">동호회<br>포털</a></span></div>' +
      stk(c.st.stickers) + '</div></div>';
  }

  /* ---------- 그리기 ---------- */
  function draw(keepScroll) {
    var r = route(), c = r.c ? findClub(r.c) : null;
    var mb = document.getElementById('czMb'), y = mb ? mb.scrollTop : 0;
    scr.innerHTML = c ? club(c, r.v || 'top', r.p != null && r.p !== '' ? +r.p : null) : portal();
    document.title = (c ? c.name + ' · ' : '') + '同好会';
    if (!keepScroll) scrollTo(0, 0); else { mb = document.getElementById('czMb'); if (mb) mb.scrollTop = y; }
  }
  window.addEventListener('hashchange', function () { draw(false); });
  scr.addEventListener('click', function (e) {
    var a = e.target.closest('[data-c],[data-join],[data-q],[data-sec]'); if (!a) return;
    if (a.hasAttribute('data-join')) { e.preventDefault(); join(a.getAttribute('data-join')); return; }
    if (a.hasAttribute('data-sec')) { e.preventDefault(); var el = document.getElementById({ list: 'czList', news: 'czNews', rank: 'czRank', guide: 'czGuide' }[a.getAttribute('data-sec')]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (a.hasAttribute('data-q')) { e.preventDefault(); var q = a.getAttribute('data-q') || (document.getElementById('czQ') || {}).value || ''; q = norm(q); if (!q) return;
      var hit = CLUBS.filter(function (c) { return norm(c.name + c.ab + c.target + c.acts.join('') + c.why).indexOf(q) >= 0; })[0];
      if (hit) go({ c: hit.ab || hit.name }); else alertBox('「' + q + '」 동호회는 아직 없어요 (´・ω・`)'); return; }
    e.preventDefault();
    go({ c: a.getAttribute('data-c'), v: a.getAttribute('data-v'), p: a.getAttribute('data-p') });
  });

  /* ---------- 🎫 입회 ---------- */
  function alertBox(msg) { mod.querySelector('.in').innerHTML = msg; mod.classList.add('on'); }
  mod.addEventListener('click', function (e) { if (e.target.hasAttribute('data-x')) mod.classList.remove('on'); });
  function join(key) {
    var c = key === 'portal' ? null : findClub(key), k = c ? c.key : 'portal', me = JOIN[k];
    if (!me) {
      var ni = document.getElementById('czNick'), wy = document.getElementById('czWhy'), s = KY.STORY;
      me = { nick: (ni && ni.value.trim()) || (myNo() || {}).nick || '이름 없음', no: String(c ? c.members.length + 300 + Math.floor(Math.random() * 90) : 1000 + Math.floor(Math.random() * 9000)),
        date: s ? (s.getMonth() + 1) + '월 ' + s.getDate() + '일' : '', why: wy ? wy.value : '' };
      JOIN[k] = me; ls.set('club.join', JOIN);
    }
    else { var n2 = document.getElementById('czNick'); if (n2 && n2.value.trim()) { me.nick = n2.value.trim(); ls.set('club.join', JOIN); } }
    var nm = c ? c.title.replace('\n', '<br>') : '블루윙스 주변<br>비공식 동호회 포털', ac = c ? 'style="--ac:' + c.ac + ';--acd:' + c.acd + '"' : '';
    mod.querySelector('.in').innerHTML = '입회 완료! 회원증을 발급했어요 (*´꒳`*)' +
      '<div class="cz-mcard" ' + ac + '><div class="t1">MEMBER CARD · 회원증</div><div class="bd"><div class="mas"><img src="' + esc(c ? c.mascot : NYA) + '" alt=""></div><div><div class="t2">' + nm.split('<br>').map(esc).join('<br>') + '</div>' +
      '<div class="row"><span>닉네임<b>' + esc(me.nick) + '</b></span><span>회원 번호<b>No.' + esc(me.no) + '</b></span>' + (me.date ? '<span>입회일<b>' + esc(me.date) + '</b></span>' : '') + '</div></div></div><span class="stamp">비밀<br>엄수</span></div>' +
      (c ? '🔗 내 사이트에 붙이는 응원 배너 (88×31)<br><div style="margin:6px 0 10px">' + b88(c) + '</div><textarea readonly>&lt;a href="' + esc(location.origin + '/category/' + CAT + '#c=' + (c.ab || c.name)) + '"&gt;' + esc(c.ab || c.name) + ' 응원 중♡&lt;/a&gt;</textarea>' : '');
    mod.classList.add('on'); draw(true);
  }

  /* ---------- 글 모으기 (同好会 카테고리 목록 → 글마다 본문) ---------- */
  function listPages() {
    var out = [], seen = {};
    function page(n) {
      return fetch('/category/' + encodeURIComponent(CAT) + '?page=' + n, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
        var doc = new DOMParser().parseFromString(h, 'text/html'), got = 0;
        [].forEach.call(doc.querySelectorAll('.la-list li a'), function (a) { var u = a.getAttribute('href'); if (u && !seen[u]) { seen[u] = 1; out.push(u); got++; } });
        return got && n < 30 ? page(n + 1) : out;
      }).catch(function () { return out; });
    }
    return page(1);
  }
  function readPost(u) {
    var c = ls.get('club.b.' + u); if (c && Date.now() - c.at < 6 * 3600e3) return Promise.resolve({ href: u, text: c.t });
    return fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html'), b = doc.querySelector('.la-post .la-body'); if (!b) return null;
      var pre = b.querySelector('pre.club'), t = pre ? pre.textContent : (KY.PLAIN ? KY.PLAIN(b) : b.textContent);
      ls.set('club.b.' + u, { at: Date.now(), t: t }); return { href: u, text: t };
    }).catch(function () { return null; });
  }
  function load() {
    if (window.KY_PREVIEW && KY.DEMO_CLUB) return Promise.resolve(KY.DEMO_CLUB.map(function (t, i) { return { href: '#d' + i, text: t }; }));
    var c = ss.get('club.list'); var L = c && Date.now() - c.at < 5 * 60e3 ? Promise.resolve(c.list) : listPages().then(function (l) { ss.set('club.list', { at: Date.now(), list: l }); return l; });
    return L.then(function (list) { return Promise.all(list.map(readPost)); }).then(function (a) { return a.filter(Boolean); });
  }

  draw(false);
  document.documentElement.classList.remove('club-wait');
  load().then(function (items) { build(items); loaded = true; draw(true); });
})();
