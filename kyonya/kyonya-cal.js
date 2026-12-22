/* =========================================================
   📅 カレンダー — kyonya-cal.js  (カレンダー 카테고리 목록 → 화면 전체 「디지털 캘린더」)
   · 스킨 HTML에서 불러도 되고, 없으면 kyonya.js 가 カレンダー 화면일 때 대신 불러요
   · MONTHLY = 한 장 (왼쪽 MEMO + 日~土) · WEEKLY = 양면 줄노트 + MEMO(🎲 해프닝) · 날짜 누르면 데일리 팝업
   · 읽어 오는 것
       기간 띠   : 시즌 (kyonya.js SEASON_DEF / CAL_SEASON) + 에피소드 (글 제목 「챕터명 01 : 소제목」)
       하루 띠   : 매년 같은 날 (kyonya-data.js CAL_DAYS)
       일정 글씨 : 시즌 하루짜리 + CAL_EV + カレンダー 에 올린 「주간 일정」 글
       구단 전달사항 · 🎲 해프닝 : 「주간 일정」 글의 📋 / 🎲 아래 줄
       로그      : 블로그 글 제목 맨 앞 {02/11} 날짜
   · ✏ kyonya-data.js 에서 바꿀 수 있는 것
       CAL_THEME : 달마다 색·배경   {0:{기본}, '2014-3':{…}}  (아래 THEME0 참고)
       CAL_MEMO  : 왼쪽 MEMO 칸     {'2014-2':['캠프 제1~4쿨', …]}
       CAL_BG    : 칸 배경 무늬     {'2014-02-14':'p-str'}  (p-dot p-bigdot p-str p-vstr p-chk p-pkdot p-sky p-cream)
       CAL_DECO  : 스티커           {'2014-2':[{img|t|w, x:%, y:%, s:크기, r:회전}]}  (작업대 다꾸 → 📋 코드 복사)
   ========================================================= */
