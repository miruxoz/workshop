/* =========================================================
   🧪 연구실 — kyonya-lab.js  (研究室 카테고리를 화면 전체 「폴더 + 창」으로)
   · 스킨 HTML에서 처음부터 불러요 (없으면 kyonya.js 가 研究室 화면일 때 대신 불러요)
   · 관찰일지 틀은 한 번 받으면 이 브라우저에 저장해 두고, 다음부턴 기다림 없이 바로 그려요
   · 이름·폴더는 kyonya-data.js 의 LAB 에서 바꿔요
   · 관찰일지는 글 제목의 {2/3} 날짜로 「2014년 → 2월」 폴더에 저절로 들어가요
   · 실험 보고서는 글 속 <pre class="lab-exp"> 원문을 서류 모양으로 그려요 (작업대 🧪 서랍 📋 복사)
   · 학회 논문은 <pre class="lab-pap"> 원문을 학술지 모양으로 · 참고문헌에 「참고: 2/3, 실험 2」를 직접 쓰면 진짜 글 링크가 돼요
   · 기밀 문서는 <pre class="lab-kim"> 원문(첫 줄 「기밀 문서」)을 機密文書 서류로 · ■ 로 서류 나눔(탭)
     12/18~ 새 감정선 분석 양식(변곡점 · 방어기제 · 처방 …)은 새 디자인(.kvb) · 옛 글은 그대로
   · 세이어 사전은 관찰일지 글 속 「せい語 辞典」 칸(.slab-ent)을 모아서 만들어요
   ========================================================= */
