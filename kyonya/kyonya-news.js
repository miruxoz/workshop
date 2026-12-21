/* =========================================================
   📰 쿄냐뉴스 기사 변환기 — kyonya-news.js
   · AI가 쓴 [뉴스] 양식 → 2000년대 포털 뉴스 기사 모양
   · 블로그(にゃにゃニュース 글)와 작업대 뉴스 페이지가 같이 써요
   · 블로그: 글 안의 <pre class="kyn">…</pre> 를 기사로 바꿔요 (kyonya.js 가 알아서 불러요)
   ========================================================= */
(function () {
  if (window.__kynOnce) return; window.__kynOnce = 1;   // 두 번 불려도 한 번만 (12/21)
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var srch = function (t) { return '/search/' + encodeURIComponent(String(t).replace(/^【[^】]*】\s*/, '').trim()); };   // 말머리 빼고 검색
  var CAT = { 'スポーツ': ['스포츠', 'sp'], 'エンター': ['연예', 'en'], '生活': ['생활', 'lf'] };
  var KEYS = { '분야': 'cat', '신문사': 'paper', '제목': 'title', '제목번역': 'ko', '날짜': 'date', '사진': 'photo', '본문': 'body', '관련 기사': 'rel', '관련기사': 'rel', '댓글': 'cmt', '401ch': 'ch', '실시간 검색어': 'hot', '실시간검색어': 'hot' };

  /* ---------- 글 읽기 ---------- */
  function parse(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n'), arts = [], a = null, field = null;
    function fresh() { a = { cat: '', paper: '', title: '', ko: '', date: '', photo: '', body: [], rel: [], cmt: [], ch: '', hot: [] }; arts.push(a); field = null; }
    lines.forEach(function (ln) {
      var t = ln.trim(), m;
      if (/^```/.test(t)) return;
      if (/^\[뉴스\]$/.test(t)) { fresh(); return; }
      if ((m = t.match(/^\[([^\]]+)\]\s*(.*)$/)) && KEYS[m[1].trim()]) {
        var k = KEYS[m[1].trim()], v = m[2].trim();
        if (!a || (k === 'cat' && a.title) || (k === 'title' && a.title)) fresh();   // 다음 기사
        field = k;
        if (k === 'body') { if (v) a.body.push(v); }
        else if (k === 'rel' || k === 'cmt' || k === 'hot') { if (v) a[k].push(v); }
        else a[k] = v;
        return;
      }
      if (!a || !field) return;
      if (field === 'body') { a.body.push(t); return; }
      if ((field === 'rel' || field === 'cmt' || field === 'hot') && t) { a[field].push(t.replace(/^[-・·•]\s*/, '')); return; }
    });
    arts.forEach(function (x) {
      // 문단: 빈 줄로 나누고, 빈 줄이 없으면 줄마다 문단
      var paras = [], cur = [];
      x.body.forEach(function (l) { if (!l) { if (cur.length) paras.push(cur.join(' ')); cur = []; } else cur.push(l); });
      if (cur.length) paras.push(cur.join(' '));
      x.paras = paras.length === 1 && x.body.filter(Boolean).length > 1 ? x.body.filter(Boolean) : paras;
      x.cmts = x.cmt.map(function (c) {
        var m = c.match(/^(.+?)\s*[:：]\s*(.+?)\s*(?:\(\s*👍\s*(\d+)\s*\)|👍\s*(\d+))?\s*$/);
        return m ? { nick: m[1], text: m[2], like: +(m[3] || m[4] || 0) } : { nick: '名無しさん', text: c, like: 0 };
      });
    });
    var hot = []; arts.forEach(function (x) { if (x.hot.length) hot = x.hot; });   // 🔍 실시간 검색어는 답변에 한 번 → 어느 기사를 올려도 같이 붙게
    arts.forEach(function (x) { x.hot = hot; });
    return arts.filter(function (x) { return x.title; });
  }

  /* ---------- 기사 화면 ---------- */
  function render(src) {
    var arts = typeof src === 'string' ? parse(src) : src;
    if (!arts.length) return '';
    return arts.map(function (x) {
      var c = CAT[x.cat] || [x.cat || '뉴스', ''];
      return '<article class="kyn">' +
        '<div class="kyn-bar"><span class="kyn-logo">にゃにゃニュース</span><span class="kyn-cat ' + c[1] + '">' + esc(c[0]) + '</span></div>' +
        '<div class="kyn-in">' +
          '<h2 class="kyn-tt">' + esc(x.title) + '</h2>' +
          (x.ko ? '<p class="kyn-ko">' + esc(x.ko) + '</p>' : '') +
          '<div class="kyn-meta">' + (x.date ? '<span>' + esc(x.date) + '</span>' : '') + (x.paper ? '<span class="kyn-paper">' + esc(x.paper) + '</span>' : '') + '</div>' +
          (x.photo ? '<figure class="kyn-ph"><div class="kyn-ph-box"><span>📷</span>PHOTO</div><figcaption>' + esc(x.photo) + '</figcaption></figure>' : '') +
          '<div class="kyn-body">' + x.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
          (x.paper ? '<p class="kyn-src">（' + esc(x.paper) + '）</p>' : '') +
          (x.ch ? '<div class="kyn-ch"><img class="text-emoji" src="https://i.imgur.com/Vho5TMv.jpg" alt=""> <a href="' + srch(x.ch) + '">401ch 반응 보러가기</a></div>' : '') +
          (x.rel.length ? '<div class="kyn-rel"><b>関連記事</b><ul>' + x.rel.map(function (r) { return '<li><a href="' + srch(r) + '">' + esc(r) + '</a></li>'; }).join('') + '</ul></div>' : '') +
          (x.cmts.length ? '<div class="kyn-cm"><div class="kyn-cm-h">コメント <small>(' + x.cmts.length + '件)</small></div>' +
            x.cmts.map(function (m, i) {
              return '<div class="kyn-c"><div class="kyn-c-h"><b>' + esc(m.nick) + '</b><small>' + (i + 1) + '</small></div><p>' + esc(m.text) + '</p>' +
                '<div class="kyn-c-f"><span class="kyn-like">👍 そう思う <b>' + m.like + '</b></span></div></div>';
            }).join('') + '</div>' : '') +
        '</div></article>';
    }).join('');
  }

  /* ---------- 로그 통째로 붙여도 [뉴스] 답변만 ---------- */
  function extract(raw) {
    var txt = String(raw || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    var segs = [], cur = null;
    txt.replace(/\r/g, '').split('\n').forEach(function (ln) {
      var t = ln.trim();
      if (/^\[뉴스\]$/.test(t)) { if (cur) segs.push(cur); cur = [ln]; return; }
      if (!cur) return;
      if (/^```/.test(t) || /^\(?\s*OOC\s*:/i.test(t)) { segs.push(cur); cur = null; return; }
      cur.push(ln);
    });
    if (cur) segs.push(cur);
    return segs.map(function (x) { return x.join('\n').trim(); }).filter(function (x) { return parse(x).length; });
  }

  /* ---------- 기사 하나 → 원문 (게시용으로 기사별로 나눌 때) ---------- */
  function toText(x) {
    var out = ['[뉴스]', '[분야] ' + x.cat, '[신문사] ' + x.paper, '[제목] ' + x.title, '[제목번역] ' + x.ko, '[날짜] ' + x.date];
    if (x.photo) out.push('[사진] ' + x.photo);
    out.push('[본문]'); out.push(x.paras.join('\n\n'));
    if (x.rel.length) out.push('[관련 기사]', x.rel.join('\n'));
    if (x.cmt.length) out.push('[댓글]', x.cmt.join('\n'));
    if (x.ch) out.push('[401ch] ' + x.ch);
    if (x.hot && x.hot.length) out.push('[실시간 검색어]', x.hot.join('\n'));   // 블로그 기사 화면엔 안 나오고 홈 실검 칸에서 읽어요
    return out.join('\n');
  }

  /* ---------- 블로그: <pre class="kyn"> → 기사 ---------- */
  function mount(root) {
    (root || document).querySelectorAll('pre.kyn').forEach(function (pre) {
      var html = render(pre.textContent);
      if (!html) return;
      var d = document.createElement('div'); d.className = 'kyn-wrap'; d.innerHTML = html;
      pre.parentNode.replaceChild(d, pre);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); }); else mount();

  window.Kyn = { CAT: CAT, parse: parse, render: render, extract: extract, toText: toText, mount: mount };
})();

/* =========================================================
   📰 블로그 にゃにゃニュース 목록: 신문 1면 모양
   · 맨 위 헤드라인 1개 → 2×2 카드 4개 → 한 줄 목록 (나머지 전부)
   · 분야·신문사·날짜·본문 미리보기는 목록 요약 글자(.sum)에서 뽑아요
   ========================================================= */
(function () {
  if (window.__kynOnce2) return; window.__kynOnce2 = 1;   // 두 번 불려도 한 번만 (12/21)
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var CAT = { 'スポーツ': ['스포츠', 'sp'], 'エンター': ['연예', 'en'], '生活': ['생활', 'lf'] };
  var HD = { '속보': '', '비보': ' bi', '낭보': ' na', '速報': '', '悲報': ' bi', '朗報': ' na' };
  var YK = '日月火水木金土';
  function field(sum, k) { var m = sum.match(new RegExp('\\[' + k + '\\]\\s*([^\\[]*)')); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; }
  function when(t) { var m = String(t || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }

  function board() {
    var KY = window.KY || {}, name = (KY.CAT && KY.CAT.news) || 'にゃにゃニュース';
    var box = document.querySelector('.la-list'), path = decodeURIComponent(location.pathname);
    if (!box || path.indexOf('/category/') < 0 || path.indexOf(name) < 0) return false;
    var base = '/category/' + encodeURIComponent(name), sub = (path.split('/category/')[1] || '').split('/')[1] || '';

    var items = [].map.call(box.querySelectorAll('li'), function (li) {
      var a = li.querySelector('a'); if (!a) return null;
      var sum = (li.querySelector('.sum') || {}).textContent || '';
      var t = a.textContent.replace(/^🔒\s*/, '').trim(), hm = t.match(/^【([^】]+)】\s*/);
      var d = field(sum, '날짜'), dt = when(d) || when((li.querySelector('.d') || {}).textContent);
      return { href: a.href, title: hm ? t.slice(hm[0].length) : t, hd: hm ? hm[1] : '', lock: li.classList.contains('lock'),
        cat: field(sum, '분야'), paper: field(sum, '신문사'), body: field(sum, '본문'), dt: dt };
    }).filter(Boolean);

    var newest = items.reduce(function (a, x) { return x.dt && (!a || x.dt > a) ? x.dt : a; }, null);
    var isNew = function (x) { return x.dt && newest && (newest - x.dt) / 864e5 < 3; };
    var md = function (x) { return x.dt ? (x.dt.getMonth() + 1) + '/' + x.dt.getDate() : ''; };
    var full = function (x) { return x.dt ? x.dt.getFullYear() + '.' + ('0' + (x.dt.getMonth() + 1)).slice(-2) + '.' + ('0' + x.dt.getDate()).slice(-2) + ' (' + YK.charAt(x.dt.getDay()) + ')' : ''; };
    var cat = function (x) { var c = CAT[x.cat]; return c ? '<span class="nz-cat ' + c[1] + '">' + c[0] + '</span>' : ''; };
    var hd = function (x) { return x.hd ? '<span class="nz-hd' + (x.hd in HD ? HD[x.hd] : ' bi') + '">' + esc(x.hd) + '</span>' : ''; };
    var nw = function (x) { return isNew(x) ? '<span class="nz-new">NEW</span>' : ''; };
    var tt = function (x) { return '<a href="' + esc(x.href) + '">' + (x.lock ? '🔒 ' : '') + hd(x) + esc(x.title) + '</a>'; };
    var meta = function (x, long) { return [x.paper ? esc(x.paper) : '', long ? full(x) : md(x)].filter(Boolean).join(' · '); };

    var lead = items[0], cards = items.slice(1, 5), rows = items.slice(5);
    var cnt = (box.querySelector('.la-hb small') || {}).textContent || '';
    var h = '<div class="nz">' +
      '<div class="nz-top"><div class="nz-logo">📰 ' + esc(name) + '<small>since 2014</small></div><div class="nz-tabs">' +
        [['', '전체']].concat(Object.keys(CAT).map(function (k) { return [k, CAT[k][0]]; })).map(function (t) {
          return '<a class="' + (decodeURIComponent(sub) === t[0] ? 'on' : '') + '" href="' + base + (t[0] ? '/' + encodeURIComponent(t[0]) : '') + '">' + t[1] + '</a>';
        }).join('') + '</div></div>' +
      '<div class="nz-time"><span>' + (newest ? '📅 ' + newest.getFullYear() + '年 ' + (newest.getMonth() + 1) + '月 ' + newest.getDate() + '日 (' + YK.charAt(newest.getDay()) + ') 更新' : '') + '</span><span>' + esc(cnt.replace(/[()]/g, '') ? '기사 ' + cnt.replace(/[^\d]/g, '') + '건' : '') + '</span></div>';
    if (!lead) h += '<div class="nz-none">아직 기사가 없어요 (´・ω・｀)</div>';
    else {
      h += '<div class="nz-lead"><a class="nz-ph" href="' + esc(lead.href) + '"><span>📷</span>PHOTO</a><div>' + cat(lead) + nw(lead) +
        '<div class="nz-lt">' + tt(lead) + '</div>' + (lead.body && !lead.lock ? '<p class="nz-lb">' + esc(lead.body) + '</p>' : '') +
        '<div class="nz-m">' + meta(lead, true) + '</div></div></div>';
      if (cards.length) h += '<div class="nz-grid">' + cards.map(function (x) {
        return '<div class="nz-card"><div class="nz-m">' + cat(x) + ' ' + meta(x) + nw(x) + '</div><div class="nz-ct">' + tt(x) + '</div>' +
          (x.body && !x.lock ? '<p class="nz-cb">' + esc(x.body) + '</p>' : '') + '</div>';
      }).join('') + '</div>';
      if (rows.length) h += '<ul class="nz-rows">' + rows.map(function (x) {
        return '<li>' + cat(x) + '<span class="nz-rt">' + tt(x) + nw(x) + '</span><span class="nz-r">' + meta(x) + '</span></li>';
      }).join('') + '</ul>';
    }
    h += '<div class="nz-pg"></div></div>';
    box.innerHTML = h;
    var pg = document.querySelector('.paging'); if (pg) box.querySelector('.nz-pg').appendChild(pg); else box.querySelector('.nz-pg').remove();
    return true;
  }
  function run() { try { board(); } finally { var b = document.querySelector('.la-list'); if (b) b.classList.remove('nz-wait'); document.documentElement.classList.remove('ky-hold'); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
