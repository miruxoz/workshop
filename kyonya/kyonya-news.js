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
      var arts = parse(pre.textContent), html = render(arts);
      if (!html) return;
      var d = document.createElement('div'); d.className = 'kyn-wrap'; d.innerHTML = html; d._arts = arts;   // 📰 뉴스 페이지(아래)가 기사 내용을 다시 써요
      pre.parentNode.replaceChild(d, pre);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); }); else mount();

  window.Kyn = { CAT: CAT, parse: parse, render: render, extract: extract, toText: toText, mount: mount };
})();

/* =========================================================
   📰 블로그 にゃにゃニュース 페이지 (01/02 새 디자인 · 시안 mock-news-page.html ① 야후풍 + 목록 A)
   · 뉴스 목록 · 기사 글에서 가운데 본문 칸 + 오른쪽 3단 칸을 합쳐서 써요 (왼쪽 메뉴 · 위 로고는 그대로)
   · 목록: トピックス(큰 기사 1 + 헤드라인) → 最新記事 · 기사: 제목 표 없이 본문 칸 꽉 채움
   · 오른쪽: 📊 많이 본 기사 (기사 속 댓글 · そう思う 많은 순) · 🗓 지난 기사 (작중 날짜 달력)
   · 분야·신문사·날짜·미리보기 = 목록 요약 글자(.sum) · 달력 · 순위 = 목록 전 페이지 / 기사를 불러와서 (이 창에 잠깐 기억)
   ========================================================= */
