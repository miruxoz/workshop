/* =========================================================
   📮 kyonya-mail.js — 쿄냐메일 (メール 카테고리 → 웹메일 화면 · 홈 메일 팝업 목록)
   ---------------------------------------------------------
   · 글 하나 = 메일 하나
       제목  {02/18} 제목            ← {월/일} 이 메일 날짜 · 「보낸이｜제목」 처럼 써도 돼요 (보호글용)
       태그  from:보낸이   (아무 이름이나 · 없으면 쿄냐통신)
             to:sei · to:kyohei · to:all   (세이·쿄헤이 한글도 OK · 여러 개 OK · 없으면 전체)
             mag = 📰 매거진 · lock = 🔒 비밀 · spam = 🗑 스팸함 · star = ⭐ 중요
             draft = 💾 임시보관함 (안 보낸 메일 · 보낸이 계정으로 로그인했을 때만 보여요)
       보호글이면 자동으로 🔒 비밀 메일 (열기 → 비밀번호 화면)
   · 화면: 목록 ↔ 읽기 전환 (#mail=글번호) · 기본 하늘 아카이브 창 / 세이 로그인 = 💗 분홍
   · 홈 메일 팝업은 디자인 그대로, 목록만 진짜 메일로 (누르면 메일함으로)
   ========================================================= */