(function () {
  if (window.KyCal) return;   // 두 번 불려도 한 번만 (12/21)
  window.KyCal = 1;
  var KY = window.KY || {};
  var CAT = KY.CAL_CAT || 'カレンダー';
  var path = decodeURIComponent(location.pathname);
  var EMBED = window.KC_EMBED;   // 작업대 「캘린더 다꾸」 안에 들어갈 때 (그 상자 id)
  if (!EMBED && path.indexOf('/category/' + CAT) < 0) { document.documentElement.classList.remove('cal-wait'); return; }
  /* 다꾸 데이터 = kyonya-data.js (CAL_DECO · CAL_BG · CAL_THEME · CAL_MEMO) + 작업대에서 저장한 kyonya-deco.js (CAL_DECO_SAVED · 이쪽이 우선) */
  function pick(a, b) { var o = {}, q; for (q in (a || {})) o[q] = a[q]; for (q in (b || {})) o[q] = b[q]; return o; }
  function SV() { return KY.CAL_DECO_SAVED || {}; }
  function DECO() { return pick(KY.CAL_DECO, SV().deco); }
  function CBG() { return pick(KY.CAL_BG, SV().bg); }
  function MEMO() { return pick(KY.CAL_MEMO, SV().memo); }
  function THEMES() { return pick(KY.CAL_THEME, SV().theme); }

  var F = KY.CAL_FROM || [2014, 2], T = KY.CAL_TO || [2014, 12];
  var YB = '日月火水木金土'.split('');
  var EN = ['', 'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  var DAYS_OF = function(mm,y0){ var y=+(mm[1]||y0), a=new Date(y,+mm[2]-1,+mm[3]), b=a; if(mm[6]){ b=new Date(+(mm[4]||y),+mm[5]-1,+mm[6]); if(!mm[4] && b<a) b.setFullYear(y+1); } var o=[]; for(var x=new Date(a); x<=b && o.length<400; x.setDate(x.getDate()+1)) o.push([x.getFullYear(),x.getMonth()+1,x.getDate()]); return o; };   // 제목 날짜 → 그 기간의 [년,월,일] 목록
  var RE = /^\s*[【{｛]\s*\*?\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[~\-–〜～]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2}))?\s*[】}｝]\s*/;
  var EPC = KY.CAL_EP_COLORS || ['#fdeef4', '#edf7e8', '#eaf3fb', '#f3eefa', '#fff8dc', '#fff0e6'];   // 🎞 에피소드 띠 색 (차례대로 돌아가며)
  /* 🎨 기본 테마 — 달마다 바꾸려면 kyonya-data.js 에 CAL_THEME:{'2014-3':{on:'#dff1d8', …}} (안 적은 칸은 기본 그대로) */
  var THEME0 = { bg: 'https://i.postimg.cc/L8D7TG8s/bglovecats.gif', bgc: '#f6f6f6', on: '#fce6f2', onb: '#fcd4ea', hov: '#fef4f9', wd: '#ededed', tx: '#444444', su: '#e0566f', tm: '#222222' };   // tx 날짜·글씨 · su 일요일 · tm 제목의 「2月」
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var EMO = /(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[⌀-⏿☀-➿⬀-⯿])(?:️|‍(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿]))*/g;
  var emo = function (t) { return esc(t).replace(EMO, '<i class="kc-e">$&</i>'); };
  var idx = function (y, m) { return y * 12 + m; };
  var K = KY.CAL_KEY || function (y, m, d) { return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; };
  var DAY = KY.CAL_DAY || function () { return []; };
  var NOTE = function (y, m, d) { return KY.CAL_NOTE ? KY.CAL_NOTE(y, m, d) : []; };
  var HAP = function (y, m, d) { return KY.CAL_HAP ? KY.CAL_HAP(y, m, d) : []; };
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var LUF; try { LUF = new Intl.DateTimeFormat('ko-KR-u-ca-chinese', { month: 'numeric', day: 'numeric' }); } catch (e) {}
  function lunar(x) { if (!LUF) return ''; try { var m = '', d = ''; LUF.formatToParts(x).forEach(function (q) { if (q.type === 'month') m = q.value.replace(/\D/g, ''); if (q.type === 'day') d = q.value; }); return m && d ? m + '.' + d : ''; } catch (e) { return ''; } }

  /* ---------- 상태 ---------- */
  var S = KY.STORY || new Date(F[0], F[1] - 1, 1);
  var cur = [S.getFullYear(), S.getMonth() + 1], view = 'm', ptab = 'd', sel = null, loading = true, touched = false;
  if (idx(cur[0], cur[1]) < idx(F[0], F[1]) || idx(cur[0], cur[1]) > idx(T[0], T[1])) cur = F.slice();
  var wk = sun(new Date(S.getFullYear(), S.getMonth(), S.getDate()));
  var POSTS = {}, EPS = [], CH = {};
  function sun(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
  function isT(y, m, d) { var s = KY.STORY; return s && s.getFullYear() === y && s.getMonth() + 1 === m && s.getDate() === d; }
  function inRange(y, m) { return idx(y, m) >= idx(F[0], F[1]) && idx(y, m) <= idx(T[0], T[1]); }

  /* 기간 띠 = 에피소드만 (시즌은 띠 대신 왼쪽 MEMO 칸 맨 위에 적혀요 · 시즌도 띠로 보고 싶으면 kyonya-data.js CAL_SEASON_BAR:true) */
  function bars() {
    var out = [];
    if (KY.CAL_SEASON_BAR) (KY.SEASON_DEF || []).forEach(function (x) { if (x.from) out.push({ from: x.from, to: x.to, t: x.t, c: x.c || '#fce6f2' }); });
    EPS.forEach(function (x) { out.push({ from: x.from, to: x.to, t: '🎞 ' + x.t, c: x.c }); });
    var ends = [];   // 겹치지 않는 띠는 같은 줄에 (띠가 바뀌어도 아래로 안 내려가게)
    out.sort(function (a, b) { return a.from < b.from ? -1 : 1; }).forEach(function (b) {
      for (var l = 0; l < ends.length; l++) if (ends[l] < b.from) break;
      b.lane = l; ends[l] = b.to; });
    return out;
  }
  var BARS = [];
  function barsOn(k) { var o = []; BARS.forEach(function (b) { if (k >= b.from && k <= b.to) o[b.lane] = b; }); return o; }   // 줄 번호 → 띠
  /* 그날 = [하루 띠(매년 같은 날), 일정 글씨들] */
  function dayOf(y, m, d) {
    var all = DAY(y, m, d).slice(), fix = (KY.CAL_DAYS || {})[m + '-' + d], an = null;
    if (fix && all.length) an = all.shift()[0];
    return { an: an, ev: all };
  }
  function anCls(t) { return /🎂|💝|💌|🍫|🍬|❤|💗|🎁/.test(t) ? 'pk' : /🌸|🍀|🌱|🐱/.test(t) ? 'gr' : /❄|☃|🎄/.test(t) ? 'bl' : 'br'; }

  /* ---------- 화면 틀 ---------- */
  var scr = document.createElement('div'); scr.id = 'calScreen';
  scr.innerHTML = '<div class="kc-app" id="kcApp"><div class="kc-top">' +
    '<span class="nv"><a id="kcPrev">‹</a></span><h1 id="kcTtl"></h1><span class="nv"><a id="kcNext">›</a></span>' +
    '<div class="kc-vt" id="kcVt"><a data-v="m" class="on">MONTHLY</a><a data-v="w">WEEKLY</a></div>' +
    '<a class="kc-back" href="/">↩ 쿄냐통신</a></div>' +
    '<div class="kc-spread" id="kcSp"><span class="kc-load" id="kcLoad">글 모으는 중…</span><div class="kc-pg kc-L" id="kcL"></div><div class="kc-pg kc-R" id="kcR"></div><div class="kc-layer" id="kcLayer"></div></div>' +
    '<div class="kc-idx" id="kcIdx"></div></div>';
  var pop = document.createElement('div'); pop.className = 'kc-pop'; pop.id = 'kcPop';
  if (EMBED) { document.getElementById(EMBED).appendChild(scr); document.body.appendChild(pop); }
  else { document.body.appendChild(scr); document.body.appendChild(pop); document.body.classList.add('cal-mode'); }
  var $ = function (i) { return document.getElementById(i); };

  /* ---------- 먼슬리 ---------- */
  function cell(x, m, slots) {
    var y = x.getFullYear(), mm = x.getMonth() + 1, dd = x.getDate(), k = K(y, mm, dd), o = mm !== m, dw = x.getDay(), h = '';
    if (!o) {
      var bs = barsOn(k);
      slots.forEach(function (i, n) {
        var b = bs[i];
        if (!b) { if (slots.slice(n + 1).some(function (j) { return bs[j]; })) h += '<span class="kc-bar sp"></span>'; return; }
        h += '<span class="kc-bar' + (b.from === k || dw === 0 ? '' : ' mid') + '" style="background:' + b.c + '">' + emo(b.t) + '</span>';
      });
      var dy = dayOf(y, mm, dd);
      if (dy.an) h += '<span class="kc-bar ' + anCls(dy.an) + '">' + emo(dy.an) + '</span>';
      dy.ev.forEach(function (e) { h += '<span class="ev">' + emo(e[0]) + '</span>'; });
      if (POSTS[k]) h += '<span class="lg">📝' + POSTS[k].length + '</span>';
    }
    var bg = CBG()[k];
    return '<div class="kc-c' + (o ? ' o' : '') + (dw === 0 ? ' su' : '') + (!o && isT(y, mm, dd) ? ' td' : '') + (!o && bg ? ' ' + esc(bg) : '') + '" data-k="' + y + '-' + mm + '-' + dd + '">' +
      '<div class="kc-hd"><span class="d">' + dd + '</span><span class="lu">' + lunar(x) + '</span></div>' + h + '</div>';
  }
  function monthHTML() {
    var y = cur[0], m = cur[1], first = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate(), rows = Math.ceil((first + last) / 7);
    var LC = 'grid-template-columns:.8fr repeat(7,1fr)', memo = (MEMO()[y + '-' + m] || []).slice();
    var mk = K(y, m, 1), me = K(y, m, last);   // 이 달에 걸친 시즌 → MEMO 칸 맨 위
    (KY.SEASON_DEF || []).forEach(function (x) { if (x.from && x.from <= me && x.to >= mk) memo.unshift(x.t + ' ' + (+x.from.slice(5, 7)) + '/' + (+x.from.slice(8)) + '~' + (+x.to.slice(5, 7)) + '/' + (+x.to.slice(8))); });
    var h = '<div class="kc-wd" style="' + LC + '"><div class="mm">MEMO</div>';
    YB.forEach(function (w, i) { h += '<div' + (i === 0 ? ' class="su"' : '') + '>' + w + '</div>'; });
    h += '</div><div class="kc-mg" style="' + LC + '"><div class="kc-mcol" style="grid-row:span ' + rows + '"><b>' + m + '月 MEMO</b>' + memo.map(function (t) { return '<div>' + emo(t) + '</div>'; }).join('') + '</div>';
    for (var r = 0; r < rows; r++) {
      var sl = [];   // 이 주에 걸친 띠만 위에서부터 (빈 줄 없이)
      for (var c = 0; c < 7; c++) { var z = new Date(y, m - 1, 1 - first + r * 7 + c); if (z.getMonth() + 1 !== m) continue;
        barsOn(K(z.getFullYear(), z.getMonth() + 1, z.getDate())).forEach(function (b, i) { if (b && sl.indexOf(i) < 0) sl.push(i); }); }
      sl.sort(function (a, b) { return a - b; });
      for (c = 0; c < 7; c++) h += cell(new Date(y, m - 1, 1 - first + r * 7 + c), m, sl);
    }
    return h + '</div>';
  }
  /* ---------- 위클리 ---------- */
  function weekHTML() {
    var e = new Date(wk), L = '', R = '', hp = []; e.setDate(e.getDate() + 6);
    L = '<div class="kc-wh"><b>' + (wk.getMonth() + 1) + '/' + wk.getDate() + '</b> ~ ' + (e.getMonth() + 1) + '/' + e.getDate() + '</div><div class="kc-wl">';
    R = '<div class="kc-wh"><b>WEEKLY</b> ' + wk.getFullYear() + '</div><div class="kc-wl">';
    for (var i = 0; i < 7; i++) {
      var x = new Date(wk); x.setDate(x.getDate() + i);
      var y = x.getFullYear(), m = x.getMonth() + 1, d = x.getDate(), k = K(y, m, d), c = '', dy = dayOf(y, m, d);
      barsOn(k).forEach(function (b) { if (b && b.from === k) c += '<span class="kc-bar" style="background:' + b.c + '">' + emo(b.t) + '</span>'; });
      if (dy.an) c += '<span class="kc-bar ' + anCls(dy.an) + '">' + emo(dy.an) + '</span>';
      dy.ev.forEach(function (v) { c += '<div>' + emo(v[0]) + (v[1] ? ' <span style="color:#aaa">· ' + esc(v[1]) + '</span>' : '') + '</div>'; });
      NOTE(y, m, d).forEach(function (t) { c += '<div class="nt">' + emo(t) + '</div>'; });
      if (POSTS[k]) c += '<div class="lg">📝 로그 ' + POSTS[k].length + '개</div>';
      HAP(y, m, d).forEach(function (t) { hp.push(m + '/' + d + ' · ' + t); });
      var row = '<div class="kc-r' + (i === 0 ? ' su' : '') + (isT(y, m, d) ? ' td' : '') + '" data-k="' + y + '-' + m + '-' + d + '"><div class="dl"><big>' + d + '</big>' + YB[i] + ' · ' + lunar(x) + '</div><div class="ct">' + c + '</div></div>';
      if (i < 4) L += row; else R += row;
    }
    R += '<div class="kc-r hp"><div class="dl"><big style="font-size:15px;color:var(--pkd)">MEMO</big>🎲</div><div class="ct">' + hp.map(function (t) { return '<div>' + emo(t) + '</div>'; }).join('') + '</div></div>';
    return [L + '</div>', R + '</div>'];
  }

  /* ---------- 그리기 ---------- */
  function theme(y, m) {
    var t = {}, TH = THEMES(), a = TH[0] || TH['0'] || {}, b = TH[y + '-' + m] || TH[m] || {};
    [THEME0, a, b].forEach(function (o) { for (var q in o) t[q] = o[q]; });
    var st = scr.style; st.setProperty('--t-on', t.on); st.setProperty('--t-onb', t.onb); st.setProperty('--t-hov', t.hov); st.setProperty('--t-wd', t.wd);
    st.setProperty('--t-tx', t.tx); st.setProperty('--t-su', t.su); st.setProperty('--t-tm', t.tm);
    pop.style.setProperty('--t-hov', t.hov);
    var bs = EMBED ? scr.style : document.body.style; bs.setProperty('background-color', t.bgc || '#f6f6f6', 'important'); bs.setProperty('background-image', t.bg ? 'url("' + t.bg + '")' : 'none', 'important');
  }
  function stickers() {
    var D = DECO()[view === 'm' ? cur[0] + '-' + cur[1] : 'w-' + K(wk.getFullYear(), wk.getMonth() + 1, wk.getDate())] || [];
    var R0 = 'https://cdn.jsdelivr.net/gh/miruxoz/workshop@main/stickers/';
    $('kcLayer').innerHTML = D.map(function (s, i) {
      var img = s.img && s.img.indexOf('@/') === 0 ? R0 + s.img.slice(2) : s.img;
      var sty = 'left:' + s.x + '%;top:' + s.y + '%;transform:rotate(' + (s.r || 0) + 'deg);' + (s.c ? 'color:' + s.c + ';' : '') + (s.z ? 'z-index:' + s.z + ';' : '');
      return img ? '<div class="kc-stk" data-i="' + i + '" style="' + sty + 'width:' + (s.s || 60) + 'px"><img src="' + esc(img) + '" alt=""></div>'
        : s.t ? '<div class="kc-stk" data-i="' + i + '" style="' + sty + '"><span class="em" style="font-size:' + (s.s || 30) + 'px">' + esc(s.t) + '</span></div>'
        : '<div class="kc-stk w" data-i="' + i + '" style="' + sty + 'font-size:' + (s.s || 13) + 'px">' + esc(s.w || '') + '</div>';
    }).join('');
  }
  function draw() {
    var sp = $('kcSp'), y = view === 'm' ? cur[0] : wk.getFullYear(), m = view === 'm' ? cur[1] : wk.getMonth() + 1;
    if (view === 'm') { $('kcL').innerHTML = monthHTML(); $('kcR').innerHTML = ''; }
    else { var w = weekHTML(); $('kcL').innerHTML = w[0]; $('kcR').innerHTML = w[1]; }
    sp.classList.toggle('wk', view === 'w');
    $('kcTtl').innerHTML = '<span class="ty">' + y + '年</span><span class="tm">' + m + '月</span>' +
      (view === 'w' ? ' <span class="tw">第' + Math.ceil((wk.getDate() + new Date(wk.getFullYear(), wk.getMonth(), 1).getDay()) / 7) + '週</span>' : '');
    var t = '';
    for (var n = idx(F[0], F[1]); n <= idx(T[0], T[1]); n++) { var yy = Math.floor((n - 1) / 12), mm = (n - 1) % 12 + 1;
      t += '<a data-tab="' + yy + '-' + mm + '" class="' + (view === 'm' && yy === cur[0] && mm === cur[1] ? 'on' : '') + '">' + mm + '月</a>'; }
    $('kcIdx').innerHTML = t; $('kcIdx').style.top = (sp.offsetTop + 12) + 'px';
    [].forEach.call($('kcVt').querySelectorAll('a'), function (a) { a.classList.toggle('on', a.dataset.v === view); });
    $('kcPrev').classList.toggle('off', view === 'm' && idx(cur[0], cur[1]) <= idx(F[0], F[1]));
    $('kcNext').classList.toggle('off', view === 'm' && idx(cur[0], cur[1]) >= idx(T[0], T[1]));
    theme(y, m); stickers();
    if (window.KC && window.KC.after) window.KC.after();   // 작업대 다꾸용
  }
  function go(dir, change) {   // 달·주 바꿀 때 부드럽게
    var sp = $('kcSp'); change(); touched = true;
    sp.style.transition = 'none'; sp.style.opacity = '0'; sp.style.transform = 'translateX(' + (dir >= 0 ? 14 : -14) + 'px)';
    draw(); sp.getBoundingClientRect();
    sp.style.transition = 'opacity .35s ease, transform .35s ease'; sp.style.opacity = '1'; sp.style.transform = 'none';
  }

  /* ---------- 데일리 팝업 ---------- */
  function openPop() {
    var y = sel[0], m = sel[1], d = sel[2], x = new Date(y, m - 1, d), k = K(y, m, d), lg = POSTS[k] || [], dy = dayOf(y, m, d), nt = NOTE(y, m, d), hp = HAP(y, m, d);
    var h = '<div class="tt"><span>📁 일정정보 ｜ ' + m + '月 ' + d + '日 (' + YB[x.getDay()] + ')</span><i data-x>✕</i></div>' +
      '<div class="tb"><a data-t="d" class="' + (ptab === 'd' ? 'on' : '') + '">오늘</a><a data-t="l" class="' + (ptab === 'l' ? 'on' : '') + '">로그</a><a data-t="n" class="' + (ptab === 'n' ? 'on' : '') + '">메모</a></div><div class="bd">';
    var link = function (p) { return '<a href="' + esc(p.href) + '">' + esc(p.t) + '</a>'; };
    if (ptab === 'd') {
      var bb = ''; barsOn(k).forEach(function (b) { if (b) bb += '<span class="kc-bar" style="background:' + b.c + '">' + emo(b.t) + '</span>'; });
      if (dy.an) bb += '<span class="kc-bar ' + anCls(dy.an) + '">' + emo(dy.an) + '</span>';
      var ev = dy.ev.map(function (v) { return emo(v[0]) + (v[1] ? '<small>' + esc(v[1]) + '</small>' : ''); }).join('<br>');
      var sb = KY.CAL_BAND ? KY.CAL_BAND(y, m, d) : null;
      h += '<span class="lb">시즌</span><div class="it">' + (sb ? emo(sb.t) : '<span class="emp">-</span>') + '<small>旧 ' + lunar(x) + '</small></div>';
      h += '<span class="lb">일정</span><div class="it">' + (bb + (bb && ev ? '<br>' : '') + ev || '<span class="emp">없음</span>') + '</div>';
      if (nt.length) h += '<span class="lb">구단 전달사항</span><div class="it">' + nt.map(emo).join('<br>') + '</div>';
      h += '<span class="lb">이 날 로그</span><div class="it">' + (lg.length ? lg.slice(0, 3).map(link).join('<br>') : '<span class="emp">' + (loading ? '모으는 중…' : '아직 없어요') + '</span>') +
        (lg.length > 3 ? '<br><a data-t="l" style="color:var(--pkd);text-decoration:none">전체보기 (' + lg.length + ') ›</a>' : '') + '</div>';
    } else if (ptab === 'l') h += '<span class="lb">이 날 로그 · ' + lg.length + '개</span><div class="it">' + (lg.map(link).join('<br>') || '<span class="emp">아직 없어요</span>') + '</div>';
    else h += '<span class="lb">🎲 해프닝 추천</span><div class="it">' + (hp.map(emo).join('<br>') || '<span class="emp">없어요</span>') + '</div>';
    h += '</div><div class="pf"><a data-mv="-1">◀ 전날</a><span class="clk">' + y + '.' + (m < 10 ? '0' : '') + m + '.' + (d < 10 ? '0' : '') + d + '</span><a data-mv="1">다음날 ▶</a></div>';
    pop.innerHTML = h; pop.classList.add('on');
  }
  pop.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-x')) { pop.classList.remove('on'); return; }
    var t = e.target.closest('[data-t]'); if (t) { e.preventDefault(); ptab = t.dataset.t; openPop(); return; }
    var mv = e.target.closest('[data-mv]'); if (mv) { var x = new Date(sel[0], sel[1] - 1, sel[2] + (+mv.dataset.mv)); sel = [x.getFullYear(), x.getMonth() + 1, x.getDate()]; openPop(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pop.classList.remove('on'); });

  /* ---------- 누르기 ---------- */
  scr.addEventListener('click', function (e) {
    var c = e.target.closest('.kc-c,.kc-r');
    if (c && c.dataset.k && !c.classList.contains('o') && window.KC.onCell) { window.KC.onCell(c.dataset.k, c); return; }   // 작업대 다꾸 중
    if (c && c.dataset.k && !c.classList.contains('o')) { var p = c.dataset.k.split('-'); sel = [+p[0], +p[1], +p[2]]; ptab = 'd'; openPop(); return; }
    var a = e.target.closest('[data-tab],[data-v],#kcPrev,#kcNext'); if (!a) return; e.preventDefault();
    if (a.dataset.tab) { var q = a.dataset.tab.split('-'), nm = [+q[0], +q[1]], d = idx(nm[0], nm[1]) - idx(cur[0], cur[1]);
      if (view === 'm' && !d) return; go(d >= 0 ? 1 : -1, function () { view = 'm'; cur = nm; }); return; }
    if (a.dataset.v) { if (a.dataset.v === view) return; var v = a.dataset.v;
      go(v === 'w' ? 1 : -1, function () { view = v; if (v === 'w') { var s = KY.STORY; wk = s && s.getFullYear() === cur[0] && s.getMonth() + 1 === cur[1] ? sun(s) : sun(new Date(cur[0], cur[1] - 1, 1)); }
        else { var mid = new Date(wk); mid.setDate(mid.getDate() + 3); if (inRange(mid.getFullYear(), mid.getMonth() + 1)) cur = [mid.getFullYear(), mid.getMonth() + 1]; } }); return; }
    var n = a.id === 'kcNext' ? 1 : -1;
    if (view === 'm') { var t = idx(cur[0], cur[1]) + n; if (t < idx(F[0], F[1]) || t > idx(T[0], T[1])) return; go(n, function () { cur = [Math.floor((t - 1) / 12), (t - 1) % 12 + 1]; }); }
    else go(n, function () { wk = new Date(wk); wk.setDate(wk.getDate() + 7 * n); });
  });
  window.addEventListener('resize', function () { $('kcIdx').style.top = ($('kcSp').offsetTop + 12) + 'px'; });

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
      // {01/01-01/05} 처럼 기간이면 그 사이 모든 날에 로그가 들어가요
      var ds = DAYS_OF(m, F[0]).map(function (q) { return K(q[0], q[1], q[2]); }), k = ds[0], k2 = ds[ds.length - 1], title = p.t.replace(RE, '');
      ds.forEach(function (kk) { (POSTS[kk] = POSTS[kk] || []).push({ href: p.href, t: title }); });
      var c = title.match(/^\s*(.+?)\s+0*(\d{1,3})\s*[:：]/);   // 「챕터명 07 : 소제목」 → 같은 챕터명끼리 처음~끝 날까지 띠
      if (c) { var x = chap[c[1]] = chap[c[1]] || { t: c[1], from: k, to: k2, one: null };
        if (k < x.from) x.from = k; if (k2 > x.to) x.to = k2; if (+c[2] === 1) x.one = k; }
    });
    for (var k in POSTS) POSTS[k].reverse();   // 같은 날은 먼저 올린 글이 위로
    EPS = Object.keys(chap).map(function (n) { var x = chap[n]; if (x.one && x.one < x.from) x.from = x.one; return x; })
      .sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    EPS.forEach(function (x, i) { x.c = EPC[i % EPC.length]; CH[x.from] = x.t; });
    BARS = bars();
    if (KY.STORY_FROM) KY.STORY_FROM(list.map(function (p) { return p.t; }));
  }

  /* 작업대에서 쓰는 손잡이 */
  window.KC = { draw: draw, el: scr, sp: function () { return $('kcSp'); }, cur: function () { return cur.slice(); }, onCell: null,
    go: function (y, m) { view = 'm'; cur = [y, m]; draw(); } };

  /* ---------- 시작 ---------- */
  BARS = bars();
  draw();
  if (!EMBED) scrollTo(0, 0);
  document.documentElement.classList.remove('cal-wait');
  var done = 0, fin = function () {
    if (++done < 2) return; loading = false; var l = $('kcLoad'); if (l) l.remove();
    var s = KY.STORY; if (s && !touched && inRange(s.getFullYear(), s.getMonth() + 1)) { cur = [s.getFullYear(), s.getMonth() + 1]; wk = sun(s); }   // 작품 속 오늘이 정해졌으면 그 달로
    draw();
  };
  if (KY.CAL_SCHED) KY.CAL_SCHED(function () { draw(); fin(); }); else fin();
  (EMBED ? Promise.resolve(KY.KC_POSTS || []) : window.KY_PREVIEW && KY.DEMO_RSS ? Promise.resolve(KY.DEMO_RSS.map(function (x) { return { href: '#', t: x.title }; })) : fetchAll())
    .then(function (L) { usePosts(L); fin(); });
})();
