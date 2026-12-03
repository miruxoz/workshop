/* =========================================================
   📅 カレンダー — kyonya-cal.js  (カレンダー 카테고리 목록을 화면 전체 「다이어리」로)
   · 스킨 HTML에서 불러도 되고, 없으면 kyonya.js 가 カレンダー 화면일 때 대신 불러요
   · 왼쪽 = 한 달 · 오른쪽 = 세로 위클리 + MEMO(그 주에 올라온 글)
   · 일정: 시즌 일정 + 매년 같은 날 + kyonya-data.js CAL_EV + カレンダー 에 올린 「주간 일정」 글
   · 글·에피소드: 블로그 글 제목 맨 앞 {02/11} 날짜 · 「챕터명 01 : 소제목」 → 에피소드 띠
   · ✂ 다꾸: 주소 끝에 #deco 를 붙여 한 번 들어오면 이 브라우저에 다꾸 버튼이 생겨요
             다 꾸미고 「📋 스티커 코드 복사」 → kyonya-data.js 의 CAL_DECO 에 붙이면 모두에게 보여요
   ========================================================= */
(function () {
  window.KyCal = 1;
  var KY = window.KY || {};
  var CAT = KY.CAL_CAT || 'カレンダー';
  var path = decodeURIComponent(location.pathname);
  if (path.indexOf('/category/' + CAT) < 0) { document.documentElement.classList.remove('cal-wait'); return; }

  var F = KY.CAL_FROM || [2014, 2], T = KY.CAL_TO || [2014, 12];
  var YB = '日月火水木金土'.split('');
  var RE = /^\s*[【{｛]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[】}｝]\s*/;
  var EPC = KY.CAL_EP_COLORS || ['#fbd3e6', '#c9ecdc', '#cfe6f6', '#e6dcf3', '#fff0b8', '#ffe0cc'];
  var TABC = ['#f6c9df', '#c9ecdc', '#cfe6f6', '#e6dcf3', '#fff0b8'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var EMO = /(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[⌀-⏿☀-➿⬀-⯿])(?:️|‍(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿]))*/g;
  var emo = function (t) { return esc(t).replace(EMO, '<i class="kdy-e">$&</i>'); };
  var idx = function (y, m) { return y * 12 + m; };
  var K = KY.CAL_KEY || function (y, m, d) { return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; };
  var DAY = KY.CAL_DAY || function () { return []; }, BAND = KY.CAL_BAND || function () { return null; };
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  /* ---------- 상태 ---------- */
  var S = KY.STORY || new Date(F[0], F[1] - 1, 1);
  var cur = [S.getFullYear(), S.getMonth() + 1];
  if (idx(cur[0], cur[1]) < idx(F[0], F[1]) || idx(cur[0], cur[1]) > idx(T[0], T[1])) cur = F.slice();
  var sel = new Date(S.getFullYear(), S.getMonth(), S.getDate());
  var wk = sun(sel);
  var POSTS = {}, EPS = [], CH = {}, loading = true, touched = false;
  function sun(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
  function isT(y, m, d) { var s = KY.STORY; return s && s.getFullYear() === y && s.getMonth() + 1 === m && s.getDate() === d; }
  function epOf(y, m, d) { var k = K(y, m, d); for (var i = 0; i < EPS.length; i++) if (k >= EPS[i].from && k <= EPS[i].to) return EPS[i]; return null; }
  function evOf(y, m, d) { var k = K(y, m, d); return (CH[k] ? [['🚩 New 챕터', CH[k], 1]] : []).concat(DAY(y, m, d)); }

  /* ---------- 화면 ---------- */
  var scr = document.createElement('div'); scr.id = 'calScreen';
  var deco = location.hash === '#deco' || ls.get('cal.owner') === 1;
  if (location.hash === '#deco') ls.set('cal.owner', 1);
  scr.innerHTML =
    '<div class="kdy-top"><a class="kdy-btn" href="/">← 쿄냐통신으로</a><h1>' + esc(CAT) + '<small>' + F[0] + ' SCHEDULE</small></h1>' +
    '<span class="kdy-load" id="kcLoad">글 모으는 중…</span>' +
    '<div class="kdy-today" id="kcToday"></div>' + (deco ? '<span class="kdy-btn dk" id="kcDeco">✂ 다꾸하기</span>' : '') + '</div>' +
    '<div class="kdy-diary" id="kcDiary"><div class="kdy-pg kdy-pL" id="kcL"></div><div class="kdy-rings"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="kdy-pg kdy-pR" id="kcR"></div><div class="kdy-tabs" id="kcTabs"></div><div class="kdy-layer" id="kcLayer"></div>' +
    '<div class="kdy-tool" id="kcTool"><span data-a="rl" title="왼쪽으로 돌리기">↺</span><span data-a="rr" title="오른쪽으로 돌리기">↻</span><span data-a="up" title="크게">＋</span><span data-a="dn" title="작게">－</span><span data-a="fr" title="맨 앞으로">⤒</span><span data-a="del" title="떼기">🗑</span></div></div>';
  document.body.appendChild(scr);
  document.body.classList.add('cal-mode');
  var $ = function (i) { return document.getElementById(i); };

  function drawTop() { var s = KY.STORY; $('kcToday').innerHTML = s ? '작품 속 오늘 · <b>' + s.getFullYear() + '年 ' + (s.getMonth() + 1) + '月 ' + s.getDate() + '日 (' + YB[s.getDay()] + ')</b>' : ''; }
  function drawL() {
    var y = cur[0], m = cur[1], first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), h = '';
    var w0 = wk.getTime(), w1 = w0 + 6 * 864e5 + 1;
    YB.forEach(function (x) { h += '<div class="kdy-yb">' + x + '</div>'; });
    for (var i = 0, cells = Math.ceil((first + days) / 7) * 7; i < cells; i++) {
      var d = i - first + 1, col = i % 7;
      if (d < 1 || d > days) { h += '<div class="kdy-d out"><div class="kdy-n"></div></div>'; continue; }
      var k = K(y, m, d), ev = evOf(y, m, d), ep = epOf(y, m, d), ps = POSTS[k] || [], t = new Date(y, m - 1, d).getTime();
      var show = ev.length > 3 ? ev.slice(0, 2) : ev, rest = ev.length - show.length, li = '';
      show.forEach(function (x) { li += '<li' + (x[2] ? ' class="ch"' : '') + ' title="' + esc(x[1] || '') + '">' + emo(x[0]) + '</li>'; });
      if (rest) li += '<li class="mr">+' + rest + '개 더</li>';
      for (var n = show.length + (rest ? 1 : 0); n < 3; n++) li += '<li></li>';
      var epH = '<div class="kdy-ep none"></div>';
      if (ep) { var st = ep.from === k, en = ep.to === k;
        epH = '<div class="kdy-ep' + (st ? ' st' : '') + (en ? ' en' : '') + '" style="background:' + ep.c + '" title="' + esc(ep.t) + '">' + ((st || col === 0 || d === 1) ? '<span>' + esc(ep.t) + '</span>' : '') + '</div>'; }
      h += '<div class="kdy-d' + (col === 0 ? ' sun' : col === 6 ? ' sat' : '') + (isT(y, m, d) ? ' today' : '') + (t >= w0 && t <= w1 ? ' inwk' : '') +
        (sel.getTime() === t ? ' sel' : '') + (ev.length ? ' has' : '') + '" data-d="' + d + '">' +
        '<div class="kdy-n"><b>' + d + '</b>' + (ps.length ? '<span class="kdy-pst">📝' + ps.length + '</span>' : '') + '</div>' + epH + '<ul>' + li + '</ul></div>';
    }
    var mk = K(y, m, 1), me = K(y, m, days);
    var lg = EPS.filter(function (x) { return x.from <= me && x.to >= mk; }).map(function (x) { return '<span><i style="background:' + x.c + '"></i>' + esc(x.t) + '</span>'; }).join('');
    var bd = BAND(y, m, 15) || BAND(y, m, 1);
    $('kcL').innerHTML = '<div class="kdy-mh"><div class="kdy-mn">' + m + '月<small>' + y + '</small></div>' + (bd ? '<div class="kdy-ssn">' + emo(bd.t) + '</div>' : '') +
      '<div class="kdy-navs"><span data-m="-1"' + (idx(y, m) <= idx(F[0], F[1]) ? ' class="off"' : '') + '>◀</span><span data-m="1"' + (idx(y, m) >= idx(T[0], T[1]) ? ' class="off"' : '') + '>▶</span></div></div>' +
      '<div class="kdy-mg">' + h + '</div>' + (lg ? '<div class="kdy-legend"><span>🎞 에피소드</span>' + lg + '</div>' : '');
  }
  function drawR() {
    var cols = '', memo = '', a = [];
    for (var i = 0; i < 7; i++) {
      var t = new Date(wk); t.setDate(t.getDate() + i); a.push(t);
      var y = t.getFullYear(), m = t.getMonth() + 1, d = t.getDate(), ev = evOf(y, m, d), ep = epOf(y, m, d), li = '';
      ev.forEach(function (x) { li += '<li' + (x[2] ? ' class="ch"' : '') + '><span class="tx">' + emo(x[0]) + '</span>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</li>'; });
      if (ep && (i === 0 || ep.from === K(y, m, d))) li += '<li><span class="ep" style="background:' + ep.c + '">🎞 ' + esc(ep.t) + '</span></li>';
      (POSTS[K(y, m, d)] || []).forEach(function (p) { memo += '<li><i>' + m + '/' + d + '</i><a href="' + esc(p.href) + '">' + esc(p.t) + '</a></li>'; });
      cols += '<div class="kdy-wd' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + (isT(y, m, d) ? ' today' : '') + (sel.getTime() === t.getTime() ? ' sel' : '') + '">' +
        '<div class="kdy-wl"><b>' + d + '</b>' + YB[i] + '</div><ul>' + li + '</ul></div>';
    }
    var s = a[0], e = a[6];
    $('kcR').innerHTML = '<div class="kdy-wh"><b>WEEKLY</b><span class="r">' + (s.getMonth() + 1) + '/' + s.getDate() + ' – ' + (e.getMonth() + 1) + '/' + e.getDate() + '</span>' +
      '<div class="kdy-navs"><span data-w="-1">◀</span><span data-w="1">▶</span></div></div>' +
      '<div class="kdy-wg">' + cols + '</div>' +
      '<div class="kdy-memo"><h4>✎ MEMO · 이번 주에 올라온 글</h4><ul>' + (memo || '<li class="kdy-none">' + (loading ? '모으는 중…' : '이번 주엔 글이 없어요') + '</li>') + '</ul></div>';
  }
  function drawTabs() {
    var h = '';
    for (var n = idx(F[0], F[1]); n <= idx(T[0], T[1]); n++) { var y = Math.floor((n - 1) / 12), m = (n - 1) % 12 + 1;
      h += '<a class="' + (y === cur[0] && m === cur[1] ? 'on' : '') + '" data-tab="' + y + '-' + m + '" style="--c:' + TABC[m % 5] + '">' + m + '月</a>'; }
    $('kcTabs').innerHTML = h;
  }
  function all() { drawTop(); drawL(); drawR(); drawTabs(); paint(); }

  scr.addEventListener('click', function (e) {
    if (document.body.classList.contains('kdy-decoing') && e.target.closest('.kdy-pg')) return;   // 다꾸 중엔 달력이 안 눌려요
    var t = e.target.closest('[data-d],[data-m],[data-tab],[data-w]'); if (!t || t.classList.contains('off')) return;
    touched = true;
    if (t.dataset.d) { sel = new Date(cur[0], cur[1] - 1, +t.dataset.d); wk = sun(sel); }
    if (t.dataset.m) { var n = idx(cur[0], cur[1]) + (+t.dataset.m); cur = [Math.floor((n - 1) / 12), (n - 1) % 12 + 1]; wk = sun(new Date(cur[0], cur[1] - 1, 1)); }
    if (t.dataset.tab) { var p = t.dataset.tab.split('-'); cur = [+p[0], +p[1]]; wk = sun(new Date(cur[0], cur[1] - 1, 1)); }
    if (t.dataset.w) { wk.setDate(wk.getDate() + 7 * (+t.dataset.w)); var c = new Date(wk); c.setDate(c.getDate() + 3);
      var cm = [c.getFullYear(), c.getMonth() + 1]; if (idx(cm[0], cm[1]) >= idx(F[0], F[1]) && idx(cm[0], cm[1]) <= idx(T[0], T[1])) cur = cm; }
    all();
  });

  /* ---------- 블로그 글 모으기 (전체 글 목록 /category 를 차례로) ---------- */
  function parseList(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    return [].map.call(doc.querySelectorAll('.la-list li'), function (li) {
      var a = li.querySelector('a'); if (!a) return null;
      return { href: a.getAttribute('href'), t: a.textContent.replace(/\s+/g, ' ').trim() };
    }).filter(Boolean);
  }
  function fetchAll() {
    var c = ss.get('cal.posts'); if (c && Date.now() - c.at < 10 * 60e3) return Promise.resolve(c.list);
    var out = [], seen = {};
    function page(n) {
      return fetch('/category?page=' + n, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
        var got = parseList(h).filter(function (x) { if (seen[x.href]) return false; seen[x.href] = 1; return true; });
        out = out.concat(got); return got.length && n < 40 ? page(n + 1) : out;
      }).catch(function () { return out; });
    }
    return page(1).then(function (L) { ss.set('cal.posts', { at: Date.now(), list: L }); return L; });
  }
  function usePosts(list) {
    POSTS = {}; CH = {}; var chap = {};
    list.forEach(function (p) {
      var m = p.t.match(RE); if (!m || /주간\s*일정/.test(p.t)) return;
      var y = +(m[1] || F[0]), k = K(y, +m[2], +m[3]), title = p.t.replace(RE, '');
      (POSTS[k] = POSTS[k] || []).push({ href: p.href, t: title });
      var c = title.match(/^\s*(.+?)\s+0*(\d{1,3})\s*[:：]/);   // 「챕터명 07 : 소제목」
      if (c) { var x = chap[c[1]] = chap[c[1]] || { t: c[1], from: k, to: k, one: null };
        if (k < x.from) x.from = k; if (k > x.to) x.to = k; if (+c[2] === 1) x.one = k; }
    });
    for (var k in POSTS) POSTS[k].reverse();   // 같은 날은 먼저 올린 글이 위로
    EPS = Object.keys(chap).map(function (n) { var x = chap[n]; if (x.one && x.one < x.from) x.from = x.one; return x; })
      .sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    EPS.forEach(function (x, i) { x.c = EPC[i % EPC.length]; var nx = EPS[i + 1];   // 다음 챕터 전날까지 띠를 이어요
      if (nx && nx.from > x.to) { var p = nx.from.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] - 1); x.to = K(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
      CH[x.from] = x.t; });
    if (KY.STORY_FROM) KY.STORY_FROM(list.map(function (p) { return p.t; }));
  }

  /* ---------- ✂ 다꾸 ---------- */
  var R = 'https://cdn.jsdelivr.net/gh/miruxoz/workshop@main/stickers/';
  var st = function (f) { return { img: R + encodeURIComponent(f) }; };
  var TRAY = KY.CAL_TRAY || {
    '⭐ 별·날개': ['핑크별.png', '파란별.png', '초록별.png', '노란별.png', '날개왼.png', '날개오.png'].map(st),
    '🍓 먹을 거': ['딸기.png', 'cherry.png', '롤케이크.png', '베리팬케이크.png', '어린이정식.png', '나루토마키.png'].map(st),
    '⚾ 야구·얼굴': ['야구공.png', '^0^.png', '^_^.png', 'ㅍ_ㅍ.png'].map(st),
    '💖 이모지': '⭐ 💖 🎀 🍎 🎵 🫧 🐬 ☁️ 🌸 💌 🍰 🌙 ✨ 💫 🐱 🐰 ⚾ 🏆 🍫 🌺'.split(' ').map(function (t) { return { t: t }; }),
    '✏ 글씨': [{ w: 'Pretty♡' }, { w: 'LOVE' }, { w: '승리!!', k: 'm' }, { w: 'D-day', k: 's' }, { w: '중요!!' }, { w: '♪ ♪ ♪', k: 's' }, { w: '쿄헤이 ♡' }, { w: '캠프 끝~', k: 'm' }]
  };
  var dia = $('kcDiary'), layer = $('kcLayer'), tool = $('kcTool'), pick = null, drag = null, D = [];
  function dkey() { return 'cal.deco.' + cur[0] + '-' + cur[1]; }
  function fix(a) { return (a || []).map(function (s) { var o = {}; for (var k in s) o[k] = s[k]; if (o.img && o.img.indexOf('@/') === 0) o.img = R + o.img.slice(2); return o; }); }
  function paint() {
    var mine = deco ? ls.get(dkey()) : null;
    D = mine || fix((KY.CAL_DECO || {})[cur[0] + '-' + cur[1]]);
    layer.innerHTML = D.map(function (s, i) {
      var sty = 'left:' + s.x + '%;top:' + s.y + '%;transform:rotate(' + (s.r || 0) + 'deg);' + (s.img ? 'width:' + s.s + 'px' : 'font-size:' + s.s + 'px');
      return s.img ? '<div class="kdy-stk" data-k="' + i + '" style="' + sty + '"><img src="' + esc(s.img) + '" alt=""></div>'
        : s.t ? '<div class="kdy-stk t" data-k="' + i + '" style="' + sty + '">' + esc(s.t) + '</div>'
        : '<div class="kdy-stk w ' + esc(s.k || '') + '" data-k="' + i + '" style="' + sty + '">' + esc(s.w) + '</div>';
    }).join('');
    if (pick != null) { var el = layer.querySelector('[data-k="' + pick + '"]'); if (el) { el.classList.add('sel'); showTool(el); } else hideTool(); }
  }
  function save() { ls.set(dkey(), D); }
  function showTool(el) { var r = el.getBoundingClientRect(), b = dia.getBoundingClientRect(); tool.style.display = 'flex'; tool.style.left = (r.left - b.left) + 'px'; tool.style.top = (r.bottom - b.top + 8) + 'px'; }
  function hideTool() { tool.style.display = 'none'; }
  function pct(cx, cy) { var b = dia.getBoundingClientRect(); return [(cx - b.left) / b.width * 100, (cy - b.top) / b.height * 100]; }
  function toast(t) { var x = $('kcToast'); x.textContent = t; x.style.display = 'block'; clearTimeout(x._t); x._t = setTimeout(function () { x.style.display = 'none'; }, 1800); }

  if (deco) {
    var tray = document.createElement('div'); tray.className = 'kdy-tray';
    tray.innerHTML = '<div class="th"><span>✂ 스티커 서랍</span><span id="kcTT"></span><span class="sp"></span><button id="kcCopy">📋 스티커 코드 복사</button><button id="kcClear">🧽 이 달 다 떼기</button><button id="kcDone">✓ 다 했어요</button></div>' +
      '<div class="it" id="kcItems"></div><div class="hint">서랍에서 끌어다 붙여요 · 붙인 스티커를 누르면 돌리기·크기·떼기 · 달마다 따로 · 지금은 이 브라우저에만 저장돼요 (코드 복사 → kyonya-data.js CAL_DECO 에 붙이면 모두에게)</div>';
    var tst = document.createElement('div'); tst.className = 'kdy-toast'; tst.id = 'kcToast';
    document.body.appendChild(tray); document.body.appendChild(tst);
    var tk = Object.keys(TRAY)[0];
    var drawTray = function () {
      $('kcTT').innerHTML = Object.keys(TRAY).map(function (k) { return '<button data-tt="' + esc(k) + '" class="' + (k === tk ? 'on' : '') + '">' + esc(k) + '</button>'; }).join(' ');
      $('kcItems').innerHTML = TRAY[tk].map(function (s, i) {
        return s.img ? '<img data-i="' + i + '" src="' + esc(s.img) + '" alt="">' : s.t ? '<span class="t" data-i="' + i + '">' + esc(s.t) + '</span>' : '<span class="w" data-i="' + i + '">' + esc(s.w) + '</span>';
      }).join('');
    };
    $('kcTT').addEventListener('click', function (e) { var b = e.target.closest('[data-tt]'); if (b) { tk = b.dataset.tt; drawTray(); } });
    $('kcItems').addEventListener('pointerdown', function (e) {
      var it = e.target.closest('[data-i]'); if (!it) return; e.preventDefault();
      var src = TRAY[tk][+it.dataset.i], s = { r: Math.round(Math.random() * 24 - 12) };
      if (src.img) { s.img = src.img; s.s = 56; } else if (src.t) { s.t = src.t; s.s = 30; } else { s.w = src.w; s.k = src.k || ''; s.s = 13; }
      var p = pct(e.clientX, e.clientY); s.x = p[0] - 2; s.y = p[1] - 2;
      D.push(s); pick = D.length - 1; save(); paint(); drag = { i: pick, dx: 2, dy: 2 };
    });
    layer.addEventListener('pointerdown', function (e) {
      if (!document.body.classList.contains('kdy-decoing')) return;
      var el = e.target.closest('.kdy-stk'); if (!el) return; e.preventDefault();
      var i = +el.dataset.k, s = D[i], p = pct(e.clientX, e.clientY); pick = i; paint(); drag = { i: i, dx: p[0] - s.x, dy: p[1] - s.y };
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag) return; var s = D[drag.i], p = pct(e.clientX, e.clientY);
      s.x = Math.round((p[0] - drag.dx) * 10) / 10; s.y = Math.round((p[1] - drag.dy) * 10) / 10;
      var el = layer.querySelector('[data-k="' + drag.i + '"]'); if (el) { el.style.left = s.x + '%'; el.style.top = s.y + '%'; showTool(el); }
    });
    document.addEventListener('pointerup', function (e) {
      if (!drag) return; var b = dia.getBoundingClientRect();
      if (e.clientY > b.bottom + 20 || e.clientY < b.top - 60 || e.clientX < b.left - 60 || e.clientX > b.right + 60) { D.splice(drag.i, 1); pick = null; }   // 다이어리 밖에 놓으면 버려요
      drag = null; save(); paint();
    });
    tool.addEventListener('click', function (e) {
      var a = e.target.dataset.a; if (!a || pick == null) return; var s = D[pick];
      if (a === 'rl') s.r = (s.r || 0) - 10; if (a === 'rr') s.r = (s.r || 0) + 10;
      if (a === 'up') s.s = Math.round(s.s * 1.15); if (a === 'dn') s.s = Math.max(8, Math.round(s.s / 1.15));
      if (a === 'fr') { D.push(D.splice(pick, 1)[0]); pick = D.length - 1; }
      if (a === 'del') { D.splice(pick, 1); pick = null; hideTool(); }
      save(); paint();
    });
    document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.kdy-stk,.kdy-tool,.kdy-tray') && pick != null) { pick = null; hideTool(); paint(); } });
    $('kcDeco').addEventListener('click', function () {
      var on = document.body.classList.toggle('kdy-decoing'); this.classList.toggle('on', on); this.textContent = on ? '✓ 다꾸 끝' : '✂ 다꾸하기';
      if (on) drawTray(); else { pick = null; hideTool(); paint(); }
    });
    $('kcDone').addEventListener('click', function () { $('kcDeco').click(); });
    $('kcClear').addEventListener('click', function () { D = []; ls.set(dkey(), D); pick = null; hideTool(); paint(); toast('🧽 ' + cur[1] + '월 스티커를 다 뗐어요'); });
    $('kcCopy').addEventListener('click', function () {
      var code = "    '" + cur[0] + '-' + cur[1] + "':" + JSON.stringify(D.map(function (s) { var o = {}; for (var k in s) o[k] = s[k]; if (o.img && o.img.indexOf(R) === 0) o.img = '@/' + o.img.slice(R.length); return o; })) + ',';
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { toast('📋 ' + cur[1] + '월 스티커 코드를 복사했어요'); }, function () { prompt('복사해 주세요', code); });
    });
  }

  /* ---------- 시작 ---------- */
  all();
  scrollTo(0, 0);
  document.documentElement.classList.remove('cal-wait');
  var done = 0, fin = function () { if (++done < 2) return; loading = false; var l = $('kcLoad'); if (l) l.remove();
    var s = KY.STORY; if (s && !touched) { var c = [s.getFullYear(), s.getMonth() + 1];   // 작품 속 오늘이 새로 정해졌으면 그 주로
      if (idx(c[0], c[1]) >= idx(F[0], F[1]) && idx(c[0], c[1]) <= idx(T[0], T[1])) cur = c; sel = new Date(s.getFullYear(), s.getMonth(), s.getDate()); wk = sun(sel); }
    all(); };
  if (KY.CAL_SCHED) KY.CAL_SCHED(function () { all(); fin(); }); else fin();
  (window.KY_PREVIEW && KY.DEMO_RSS ? Promise.resolve(KY.DEMO_RSS.map(function (x) { return { href: '#', t: x.title }; })) : fetchAll())
    .then(function (L) { usePosts(L); fin(); });
})();