(function () {
  if (window.__kynOnce2) return; window.__kynOnce2 = 1;
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var CAT = { 'スポーツ': ['スポーツ', 'sp'], 'エンター': ['エンタメ', 'en'], '生活': ['生活', 'lf'] };
  var CATA = { 'エンタメ': 'エンター', 'エンタ': 'エンター', '芸能': 'エンター', '연예': 'エンター', '스포츠': 'スポーツ', '생활': '生活' };   // 분야 다른 이름
  var HD = { '속보': '', '비보': ' bi', '낭보': ' na', '速報': '', '悲報': ' bi', '朗報': ' na' };
  var YK = '日月火水木金土';
  var KY = window.KY || {}, NAME = (KY.CAT && KY.CAT.news) || 'にゃにゃニュース', BASE = '/category/' + encodeURIComponent(NAME);
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  function field(sum, k) { var m = sum.match(new RegExp('\\[' + k + '\\]\\s*([^\\[]*)')); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; }
  function when(t) { var m = String(t || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? [+m[1], +m[2], +m[3]] : null; }
  var dkey = function (d) { return d ? d[0] + '-' + ('0' + d[1]).slice(-2) + '-' + ('0' + d[2]).slice(-2) : ''; };
  var wd = function (d) { return YK.charAt(new Date(d[0], d[1] - 1, d[2]).getDay()); };
  var path = function (h) { try { return decodeURIComponent(new URL(h, location.href).pathname); } catch (e) { return h; } };

  /* 목록 한 줄 → 기사 정보 */
  function items(root) {
    return [].map.call(root.querySelectorAll('.la-list li'), function (li) {
      var a = li.querySelector('a'); if (!a) return null;
      var sum = (li.querySelector('.sum') || {}).textContent || '';
      var t = a.textContent.replace(/^🔒\s*/, '').trim().replace(/^[{｛]\s*\d{1,2}\s*\/\s*\d{1,2}\s*[}｝]\s*/, ''), hm = t.match(/^【([^】]+)】\s*/);   // 글 제목 앞 {2/3} 는 떼요
      var dt = when(field(sum, '날짜')) || when((li.querySelector('.d') || {}).textContent);
      return { href: a.getAttribute('href'), title: hm ? t.slice(hm[0].length) : t, hd: hm ? hm[1] : '', lock: li.classList.contains('lock'),
        cat: CATA[field(sum, '분야')] || field(sum, '분야'), paper: field(sum, '신문사'), body: field(sum, '본문'), d: dt };
    }).filter(Boolean);
  }
  var newest = function (L) { return L.reduce(function (a, x) { return x.d && (!a || dkey(x.d) > dkey(a)) ? x.d : a; }, null); };

  /* 작은 조각들 */
  var catT = function (x) { var c = CAT[x.cat]; return c ? '<span class="nz-cat ' + c[1] + '">' + c[0] + '</span>' : ''; };
  var hdT = function (x) { return x.hd ? '<span class="nz-hd' + (x.hd in HD ? HD[x.hd] : ' bi') + '">' + esc(x.hd) + '</span>' : ''; };
  var ttl = function (x) { return (x.lock ? '🔒 ' : '') + hdT(x) + esc(x.title); };
  var ph = function (cls) { return '<span class="nz-ph' + (cls ? ' ' + cls : '') + '"><i>📷</i>PHOTO</span>'; };
  var md = function (d) { return d ? d[1] + '/' + d[2] : ''; };
  var full = function (d) { return d ? d[0] + '.' + ('0' + d[1]).slice(-2) + '.' + ('0' + d[2]).slice(-2) + ' (' + wd(d) + ')' : ''; };

  function head(sub, d) {
    return '<div class="nz-head"><a class="nz-logo" href="' + BASE + '">📰 ' + esc(NAME) + '<small>since 2014</small></a>' +
      (d ? '<span class="nz-dt">' + d[0] + '年 ' + d[1] + '月 ' + d[2] + '日 (' + wd(d) + ') 更新</span>' : '') +
      '<form class="nz-sr" action="/search" onsubmit="location.href=\'/search/\'+encodeURIComponent(this.q.value);return false"><input name="q" placeholder="キーワード"><button>検索</button></form></div>' +
      '<div class="nz-tabs"><a class="' + (sub ? '' : 'on') + '" href="' + BASE + '">トップ</a>' +
      Object.keys(CAT).map(function (k) { return '<a class="' + (sub === k ? 'on' : '') + '" href="' + BASE + '/' + encodeURIComponent(k) + '">' + CAT[k][0] + '</a>'; }).join('') +
      '<a class="ch" href="/category/' + encodeURIComponent('401채널') + '">💬 401ch 반응</a></div>';
  }
  function side() {
    return '<div class="nz-sd"><div class="nz-bx"><h4>📊 많이 본 기사<small>アクセスランキング</small></h4><ol class="nz-rk"><li class="nz-ld">불러오는 중…</li></ol></div>' +
      '<div class="nz-bx"><h4>🗓 지난 기사<small>バックナンバー</small></h4><div class="nz-cal"><div class="nz-ld">불러오는 중…</div></div><ul class="nz-old"></ul></div></div>';
  }
  function frame(inner, sub, d) {
    var w = document.createElement('div'); w.className = 'nz';
    w.innerHTML = head(sub, d) + '<div class="nz-bd"><div class="nz-main">' + inner + '</div>' + side() + '</div>';
    return w;
  }

  /* ---------- 📋 목록 ---------- */
  function list(box, sub) {
    var L = items(document), nd = newest(L);
    var cnt = ((box.querySelector('.la-hb small') || {}).textContent || '').replace(/[^\d]/g, '');
    var h = '';
    if (!L.length) h = '<div class="nz-none">아직 기사가 없어요 (´・ω・｀)</div>';
    else {
      var lead = L[0], tp = L.slice(1, 9), isNew = function (x) { return x.d && nd && (new Date(nd[0], nd[1] - 1, nd[2]) - new Date(x.d[0], x.d[1] - 1, x.d[2])) / 864e5 < 3; };
      var nw = function (x) { return isNew(x) ? '<span class="nz-new">NEW</span>' : ''; };
      h += '<div class="nz-h">トピックス<small>주요 뉴스</small></div><div class="nz-top"><a class="nz-lead" href="' + esc(lead.href) + '">' + ph() +
        '<span class="cap">' + ttl(lead) + nw(lead) + '<small>' + esc([lead.paper, md(lead.d)].filter(Boolean).join(' · ')) + '</small></span></a>' +
        (tp.length ? '<ul class="nz-tp">' + tp.map(function (x) { return '<li><a href="' + esc(x.href) + '">' + ttl(x) + '</a>' + nw(x) + '</li>'; }).join('') + '</ul>' : '<div></div>') + '</div>';
      h += '<div class="nz-h">最新記事<small>새 기사</small>' + (cnt ? '<em>기사 ' + cnt + '건</em>' : '') + '</div><div class="nz-ls">' + L.map(function (x) {
        return '<a class="nz-it" href="' + esc(x.href) + '">' + ph('s') + '<span class="tx">' + catT(x) + nw(x) + '<b>' + ttl(x) + '</b>' +
          (x.body && !x.lock ? '<span class="sm">' + esc(x.body) + '</span>' : '') + '<small>' + esc([x.paper, full(x.d)].filter(Boolean).join(' · ')) + '</small></span></a>';
      }).join('') + '</div>';
    }
    h += '<div class="nz-pg"></div>';
    var w = frame(h, sub, nd);
    box.parentNode.insertBefore(w, box); box.style.display = 'none';   // 원래 목록 상자 밖에 그려요 (목록 꾸밈이 안 섞이게)
    var pg = document.querySelector('.not-home>.paging') || document.querySelector('.paging'); if (pg) w.querySelector('.nz-pg').appendChild(pg); else w.querySelector('.nz-pg').remove();
    return { w: w, L: L, d: nd };
  }

  /* ---------- 📰 기사 한 편 ---------- */
  function artHtml(x, sub) {
    var ck = CATA[x.cat] || x.cat, c = CAT[ck] || [x.cat || '', ''], hm = String(x.title).match(/^【([^】]+)】\s*/), o = { hd: hm ? hm[1] : '', title: hm ? x.title.slice(hm[0].length) : x.title };
    var srch = function (t) { return '/search/' + encodeURIComponent(String(t).replace(/^【[^】]*】\s*/, '').trim()); };
    return '<div class="nz-at"><div class="nz-bc"><a href="' + BASE + '">' + esc(NAME) + '</a>' + (c[0] ? ' › <a href="' + BASE + '/' + encodeURIComponent(ck) + '">' + esc(c[0]) + '</a>' : '') + ' › 기사</div>' +
      (c[1] ? '<span class="nz-cat ' + c[1] + '">' + esc(c[0]) + '</span>' : '') +
      '<h1>' + hdT(o) + esc(o.title) + '</h1>' + (x.ko ? '<p class="ko">' + esc(x.ko) + '</p>' : '') +
      '<div class="mt">' + (x.paper ? '<b>' + esc(x.paper) + '</b>' : '') + (x.date ? '<span>' + esc(x.date) + '</span>' : '') + '</div>' +
      (x.photo ? '<figure class="nz-fig">' + ph('b') + '<figcaption>' + esc(x.photo) + '</figcaption></figure>' : '') +
      '<div class="tx">' + x.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      (x.paper ? '<p class="src">（' + esc(x.paper) + '）</p>' : '') +
      (x.rel.length ? '<div class="nz-rel"><b>関連記事</b><ul>' + x.rel.map(function (r) { return '<li><a href="' + srch(r) + '">' + esc(r) + '</a></li>'; }).join('') + '</ul></div>' : '') +
      (x.cmts.length ? '<div class="nz-cm"><h3>コメント <small>(' + x.cmts.length + '件)</small></h3>' + x.cmts.map(function (m, i) {
        return '<div class="nz-cmi"><div class="w">' + esc(m.nick) + '<span>' + (i + 1) + '</span></div><p>' + esc(m.text) + '</p><span class="g">👍 そう思う ' + esc(m.like) + '</span></div>'; }).join('') + '</div>' : '') +
      (x.ch ? '<a class="nz-ch" href="' + srch(x.ch) + '">💬 401ch 반응 · ' + esc(x.ch) + '<b>보러 가기 ›</b></a>' : '') + '</div>';
  }
  function post(p, sub) {
    var wrap = p.querySelector('.kyn-wrap'), arts = wrap && wrap._arts;
    if (arts && arts.length) { wrap.innerHTML = arts.map(function (x) { return artHtml(x, sub); }).join(''); wrap.className = 'nz-arts'; }
    var d = arts && arts[0] ? when(arts[0].date) : when((p.querySelector('.la-date') || {}).textContent);
    var w = frame('', sub, d);
    p.parentNode.insertBefore(w, p); w.querySelector('.nz-main').appendChild(p);
    return { w: w, d: d };
  }

  /* ---------- 오른쪽 칸: 전 페이지 목록 → 달력 · 순위 ---------- */
  function index() {
    var hit = ss.get('nz.idx'); if (hit && Date.now() - hit.at < 6e5) return Promise.resolve(hit.L);
    var all = [], seen = {};
    var page = function (n) {
      return fetch(BASE + '?page=' + n, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
        var doc = new DOMParser().parseFromString(h, 'text/html'), L = items(doc).filter(function (x) { var k = path(x.href); if (seen[k]) return false; seen[k] = 1; return true; });
        all = all.concat(L); return L.length && n < 30 ? page(n + 1) : all;
      });
    };
    return page(1).then(function (L) { ss.set('nz.idx', { at: Date.now(), L: L }); return L; });
  }
  function score(x) {   // 기사 속 댓글 수 · そう思う 합 (글은 잘 안 바뀌어서 이 브라우저에 기억)
    var k = 'nz.sc.' + path(x.href), c = ls.get(k); if (c != null) return Promise.resolve(c);
    return fetch(x.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
      var b = new DOMParser().parseFromString(h, 'text/html').querySelector('.la-post .la-body'); if (!b) return 0;
      [].forEach.call(b.querySelectorAll('br'), function (e) { e.replaceWith('\n'); }); [].forEach.call(b.querySelectorAll('p,div,li'), function (e) { e.append('\n'); });
      var a = (window.Kyn ? Kyn.parse(b.textContent) : [])[0], s = a ? a.cmts.length * 3 + a.cmts.reduce(function (t, m) { return t + (+m.like || 0); }, 0) : 0;
      ls.set(k, s); return s;
    }).catch(function () { return 0; });
  }
  function fillSide(w, L, d0) {
    var rk = w.querySelector('.nz-rk'), cal = w.querySelector('.nz-cal'), old = w.querySelector('.nz-old');
    var open = L.filter(function (x) { return !x.lock; }), top = open.slice(0, 20);
    Promise.all(top.map(score)).then(function (S) {
      var R = top.map(function (x, i) { return { x: x, s: S[i], i: i }; }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).slice(0, 5);
      rk.innerHTML = R.length ? R.map(function (r, k) { return '<li><i>' + (k + 1) + '</i><a href="' + esc(r.x.href) + '">' + ttl(r.x) + '</a></li>'; }).join('') : '<li class="nz-ld">아직 없어요</li>';
    });
    var byDay = {}; L.forEach(function (x) { if (x.d) (byDay[dkey(x.d)] = byDay[dkey(x.d)] || []).push(x); });
    var months = Object.keys(byDay).map(function (k) { return k.slice(0, 7); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    if (!months.length) { cal.innerHTML = '<div class="nz-ld">아직 없어요</div>'; return; }
    var cur = d0 && months.indexOf(dkey(d0).slice(0, 7)) > -1 ? dkey(d0).slice(0, 7) : months[months.length - 1], pick = d0 ? dkey(d0) : '';
    function showDay(k) { pick = k; var L2 = byDay[k] || [];
      old.innerHTML = L2.map(function (x) { return '<li><a href="' + esc(x.href) + '"><em>' + md(x.d) + '</em>' + ttl(x) + '</a></li>'; }).join(''); }
    function draw() {
      var y = +cur.slice(0, 4), m = +cur.slice(5, 7), first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), i = months.indexOf(cur), c = '<tr>';
      for (var k = 0; k < first; k++) c += '<td></td>';
      for (var dd = 1; dd <= days; dd++) { if ((dd + first - 1) % 7 === 0 && dd > 1) c += '</tr><tr>'; var key = cur + '-' + ('0' + dd).slice(-2);
        c += '<td class="' + (byDay[key] ? 'y' : '') + (key === pick ? ' on' : '') + '"' + (byDay[key] ? ' data-k="' + key + '"' : '') + '>' + (byDay[key] ? '<span>' + dd + '</span>' : dd) + '</td>'; }
      cal.innerHTML = '<div class="mh"><a data-m="-1" class="' + (i > 0 ? '' : 'off') + '">‹ ' + (i > 0 ? +months[i - 1].slice(5) + '月' : '') + '</a><span>' + y + '年 ' + m + '月</span><a data-m="1" class="' + (i < months.length - 1 ? '' : 'off') + '">' + (i < months.length - 1 ? +months[i + 1].slice(5) + '月' : '') + ' ›</a></div>' +
        '<table><tr>' + YK.split('').map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' + c + '</tr></table>';
    }
    cal.onclick = function (e) { var a = e.target.closest('[data-m]'); if (a && !a.classList.contains('off')) { cur = months[months.indexOf(cur) + +a.dataset.m]; draw(); return; }
      var t = e.target.closest('[data-k]'); if (t) { showDay(t.dataset.k); draw(); } };
    draw(); if (pick && byDay[pick]) showDay(pick); else { var last = Object.keys(byDay).sort().pop(); showDay(last); pick = ''; draw(); }
  }

  function run() {
    var path0 = decodeURIComponent(location.pathname), catA = document.querySelector('.la-post .la-cat'), ct = catA ? catA.textContent.trim() : '';
    var isList = path0.indexOf('/category/') > -1 && path0.indexOf(NAME) > -1, p = document.querySelector('.not-home>.la-post');
    var isPost = !isList && p && ct.indexOf(NAME) === 0;
    var box = document.querySelector('.la-list');
    if (!(isList && box) && !isPost) return;
    var sub = isList ? decodeURIComponent((path0.split('/category/')[1] || '').split('/')[1] || '') : ct.slice(NAME.length).replace(/^\s*\/\s*/, '');
    document.body.classList.add('nz-on');
    var r = isList ? list(box, sub) : post(p, sub);
    index().then(function (L) { fillSide(r.w, L, r.d); }).catch(function () { fillSide(r.w, r.L || [], r.d); });
  }
  function go() { try { run(); } catch (e) { if (window.console) console.warn('📰 뉴스 페이지', e); } finally { var b = document.querySelector('.la-list'); if (b) b.classList.remove('nz-wait'); document.documentElement.classList.remove('ky-hold'); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
