/* =========================================================
   📰 쿄냐뉴스 기사 변환기 — kyonya-news.js
   · AI가 쓴 [뉴스] 양식 → 2000년대 포털 뉴스 기사 모양
   · 블로그(にゃにゃニュース 글)와 작업대 뉴스 페이지가 같이 써요
   · 블로그: 글 안의 <pre class="kyn">…</pre> 를 기사로 바꿔요 (kyonya.js 가 알아서 불러요)
   ========================================================= */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var srch = function (t) { return '/search/' + encodeURIComponent(String(t).replace(/^【[^】]*】\s*/, '').trim()); };   // 말머리 빼고 검색
  var CAT = { 'スポーツ': ['스포츠', 'sp'], 'エンター': ['연예', 'en'], '生活': ['생활', 'lf'] };
  var KEYS = { '분야': 'cat', '신문사': 'paper', '제목': 'title', '제목번역': 'ko', '날짜': 'date', '사진': 'photo', '본문': 'body', '관련 기사': 'rel', '관련기사': 'rel', '댓글': 'cmt', '401ch': 'ch' };

  /* ---------- 글 읽기 ---------- */
  function parse(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n'), arts = [], a = null, field = null;
    function fresh() { a = { cat: '', paper: '', title: '', ko: '', date: '', photo: '', body: [], rel: [], cmt: [], ch: '' }; arts.push(a); field = null; }
    lines.forEach(function (ln) {
      var t = ln.trim(), m;
      if (/^```/.test(t)) return;
      if (/^\[뉴스\]$/.test(t)) { fresh(); return; }
      if ((m = t.match(/^\[([^\]]+)\]\s*(.*)$/)) && KEYS[m[1].trim()]) {
        var k = KEYS[m[1].trim()], v = m[2].trim();
        if (!a || (k === 'cat' && a.title) || (k === 'title' && a.title)) fresh();   // 다음 기사
        field = k;
        if (k === 'body') { if (v) a.body.push(v); }
        else if (k === 'rel' || k === 'cmt') { if (v) a[k].push(v); }
        else a[k] = v;
        return;
      }
      if (!a || !field) return;
      if (field === 'body') { a.body.push(t); return; }
      if ((field === 'rel' || field === 'cmt') && t) { a[field].push(t.replace(/^[-・·•]\s*/, '')); return; }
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