(function () {
  if (window.KyMail) return; window.KyMail = 1;
  var KY = window.KY = window.KY || {};
  var CAT = KY.MAIL_CAT || 'メール';
  var PER = 15;
  var path = decodeURIComponent(location.pathname);
  var onPage = path.indexOf('/category/' + CAT) > -1;

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var login = function () { try { return (localStorage.getItem('ky_login') || '').toLowerCase(); } catch (e) { return ''; } };
  var NAMES = { sei: ['sei', '세이'], kyohei: ['kyohei', '쿄헤이'] };
  var Y0 = (KY.CAL_FROM || [2014])[0];

  /* ---------- 메일 모으기 ---------- */
  var DATE = /^\s*[{｛【]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[~\-–〜～]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2}))?\s*[}｝】]\s*/;
  function listPages() {
    var out = [], seen = {};
    function page(n) {
      return fetch('/category/' + encodeURIComponent(CAT) + '?page=' + n, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
        var doc = new DOMParser().parseFromString(h, 'text/html'), got = 0;
        [].forEach.call(doc.querySelectorAll('.la-list li'), function (li) {
          var a = li.querySelector('a'); if (!a) return; var u = a.getAttribute('href'); if (!u || seen[u]) return; seen[u] = 1; got++;
          var sum = (li.querySelector('.sum') || {}).textContent || '';
          out.push({ href: u, title: a.textContent.replace(/^🔒\s*/, '').replace(/\s+/g, ' ').trim(), lock: /보호되어 있는 글|보호된 글|protected/i.test(sum), w: ((li.querySelector('.w') || {}).textContent || '').trim() });
        });
        return got && n < 20 ? page(n + 1) : out;
      }).catch(function () { return out; });
    }
    return page(1);
  }
  function readPost(it) {
    var c = ls.get('mail.b.' + it.href); if (c && Date.now() - c.at < 6 * 3600e3) return Promise.resolve(c);
    if (it.lock) return Promise.resolve({ tags: [], body: '' });
    return fetch(it.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var doc = new DOMParser().parseFromString(h, 'text/html'), b = doc.querySelector('.la-post .la-body');
      var tags = [].map.call(doc.querySelectorAll('.la-post .la-tags a, .la-tags a'), function (a) { return a.textContent.replace(/^#/, '').trim(); });
      var o = { at: Date.now(), tags: tags, body: b ? b.innerHTML : '' };
      ls.set('mail.b.' + it.href, o); return o;
    }).catch(function () { return { tags: [], body: '' }; });
  }
  function toMail(it, p) {
    var t = it.title, m = t.match(DATE), d = null;
    if (m) { d = [+(m[1] || Y0), +m[2], +m[3]]; t = t.replace(DATE, ''); }
    var from = '', mm = t.match(/^([^｜|]{1,16})\s*[｜|]\s*(.+)$/); if (mm) { from = mm[1].trim(); t = mm[2].trim(); }
    var to = [], fo = 'inbox', star = false, draft = false;
    (p.tags || []).forEach(function (g) {
      var k = g.toLowerCase(), v;
      if ((v = k.match(/^from\s*[:：]\s*(.+)$/))) from = g.replace(/^from\s*[:：]\s*/i, '');
      else if ((v = k.match(/^to\s*[:：]\s*(.+)$/))) to.push(v[1].trim());
      else if (k === 'mag' || k === '매거진') fo = 'mag';
      else if (k === 'spam' || k === '스팸') fo = 'spam';
      else if (k === 'lock' || k === '비밀') fo = 'lock';
      else if (k === 'star' || k === '중요') star = true;
      else if (k === 'draft' || k === '임시보관함' || k === '임시') draft = true;
    });
    if (it.lock) { fo = 'lock'; if (!to.length) to = KY.MAIL_LOCK_TO || ['sei']; }   // 보호글은 태그가 안 보여서 → 기본 받는 사람 = 세이
    var no = (it.href.match(/(\d+)(?:[?#].*)?$/) || [])[1] || it.href;
    return { id: String(no), href: it.href, sub: t || '(제목 없음)', from: from || (fo === 'lock' ? '🔒' : '쿄냐통신'), to: to.length ? to : ['all'], fo: fo, star: star, draft: draft, d: d, w: it.w, body: p.body || '', lock: it.lock };
  }
  var cache = null;
  function load(force) {
    if (!force) { var c = ls.get('mail.list3'); if (c && Date.now() - c.at < 10 * 60e3) return Promise.resolve(cache = c.list); }
    if (force) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('mail.b.') === 0) localStorage.removeItem(k); }); } catch (e) {} }
    if (window.KY_PREVIEW && KY.DEMO_MAIL) return Promise.resolve(cache = KY.DEMO_MAIL);
    return listPages().then(function (list) { return Promise.all(list.map(function (it) { return readPost(it).then(function (p) { return toMail(it, p); }); })); })
      .then(function (a) { cache = a; ls.set('mail.list3', { at: Date.now(), list: a }); return a; });
  }
  // 이 계정이 받는 메일
  function mine(list, id) {
    var nm = NAMES[id] || [id];
    return list.filter(function (m) { return sentBy(m, id) || (!m.draft && m.to.some(function (t) { t = t.toLowerCase(); return t === 'all' || t === '전체' || nm.indexOf(t) > -1; })); });
  }
  function sentBy(m, id) { var nm = NAMES[id] || [id]; return nm.indexOf(String(m.from).toLowerCase()) > -1; }
  // 읽음 · 중요 · 휴지통 (이 브라우저에 계정별로)
  var stK = function (id) { return 'mail.st.' + id; };
  var getSt = function (id) { return ls.get(stK(id)) || { read: {}, star: {}, del: {} }; };
  var setSt = function (id, s) { ls.set(stK(id), s); };
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var dShort = function (m) { return m.d ? p2(m.d[1]) + '/' + p2(m.d[2]) : (m.w || '').replace(/^\d{4}\.\s*/, '').slice(0, 6); };
  var dLong = function (m) { return m.d ? m.d[0] + '/' + p2(m.d[1]) + '/' + p2(m.d[2]) : m.w; };
  var EMO = /(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[⌀-⏿☀-➿⬀-⯿])(?:️|‍(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿]))*/g;

  /* =========================================================
     🏠 홈 팝업 — kyonya.js 의 drawMail 이 이걸 먼저 불러요 (true = 여기서 그렸음)
     ========================================================= */
  KY.MAIL_POP = function () {
    var ul = document.getElementById('mList'), id = login(); if (!ul || !id) return false;
    var win = ul.closest('.win, .kw') || ul.parentNode, box = document.getElementById('kymPop');
    if (!box) {   // 창 테두리·제목줄은 그대로 · 안쪽만 새 팝업으로
      box = document.createElement('div'); box.id = 'kymPop'; box.className = 'kym-pop ' + (id === 'sei' ? 'kym-pk' : 'kym-sky');
      ul.parentNode.insertBefore(box, ul);
      ul.classList.add('kym-hide'); var rd0 = document.getElementById('mRead'); if (rd0) rd0.classList.add('kym-hide');
      box.addEventListener('click', function (e) { var li = e.target.closest('li[data-mail]'); if (!li) return; e.stopPropagation(); location.href = '/category/' + encodeURIComponent(CAT) + '#mail=' + li.dataset.mail; });
    }
    box.className = 'kym-pop ' + (id === 'sei' ? 'kym-pk' : 'kym-sky');
    var go = '<a class="kym-pop-btn" href="/category/' + encodeURIComponent(CAT) + '">📮 메일함으로 가기 ›</a>';
    var line1 = function (m) { if (m.lock) return '🔒 비밀 메일이에요'; var d = document.createElement('div'); d.innerHTML = m.body || ''; return d.textContent.replace(/\s+/g, ' ').trim().slice(0, 60); };
    var draw = function (list) {
      var st = getSt(id), L = mine(list, id).filter(function (m) { return m.fo !== 'spam' && !m.draft && !st.del[m.id] && !sentBy(m, id); });
      var n = L.filter(function (m) { return !st.read[m.id]; }).length;
      box.innerHTML = '<div class="kym-pop-nb">' + (n ? '새 메일 <b>' + n + '</b>통이 도착했어요 ♡' : L.length ? '새 메일은 없어요 ✉' : '아직 받은 메일이 없어요 ✉') + '</div>' +
        (L.length ? '<ul class="kym-pop-list">' + L.slice(0, 4).map(function (m) {
          var nw = !st.read[m.id];
          return '<li class="' + (nw ? 'new' : '') + '" data-mail="' + esc(m.id) + '"><b>' + esc(m.from) + '<time>' + esc(dShort(m)) + '</time></b><span class="s">' + esc(m.sub) + '</span><span class="p">' + esc(line1(m)) + '</span></li>';
        }).join('') + '</ul>' : '') + go;
      var nb = document.getElementById('mailN'); if (nb) { nb.innerHTML = n; nb.style.display = n ? '' : 'none'; }
    };
    if (cache) draw(cache); else box.innerHTML = '<div class="kym-pop-nb">📥 메일 확인 중…</div>' + go;
    load().then(draw);
    return true;
  };
  if (!onPage) { if (document.getElementById('mList') && login()) KY.MAIL_POP(); return; }

  /* =========================================================
     📮 메일 페이지
     ========================================================= */
  // 화면 전체를 메일함으로 (블로그 화면은 숨기고 · ✕ / 로고 = 홈으로)
  var host = document.createElement('div'); host.id = 'kyMail';
  document.body.appendChild(host); document.body.classList.add('mail-mode');

  var id = login(), fo = 'inbox', pg = 1, all = [];
  var F = [['inbox', '📥', '받은편지함'], ['star', '⭐', '중요 메일'], ['mag', '📰', '메일 매거진'], ['lock', '🔒', '비밀 메일'], ['sent', '📤', '보낸편지함'], ['draft', '💾', '임시보관함'], ['spam', '🚫', '스팸함'], ['trash', '🗑', '휴지통']];
  var TAG = { mag: ['mz', '매거진'], lock: ['lk', '🔒 비밀'], spam: ['sp', '광고'] };
  host.className = 'kym ' + (id === 'sei' ? 'kym-pk' : 'kym-sky');

  function frame(inner) {
    var me = id ? esc(id) + '<span class="kym-lg">@kyonya.com</span> 님' : '로그인 전', qt = '<div class="kym-quota">사용량 <i></i> 12MB / 100MB</div>';
    host.innerHTML = '<div class="kym-win"><div class="kym-mh"><span class="kym-menu" data-open title="폴더">☰</span><a class="kym-logo" href="/" title="쿄냐통신 홈으로">📮 <b>kyonya</b>mail<small>쿄냐통신 메일 서비스</small></a>' +
      qt + '<div class="kym-who">' + me + '</div><a class="kym-home" href="/">🏠 쿄냐통신</a><span class="kym-x" title="닫고 홈으로">✕</span></div>' +
      '<div class="kym-tb"><button data-act="get"><i>📥</i> 받기</button><button data-act="fake"><i>✏</i> 쓰기</button><button data-act="del"><i>🗑</i> 삭제</button><button data-act="fake"><i>🚫</i> 스팸<span class="kym-lg"> 신고</span></button><button data-act="star"><i>⭐</i> 중요<span class="kym-lg"> 표시</span></button><span class="sp"></span><input id="kymQ" placeholder="🔍 메일 검색"></div>' +
      '<div class="kym-body"><div class="kym-dim" data-close></div><div class="kym-fold">' +
      '<div class="kym-dh"><div>📮 kyonyamail<small>' + (id ? esc(id) + '@kyonya.com 님' : '로그인 전') + '</small></div><span class="kym-dx" data-close>✕</span></div>' +   // 📱 폰 서랍 머리
      '<span class="kym-wr" data-act="fake">✏ 메일 쓰기</span><ul id="kymFold"></ul>' + qt.replace('kym-quota', 'kym-quota kym-dq') +
      '<div class="kym-ad"><b>♡ 쿄냐메일 프리미엄</b>용량 무제한 · 쿄헤이 이모티콘 300종<br>지금 가입하면 첫 달 무료!</div></div>' +
      '<div class="kym-view" id="kymView">' + (inner || '') + '</div></div></div>';
  }
  function inF(m, f, st) {
    if (f === 'trash') return !!st.del[m.id];
    if (st.del[m.id]) return false;
    if (m.draft) return f === 'draft';                     // 💾 안 보낸 메일은 임시보관함에만
    if (f === 'draft') return false;
    if (f === 'star') return m.star || !!st.star[m.id];
    if (f === 'sent') return sentBy(m, id);
    if (f === 'inbox') return m.fo !== 'spam' && !sentBy(m, id);
    return m.fo === f && !sentBy(m, id);
  }
  var q = '';
  function L() { var st = getSt(id); return all.filter(function (m) { return inF(m, fo, st) && (!q || (m.sub + ' ' + m.from).toLowerCase().indexOf(q) > -1); }); }
  function drawFold() {
    var st = getSt(id);
    document.getElementById('kymFold').innerHTML = F.map(function (f) {
      var n = all.filter(function (m) { return inF(m, f[0], st) && !st.read[m.id]; }).length;
      return '<li class="' + (f[0] === fo ? 'on' : '') + '" data-f="' + f[0] + '">' + f[1] + ' ' + f[2] + (n && f[0] !== 'trash' && f[0] !== 'sent' && f[0] !== 'draft' ? '<em>' + n + '</em>' : '') + '</li>';
    }).join('');
  }
  var sel = {};
  function line1(m) { if (m.lock) return '🔒 비밀 메일이에요'; var d = document.createElement('div'); d.innerHTML = String(m.body || '').replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi, ' $&'); return d.textContent.replace(/\s+/g, ' ').trim().slice(0, 60); }
  function drawList() {
    var st = getSt(id), l = L(), pages = Math.max(1, Math.ceil(l.length / PER)); pg = Math.min(pg, pages);
    var nm = F.filter(function (f) { return f[0] === fo; })[0];
    var cur = l.slice((pg - 1) * PER, pg * PER);
    document.getElementById('kymView').innerHTML = '<div class="kym-vt" data-open><b>' + nm[1] + ' ' + nm[2] + '</b> <small>전체 ' + l.length + '통 · 안 읽음 ' + l.filter(function (m) { return !st.read[m.id]; }).length + '통</small></div>' +
      '<table class="kym-list"><thead><tr><th class="c0"></th><th class="c1">☆</th><th class="c2">' + (fo === 'sent' ? '받는 사람' : '보낸 사람') + '</th><th class="c3">제목</th><th class="c4">날짜</th></tr></thead><tbody>' +
      l.slice((pg - 1) * PER, pg * PER).map(function (m) {
        var nw = !st.read[m.id], tg = TAG[m.fo];
        return '<tr class="' + (nw ? 'new' : '') + '" data-id="' + esc(m.id) + '"><td class="c0"><input type="checkbox" data-sel="' + esc(m.id) + '"' + (sel[m.id] ? ' checked' : '') + '></td><td class="c1">' + (m.star || st.star[m.id] ? '★' : '☆') + '</td>' +
          '<td class="c2">' + esc(fo === 'sent' ? m.to.join(', ') : m.from) + '</td><td class="c3">' + (tg ? '<span class="kym-tag ' + tg[0] + '">' + tg[1] + '</span>' : '') + esc(m.sub) + '</td><td class="c4">' + esc(dShort(m)) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<ul class="kym-cards">' + cur.map(function (m) {   // 📱 폰: 표 대신 두 줄 카드
        var nw = !st.read[m.id], tg = TAG[m.fo], pv = line1(m);
        return '<li class="' + (nw ? 'new' : '') + '" data-id="' + esc(m.id) + '"><input type="checkbox" data-sel="' + esc(m.id) + '"' + (sel[m.id] ? ' checked' : '') + '><span class="st">' + (m.star || st.star[m.id] ? '★' : '☆') + '</span>' +
          '<span class="fr">' + esc(fo === 'sent' ? m.to.join(', ') : m.from) + '</span><time>' + esc(dShort(m)) + '</time>' +
          '<span class="sj">' + (tg ? '<span class="kym-tag ' + tg[0] + '">' + tg[1] + '</span>' : '') + esc(m.sub) + '</span>' + (pv ? '<span class="pv">' + esc(pv) + '</span>' : '') + '</li>';
      }).join('') + '</ul>' +
      (l.length ? '' : '<p class="kym-empty">메일이 없어요 ✉</p>') +
      (pages > 1 ? '<div class="kym-pager"><button data-p="' + (pg - 1) + '"' + (pg < 2 ? ' disabled' : '') + '>‹ 이전</button>' + Array.apply(null, { length: pages }).map(function (_, i) { return '<button data-p="' + (i + 1) + '" class="' + (i + 1 === pg ? 'on' : '') + '">' + (i + 1) + '</button>'; }).join('') + '<button data-p="' + (pg + 1) + '"' + (pg >= pages ? ' disabled' : '') + '>다음 ›</button></div>' : '');
  }
  // 📰 매거진: 소제목(h2·h3·h4·굵은 글씨만 있는 줄)마다 칸 나누기 → 두 단
  function magHtml(html) {
    var d = document.createElement('div'); d.innerHTML = html;
    var secs = [], cur = null;
    [].slice.call(d.childNodes).forEach(function (n) {
      var isH = n.nodeType === 1 && (/^H[1-4]$/.test(n.tagName) || (n.tagName === 'P' && n.children.length === 1 && /^(B|STRONG)$/.test(n.children[0].tagName) && n.textContent.trim() === n.children[0].textContent.trim()));
      if (isH && n.textContent.trim()) { cur = { h: n.textContent.trim(), b: '' }; secs.push(cur); return; }
      if (!cur) { cur = { h: '', b: '' }; secs.push(cur); }
      cur.b += n.nodeType === 1 ? n.outerHTML : esc(n.textContent);
    });
    secs = secs.filter(function (s) { return s.h || s.b.replace(/<[^>]*>/g, '').trim(); });
    if (secs.length < 2) return '<div class="kym-rb">' + html + '</div>';
    var head = secs[0].h ? null : secs.shift();
    return '<div class="kym-mz">' + (head ? '<div class="kym-mz-top">' + head.b + '</div>' : '') + '<div class="kym-cols">' +
      secs.map(function (s, i) { return '<div class="kym-sec' + (i === secs.length - 1 && secs.length % 2 ? ' full' : '') + '"><b>' + esc(s.h) + '</b>' + s.b + '</div>'; }).join('') + '</div></div>';
  }
  function drawRead(mid) {
    var l = L(), k = -1; l.some(function (m, i) { if (m.id === mid) { k = i; return true; } });
    var m = k > -1 ? l[k] : all.filter(function (x) { return x.id === mid; })[0];
    if (!m) { location.hash = ''; return; }
    var st = getSt(id); st.read[m.id] = 1; setSt(id, st);
    var prev = k > 0 ? l[k - 1] : null, next = k > -1 ? l[k + 1] : null, tg = TAG[m.fo], body;
    if (m.lock) body = '<div class="kym-lock">🔒 비밀 메일이에요<br><small>비밀번호를 넣어야 열려요</small><br><a class="kym-btn" href="' + esc(m.href) + '">🔑 열러 가기</a></div>';
    else if (m.fo === 'mag') body = magHtml(m.body);
    else body = '<div class="kym-rb">' + m.body + '</div>';
    document.getElementById('kymView').innerHTML =
      '<div class="kym-nav"><button data-back>◀ 목록<span class="kym-lg">으로</span></button><button' + (prev ? ' data-go="' + esc(prev.id) + '"' : ' disabled') + '>▲ 이전<span class="kym-lg"> 메일</span></button><button' + (next ? ' data-go="' + esc(next.id) + '"' : ' disabled') + '>▼ 다음<span class="kym-lg"> 메일</span></button><span class="sp"></span><button data-act="fake">↩ 답장</button><button data-act="star1" data-id="' + esc(m.id) + '">' + (m.star || st.star[m.id] ? '★' : '☆') + ' 중요</button><button data-act="del1" data-id="' + esc(m.id) + '">🗑 삭제</button></div>' +
      (m.draft ? '<div class="kym-draft">💾 보내지 않은 메일 · 임시보관함에 저장됨</div>' : '') +
      '<div class="kym-rh"><h2>' + (tg ? '<span class="kym-tag ' + tg[0] + '">' + tg[1] + '</span>' : '') + esc(m.sub) + '</h2><dl><dt>보낸 사람</dt><dd>' + esc(m.from) + '</dd><dt>받는 사람</dt><dd>' +
        m.to.map(function (t) { return /^(all|전체)$/i.test(t) ? '쿄냐통신 회원 전체' : esc(t) + '@kyonya.com'; }).join(', ') + '</dd><dt>날짜</dt><dd>' + esc(dLong(m)) + '</dd></dl></div>' +
      body + '<div class="kym-rf">이 메일은 쿄냐메일(kyonya mail)로 보내졌습니다 · <a href="' + esc(m.href) + '">원본 글 보기</a></div>';
    drawFold(); host.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function route() { var m = location.hash.match(/mail=([^&]+)/); drawFold(); if (m) drawRead(decodeURIComponent(m[1])); else drawList(); }

  var toast = function (t) { var d = document.createElement('div'); d.className = 'kym-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); };
  host.addEventListener('click', function (e) {
    var t = e.target, b;
    if (t.closest('[data-sel]')) { sel[t.dataset.sel] = t.checked; e.stopPropagation(); return; }
    if (t.closest('[data-open]')) { host.classList.add('kym-on'); return; }     // 📱 서랍 열기 (PC에선 보이는 것 없음)
    if (t.closest('[data-close]')) { host.classList.remove('kym-on'); return; }
    if (t.closest('[data-f]')) host.classList.remove('kym-on');
    if ((b = t.closest('[data-f]'))) { fo = b.dataset.f; pg = 1; sel = {}; if (location.hash) location.hash = ''; else route(); return; }
    if ((b = t.closest('tr[data-id], li[data-id]'))) { location.hash = 'mail=' + b.dataset.id; return; }
    if ((b = t.closest('[data-go]'))) { location.hash = 'mail=' + b.dataset.go; return; }
    if (t.closest('[data-back]')) { location.hash = ''; return; }
    if ((b = t.closest('[data-p]'))) { if (!b.disabled) { pg = +b.dataset.p; drawList(); } return; }
    if (t.closest('.kym-x')) { location.href = '/'; return; }
    if ((b = t.closest('[data-act]'))) {
      var a = b.dataset.act, st = getSt(id), ids = Object.keys(sel).filter(function (k) { return sel[k]; });
      if (a === 'fake') toast('✉ 지금은 받기만 할 수 있어요');
      if (a === 'get') { document.getElementById('kymView').innerHTML = '<p class="kym-empty">📥 새 메일 확인 중…</p>'; load(true).then(function (x) { all = mine(x, id); route(); toast('📥 메일을 새로 받았어요'); }); }
      if (a === 'star' || a === 'del') {
        if (!ids.length) return toast('☐ 메일을 먼저 골라 주세요');
        ids.forEach(function (k) { if (a === 'star') { if (st.star[k]) delete st.star[k]; else st.star[k] = 1; } else { if (fo === 'trash') delete st.del[k]; else st.del[k] = 1; } });
        setSt(id, st); sel = {}; route(); toast(a === 'star' ? '⭐ 중요 표시를 바꿨어요' : fo === 'trash' ? '↺ 받은편지함으로 되돌렸어요' : '🗑 휴지통으로 옮겼어요');
      }
      if (a === 'star1') { var k1 = b.dataset.id; if (st.star[k1]) delete st.star[k1]; else st.star[k1] = 1; setSt(id, st); route(); }
      if (a === 'del1') { st.del[b.dataset.id] = 1; setSt(id, st); location.hash = ''; toast('🗑 휴지통으로 옮겼어요'); }
    }
  });
  host.addEventListener('input', function (e) { if (e.target.id === 'kymQ') { q = e.target.value.trim().toLowerCase(); pg = 1; if (location.hash) location.hash = ''; else drawList(); } });
  window.addEventListener('hashchange', route);

  if (!id) {
    frame('<div class="kym-login">📮 메일함은 <b>로그인</b>한 회원만 볼 수 있어요<br><small>홈의 로그인 창에서 로그인해 주세요 ♡</small><br><a class="kym-btn" href="/">🏠 홈으로</a></div>');
    document.getElementById('kymFold').innerHTML = F.map(function (f) { return '<li>' + f[1] + ' ' + f[2] + '</li>'; }).join('');
  } else {
    frame('<p class="kym-empty">📥 메일을 불러오는 중…</p>'); drawFold();
    load().then(function (x) { all = mine(x, id); route(); });
  }
  document.documentElement.classList.remove('mail-wait');
})();