(function () {
  if (window.KyLab) return;   // 두 번 불려도 한 번만 (12/21)
  window.KyLab = 1;   // 스킨에서 바로 불렀다는 표시 (kyonya.js 가 또 안 불러요)
  var KY = window.KY || {};
  var ME = document.currentScript && document.currentScript.src || '', ROOT = ME ? ME.replace(/[^\/]*$/, '') + '../' : '';   // 작업대(workshop) 맨 위 주소
  var L = (function (u) {
    var d = { cat: '研究室', obs: '観察日記', dic: 'せい語辞典', exp: '実験レポート', pap: '学会論文', kim: '機密文書',
      who: [['이름', '사쿠라바 쿄헤이'], ['직함', '주임 연구원 (자칭)'], ['연구 대상', '세이'], ['목표', '세이 공략 100%']] };
    for (var k in u || {}) d[k] = u[k]; return d;
  })(KY.LAB);
  var FROM = KY.CAL_FROM || [2014, 2], TO = KY.CAL_TO || [2014, 12];
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var RE = /^\s*[【{｛]\s*\*?\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[~\-–〜～]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2}))?\s*[】}｝]\s*/;
  var YK = '日月火水木金土';
  var catURL = function (sub) { return '/category/' + encodeURIComponent(L.cat) + (sub ? '/' + encodeURIComponent(sub) : ''); };
  var NAME = {}; NAME[L.obs] = '관찰일지'; NAME[L.dic] = '세이어 사전'; NAME[L.exp] = '실험 보고서'; NAME[L.pap] = '학회 논문'; NAME[L.kim] = '기밀 문서';

  /* ---------- 어느 화면인지 ---------- */
  var path = decodeURIComponent(location.pathname);
  var catA = document.querySelector('.la-post .la-cat');
  var postCat = catA ? catA.textContent.trim() : '';
  var isList = path.indexOf('/category/' + L.cat) > -1;
  var isPost = postCat.indexOf(L.cat) === 0;
  if (!isList && !isPost) { document.documentElement.classList.remove('lab-wait'); return; }
  var listSub = isList ? (path.split('/category/' + L.cat)[1] || '').replace(/^\//, '').split('/')[0] : '';
  var postSub = isPost ? postCat.slice(L.cat.length).replace(/^\s*\/\s*/, '') : '';

  /* ---------- 글 목록 모으기 (카테고리 페이지를 차례로 읽어요) ---------- */
  function parseList(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    return [].map.call(doc.querySelectorAll('.la-list li'), function (li) {
      var a = li.querySelector('a'); if (!a) return null;
      var t = a.textContent.replace(/\s+/g, ' ').trim(), m = t.match(RE);
      var sum = (li.querySelector('.sum') || {}).textContent || '';
      return { href: a.getAttribute('href'), t: m ? t.replace(RE, '') : t, y: m ? +(m[1] || FROM[0]) : 0, m: m ? +m[2] : 0, d: m ? +m[3] : 0,
        lock: /보호되어 있는 글|보호된 글|protected/i.test(sum) };
    }).filter(Boolean);
  }
  function fetchCat(sub) {
    var out = [], seen = {};
    function page(n) {
      return fetch(catURL(sub) + '?page=' + n, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
        var got = parseList(h).filter(function (x) { if (seen[x.href]) return false; seen[x.href] = 1; return true; });
        out = out.concat(got);
        return got.length && n < 30 ? page(n + 1) : out;
      }).catch(function () { return out; });
    }
    return page(1);
  }
  var CK = 'lab.cache2', cache = ss.get(CK);
  function lists() {
    if (cache && Date.now() - cache.at < 10 * 60e3) return Promise.resolve(cache);
    return Promise.all([fetchCat(L.obs), fetchCat(L.exp), fetchCat(L.pap), fetchCat(L.kim).catch(function () { return []; })]).then(function (r) {
      var obs = r[0].sort(function (a, b) { return (!a.m - !b.m) || (a.y - b.y) || (a.m - b.m) || (a.d - b.d); });
      obs.forEach(function (x, i) { x.no = i + 1; });
      cache = { at: Date.now(), obs: obs, exp: r[1], pap: r[2], kim: r[3], dic: cache && cache.dic || null };
      ss.set(CK, cache); return cache;
    });
  }
  /* 세이어 사전: 관찰일지(+ せい語辞典 글) 안의 .slab-ent 를 모아요 */
  function loadDic(onStep) {
    if (cache && cache.dic) return Promise.resolve(cache.dic);
    return Promise.all([lists(), fetchCat(L.dic)]).then(function (r) {
      var posts = r[0].obs.concat(r[1]).filter(function (x) { return !x.lock; }), ents = [], seen = {}, i = 0, done = 0;
      function one() {
        var p = posts[i++]; if (!p) return Promise.resolve();
        return fetch(p.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (h) {
          var doc = new DOMParser().parseFromString(h, 'text/html');
          doc.querySelectorAll('pre.jn-raw').forEach(function (pre) {   // 원문으로 올린 관찰일지: [세이 번역기] 칸에서
            rawDict(pre.textContent).forEach(function (x) { var key = x[0].replace(/\s+/g, ''); if (seen[key]) return; seen[key] = 1; ents.push([x[0], x[1], p.href]); });
          });
          doc.querySelectorAll('.slab-ent').forEach(function (e) {
            var hw = ((e.querySelector('.slab-hw') || {}).textContent || '').trim(), ko = ((e.querySelector('.slab-ko') || {}).textContent || '').trim();
            var key = hw.replace(/\s+/g, ''); if (!hw || seen[key]) return; seen[key] = 1; ents.push([hw.replace(/^「|」$/g, ''), ko, p.href]);
          });
        }).catch(function () {}).then(function () { done++; if (onStep) onStep(done, posts.length); return one(); });
      }
      return Promise.all([one(), one(), one()]).then(function () {
        ents.sort(function (a, b) { return a[0].localeCompare(b[0], 'ko'); });
        cache.dic = ents; ss.set(CK, cache); return ents;
      });
    });
  }

  function rawDict(t) {
    var out = [], on = false;
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (l) {
      var h = l.match(/^\s*[\[【]\s*(.+?)\s*[\]】]\s*$/);
      if (h) { on = /번역|사전/.test(h[1]); return; }
      if (!on) return;
      var m = l.match(/^\s*[-*•]?\s*[「『]?(.+?)[」』]?\s*(?:→|->|⇒)\s*(.+?)\s*$/);
      if (m) out.push([m[1].trim(), m[2].trim()]);
    });
    return out;
  }

  /* ---------- 관찰일지 원문(<pre class="jn-raw">) → 흑백 / 컬러 틀 ---------- */
  function loadScript(src) { return new Promise(function (ok, no) { if (window.Journal) return ok(); var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); }
  function getText(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
  var JV = '?v=1130a';   // ← 일지 틀(journals/sei.html · sei-lab.html)을 고치면 이 숫자도 바꿔 주세요 (저장해 둔 틀을 새로 받아요)
  function tplCache(c) { try { if (c) localStorage.setItem('lab.tpl', JSON.stringify(c)); else { c = JSON.parse(localStorage.getItem('lab.tpl')); return c && c.v === JV ? c : null; } } catch (e) { return null; } }
  /* 🛡 일지는 「그림자 상자(Shadow DOM)」 안에 그려요 → 블로그 CSS(.hd .ft .dots …)와 이름이 겹쳐도 서로 안 섞여요
        글꼴(@font-face · @import)만 바깥(head)으로 꺼내 둬요 (그림자 상자 안에선 글꼴 등록이 안 돼서) */
  var FONTS = {};
  function shadowPut(host, html) {
    html = html.replace(/@import\s+url\(\s*["']?([^"')]+)["']?\s*\)\s*;?/g, function (_, u) {
      if (!FONTS[u]) { FONTS[u] = 1; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); } return '';
    }).replace(/@font-face\s*\{[^}]*\}/g, function (r) {
      if (!FONTS[r]) { FONTS[r] = 1; var st = document.createElement('style'); st.textContent = r; document.head.appendChild(st); } return '';
    });
    if (host.attachShadow) host.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{display:block}</style>' + html;
    else host.innerHTML = html;
  }
  function drawJournal(pre, bar) {
    if (!window.esc) window.esc = esc;
    if (!window.toast) window.toast = function () {};
    var raw = pre.textContent, box = document.createElement('div'); box.className = 'lb-jn';
    function paint(c) {
      var J = window.Journal, mono = J.convert(raw, J.parseTpl('sei-lab.html', c.mono)).html, color = J.convert(raw, J.parseTpl('sei.html', c.color)).html;
      box.innerHTML = '<div class="lb-jm"></div><div class="lb-jc"></div>';
      shadowPut(box.firstChild, mono); shadowPut(box.lastChild, color);
      pre.parentNode.insertBefore(box, pre); pre.remove();
      // 🎚 스위치 (글자 없음 · 기본 = 흑백 · 고른 건 기억해요)
      var sw = document.createElement('span'); sw.className = 'lb-sw'; sw.setAttribute('role', 'switch'); sw.innerHTML = '<i></i>';
      var set = function (on) { scr.classList.toggle('jn-color', on); sw.setAttribute('aria-checked', on ? 'true' : 'false'); try { localStorage.setItem('lab.jnColor', on ? '1' : ''); } catch (e) {} };
      sw.onclick = function () { set(!scr.classList.contains('jn-color')); };
      bar.insertBefore(sw, bar.lastElementChild);
      var saved = ''; try { saved = localStorage.getItem('lab.jnColor'); } catch (e) {}
      set(saved === '1');
    }
    // ⚡ 틀이 저장돼 있으면 바로 (화면이 뜨기 전에 다 그려져요)
    var c = tplCache();
    if (window.Journal && c) { try { paint(c); return; } catch (e) {} }
    // 처음 한 번만: 받아 와서 그리고 저장
    pre.style.display = 'none';
    var giveUp = setTimeout(function () { pre.style.display = ''; }, 6000);
    Promise.all([loadScript(ROOT + 'js/journal.js' + JV), getText(ROOT + 'journals/sei-lab.html' + JV), getText(ROOT + 'journals/sei.html' + JV)]).then(function (r) {
      var c = { v: JV, mono: r[1], color: r[2] };
      clearTimeout(giveUp); paint(c); tplCache(c);
    }).catch(function () { clearTimeout(giveUp); pre.style.display = ''; });
  }

  /* ---------- 🧪 실험 보고서 원문(<pre class="lab-exp">) → 서류 ---------- */
  function inl(t) { return esc(t).replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/~~(.+?)~~/g, '<del>$1</del>'); }
  function parseExp(text) {
    var o = { head: {}, sec: {} }, cur = null;
    text.replace(/\r/g, '').split('\n').forEach(function (l) {
      l = l.trim(); if (!l || /^```/.test(l) || /^(쿄헤이\s*)?실험\s*보고서\s*$/.test(l)) return;
      var h = l.match(/^\[(.+?)\]$/);
      if (h) { cur = h[1].replace(/\s+/g, ''); o.sec[cur] = []; return; }
      if (cur) { o.sec[cur].push(l); return; }
      var kv = l.match(/^(.+?)\s*[:：]\s*(.*)$/); if (kv) o.head[kv[1].replace(/\s+/g, '')] = kv[2];
    });
    return o;
  }
  function expHTML(o, no) {
    var S = o.sec, H = o.head, n = 0;
    var pick = function () { for (var i = 0; i < arguments.length; i++) if (S[arguments[i]] && S[arguments[i]].length) return S[arguments[i]]; return null; };
    var split2 = function (s) { var i = s.indexOf('|'); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
    var sec = function (ko, en, inner) { n++; return '<section class="sxr-s"><h2><i>' + ('0' + n).slice(-2) + '</i>' + ko + '<small>' + en + '</small></h2>' + inner + '</section>'; };
    var paras = function (a) { return a.map(function (l) { return '<p>' + inl(l.replace(/^[-•·]\s*/, '')) + '</p>'; }).join(''); };
    // 결론 판정 → 도장
    var con = pick('결론') || [], verdict = '', rest = [];
    con.forEach(function (l) { var m = l.match(/^판정\s*[:：]\s*(.+)$/); if (m && !verdict) verdict = m[1].trim(); else rest.push(l); });
    var V = /채택/.test(verdict) ? ['採択', 'ok', '가설 채택'] : /기각/.test(verdict) ? ['棄却', 'ng', '가설 기각'] : verdict ? ['保留', 'hold', '판정 보류'] : null;
    var sub = split2(H['피험자'] || '세이');
    var h = '<div class="sxr"><div class="sxr-hd"><div><h1>実験報告書</h1><p>쿄헤이 실험 보고서' + (no ? ' · No.' + no : '') + '</p></div>' +
      (V ? '<div class="sxr-stamp ' + V[1] + '">' + V[0] + '</div>' : '') + '</div>' +
      '<div class="sxr-ttl"><small>実験名</small>' + inl(H['실험명'] || '(이름 없는 실험)') + '</div>' +
      '<table class="sxr-t">' +
      (H['실험기간'] ? '<tr><th>실험 기간</th><td>' + inl(H['실험기간'].replace(/\s*\|\s*/, ' · ')) + '</td></tr>' : '') +
      '<tr><th>연구자</th><td>' + inl(H['연구자'] || '사쿠라바 쿄헤이') + '</td></tr>' +
      '<tr><th>피험자</th><td>' + inl(sub[0]) + (sub[1] ? '<span class="sxr-mu"> — ' + inl(sub[1]) + '</span>' : '') + '</td></tr></table>';
    var a;
    if ((a = pick('가설'))) h += sec('가설', 'HYPOTHESIS', '<blockquote class="sxr-q">' + a.map(inl).join('<br>') + '</blockquote>');
    if ((a = pick('실험방법', '방법'))) h += sec('실험 방법', 'METHOD', '<ul class="sxr-ul">' + a.map(function (l) { return '<li>' + inl(l.replace(/^[-•·]\s*/, '')) + '</li>'; }).join('') + '</ul>');
    if ((a = pick('관찰결과', '결과'))) h += sec('관찰 결과', 'RESULT', '<table class="sxr-t log"><tr><th class="c">회차</th><th>시도</th><th>피험자 반응</th></tr>' + a.map(function (l) {
      var p = split2(l), r = p[1] || p[0], k = p[1] ? p[0] : '', ar = r.split(/\s*(?:→|->|⇒)\s*/);
      return '<tr><td class="c">' + inl(k) + '</td><td>' + inl(ar[0]) + '</td><td>' + inl(ar.slice(1).join(' → ')) + '</td></tr>';
    }).join('') + '</table>');
    if ((a = pick('측정데이터', '데이터'))) h += sec('측정 데이터', 'DATA', a.map(function (l) {
      var m = l.match(/^(.+?)\s*[:：]\s*(.*)$/); if (!m) return '<p class="sxr-note">' + inl(l) + '</p>';
      var v = split2(m[2]), num = v[0].match(/(\d+)\s*\/\s*100/), stars = (v[0].match(/★/g) || []).length;
      var g = num ? '<span class="g"><i style="width:' + Math.min(100, +num[1]) + '%"></i></span><em>' + num[1] + '</em>'
        : stars ? '<span class="st">' + '★★★★★'.slice(0, stars) + '<s>' + '☆☆☆☆☆'.slice(0, Math.max(0, 5 - stars)) + '</s></span><em>' + stars + '/5</em>'
        : '<span class="tx">' + inl(v[0]) + '</span><em></em>';
      return '<div class="sxr-bar"><b>' + inl(m[1]) + '</b>' + g + (v[1] ? '<p>' + inl(v[1]) + '</p>' : '') + '</div>';
    }).join(''));
    if (con.length) h += sec('결론', 'CONCLUSION', (V ? '<div class="sxr-vd ' + V[1] + '">' + V[2] + '</div>' : '') + paras(rest));
    if ((a = pick('고찰'))) h += sec('고찰', 'DISCUSSION', '<div class="sxr-p">' + paras(a) + '</div>');
    if ((a = pick('연구자부작용', '부작용'))) h += sec('연구자 부작용', 'SIDE EFFECT', '<div class="sxr-side">' + paras(a) + '</div>');
    if ((a = pick('다음실험제안', '다음실험'))) h += '<div class="sxr-next"><h3>次回実験 <small>다음 실험 제안</small></h3>' + paras(a) + '</div>';
    return h + '<div class="sxr-ft"><span>SEI LABORATORY · 研究室</span><span>— EXP' + (no ? '-' + ('00' + no).slice(-3) : '') + ' —</span></div></div>';
  }
  function drawExp(pre) {
    var box = document.createElement('div'); box.className = 'lb-exp';
    try { box.innerHTML = expHTML(parseExp(pre.textContent)); pre.parentNode.insertBefore(box, pre); pre.remove(); } catch (e) {}
    return box;
  }

  /* ---------- 📜 학회 논문 원문(<pre class="lab-pap">) → 학술지 ---------- */
  function parsePap(text) {
    var o = { head: {}, sec: [] }, cur = null;
    text.replace(/\r/g, '').split('\n').forEach(function (l) {
      l = l.trim(); if (!l || /^```/.test(l) || /^(쿄헤이\s*)?학회\s*논문\s*$/.test(l)) return;
      var h = l.match(/^\[(.+?)\]$/);
      if (h) { cur = { name: h[1].trim(), key: h[1].replace(/[\s\d.]+/g, ''), lines: [] }; o.sec.push(cur); return; }
      if (cur) { cur.lines.push(l); return; }
      var kv = l.match(/^(.+?)\s*[:：]\s*(.*)$/); if (kv) o.head[kv[1].replace(/\s+/g, '')] = kv[2];
    });
    return o;
  }
  function papHTML(o) {
    var H = o.head, S = {}; o.sec.forEach(function (x) { S[x.key] = x; });
    var sp = function (x) { x = x || ''; var i = x.indexOf('|'); return i < 0 ? [x.trim(), ''] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; };
    var j = (H['학회지'] || '월간 세이학').split('|').map(function (x) { return x.trim(); }).filter(Boolean), vol = j.slice(1).join(' · ');
    var au = sp(H['저자'] || '사쿠라바 쿄헤이 | 쿄냐연구소 주임 연구원 (자칭)');
    var h = '<div class="spp"><div class="spp-jn"><span>『' + esc(j[0].replace(/[『』]/g, '')) + '』</span><span>' + esc(vol) + '</span></div>' +
      '<h1 class="spp-tt">' + inl(H['제목'] || '') + '</h1>' + (H['영문제목'] ? '<p class="spp-en">' + esc(H['영문제목']) + '</p>' : '') +
      '<p class="spp-au">' + esc(au[0]) + (au[1] ? '<sup>1</sup></p><p class="spp-af"><sup>1</sup>' + esc(au[1]) : '') + '</p>';
    if (S['초록']) h += '<div class="spp-abs"><b>초록</b>' + S['초록'].lines.map(function (l) { return '<p>' + inl(l) + '</p>'; }).join('') +
      (S['키워드'] ? '<p class="spp-kw"><b>키워드</b> ' + S['키워드'].lines.join(' ').split(/[\s,]+/).filter(Boolean).map(function (k) { return '<span>' + esc(k.replace(/^#?/, '#')) + '</span>'; }).join(' ') + '</p>' : '') + '</div>';
    var body = '', n = 0;
    o.sec.forEach(function (x) {
      if (/^(초록|키워드|참고문헌|심사결과)$/.test(x.key)) return; n++;
      body += '<h2>' + n + '. ' + esc(x.name.replace(/^\d+\s*[.)]\s*/, '')) + '</h2>' + x.lines.map(function (l) {
        var m = l.match(/^(법칙|공식|정리)\s*[:：]\s*(.+)$/);
        return m ? '<div class="spp-law"><small>' + esc(m[1]) + ' ' + n + '.1</small>' + inl(m[2]) + '</div>' : '<p>' + inl(l) + '</p>';
      }).join('');
    });
    h += '<div class="spp-body">' + body + '</div>';
    if (S['참고문헌']) h += '<div class="spp-ref"><h2>참고문헌</h2><ol>' + S['참고문헌'].lines.map(function (l) {
      var m = l.match(/^참고\s*[:：]\s*(.+)$/);   // 직접 쓴 「참고: 2/3, 실험 2」 → 진짜 글 링크
      return m ? '<li class="spp-real" data-ref="' + esc(m[1]) + '">' + esc(m[1]) + '</li>' : '<li>' + inl(l.replace(/^\d+[.)]\s*/, '').replace(/^[-•]\s*/, '')) + '</li>';
    }).join('') + '</ol></div>';
    if (S['심사결과']) {
      var verdict = '', cm = [];
      S['심사결과'].lines.forEach(function (l) { var m = l.match(/^판정\s*[:：]\s*(.+)$/); if (m) verdict = m[1].trim(); else cm.push(sp(l)); });
      var V = /불가/.test(verdict) ? ['掲載不可', 'ng'] : /수정|재심/.test(verdict) ? ['要修正', 'hold'] : verdict ? ['掲載承認', 'ok'] : null;
      h += '<div class="spp-rv"><div class="spp-rvh">査読結果 <small>심사 결과</small>' + (V ? '<span class="spp-stamp ' + V[1] + '">' + V[0] + '</span>' : '') + '</div>' +
        (verdict ? '<p class="spp-vd">판정: <b>' + esc(verdict) + '</b></p>' : '') +
        cm.map(function (c) { return '<div class="spp-cm"><b>' + esc(c[1] ? c[0] : '심사위원') + '</b><p>' + inl(c[1] || c[0]) + '</p></div>'; }).join('') + '</div>';
    }
    return h + '<div class="spp-ft"><span>SEI LABORATORY · 研究室</span><span>' + (vol ? '— ' + esc(vol) + ' —' : '') + '</span></div></div>';
  }
  function drawPap(pre) {
    var box = document.createElement('div'); box.className = 'lb-pap';
    try { box.innerHTML = papHTML(parsePap(pre.textContent)); pre.parentNode.insertBefore(box, pre); pre.remove(); } catch (e) { return null; }
    var real = box.querySelectorAll('.spp-real');
    if (real.length) lists().then(function (c) {
      real.forEach(function (li) {
        li.innerHTML = li.dataset.ref.split(/\s*[,，、]\s*/).map(function (r) {
          var m = r.match(/^(?:관찰\s*일지\s*)?(\d{1,2})\s*[\/.]\s*(\d{1,2})$/), e = r.match(/^실험\s*(?:보고서\s*)?(?:No\.?\s*)?(\d+)$/i), x = null, label = r;
          if (m) { x = c.obs.filter(function (o) { return o.m === +m[1] && o.d === +m[2]; })[0]; if (x) label = '관찰일지 No.' + x.no + ' (' + m[1] + '/' + m[2] + ')'; }
          else if (e) { x = c.exp[c.exp.length - +e[1]]; if (x) label = '실험 보고서 No.' + e[1] + ' · ' + x.t; }
          return x ? '<a href="' + esc(x.href) + '">' + esc(label) + '</a>' : esc(r);
        }).join(' · ');
      });
    });
    return box;
  }

  /* ---------- 🔒 기밀 문서 원문(<pre class="lab-kim">) → 서류 (■ 서류 · [칸]) ---------- */
/* 🔒 기밀 문서 원문 → 서류 (■ 로 서류 나눔 · [칸] 으로 칸 나눔) */
  function kEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function kInl(t){return kEsc(t).replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/\(추측\)/g,'<em class="kg">(추측)</em>')}
function parseKimitsu(text){
  var o={head:{},docs:[]},doc=null,sec=null;
  text.replace(/\r/g,'').split('\n').forEach(function(l){ l=l.trim();
    if(!l||/^```/.test(l)||/^기밀\s*문서$/.test(l)) return;
    var d=l.match(/^■\s*(.+)$/); if(d){ doc={name:d[1].trim(),secs:[]}; o.docs.push(doc); sec=null; return; }
    var h=l.match(/^\[(.+?)\]$/); if(h&&doc){ sec={name:h[1].trim(),key:h[1].replace(/\s+/g,''),lines:[]}; doc.secs.push(sec); return; }
    if(sec){ sec.lines.push(l); return; }
    var kv=l.match(/^(.+?)\s*[:：]\s*(.*)$/); if(kv&&!doc) o.head[kv[1].replace(/\s+/g,'')]=kv[2];
  }); return o; }
function kSplit(l){ return l.split(/\s*\|\s*/); }
// 위시리스트 항목 이름 → 영어로 보여 주기 (ㅇㅇㄷ는 한국어 그대로)
function kWishLb(t){ var k=String(t).replace(/\s+/g,''); return /사\s*주고/.test(k)?'Gifts':/해\s*줬으면|해줬으면|해주면/.test(k)?'From Sei':/해\s*주고/.test(k)?'For Sei':t; }
// 미발송 메시지: 「시각 | 내용 | 상태」(=세이에게) · 「그 외: 받는 사람 | 시각 | 내용 | 상태」 · 예전 4칸도 그대로 → [받는 사람, 시각, 내용, 상태] (해당 없음은 빼요)
function kMsgs(L){ return L.map(function(l){ var o=/^그\s*외\s*[:：]/.test(l); l=l.replace(/^그\s*외\s*[:：]\s*/,'');
  if(/^\(.*\)$/.test(l)||/^해당\s*없음/.test(l)) return null; var c=kSplit(l);
  return c.length<4&&!o?['세이'].concat(c):c; }).filter(Boolean); }
function kimitsuHTML(o){
  var H=o.head, lv=(H['위험등급']||'').trim(), LV=/위험/.test(lv)?['危険','hi']:/경계/.test(lv)?['警戒','md']:lv?['要注意','lo']:null;
  var ICON={'감정선분석보고서':'📄','동료증언조서':'🗣','미발송메모':'✉'};
  var docs=o.docs.map(function(d,i){ var key=d.name.replace(/\s+/g,''), n=0, body='';
    d.secs.forEach(function(s){ n++; var L=s.lines, h='';
      if(s.key==='감정선흐름') h='<table class="kt kfl"><tr><th>턴</th><th>감정</th><th>계기 · 행동</th></tr>'+L.map(function(l){var c=kSplit(l);return '<tr><td>'+kInl(c[0])+'</td><td class="kx-kw">'+kInl(c[1]||'')+'</td><td>'+kInl(c.slice(2).join(' · '))+'</td></tr>';}).join('')+'</table>';
      else if(s.key==='감정지표') h=L.map(function(l){var m=l.match(/^(.+?)\s*[:：]\s*(\d+)\s*\/\s*100\s*(?:\|\s*(.*))?$/); if(!m) return '<p>'+kInl(l)+'</p>';
        return '<div class="kb"><b>'+kEsc(m[1])+'</b><span class="g"><i style="width:'+Math.min(100,+m[2])+'%"></i></span><em>'+m[2]+'</em>'+(m[3]?'<p>'+kInl(m[3])+'</p>':'')+'</div>';}).join('');
      else if(s.key==='감정선흐름'&&0){}
      else if(s.key==='트리거') h='<table class="kt kr"><tr><th>자극</th><th>반응</th><th class="c">강도</th></tr>'+L.map(function(l){var c=kSplit(l), ar=c[0].split(/\s*(?:→|->)\s*/), lv=(c[1]||'').trim();
        return '<tr><td>'+kInl(ar[0])+'</td><td>'+kInl(ar.slice(1).join(' → '))+'</td><td class="c"><span class="lv '+(lv==='강'?'hi':lv==='중'?'md':'lo')+'">'+kEsc(lv)+'</span></td></tr>';}).join('')+'</table>';
      else if(s.key==='행동패턴') h=L.map(function(l){var c=kSplit(l);return '<div class="kpt"><b>'+kInl(c[0])+'</b><span class="w">'+kInl(c[1]||'')+'</span><p>'+kInl(c.slice(2).join(' '))+'</p></div>';}).join('');
      else if(s.key==='관련물증'||s.key==='감정의닻') h=L.map(function(l){var c=kSplit(l);return '<div class="ka"><b>🔖 '+kInl(c[0])+'</b><p>'+kInl(c.slice(1).join(' '))+'</p></div>';}).join('');
      else if(s.key==='호감도') h='<dl class="kd">'+L.map(function(l){var m=l.match(/^(.+?)\s*[:：]\s*(.*)$/);return m?'<dt>'+kEsc(m[1])+'</dt><dd>'+kInl(m[2])+'</dd>':'<dd>'+kInl(l)+'</dd>';}).join('')+'</dl>';
      else if(s.key==='떡밥') h='<ul class="kf">'+L.map(function(l){return '<li>'+kInl(l.replace(/^(떡밥\s*[:：]|[-•·]|\d+[.)])\s*/,''))+'</li>';}).join('')+'</ul>';
      else if(s.key==='핵심심리') h=L.filter(function(l){return l.indexOf('|')>-1;}).map(function(l,j){var c=kSplit(l), q=c.length>2?c[1]:'';   // 옛 양식: 명제 | 인용 | 해석 · 새 양식(12/18): 명제 | 해석
        return '<div class="kp"><div class="kph"><i>'+(j+1)+'</i>'+kInl(c[0])+'</div>'+(q?'<blockquote>'+kInl(q)+'</blockquote>':'')+'<p'+(q?'':' style="margin-top:8px"')+'>'+kInl(c.slice(q?2:1).join(' '))+'</p></div>';}).join('');
      else if(s.key==='겉과속') h='<table class="kt kx-in"><tr><th>겉 (한 말·행동)</th><th>속</th></tr>'+L.map(function(l){var c=l.split(/\s*(?:→|->)\s*/);return '<tr><td>'+kInl(c[0])+'</td><td>'+kInl(c.slice(1).join(' → '))+'</td></tr>';}).join('')+'</table>';
      else if(s.key==='무의식행동') h='<ul class="kx-chk">'+L.map(function(l){var m=l.match(/^(.+?)\s*[:：]\s*([☑☐✓✔□]?)\s*(?:\|\s*(.*))?$/); if(!m) return '<li>'+kInl(l)+'</li>'; var on=/[☑✓✔]/.test(m[2]);
        return '<li class="'+(on?'on':'')+'"><span class="bx">'+(on?'✔':'')+'</span><b>'+kEsc(m[1])+'</b>'+kInl(m[3]||'')+'</li>';}).join('')+'</ul>';
      else if(s.key==='다음단계') h='<dl class="kd">'+L.map(function(l){var m=l.match(/^(.+?)\s*[:：]\s*(.*)$/);return m?'<dt>'+kEsc(m[1])+'</dt><dd>'+kInl(m[2])+'</dd>':'<dd>'+kInl(l)+'</dd>';}).join('')+'</dl>';
      else if(s.key==='한줄총평') h='<p class="kv">'+L.map(kInl).join('<br>')+'</p>';
      else if(s.key==='진술') h=L.map(function(l){var c=kSplit(l);return '<div class="kq"><b>진술인 · '+kInl(c[0])+'</b><p>'+kInl(c.slice(1).join(' '))+'</p></div>';}).join('');
      else if(s.key==='메모') h=L.map(function(l){var c=kSplit(l), last=(c[c.length-1]||'').trim();
        if(c.length>=4||/^(삭제|임시\s*저장|전송\s*취소)$/.test(last)){   // 받는 사람 | 시각 | 쓰다 만 문자 | 삭제·임시저장·전송 취소
          var st=c.length>=4?last:'', tx=c.length>=4?c.slice(2,-1).join(' | '):(c[2]||'');
          return '<div class="km"><div class="kmh"><span>To. '+kInl(c[0])+'</span><span>'+kInl(c[1]||'')+'</span></div><p>'+kInl(tx)+'</p>'+(st?'<span class="kms">'+kEsc(st)+'</span>':'')+'</div>';}
        if(c.length<2) return '<p>'+kInl(l)+'</p>';
        // 제목 | 시각 | 메모 조각들 (조각은 / 나 | 로 나뉘어 와도 하나씩 줄로)
        var bits=c.slice(2).join(' / ').split(/\s+\/\s+|\s*[｜]\s*/).filter(function(x){return x.trim();});
        return '<div class="kmn"><div class="kmh"><span>📝 '+kInl(c[0])+'</span><span>'+kInl(c[1]||'')+'</span></div><ul>'+bits.map(function(b){return '<li>'+kInl(b.trim())+'</li>';}).join('')+'</ul></div>';}).join('');
      else h=L.map(function(l){return '<p>'+kInl(l)+'</p>';}).join('');
      body+='<section class="ks-s'+(s.key==='한줄총평'?' tot':'')+'"><h3><i>'+('0'+n).slice(-2)+'</i>'+kEsc(s.name)+'</h3>'+h+'</section>';
    });
    return {icon:ICON[key]||'📄',name:d.name,html:body};
  });
  var head='<div class="kh"><div class="kh-l"><p class="kh-c">CONFIDENTIAL</p><h1>機密文書</h1><p class="kh-s">쿄냐연구소 · 열람 제한</p></div>'+(LV?'<div class="kst '+LV[1]+'">'+LV[0]+'</div>':'')+'</div>'+
    '<table class="kmeta"><tr><th>건명</th><td>'+kInl(H['제목']||'')+'</td></tr><tr><th>분석 범위</th><td>'+kInl(H['분석범위']||'-')+'</td></tr><tr><th>대상</th><td>사쿠라바 쿄헤이 <span class="mu">(본 연구소 주임 연구원)</span></td></tr></table>';
  var tabs=docs.length<2?'':'<div class="ktabs">'+docs.map(function(d,i){return '<button data-k="'+i+'"'+(i?'':' class="on"')+'>'+d.icon+' '+kEsc(d.name)+'</button>';}).join('')+'</div>';
  var panes=docs.map(function(d,i){return '<div class="kpane'+(i?'':' on')+(docs.length<2?' solo':'')+'" data-k="'+i+'"><h2 class="kdn">'+d.icon+' '+kEsc(d.name)+'</h2>'+d.html+'</div>';}).join('');
  return '<div class="kmt">'+head+tabs+panes+'<div class="kft"><span>SEI LABORATORY · 機密</span><span>— 無断閲覧禁止 —</span></div></div>';
}
/* 🔒 기밀 문서 새 양식 (12/18~) → .kvb  — 변곡점 · 핵심 욕구와 두려움 · 방어기제 … 칸이 있으면 이 모양
   (디자인 시안: 저장소 맨 위 mock-kim.html · mock-kim2.html) */
var KVB_KEYS={'사랑의유형':1,'변곡점':1,'터닝포인트':1,'분기점':1,'핵심욕구와두려움':1,'내면의충돌':1,'방어기제':1,'애착유형':1,'하지않은것':1,'무의식신호':1,'스스로에게하는거짓말':1,'만약':1,'분석관소견':1,'처방':1};
// 🧠 무의식 열람 (12/18~) — 기밀 문서 글 안에 「■ 사쿠라바 쿄헤이 무의식 열람」 으로 이어 붙이면 옆 탭으로
var KIMG=window.KVB_IMG||'https://miruxoz.github.io/workshop/kyonya/img/';   // 뇌·몸 그림 있는 곳
var UNC_KEYS={'무의식관계키워드':1,'머릿속점유율':1,'몸이기억하는것':1,'세이사용설명서':1,'메모':1,'계획':1,'검색기록':1,'미발송메시지':1,'위시리스트':1,'수면기록':1,'꿈기록':1};
/* 🧠 뇌 그림 · 🧍 몸 그림 (기본 디자인 · 직접 꾸미는 틀 둘 다 써요)
   돌려주는 것: { items:[…], svg:'<svg>…' } · svg 안의 칸·점은 class="rg b0 on" / "dt on" · data-bi(기본 디자인) · data-pick·data-key(틀) */
var KRG=[[[122,122],[248,118],[262,165],[248,212],[132,216],[110,170]],[[112,48],[200,30],[272,52],[258,106],[124,108],[96,80]],[[42,112],[98,96],[106,158],[100,212],[50,208],[30,160]],
         [[286,78],[328,112],[336,170],[318,204],[276,198],[270,130]],[[132,228],[240,224],[250,260],[204,286],[142,280],[120,254]],[[264,216],[302,214],[310,252],[278,272],[256,248]]];   // 큰 칸부터
function kBlob(P){ var n=P.length, g=function(i){return P[(i+n)%n];}, d='M'+P[0].join(' ');   // 꼭짓점을 부드럽게 이어서 말랑한 칸으로
  for(var i=0;i<n;i++){ var p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2); d+=' C'+[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]].map(function(v){return v.toFixed(1);}).join(' '); } return d+'Z'; }
function kBrain(L){
  var r=L.map(function(l){return l.match(/^(.+?)\s*(\d+)\s*%\s*(?:\|\s*(.*))?$/);}).filter(Boolean).map(function(m){return {n:m[1],v:+m[2],c:m[3]||''};}).sort(function(a,b){return b.v-a.v;});
  var items=r.map(function(m,k){ return {i:k,no:k+1,name:kInl(m.n),val:m.v,cmt:kInl(m.c),lv:'b'+Math.min(k,3),on:k?'':'on',first:!k}; });
  var svg='<svg viewBox="0 0 400 493" aria-hidden="true"><image href="'+KIMG+'kvb-head.png" width="400" height="493"/>'+
    KRG.map(function(g,k){ var m=r[k], cx=g.reduce(function(a,p){return a+p[0];},0)/g.length, cy=g.reduce(function(a,p){return a+p[1];},0)/g.length;
      return '<g class="rg'+(m?' b'+Math.min(k,3)+(k?'':' on'):' empty')+'"'+(m?' data-bi="'+k+'" data-pick="brain" data-key="'+k+'"':'')+'><path d="'+kBlob(g)+'"/>'+(m?'<text x="'+cx.toFixed(0)+'" y="'+(cy+6).toFixed(0)+'">'+m.v+'%</text>':'')+'</g>'; }).join('')+'</svg>';
  return {items:items,svg:svg};
}
var KSP=[[/손목/,[26,372]],[/손|검지|엄지|손가락|손끝/,[20,414]],[/팔꿈치|팔뚝/,[30,300]],[/팔/,[40,222]],[/어깨/,[52,140]],[/가슴|심장/,[120,178]],[/배|명치/,[120,262]],[/허리/,[120,305]],[/등/,[120,210]],[/목덜미|목/,[120,112]],[/입술|입/,[120,80]],[/코끝|콧등|코/,[120,66]],[/볼|뺨/,[104,64]],[/귀/,[84,54]],[/눈/,[120,50]],[/이마|머리|정수리/,[120,20]],[/허벅지/,[82,470]],[/무릎/,[80,560]],[/발/,[72,740]]];
function kBody(L){   // 오른쪽 = 쿄헤이 기준 (그림에선 왼쪽) · 양팔·양손 = 양쪽
  var dots=[];
  L.forEach(function(l,j){ var part=kSplit(l)[0]||'', side=/양|두|모두/.test(part)?2:/왼/.test(part)?1:0;
    part.split(/과|와|,|·|및|\s+/).forEach(function(w){ var hit=KSP.filter(function(x){return x[0].test(w);})[0]; if(!hit) return; var x=hit[1][0], y=hit[1][1];
      (x===120?[x]:side===2?[x,240-x]:side===1?[240-x]:[x]).forEach(function(X){ if(dots.some(function(d){return d.j===j&&d.x0===X&&d.y0===y;})) return;
        var k=dots.filter(function(d){return d.x0===X&&d.y0===y;}).length;   // 같은 곳에 또 있으면 조금 위로 비켜서
        dots.push({j:j,x0:X,y0:y,x:X,y:y-k*26}); }); }); });
  var items=L.map(function(l,j){ var c=kSplit(l); return {i:j,no:j+1,part:kInl(c[0]),feel:kInl(c.slice(1).join(' ')),on:j?'':'on',first:!j}; });
  var svg='<svg viewBox="0 0 240 764" aria-hidden="true"><image href="'+KIMG+'kvb-body.png" width="240" height="764"/>'+
    dots.map(function(d){ return '<g class="dt'+(d.j?'':' on')+'" data-bi="'+d.j+'" data-pick="body" data-key="'+d.j+'"><circle class="hit" cx="'+d.x+'" cy="'+d.y+'" r="24"/><circle cx="'+d.x+'" cy="'+d.y+'" r="11"/><text x="'+d.x+'" y="'+(d.y+5)+'">'+(d.j+1)+'</text></g>'; }).join('')+'</svg>';
  return {items:items,svg:svg};
}
function isUnc(d){ return /무의식/.test(d.name)||d.secs.some(function(s){ return UNC_KEYS[s.key]; }); }
function isKimNew(o){ return o.docs.some(function(d){ return isUnc(d)||d.secs.some(function(s){ return KVB_KEYS[s.key]; }); }); }
function kimitsuNewHTML(o){
  const I=kInl, E=kEsc, H=o.head, udoc=o.docs.find(isUnc), doc=o.docs.find(d=>!isUnc(d))||{name:'',secs:[]};
  const sec=k=>(doc.secs.find(s=>s.key===k)||{lines:[]}).lines;
  const pipe=kSplit, arrow=l=>l.split(/\s*(?:→|->)\s*/);
  const kv=(L,k)=>(L.find(l=>l.replace(/\s/g,'').startsWith(k))||'').replace(/^[^:：]*[:：]\s*/,'');
  const lvS=(H['위험등급']||'').trim(), lv=/위험/.test(lvS)?['危険','위험']:/경계/.test(lvS)?['警戒','경계']:lvS?['要注意','요주의']:null;
  // 이긴 쪽 찾기: 「○○가 승리」 앞에 나온 낱말이 A/B 끝 낱말과 같으면 그쪽
  const winner=(ab,tx)=>{ if(ab.some(s=>/\[\s*WIN\s*\]/i.test(s))) return ab.map(s=>/\[\s*WIN\s*\]/i.test(s));   // [WIN] 표시가 있으면 그쪽이 이긴 쪽
    const pre=tx.split(/승리|이겼|이김|우세/)[0], last=s=>(s||'').trim().split(/\s+/).pop(); return ab.map(s=>!!last(s)&&pre.includes(last(s))); };
  const meters=L=>{ const r=L.map(l=>l.match(/^(.+?)\s*[:：]\s*(\d+)\s*\/\s*100\s*(?:\|\s*(.*))?$/)).filter(Boolean), mx=Math.max.apply(null,r.map(m=>+m[2])); return r.map(m=>({n:m[1],v:+m[2],c:m[3]||'',top:+m[2]===mx})); };
  const ATT=['안정형','불안형','회피형','혼란형'];
  // 타임라인 자: 분석 범위의 T번호 처음~끝 · 변곡점 턴에 표시
  const rt=(H['분석범위']||'').match(/T(\d+)\s*[~〜-]\s*T?(\d+)/), tp=sec('터닝포인트').concat(sec('변곡점')).map(l=>+((l.match(/T(\d+)/)||[])[1])).filter(Boolean);
  let ruler='';
  if(rt){ const a=+rt[1], b=+rt[2], pos=t=>((t-a)/Math.max(1,b-a)*100).toFixed(1)+'%';
    ruler='<span class="s">T'+a+'</span><span class="e">T'+b+'</span>'+tp.map(t=>'<i style="left:'+pos(t)+'" title="T'+t+'"></i>').join(''); }
  let NM='', PX='';   // 지금 그리는 칸의 한글 이름 → 상자 오른쪽 위 · PX = 탭마다 id 앞에 붙이는 말
  const P=(name,ext,inner)=>'<div class="kvb-p" id="kvb-'+PX+name+'"><div class="kvb-h"><span>'+name+(ext?'.'+ext:'')+'</span><small>'+E(NM)+'</small></div><div class="kvb-c">'+inner+'</div></div>';
  // 머리표(T730 · 01 · 기제 이름) + 진한 첫 줄 + 회색 설명 · 머리표와 첫 줄 높이를 맞춰요
  const row=(tag,b,p,lab)=>'<div class="kvb-it kvb-row'+(lab?' lab':'')+'"><span>'+tag+'</span><div>'+(b?'<b>'+b+'</b>':'')+(p?'<p>'+p+'</p>':'')+'</div></div>';
  const no=j=>'0'+(j+1);
  const R={
    '한줄총평':L=>P('Notes','txt','<span class="kvb-note">Summary</span><div class="kvb-it kvb-sum">'+L.map(I).join(' ')+'</div>'),
    '변곡점':L=>P('Turning','log',L.map(l=>{const c=pipe(l);return row(I(c[0]),I(c[1]||''),I(c.slice(2).join(' ')));}).join('')),
    '분기점':L=>P('Branch','sav',L.map((l,j)=>{const c=pipe(l);   // 상황 | 하지 않은 선택 | 실제로 한 선택 | 의미
      return '<div class="kvb-it kvb-row kvb-br"><span>'+no(j)+'</span><div><b>'+I(c[0])+'</b><ul class="kvb-ch"><li>'+I(c[1]||'')+'</li><li class="kvb-pick">'+I(c[2]||'')+'</li></ul>'+(c.length>3?'<p>'+I(c.slice(3).join(' '))+'</p>':'')+'</div></div>';}).join('')),
    '감정지표':L=>P('Emotion','dat',meters(L).map(m=>'<details class="kvb-skd"><summary class="kvb-sk'+(m.top?' kvb-top':'')+'"><span>'+E(m.n)+'</span><span class="g"><i style="width:'+Math.min(100,m.v)+'%"></i></span><em>'+m.v+'%</em></summary>'+(m.c?'<div class="kvb-skc">'+I(m.c)+'</div>':'')+'</details>').join('')+'<div class="kvb-hint">▸ 누르면 코멘트</div>'),
    '핵심욕구와두려움':L=>P('Want_Fear','ini','<table class="kvb-ini"><tr><th class="kvb-want">want</th><td>'+I(kv(L,'욕구'))+'</td></tr><tr><th>fear</th><td>'+I(kv(L,'두려움'))+'</td></tr></table>'),
    '핵심심리':L=>P('Core','txt',L.filter(l=>l.indexOf('|')>-1).map((l,j)=>{const c=pipe(l);return row(no(j),I(c[0]),I(c.slice(1).join(' ')));}).join('')),
    '내면의충돌':L=>P('Conflict','cmp',L.map(l=>{const c=pipe(l), ab=c[0].split(/\s+vs\.?\s+/i), tx=c.slice(1).join(' '), w=winner(ab,tx);
      return '<div class="kvb-it kvb-vs"><div class="ab"><span class="'+(w[0]?'kvb-win':'')+'">'+I((ab[0]||'').replace(/\s*\[\s*WIN\s*\]\s*/ig,' ').trim())+'</span><i>vs</i><span class="'+(w[1]?'kvb-win':'')+'">'+I((ab[1]||'').replace(/\s*\[\s*WIN\s*\]\s*/ig,' ').trim())+'</span></div><p>'+I(tx)+'</p></div>';}).join('')),
    '방어기제':L=>P('Defense','sys',L.map(l=>{const c=pipe(l);return row(I(c[0]),'',I(c.slice(1).join(' ')),1);}).join('')),
    '애착유형':L=>{const c=pipe(L[0]||'');return P('Attach','cfg','<div class="kvb-it"><div class="kvb-att">'+ATT.map(t=>'<span class="'+((c[0]||'').indexOf(t)>-1?'kvb-on':'')+'">'+t+'</span>').join('')+'</div><p>'+I(c.slice(1).join(' ')+(L.length>1?' '+L.slice(1).join(' '):''))+'</p></div>');},
    // 💞 사랑의 유형 + 사랑의 삼각형 (12/28~)
    '사랑의유형':L=>{ const o={}; L.forEach(l=>{ const m=l.match(/^(.+?)\s*[:：]\s*(.*)$/); if(m) o[m[1].replace(/\s+/g,'')]=m[2]; });
      const sp=v=>{ const c=pipe(v||''); return {t:(c[0]||'').trim(),d:c.slice(1).join(' ')}; }, mn=sp(o['주유형']), sb=sp(o['보조유형']), sf=sp(o['겉으로보이는유형']);
      const sbL=sb.t.split(/\s*[,，、/]\s*/), LT=[['아가페','헌신'],['스토르게','우정'],['루두스','유희'],['마니아','집착'],['에로스','낭만'],['프라그마','실용']];
      const tri={}; (o['사랑의삼각형']||'').split(/\s*[·,]\s*/).forEach(x=>{ const m=x.match(/^(\S+)\s*(\d+)/); if(m) tri[m[1]]=+m[2]; });
      const Iv=tri['친밀감']||0, Pv=tri['열정']||0, Cv=tri['헌신']||0, cx=90, cy=88, RR=66;
      const pt=(a,v)=>{ const r=RR*v/100, t=(a-90)*Math.PI/180; return [(cx+r*Math.cos(t)).toFixed(1),(cy+r*Math.sin(t)).toFixed(1)]; }, A=[0,240,120];
      const svg='<svg class="kvb-tri" viewBox="0 0 180 166">'+[100,66,33].map(v=>'<polygon points="'+A.map(a=>pt(a,v).join(',')).join(' ')+'" class="'+(v===100?'o':'g')+'"/>').join('')+
        '<polygon class="v" points="'+[pt(0,Iv),pt(240,Pv),pt(120,Cv)].map(q=>q.join(',')).join(' ')+'"/>'+[pt(0,Iv),pt(240,Pv),pt(120,Cv)].map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.6"/>').join('')+
        '<text x="90" y="12" text-anchor="middle">친밀감 '+Iv+'</text><text x="4" y="160">열정 '+Pv+'</text><text x="176" y="160" text-anchor="end">헌신 '+Cv+'</text></svg>';
      const form=(o['현재형태']||'').trim(), FM=['좋아함','열정적 사랑','공허한 사랑','낭만적 사랑','우애적 사랑','얼빠진 사랑','완전한 사랑'];
      return P('Love','dat','<div class="kvb-it"><div class="kvb-lt">'+LT.map(t=>'<span class="'+(t[0]===mn.t?'kvb-on':sbL.indexOf(t[0])>-1?'kvb-sub':'')+(t[0]===sf.t?' kvb-surf':'')+'">'+t[0]+'<small>'+t[1]+'</small></span>').join('')+'</div>'+
          '<p class="kvb-ltk"><i class="a"></i>주 유형 <i class="b"></i>보조 유형 <i class="c"></i>겉으로 보이는 유형</p></div>'+
        '<table class="kvb-ini">'+[['주 유형',mn],['보조 유형',sb],['겉모습',sf]].filter(x=>x[1].t).map(x=>'<tr><th>'+x[0]+'</th><td><b class="kvb-ltn">'+E(x[1].t)+'</b> '+I(x[1].d)+'</td></tr>').join('')+'</table>'+
        (o['사랑의삼각형']?'<div class="kvb-it kvb-trw">'+svg+'<div><div class="kvb-qh">현재 형태</div><div class="kvb-lt kvb-fm">'+FM.map(t=>'<span class="'+(t===form?'kvb-on':'')+'">'+t+'</span>').join('')+'</div>'+(FM.indexOf(form)<0&&form?'<p>'+I(form)+'</p>':'')+'</div></div>':'')+
        (o['종합분석']?'<div class="kvb-it"><div class="kvb-qh">종합 분석</div><p>'+I(o['종합분석'])+'</p></div>':'')); },
    '하지않은것':L=>P('Undone','tmp',L.map((l,j)=>{const c=pipe(l);return row(no(j),I(c[0]),I(c.slice(1).join(' ')));}).join('')),
    '무의식신호':L=>P('Signal','bmp',L.map((l,j)=>{const c=pipe(l);return row(no(j),I(c[0]),I(c.slice(1).join(' ')));}).join('')),
    '스스로에게하는거짓말':L=>P('Lies','bak',L.map((l,j)=>{const c=arrow(l);return row(no(j),I(c[0]),'<span class="kvb-arr">→ 진실</span>'+I(c.slice(1).join(' → ')));}).join('')),
    '만약':L=>P('IF','sim',L.map(l=>{const c=arrow(l);return '<div class="kvb-it kvb-if"><b>'+I(c[0])+'</b><p>'+I(c.slice(1).join(' → '))+'</p></div>';}).join('')),
    '호감도':L=>P('Affection','ini','<table class="kvb-ini">'+L.map(l=>{const m=l.match(/^(.+?)\s*[:：]\s*(.*)$/);return m?'<tr><th>'+E(m[1])+'</th><td>'+I(m[2])+'</td></tr>':'<tr><td colspan="2">'+I(l)+'</td></tr>';}).join('')+'</table>'),
    '분석관소견':L=>P('Analyst','memo',L.map(l=>'<div class="kvb-it">'+I(l)+'</div>').join('')),
    '처방':L=>{const d=(H['제목']||'').match(/(\d+)月\s*(\d+)日/)||[];
      return '<div class="kvb-p" id="kvb-Rx"><div class="kvb-h"><span>Prescription</span><small>'+E(NM)+'</small></div><div class="kvb-rx"><div>'+
        '<div class="kvb-rxh"><b>Rx.</b><span>処方箋 · 처방전</span><em>No.'+(d[1]?('0'+d[1]).slice(-2)+('0'+d[2]).slice(-2):'----')+'</em></div>'+
        '<p>'+L.map(I).join(' ')+'</p><div class="kvb-rxf"><span>쿄냐연구소 심리분석실</span><span class="kvb-seal">分析<br>済</span></div></div></div></div>';}
  };
  R['터닝포인트']=R['변곡점'];
  const DISP={'변곡점':'터닝포인트'};   // 옛 글의 「변곡점」도 화면에선 터닝포인트로
  // 🧠 무의식 열람 칸들
  const ON=(t,opts)=>opts.map(x=>'<span class="'+(t.indexOf(x)>-1?'kvb-on':'')+'">'+x+'</span>').join('');
  const lab=l=>l.replace(/^[^\d:：|][^:：|]{0,11}[:：]\s*/,'');   // 숫자로 시작하면(01:40) 그대로   // 「잠든 시각: 」 같은 머리말 떼기
  const OCC=['kvb-c0','kvb-c1','kvb-c2','kvb-c3','kvb-c3'];
  const U={
    '한줄총평':R['한줄총평'],
    '무의식신호':R['무의식신호'],   // 12/28~ 무의식 열람 쪽으로 옮겼어요
    // 「무의식이 세이에게 하고 싶은 말:」 머리말만 블로그에서 숨기고 내용은 따옴표 상자로 (OOC 양식은 그대로)
    '무의식관계키워드':L=>{ const q=L.find(l=>/하고\s*싶은\s*말/.test(l))||'', kw=L.filter(l=>l!==q).join(' / ').split(/\s*\/\s*/).filter(x=>x.trim());
      const say=q.replace(/^.*?하고\s*싶은\s*말\s*[:：]?\s*/,'').replace(/^\s*「|」\s*$/g,'').trim();
      return P('Keyword','tag','<div class="kvb-it"><div class="kvb-kw">'+kw.map(k=>'<span>'+I(k)+'</span>').join('')+'</div></div>'+
        (say?'<div class="kvb-it kvb-wsp"><p>「'+I(say)+'」</p></div>':'')); },
    // 머릿속 점유율 = 옆얼굴 그림 속 생각 칸 (kBrain) · 누르면 아래에 코멘트
    '머릿속점유율':L=>{ const B=kBrain(L);
      return P('Brain','dat','<div class="kvb-it kvb-brn">'+B.svg+
        '<div class="kvb-bl">'+B.items.map(m=>'<span data-bi="'+m.i+'" class="'+m.lv+(m.on?' on':'')+'"><i></i>'+m.name+' <em>'+m.val+'%</em></span>').join('')+'</div>'+
        B.items.map(m=>'<div class="kvb-bc'+(m.on?' on':'')+'" data-bi="'+m.i+'"><b>'+m.name+'</b><p>'+m.cmt+'</p></div>').join('')+'<div class="kvb-hint">▸ 칸을 누르면 코멘트</div></div>'); },
    // 몸이 기억하는 것 = 사람 그림 + 번호 점 (kBody) · 점을 누르면 아래에 코멘트
    '몸이기억하는것':L=>{ const B=kBody(L);
      return P('Body','log','<div class="kvb-it kvb-brn kvb-bdy">'+B.svg+
        B.items.map(m=>'<div class="kvb-bc'+(m.on?' on':'')+'" data-bi="'+m.i+'"><b>'+m.no+'. '+m.part+'</b><p>'+m.feel+'</p></div>').join('')+'<div class="kvb-hint">▸ 점을 누르면 코멘트</div></div>'); },
    // 세이 사용설명서 = 문제 해결표 (이럴 땐 / 이렇게)
    '세이사용설명서':L=>P('Manual','txt',L.map((l,j)=>{const c=arrow(l);return '<div class="kvb-it kvb-man"><div class="kvb-mq"><span>CASE '+no(j)+'</span>'+I(c[0])+'</div><div class="kvb-ma"><span>이렇게</span><p>'+I(c.slice(1).join(' → '))+'</p></div></div>';}).join('')),
    '메모':L=>P('Memo','txt',L.map(l=>{const c=pipe(l);return '<div class="kvb-memo"><div class="kvb-mh"><span>'+I(c[0])+'</span><em>'+I(c[1]||'')+'</em></div><p>'+I(c.slice(2).join(' '))+'</p></div>';}).join('')),
    '계획':L=>P('Plan','cal',L.map(l=>{const c=pipe(l);return '<div class="kvb-it kvb-plan"><i></i><div><em>'+I(c[0])+'</em><span>'+I(c.slice(1).join(' '))+'</span></div></div>';}).join('')),
    '검색기록':L=>P('Search','his','<div class="kvb-it"><div class="kvb-sbx"><div class="kvb-sin"><span class="kvb-mg"></span><span class="kvb-cur"></span></div><ul>'+L.map(l=>{const c=pipe(l);return '<li><span class="kvb-mg"></span><span>'+I(c.slice(1).join(' '))+'</span><em>'+I(c[0])+'</em></li>';}).join('')+'</ul></div></div>'),
    '미발송메시지':L=>P('Unsent','msg',kMsgs(L).map(c=>{const st=(c[3]||'').trim();
      return '<div class="kvb-it kvb-msg"><div class="kvb-mto"><span>To. '+I(c[0])+'</span><em>'+I(c[1]||'')+'</em></div><div class="kvb-bub"><p>'+I(c[2]||'')+'</p></div><div class="kvb-mst"><span class="'+(/삭제/.test(st)?'del':/임시/.test(st)?'tmp':'can')+'">'+E(st)+'</span></div></div>';}).join('')),
    '위시리스트':L=>P('Wish','lst',L.map(l=>{const m=l.match(/^(.+?)\s*[:：]\s*(.*)$/); if(!m) return '<div class="kvb-it">'+I(l)+'</div>';
      return '<div class="kvb-it kvb-wish"><b>'+E(kWishLb(m[1]))+'</b><ul>'+m[2].split(/\s*,\s*/).filter(x=>x.trim()).map(x=>'<li>'+I(x)+'</li>').join('')+'</ul></div>';}).join('')),
    '수면기록':L=>{const c=pipe(L.join(' | ')), q=lab(c[3]||'');
      return P('Sleep','log','<table class="kvb-ini">'+[['잠든 시각',c[0]],['뒤척임',c[1]],['깬 횟수 · 이유',c[2]]].map(x=>'<tr><th>'+x[0]+'</th><td>'+I(lab(x[1]||'-'))+'</td></tr>').join('')+'</table>'+
        '<div class="kvb-it"><div class="kvb-qh">수면 질</div><div class="kvb-att">'+ON(q,['푹 잠','얕은 잠','거의 못 잠','안 잠'])+'</div></div>');},
    '꿈기록':L=>{const t=L.join(' ').trim(); return P('Dream','bmp',/^해당\s*없음/.test(t)?'<div class="kvb-it kvb-none">— 해당 없음 —</div>':'<div class="kvb-it kvb-drm"><p>'+I(t)+'</p></div>');}
  };
  // 서류 한 장 → 몸통(왼쪽 대상 카드 + 칸들)
  const body=(d,RR,extra)=>{
    const secs=d.secs.slice().sort((a,b)=>(b.key==='한줄총평')-(a.key==='한줄총평'));
    const ids=[], panels=secs.map((s,i)=>{ NM=DISP[s.key]||s.name; const h=RR[s.key]?RR[s.key](s.lines):P('Sec'+i,'txt',s.lines.map(l=>'<p class="kvb-it">'+I(l)+'</p>').join('')); ids.push((h.match(/id="kvb-([^"]+)"/)||[])[1]); return h; }).join('');
    const toc=secs.map((s,i)=>'<li><a data-go="kvb-'+ids[i]+'">'+E(DISP[s.key]||s.name)+'</a></li>').join('');
    return '<div class="kvb-body"><aside class="kvb-side"><div class="kvb-pic"><b>?</b>SUBJECT<br>photo.bmp</div><div><table class="kvb-info">'+
      '<tr><th>name</th><td>사쿠라바 쿄헤이</td></tr><tr><th>case</th><td>'+I(H['제목']||'')+'</td></tr><tr><th>range</th><td>'+I(H['분석범위']||'-')+'</td></tr>'+extra+
      '</table><details class="kvb-toc"><summary>目次 · 목차<small></small></summary><ol>'+toc+'</ol></details></div></aside>'+
      '<div class="kvb-grid">'+panels+'</div></div>';
  };
  const stage=kv(sec('호감도'),'현재단계'), panes=[];
  if(doc.secs.length) panes.push({name:doc.name||'감정선 분석 보고서',n:doc.secs.length,html:(rt?'<div class="kvb-rl"><b>Timeline</b><div class="kvb-rul">'+ruler+'</div></div>':'')+
    body(doc,R,(lv?'<tr><th>level</th><td><span class="kvb-lv">'+lv[0]+' '+lv[1]+'</span></td></tr>':'')+(stage?'<tr><th>stage</th><td>'+I(stage)+'</td></tr>':''))});
  if(udoc){ PX='u-'; panes.push({name:'무의식 열람',n:udoc.secs.length,html:body(udoc,U,'<tr><th>state</th><td>본인 미자각 · 본편 미반영</td></tr>')}); PX=''; }
  return '<div class="kvb">'+
    '<div class="kvb-tabs">'+panes.map((d,i)=>'<span data-kt="'+i+'" class="'+(i?'':'on')+'">'+E(d.name)+'</span>').join('')+'</div>'+
    panes.map((d,i)=>'<div class="kvb-pane'+(i?'':' kvb-show')+'" data-kt="'+i+'">'+d.html+'</div>').join('')+
    '<div class="kvb-st"><span>KYONYA LAB · 無断閲覧禁止</span><span class="kvb-fn">'+panes.map((d,i)=>'<span data-kt="'+i+'" class="'+(i?'':'on')+'">'+d.n+' files</span>').join('')+'</span></div></div>';
}
/* =========================================================
   🎀 직접 꾸미는 틀 (kimitsu/main.html) — 관찰일지 틀과 같은 방식
   · 틀 = <!-- name --> + <script class="tpl-data">{"use":true}</script> + 꾸민 HTML({{빈칸}}) + <style>
   · "use": true 일 때만 블로그에서 이 틀로 그려요 (false 면 기본 디자인)
   · 빈칸 목록: kimitsu/README.md · 틀 편집기: 작업대 kim-tpl.html
   ========================================================= */
function kimitsuCtx(o){
  var I=kInl, H=o.head, udoc=o.docs.filter(isUnc)[0], doc=o.docs.filter(function(d){return !isUnc(d);})[0]||{name:'',secs:[]};
  var S=function(d,k){ var f=d&&d.secs.filter(function(s){return s.key===k;})[0]; return f?f.lines:[]; };
  var R=function(k){ return S(doc,k); }, U=function(k){ return S(udoc,k); };
  var pipe=kSplit, arrow=function(l){return l.split(/\s*(?:→|->)\s*/);}, n2=function(j){return ('0'+(j+1)).slice(-2);};
  var kv=function(L,k){ return (L.filter(function(l){return l.replace(/\s/g,'').indexOf(k)===0;})[0]||'').replace(/^[^:：]*[:：]\s*/,''); };
  var lab=function(l){ return (l||'').replace(/^[^:：|]{1,12}[:：]\s*/,''); };
  var rows=function(L){ return L.filter(function(l){return l.indexOf('|')>-1;}).map(function(l,j){ var c=pipe(l); return {n:n2(j),no:j+1,b:I(c[0]),p:I(c.slice(1).join(' '))}; }); };
  var lvS=(H['위험등급']||'').trim(), lvJ=/위험/.test(lvS)?'危険':/경계/.test(lvS)?'警戒':lvS?'要注意':'';
  var rg=(H['분석범위']||'').match(/T(\d+)\s*[~〜-]\s*T?(\d+)/), turn=R('터닝포인트').concat(R('변곡점'));
  var marks=rg?turn.map(function(l){ var t=+((l.match(/T(\d+)/)||[])[1]); return t?{t:'T'+t,pos:((t-rg[1])/Math.max(1,rg[2]-rg[1])*100).toFixed(1)+'%'}:null; }).filter(Boolean):[];
  var meters=R('감정지표').map(function(l){return l.match(/^(.+?)\s*[:：]\s*(\d+)\s*\/\s*100\s*(?:\|\s*(.*))?$/);}).filter(Boolean), mx=Math.max.apply(null,meters.map(function(m){return +m[2];}).concat([0]));
  var winner=function(ab,tx){ if(ab.some(function(s){return /\[\s*WIN\s*\]/i.test(s);})) return ab.map(function(s){return /\[\s*WIN\s*\]/i.test(s);});
    var pre=tx.split(/승리|이겼|이김|우세/)[0], last=function(s){return (s||'').trim().split(/\s+/).pop();}; return ab.map(function(s){return !!last(s)&&pre.indexOf(last(s))>-1;}); };
  var att=pipe(R('애착유형')[0]||''), ATT=['안정형','불안형','회피형','혼란형'];
  var rxD=(H['제목']||'').match(/(\d+)月\s*(\d+)日/);
  var rep={
    name:kEsc(doc.name||'감정선 분석 보고서'),
    summary:R('한줄총평').map(I).join(' '),
    turning:turn.map(function(l){ var c=pipe(l); return {t:I(c[0]),b:I(c[1]||''),p:I(c.slice(2).join(' '))}; }),
    emotion:meters.map(function(m){ return {name:kEsc(m[1]),val:+m[2],cmt:I(m[3]||''),top:+m[2]===mx?'top':''}; }),
    want:I(kv(R('핵심욕구와두려움'),'욕구')), fear:I(kv(R('핵심욕구와두려움'),'두려움')),
    core:rows(R('핵심심리')),
    conflict:R('내면의충돌').map(function(l){ var c=pipe(l), ab=c[0].split(/\s+vs\.?\s+/i), tx=c.slice(1).join(' '), w=winner(ab,tx); return {a:I((ab[0]||'').replace(/\s*\[\s*WIN\s*\]\s*/ig,' ').trim()),b:I((ab[1]||'').replace(/\s*\[\s*WIN\s*\]\s*/ig,' ').trim()),aWin:w[0]?'win':'',bWin:w[1]?'win':'',text:I(tx)}; }),
    defense:R('방어기제').map(function(l){ var c=pipe(l); return {name:I(c[0]),text:I(c.slice(1).join(' '))}; }),
    attach:{type:I(att[0]||''),text:I(att.slice(1).join(' ')+(R('애착유형').length>1?' '+R('애착유형').slice(1).join(' '):'')),opts:ATT.map(function(t){return {name:t,on:(att[0]||'').indexOf(t)>-1?'on':''};})},
    branch:R('분기점').map(function(l,j){ var c=pipe(l); return {n:n2(j),no:j+1,sit:I(c[0]),skip:I(c[1]||''),pick:I(c[2]||''),mean:I(c.slice(3).join(' '))}; }),
    undone:rows(R('하지않은것')),
    signal:rows(R('무의식신호')),
    lies:R('스스로에게하는거짓말').map(function(l,j){ var c=arrow(l); return {n:n2(j),no:j+1,lie:I(c[0]),truth:I(c.slice(1).join(' → '))}; }),
    ifs:R('만약').map(function(l){ var c=arrow(l); return {q:I(c[0]),a:I(c.slice(1).join(' → '))}; }),
    affection:R('호감도').map(function(l){ var m=l.match(/^(.+?)\s*[:：]\s*(.*)$/); return m?{k:kEsc(m[1]),v:I(m[2])}:{k:'',v:I(l)}; }),
    analyst:R('분석관소견').map(function(l){return {text:I(l)};}),
    rx:R('처방').map(I).join(' '), rxNo:rxD?('0'+rxD[1]).slice(-2)+('0'+rxD[2]).slice(-2):'----',
    timeline:rg?{start:'T'+rg[1],end:'T'+rg[2],marks:marks}:null
  };
  var q=U('무의식관계키워드').filter(function(l){return /하고\s*싶은\s*말/.test(l);})[0]||'';
  var sl=pipe(U('수면기록').join(' | ')), sq=lab(sl[3]);
  var dream=U('꿈기록').join(' ').trim();
  var unc=udoc?{
    name:'무의식 열람',
    summary:U('한줄총평').map(I).join(' '),
    keywords:U('무의식관계키워드').filter(function(l){return l!==q;}).join(' / ').split(/\s*\/\s*/).filter(function(x){return x.trim();}).map(function(k){return {text:I(k)};}),
    whisper:I(q.replace(/^.*?하고\s*싶은\s*말\s*[:：]?\s*/,'').replace(/^\s*「|」\s*$/g,'').trim()),
    brain:kBrain(U('머릿속점유율')), body:kBody(U('몸이기억하는것')),
    manual:U('세이사용설명서').map(function(l,j){ var c=arrow(l); return {n:n2(j),no:j+1,sig:I(c[0]),mean:I(c.slice(1).join(' → '))}; }),
    memo:U('메모').map(function(l){ var c=pipe(l); return {title:I(c[0]),time:I(c[1]||''),text:I(c.slice(2).join(' '))}; }),
    plan:U('계획').map(function(l){ var c=pipe(l); return {when:I(c[0]),what:I(c.slice(1).join(' '))}; }),
    search:U('검색기록').map(function(l){ var c=pipe(l); return {time:I(c[0]),q:I(c.slice(1).join(' '))}; }),
    msg:kMsgs(U('미발송메시지')).map(function(c){ var st=(c[3]||'').trim(); return {to:I(c[0]),time:I(c[1]||''),text:I(c[2]||''),status:kEsc(st),cls:/삭제/.test(st)?'del':/임시/.test(st)?'tmp':'can'}; }),
    wish:U('위시리스트').map(function(l){ var m=l.match(/^(.+?)\s*[:：]\s*(.*)$/); return m?{label:kEsc(kWishLb(m[1])),items:m[2].split(/\s*,\s*/).filter(function(x){return x.trim();}).map(function(x){return {text:I(x)};})}:{label:'',items:[{text:I(l)}]}; }),
    sleep:{at:I(lab(sl[0]||'-')),toss:I(lab(sl[1]||'-')),wake:I(lab(sl[2]||'-')),q:I(sq),opts:['푹 잠','얕은 잠','거의 못 잠','안 잠'].map(function(t){return {name:t,on:sq.indexOf(t)>-1?'on':''};})},
    dream:/^해당\s*없음/.test(dream)?'':I(dream)
  }:null;
  var has={report:!!doc.secs.length,unc:!!udoc,both:!!(doc.secs.length&&udoc),level:!!lvJ,stage:!!kv(R('호감도'),'현재단계')};
  ['summary','turning','emotion','core','conflict','defense','branch','undone','signal','lies','ifs','affection','analyst','rx','timeline'].forEach(function(k){ var v=rep[k]; has[k]=!!(v&&(v.length===undefined||v.length)); });
  has.wantfear=!!(rep.want||rep.fear); has.attach=!!rep.attach.type;
  if(unc){ ['keywords','whisper','manual','memo','plan','search','msg','wish','dream'].forEach(function(k){ var v=unc[k]; has[k]=!!(v&&v.length); });
    has.uSummary=!!unc.summary; has.brain=!!unc.brain.items.length; has.body=!!unc.body.items.length; has.sleep=!!U('수면기록').length; has.dreamNone=!!U('꿈기록').length&&!unc.dream; }
  return {uid:'k'+Math.random().toString(36).slice(2,8),
    head:{title:I(H['제목']||''),range:I(H['분석범위']||''),level:kEsc(lvS),levelJa:lvJ,stage:I(kv(R('호감도'),'현재단계')),no:rep.rxNo},
    has:has,report:rep,unc:unc||{}};
}
// {{칸}} · {{#목록}}…{{/목록}} · {{^없을때}}…{{/없을때}} (관찰일지 틀과 같은 규칙)
function kimRender(tpl,ctx){
  var look=function(st,key){ if(key==='.') return st[st.length-1];
    for(var i=st.length-1;i>=0;i--){ var v=st[i], ok=key.split('.').every(function(k){ if(v!=null&&typeof v==='object'&&k in v){ v=v[k]; return true; } return false; }); if(ok) return v; } return ''; };
  var run=function(str,st){ return str.replace(/{{([#^])\s*([^}\s]+)\s*}}([\s\S]*?){{\/\s*\2\s*}}/g,function(_,kind,key,inner){ var v=look(st,key), empty=!v||(Array.isArray(v)&&!v.length);
      if(kind==='^') return empty?run(inner,st):''; if(empty) return '';
      if(Array.isArray(v)) return v.map(function(x){return run(inner,st.concat([x]));}).join('');
      return run(inner,typeof v==='object'?st.concat([v]):st); })
    .replace(/{{\s*([^#^\/}][^}]*?)\s*}}/g,function(_,key){ var v=look(st,key); return v==null||typeof v==='object'?'':String(v); }); };
  return run(tpl,[ctx]);
}
function kimTplParse(html){
  var dm=html.match(/<script[^>]*class="tpl-data"[^>]*>([\s\S]*?)<\/script>/i), data={};
  if(dm){ try{ data=JSON.parse(dm[1]); }catch(e){ data={bad:1}; } }
  var css=(html.match(/<style[^>]*>[\s\S]*?<\/style>/gi)||[]).map(function(m){return m.replace(/<\/?style[^>]*>/gi,'');}).join('\n');
  var markup=html.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<!--[\s\S]*?-->/g,'').trim();
  return {data:data,css:css,markup:markup};
}
// 그림자 상자(Shadow DOM) 안에 그려요 → 블로그 CSS와 안 섞여요 · 글꼴 등록(@font-face · @import)만 바깥으로
var KFONTS={};
function kimTplDraw(host,tpl,o){
  var css=tpl.css.replace(/@import\s+url\(\s*["']?([^"')]+)["']?\s*\)\s*;?/g,function(_,u){ if(!KFONTS[u]){ KFONTS[u]=1; var l=document.createElement('link'); l.rel='stylesheet'; l.href=u; document.head.appendChild(l); } return ''; })
    .replace(/@font-face\s*\{[^}]*\}/g,function(r){ if(!KFONTS[r]){ KFONTS[r]=1; var st=document.createElement('style'); st.textContent=r; document.head.appendChild(st); } return ''; });
  var root=host.shadowRoot||(host.attachShadow?host.attachShadow({mode:'open'}):host);
  root.innerHTML='<style>:host{display:block}'+css+'</style>'+kimRender(tpl.markup,kimitsuCtx(o));
  if(!host._kimOn){ host._kimOn=1; root.addEventListener('click',function(e){
    // 누르는 것 data-pick="무리" data-key="값" · 바뀌는 것 data-for="무리" data-key="값"
    // → 같은 무리 안에서 같은 값인 것만 class="on" (탭 · 뇌 칸 · 몸 점 · 그 밖에 아무거나)
    var p=e.target.closest('[data-pick]'); if(p){ var g=p.getAttribute('data-pick'), k=p.getAttribute('data-key');
      root.querySelectorAll('[data-pick="'+g+'"],[data-for="'+g+'"]').forEach(function(x){ x.classList.toggle('on',x.getAttribute('data-key')===k); }); }
    var go=e.target.closest('[data-go]'); if(go){ var t=root.querySelector('#'+go.getAttribute('data-go')); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); }
  }); }
}
function mountKimitsu(box){ box.addEventListener('click',function(e){
  var bi=e.target.closest('.kvb-brn [data-bi]'); if(bi){ bi.closest('.kvb-brn').querySelectorAll('[data-bi]').forEach(function(x){ x.classList.toggle('on',x.getAttribute('data-bi')===bi.getAttribute('data-bi')); }); return; }   // 뇌 칸 누르면 코멘트
  var t=e.target.closest('.kvb-tabs [data-kt]'); if(t){ box.querySelectorAll('.kvb [data-kt]').forEach(function(x){ var on=x.dataset.kt===t.dataset.kt; x.classList.toggle(x.classList.contains('kvb-pane')?'kvb-show':'on',on); }); return; }   // 보고서 ↔ 무의식 열람 탭
  var g=e.target.closest('.kvb [data-go]'); if(g){ var t=box.querySelector('#'+g.dataset.go); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); return; }   // 새 양식 목차
  var b=e.target.closest('.ktabs button'); if(!b) return;
  box.querySelectorAll('.ktabs button,.kpane').forEach(function(x){ x.classList.toggle('on',x.dataset.k===b.dataset.k); }); }); }

  // 🔒 기밀 문서: 새 양식이면 ① 직접 꾸민 틀(kimitsu/main.html, "use": true 일 때) ② 새 디자인 책(kimitsu/lab-file.html · 액자 안) ③ 기본 디자인 · 옛 양식은 옛 모양
  //   틀은 이 브라우저에 저장해 두고 바로 그린 다음, 새로 받아 와서 바뀌었으면 다시 그려요
  var KTK = 'lab.ktpl', LFK = 'lab.lff';
  function drawKim(pre) {
    var box = document.createElement('div'), o, nw, raw = pre.textContent; box.className = 'lb-kim';
    try { o = parseKimitsu(raw); nw = isKimNew(o); } catch (e) { return; }
    pre.parentNode.insertBefore(box, pre); pre.remove();
    var post = box.closest('.lb-post'), T = { main: null, lf: null }, now = '';
    try { T.main = localStorage.getItem(KTK); T.lf = localStorage.getItem(LFK); } catch (e) {}
    function wide(on) { if (post) { post.classList.add('lb-wide'); post.classList.toggle('lb-lfw', !!on); } }
    function builtin() { box.innerHTML = nw ? kimitsuNewHTML(o) : kimitsuHTML(o); if (!box._m) { box._m = 1; mountKimitsu(box); } if (nw) wide(0); }
    function main(html) { var t = html && kimTplParse(html); if (!t || !t.data.use) return false;
      var h = document.createElement('div'); h.className = 'lb-kimt'; box.innerHTML = ''; box.appendChild(h); kimTplDraw(h, t, o); wide(0); return true; }
    function draw() {   // 고른 틀이 그대로면 다시 안 그려요 (액자를 새로 만들면 보던 쪽이 처음으로 돌아가서)
      var t = T.main && kimTplParse(T.main), k = t && t.data.use ? 'main:' + T.main : T.lf && T.lf.indexOf('id="lfRaw"') > -1 ? 'lf:' + T.lf : 'in';
      if (k === now) return; now = k;
      try { if (k.charAt(0) === 'm') main(T.main); else if (k.charAt(0) === 'l') lfDraw(box, raw, T.lf, wide); else builtin(); } catch (e) { now = 'in'; try { builtin(); } catch (e2) {} } }
    if (!nw) { try { builtin(); } catch (e) {} return; }
    draw();
    [['main', 'kimitsu/main.html', KTK], ['lf', 'kimitsu/lab-file.html', LFK]].forEach(function (q) {
      getText(ROOT + q[1] + '?t=' + Date.now()).then(function (html) { if (html === T[q[0]]) return; T[q[0]] = html; try { localStorage.setItem(q[2], html); } catch (e) {} draw(); }).catch(function () {}); });
  }

  /* 📕 새 디자인 책 = 액자(iframe) 안에 그려요 · 블로그 꾸밈이랑 안 섞이게
     PC: 책을 넓은 폭(1000px 이상)으로 그리고 글 폭·화면 높이에 맞게 줄여요 · 📱 폰(780px 이하): 화면 높이만큼 */
  function lfDraw(box, raw, tpl, wide) {
    var i = tpl.indexOf('<script type="text/plain" id="lfRaw">'), j = tpl.indexOf('</script>', i), RAW = i + 37;
    var txt = raw.replace(/\r/g, '').split('\n').filter(function (l) { return !/^\s*```/.test(l); }).join('\n').replace(/<\/script/gi, '<\\/script');
    box.innerHTML = ''; wide(1);
    var w = document.createElement('div'), f = document.createElement('iframe'); w.className = 'lb-lfw'; f.className = 'lb-lff'; f.title = '기밀 문서';
    f.srcdoc = tpl.slice(0, RAW) + '\n' + txt + '\n' + tpl.slice(j); w.appendChild(f); box.appendChild(w);
    var lastW = 0, lastH = 0, ro = null;
    function size() { var cw = w.clientWidth; if (!cw) return; var d = f.contentDocument, b = d && d.querySelector('.lf-book');
      if (cw <= 780) {   // 📱 폰: 화면 높이 (주소창이 들어갔다 나왔다 할 때마다 바뀌지 않게 = 폭이 바뀌거나 높이가 많이 바뀔 때만)
        var H = Math.max(480, innerHeight - 16); if (cw === lastW && Math.abs(H - lastH) < 120) return; lastW = cw; lastH = H;
        f.style.cssText = 'width:100%;height:' + H + 'px;transform:none'; w.style.height = H + 'px'; w.style.paddingLeft = '';
        return; }
      lastW = 0; var IW = Math.max(cw, 1000); f.style.cssText = 'width:' + IW + 'px;height:' + (lastH || 820) + 'px';
      var bh = b ? Math.ceil(d.querySelector('.lf-wrap').getBoundingClientRect().height) + 4 : 0; if (!bh) return; lastH = bh;
      var k = Math.min(cw / IW, Math.max(.55, (innerHeight - 24) / bh));
      f.style.cssText = 'width:' + IW + 'px;height:' + bh + 'px;transform:scale(' + k + ');transform-origin:0 0';
      w.style.height = Math.ceil(bh * k) + 'px'; w.style.paddingLeft = Math.max(0, (cw - IW * k) / 2) + 'px'; }
    f.addEventListener('load', function () { size(); setTimeout(size, 300); setTimeout(size, 1500);
      try { var d = f.contentDocument; if (window.ResizeObserver) { ro = new ResizeObserver(function () { size(); }); ro.observe(d.querySelector('.lf-book') || d.body); } } catch (e) {} });
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
  }


  /* ---------- 화면 ---------- */
  var tl = document.createElement('link'); tl.rel = 'stylesheet'; tl.href = 'https://cdn.jsdelivr.net/gh/MonadABXY/tangba-font@main/tangba.css'; document.head.appendChild(tl);
  var scr = document.createElement('div'); scr.id = 'labScreen';
  var ST = ss.get('lab.state') || { exp: { root: 1 }, open: [], sel: '' };   // 처음 들어오면 연구실만 펼치고 나머지는 다 접어 둬요
  var Y = []; for (var y = FROM[0]; y <= TO[0]; y++) Y.push(y);
    var save = function () { ss.set('lab.state', ST); };
  var data = cache || { obs: [], exp: [], pap: [], kim: [], dic: null }, loading = !cache;
  if (!data.kim) data.kim = [];

  function it(k, label, n, kids) {
    var ex = ST.exp[k], isOpen = ST.open.some(function (o) { return o.k === k; });
    return '<div class="lb-it' + (ST.sel === k ? ' sel' : '') + (n === 0 ? ' empty' : '') + '" data-k="' + k + '">' +
      (kids ? '<span class="lb-tg" data-tg="' + k + '">' + (ex ? '−' : '+') + '</span>' : '') +
      '<i class="lb-fo' + ((kids && ex) || isOpen ? ' open' : '') + '"></i><span>' + esc(label) + '</span>' + (n != null && !loading ? '<small>(' + n + ')</small>' : '') + '</div>';
  }
  function grp(k, label, inner) { return '<li>' + it(k, label, null, 1) + (ST.exp[k] ? '<ul>' + inner + '</ul>' : '') + '</li>'; }
  function monthCount(y, m) { return data.obs.filter(function (x) { return x.y === y && x.m === m; }).length; }
  function drawTree() {
    var years = Y.map(function (y) {
      var ms = ''; for (var m = (y === FROM[0] ? FROM[1] : 1); m <= (y === TO[0] ? TO[1] : 12); m++) ms += '<li>' + it('m' + y + '-' + m, m + '월', monthCount(y, m)) + '</li>';
      return grp('y' + y, y + '년', ms);
    }).join('');
    var nodate = data.obs.filter(function (x) { return !x.m; }).length;
    var obs = grp('obs', '관찰일지', years + (nodate ? '<li>' + it('m0', '날짜 없음', nodate) + '</li>' : ''));
    var body = grp('root', '연구실',
      grp('g1', '관찰 기록', obs + '<li>' + it('exp', '실험 보고서', data.exp.length) + '</li>') +
      grp('g2', '자료실', '<li>' + it('dic', '세이어 사전', data.dic ? data.dic.length : null) + '</li><li>' + it('pap', '학회 논문', data.pap.length) + '</li>') +
      '<li>' + it('kim', '기밀 문서', data.kim.length) + '</li>' +
      '<li>' + it('who', '연구원 소개') + '</li><li>' + it('q', '검색') + '</li>');
    scr.querySelector('.lb-tree').innerHTML = '<ul>' + body + '</ul>';
  }
  function row(x, n) { return '<div class="lb-row"><span class="n">' + (n || '') + '</span><a href="' + esc(x.href) + '">' + (x.lock ? '🔒 ' : '') + esc(x.t) + '</a>' + (x.m ? '<span class="d">' + ('0' + x.m).slice(-2) + '.' + ('0' + x.d).slice(-2) + ' (' + YK.charAt(new Date(x.y, x.m - 1, x.d).getDay()) + ')</span>' : '') + '</div>'; }
  var dicIdx = '';
  function cho(s) { var c = String(s).replace(/^[^\uAC00-\uD7A3]+/, '').charCodeAt(0) - 44032; if (c < 0 || c > 11171) return ''; return 'ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ'.charAt(Math.floor(c / 588)); }
  function body(k, o) {
    if (loading && k !== 'who' && k !== 'res') return '<p class="lb-none">불러오는 중… ⏳</p>';
    var none = '<p class="lb-none">아직 아무것도 없어요 (´・ω・｀)</p>';
    if (/^m/.test(k)) {
      var a = k === 'm0' ? data.obs.filter(function (x) { return !x.m; }) : (function () { var p = k.slice(1).split('-'); return data.obs.filter(function (x) { return x.y === +p[0] && x.m === +p[1]; }); })();
      return a.length ? a.slice().reverse().map(function (x) { return row(x, 'No.' + x.no); }).join('') : '<p class="lb-none">이 달은 아직 관찰 기록이 없어요 (´・ω・｀)</p>';
    }
    if (k === 'kim') return data.kim.length ? data.kim.map(function (x, i) { return row(x, '🔒' + (data.kim.length - i)); }).join('') : '<p class="lb-none">열람할 수 있는 문서가 없어요</p>';
    if (k === 'exp' || k === 'pap') return data[k].length ? data[k].map(function (x, i) { return row(x, (k === 'exp' ? 'No.' : '제') + (data[k].length - i) + (k === 'pap' ? '호' : '')); }).join('') : none;
    if (k === 'who') return '<div class="lb-who">' + L.who.map(function (r) { return '<b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span>'; }).join('') + '</div>';
    if (k === 'dic') {
      if (!data.dic) return '<p class="lb-none" id="dicLoad">관찰일지에서 사전 모으는 중… ⏳</p>';
      var ks = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split(''), has = {}; data.dic.forEach(function (x) { has[cho(x[0])] = 1; });
      var list = data.dic.filter(function (x) { return !dicIdx || cho(x[0]) === dicIdx; });
      return '<div class="sd"><div class="sd-hd"><span>세이어 사전</span><small>쿄헤이 편찬 · 제1판</small></div>' +
        '<div class="sd-idx"><span data-i="" class="' + (dicIdx ? '' : 'on') + '">전체</span>' + ks.map(function (c) { return '<span data-i="' + c + '" class="' + (dicIdx === c ? 'on' : has[c] ? '' : 'off') + '">' + c + '</span>'; }).join('') + '</div>' +
        (list.length ? list.map(function (x) { return '<div class="sd-ent"><a class="sd-hw" href="' + esc(x[2]) + '" title="이 말이 나온 관찰일지">「' + esc(x[0]) + '」</a><span class="sd-pos">세이어</span><div class="sd-ko">' + esc(x[1]) + '</div></div>'; }).join('') : '<p class="lb-none">아직 모인 말이 없어요</p>') +
        '<div class="sd-ft"><span>수록 ' + data.dic.length + '어</span><span>가나다순</span></div></div>';
    }
    if (k === 'res') {
      var q = o.q, hit = function (s) { return String(s).indexOf(q) > -1; }, out = [];
      data.obs.forEach(function (x) { if (hit(x.t)) out.push(row(x, '📔')); });
      data.exp.concat(data.pap).forEach(function (x) { if (hit(x.t)) out.push(row(x, '🧪')); });
      data.kim.forEach(function (x) { if (hit(x.t)) out.push(row(x, '🔒')); });
      (data.dic || []).forEach(function (x) { if (hit(x[0] + x[1])) out.push('<div class="lb-row"><span class="n">📖</span><a href="' + esc(x[2]) + '">「' + esc(x[0]) + '」</a></div>'); });
      return out.join('') || '<p class="lb-none">「' + esc(q) + '」 결과가 없어요 (´・ω・｀)</p>';
    }
    return '';
  }
  function title(k, o) {
    if (/^m\d/.test(k)) { var p = k.slice(1).split('-'); return '관찰일지 · ' + p[0] + '년 ' + p[1] + '월'; }
    return { m0: '관찰일지 · 날짜 없음', exp: '실험 보고서', pap: '학회 논문', kim: '기밀 문서', dic: '세이어 사전', who: '연구원 소개', res: '검색 결과 「' + (o && o.q) + '」' }[k] || k;
  }
  function drawWins() {
    var box = scr.querySelector('.lb-wins'), W = innerWidth;
    box.innerHTML = ST.open.map(function (o, i) {
      if (!o.pos) o.pos = [Math.min(240 + (i * 60) % 320, Math.max(8, W - 340)), 50 + (i * 50) % 240];
      var w = o.k === 'dic' ? 350 : o.k === 'who' ? 280 : 330;
      return '<div class="lb-win" data-w="' + i + '" style="left:' + o.pos[0] + 'px;top:' + o.pos[1] + 'px;width:' + w + 'px;z-index:' + (60 + i) + '"><div class="lb-t"><span>📁 ' + esc(title(o.k, o)) + '</span><span class="lb-x" data-x="' + i + '">×</span></div><div class="lb-c">' + body(o.k, o) + '</div></div>';
    }).join('');
    if (ST.open.some(function (o) { return o.k === 'dic' || o.k === 'res'; }) && !data.dic && !loading) needDic();
  }
  var dicBusy = false;
  function needDic() {
    if (dicBusy) return; dicBusy = true;
    loadDic(function (a, b) { var e = document.getElementById('dicLoad'); if (e) e.textContent = '관찰일지에서 사전 모으는 중… ' + a + ' / ' + b + ' ⏳'; })
      .then(function (d) { data.dic = d; dicBusy = false; drawTree(); drawWins(); });
  }
  function openWin(k, extra) {
    var i = -1; ST.open.forEach(function (o, j) { if (o.k === k) i = j; });
    if (i > -1 && !extra) { var o = ST.open.splice(i, 1)[0]; ST.open.push(o); }
    else { if (i > -1) ST.open.splice(i, 1); var n = { k: k }; for (var e in extra || {}) n[e] = extra[e]; ST.open.push(n); }
    save(); drawWins(); drawTree();
  }

  /* 글 하나 보기 */
  var postBox = null;
  if (isPost) {
    var bodyEl = document.querySelector('.la-post .la-body'), href = location.pathname, no = '';
    var label = NAME[postSub] || postSub || '연구실';
    postBox = '<div class="lb-post"><div class="lb-bar"><span>' + esc(label) + '<b id="lbNo"></b></span><a href="' + catURL() + '">× 닫기</a></div><div class="lb-body"></div></div>';
  }

  scr.innerHTML = postBox || ('<div class="lb-tree"></div><div class="lb-wins"></div>' +
    '<div class="lb-sbox"><input id="lbQ" placeholder="입력 후 Enter" autocomplete="off"><a id="lbQx">닫기</a></div>' +
    '<a class="lb-home" href="/">← 쿄냐통신으로</a>');
  document.body.appendChild(scr);
  document.body.classList.add('lab-mode');
  if (isPost) {
    if (bodyEl) scr.querySelector('.lb-body').appendChild(bodyEl);
    var rawJn = bodyEl && bodyEl.querySelector('pre.jn-raw');
    if (rawJn) drawJournal(rawJn, scr.querySelector('.lb-bar'));
    var rawEx = bodyEl && bodyEl.querySelector('pre.lab-exp'), exBox = rawEx && drawExp(rawEx);
    var rawPp = bodyEl && bodyEl.querySelector('pre.lab-pap'); if (rawPp) drawPap(rawPp);
    var rawKm = bodyEl && bodyEl.querySelector('pre.lab-kim'); if (rawKm) drawKim(rawKm);
    if (postSub === L.exp) lists().then(function (c) { var i = -1; c.exp.forEach(function (o, j) { if (decodeURIComponent(o.href).split('?')[0] === decodeURIComponent(location.pathname)) i = j; }); if (i < 0) return; var no = c.exp.length - i;
      document.getElementById('lbNo').textContent = ' · No.' + no;
      if (exBox && rawEx) { var p = exBox.querySelector('.sxr-hd p'), f = exBox.querySelector('.sxr-ft span:last-child'); if (p) p.textContent += ' · No.' + no; if (f) f.textContent = '— EXP-' + ('00' + no).slice(-3) + ' —'; } });
    if (postSub === L.obs) lists().then(function (c) { var x = c.obs.filter(function (o) { return decodeURIComponent(o.href).split('?')[0] === decodeURIComponent(location.pathname); })[0]; if (x) document.getElementById('lbNo').textContent = ' · No.' + x.no; });
    document.title = document.title.replace(RE, '');
  } else {
    // 하위 카테고리 주소로 들어오면 그 폴더 창을 열어 둬요
    var subK = { }; subK[L.exp] = 'exp'; subK[L.pap] = 'pap'; subK[L.dic] = 'dic'; subK[L.kim] = 'kim';
    if (listSub && subK[listSub] && !ST.open.some(function (o) { return o.k === subK[listSub]; })) ST.open.push({ k: subK[listSub] });
    drawTree(); drawWins();
    lists().then(function (c) { data.obs = c.obs; data.exp = c.exp; data.pap = c.pap; data.kim = c.kim || []; data.dic = c.dic; loading = false; drawTree(); drawWins(); });

    scr.addEventListener('click', function (e) {
      var tg = e.target.closest('[data-tg]'), t = e.target.closest('.lb-it'), x = e.target.closest('[data-x]'), di = e.target.closest('[data-i]');
      if (tg) { ST.exp[tg.dataset.tg] = !ST.exp[tg.dataset.tg]; save(); drawTree(); return; }
      if (t) {
        var k = t.dataset.k; ST.sel = k;
        if (t.querySelector('.lb-tg')) ST.exp[k] = !ST.exp[k];
        else if (k === 'q') { scr.classList.toggle('searching'); setTimeout(function () { document.getElementById('lbQ').focus(); }, 10); }
        else openWin(k);
        save(); drawTree(); return;
      }
      if (x) { ST.open.splice(+x.dataset.x, 1); save(); drawWins(); drawTree(); return; }
      if (di && !di.classList.contains('off')) { dicIdx = di.dataset.i; drawWins(); }
    });
    document.getElementById('lbQ').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && this.value.trim()) openWin('res', { q: this.value.trim() });
      if (e.key === 'Escape') document.getElementById('lbQx').click();
    });
    document.getElementById('lbQx').addEventListener('click', function () { scr.classList.remove('searching'); });
    // 창 끌기
    scr.addEventListener('pointerdown', function (e) {
      if (matchMedia('(max-width:640px)').matches) return;   // 폰에서는 창이 줄 서 있어서 안 끌어요
      var t = e.target.closest('.lb-t'); if (!t || e.target.closest('[data-x]')) return;
      var w = t.parentNode, o = ST.open[+w.dataset.w], sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop;
      scr.querySelectorAll('.lb-win').forEach(function (v) { v.style.zIndex = 60; }); w.style.zIndex = 90;
      function mv(ev) { var l = ev.clientX - sx, tp = ev.clientY - sy; w.style.left = l + 'px'; w.style.top = tp + 'px'; if (o) o.pos = [l, tp]; }
      function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); save(); }
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
  }
  scrollTo(0, 0);
  document.documentElement.classList.remove('lab-wait');
})();
