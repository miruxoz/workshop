/* =========================================================
   🎀 캘린더 다꾸 (cal-deco.html)
   · 가운데 미리보기 = 블로그 kyonya-cal.js 그대로 (작업대 모드)
   · 꾸민 것 → KY.CAL_DECO_SAVED = { deco:{'2014-2':[스티커…]}, bg:{'2014-02-14':'p-str'}, theme:{'2014-2':{…}}, memo:{'2014-2':[…]}, at }
   · 💾 깃허브에 저장 = kyonya/kyonya-deco.js 를 통째로 새로 씀 (토큰은 보관함 연결 때 넣은 것 · 이 브라우저에만)
   · 저장 전에도 이 브라우저에 임시 저장돼요 (caldeco.draft)
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const R0 = 'https://cdn.jsdelivr.net/gh/miruxoz/workshop@main/stickers/';
  const PATH = 'kyonya/kyonya-deco.js';
  const blank = () => ({ deco: {}, bg: {}, theme: {}, memo: {}, at: 0 });
  const z = n => (n < 10 ? '0' : '') + n;

  /* ---------- 데이터 (파일 + 임시 저장) ---------- */
  const file = KY.CAL_DECO_SAVED || blank();
  const draft = store.json('caldeco.draft', null);
  let D = draft && draft.at > (file.at || 0) ? draft : JSON.parse(JSON.stringify(file));
  ['deco', 'bg', 'theme', 'memo'].forEach(k => { D[k] = D[k] || {}; });
  KY.CAL_DECO_SAVED = D;
  let dirty = !!(draft && draft.at > (file.at || 0));
  function status(t) { const el = $('cdSt'); el.textContent = t || (dirty ? '● 저장 안 한 변경 있음 (이 브라우저엔 임시 저장됨)' : '✓ 깃허브랑 같아요'); el.classList.toggle('dirty', dirty); }
  function touch() { D.at = Date.now(); dirty = true; store.setJson('caldeco.draft', D); status(); }

  const mk = () => { const c = KC.cur(); return c[0] + '-' + c[1]; };
  const list = () => (D.deco[mk()] = D.deco[mk()] || []);
  let tab = 's', pick = null, pat = 'p-dot';

  /* ---------- 그리기 (캘린더 다시 그린 뒤 선택 표시) ---------- */
  let lastK = '';
  // 캘린더를 다시 그릴 때마다: 달이 바뀌었으면 선택 풀고 테마·메모 칸도 그 달로 · 고른 스티커 표시
  KC.after = () => {
    const k = mk(); if (k !== lastK) { lastK = k; pick = null; drawTheme(); drawMemo(); }
    if (pick != null) { const el = document.querySelector(`#kcHost .kc-stk[data-i="${pick}"]`); if (el) el.classList.add('sel'); else pick = null; }
    ctl(); const c = KC.cur(); $('cdInfo').textContent = `${c[0]}年 ${c[1]}月 꾸미는 중`;
  };
  const redraw = () => KC.draw();

  /* ---------- 탭 ---------- */
  $('cdTabs').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; tab = b.dataset.p;
    [...$('cdTabs').children].forEach(x => x.classList.toggle('on', x === b));
    ['s', 'b', 't', 'm'].forEach(p => { $('cd' + p.toUpperCase()).hidden = p !== tab; });
    document.body.classList.toggle('bgmode', tab === 'b'); pick = null; redraw(); };

  /* ---------- 🎀 스티커 서랍 ---------- */
  const EMO = '🎀 💖 💗 ⭐ ✨ 🌸 🍓 🍰 🧁 🍫 🍬 🐰 🐱 🐻 🐶 ⚾ 🏆 🎵 ☕ 🍎 🌙 ☁️ 💌 🫧 🎂 🌺 🐬'.split(' ').map(t => ({ t }));
  const WORDS = ['Pretty♡', 'LOVE', 'D-day', '중요!!', '승리!!', '♪ ♪ ♪', '쿄헤이 ♡', '캠프 끝~', 'HAPPY'].map(w => ({ w }));
  let TRAY = {};
  function buildTray() {
    TRAY = {};
    const repo = store.json('lab.repo.stickers', []) || [];
    if (repo.length) TRAY['📦 stickers 폴더'] = repo.map(f => ({ img: f.url, name: f.name }));
    const lab = (store.json('lab.stickers', []) || []).filter(x => x.url);
    const tags = {};
    lab.forEach(x => { const t = '🎨 ' + (x.tag || '실험실'); (tags[t] = tags[t] || []).push({ img: x.url, name: x.name || '' }); });
    Object.assign(TRAY, tags);
    TRAY['💖 이모지'] = EMO; TRAY['✏ 글씨'] = WORDS;
  }
  let tray = '';
  function drawTray() {
    const keys = Object.keys(TRAY); if (!keys.includes(tray)) tray = keys[0];
    $('cdStkTabs').innerHTML = keys.map(k => `<button data-k="${esc(k)}" class="${k === tray ? 'on' : ''}">${esc(k)} <small>${TRAY[k].length}</small></button>`).join('');
    $('cdStk').innerHTML = TRAY[tray].map((s, i) => s.img ? `<div class="cd-it" data-i="${i}" title="${esc(s.name || '')}"><img src="${esc(s.img)}" alt=""></div>`
      : s.t ? `<div class="cd-it t" data-i="${i}">${esc(s.t)}</div>` : `<div class="cd-it w" data-i="${i}">${esc(s.w)}</div>`).join('') || '<div class="cd-hint">비어 있어요</div>';
  }
  $('cdStkTabs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { tray = b.dataset.k; drawTray(); } };
  // 저장소 stickers 폴더 새로 읽기 (실험실이랑 같은 목록을 같이 써요)
  (async () => { try { if (typeof Repo !== 'undefined' && Repo.info()) {
    const fs = (await Repo.list('stickers')).filter(f => /\.(png|jpe?g|gif|webp|svg)$/i.test(f.name)).map(f => ({ name: f.name, url: f.download_url || f.url }));
    store.setJson('lab.repo.stickers', fs); buildTray(); drawTray(); } } catch (e) {} })();

  /* ---------- 끌어서 붙이기 · 옮기기 ---------- */
  const pct = (x, y) => { const b = KC.sp().getBoundingClientRect(); return [(x - b.left) / b.width * 100, (y - b.top) / b.height * 100]; };
  const short = u => u && u.indexOf(R0) === 0 ? '@/' + u.slice(R0.length) : u;
  let drag = null;
  $('cdStk').addEventListener('pointerdown', e => {
    const it = e.target.closest('[data-i]'); if (!it) return; e.preventDefault();
    const src = TRAY[tray][+it.dataset.i], s = { r: Math.round(Math.random() * 20 - 10) };
    if (src.img) { s.img = short(src.img); s.s = 70; } else if (src.t) { s.t = src.t; s.s = 34; } else { s.w = src.w; s.s = 14; s.c = '#d3668f'; }
    const p = pct(e.clientX, e.clientY); s.x = +p[0].toFixed(1); s.y = +p[1].toFixed(1);
    list().push(s); pick = list().length - 1; drag = { i: pick, dx: 0, dy: 0, fresh: true }; touch(); redraw();
  });
  $('kcHost').addEventListener('pointerdown', e => {
    if (tab !== 's') return; const el = e.target.closest('.kc-stk'); if (!el) return; e.preventDefault();
    const i = +el.dataset.i, s = list()[i], p = pct(e.clientX, e.clientY); pick = i; drag = { i, dx: p[0] - s.x, dy: p[1] - s.y }; redraw();
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return; const s = list()[drag.i], p = pct(e.clientX, e.clientY);
    s.x = +(p[0] - drag.dx).toFixed(1); s.y = +(p[1] - drag.dy).toFixed(1);
    const el = document.querySelector(`#kcHost .kc-stk[data-i="${drag.i}"]`); if (el) { el.style.left = s.x + '%'; el.style.top = s.y + '%'; }
  });
  document.addEventListener('pointerup', e => {
    if (!drag) return; const b = KC.sp().getBoundingClientRect();
    if (e.clientY > b.bottom + 30 || e.clientY < b.top - 80 || e.clientX < b.left - 60 || e.clientX > b.right + 80) { list().splice(drag.i, 1); pick = null; toast('🗑 떼었어요'); }
    drag = null; touch(); redraw();
  });
  // 빈 곳 누르면 선택 풀기
  document.addEventListener('pointerdown', e => { if (pick != null && !e.target.closest('.kc-stk,#cdCtl,#cdStk')) { pick = null; redraw(); } });

  /* ---------- 선택한 스티커 조절 ---------- */
  function ctl() {
    const s = pick != null ? list()[pick] : null; $('cdCtl').hidden = !s; if (!s) return;
    $('cdSz').value = s.s; $('cdRot').value = s.r || 0;
    $('cdColW').style.display = s.w ? '' : 'none'; if (s.w) $('cdCol').value = s.c || '#d3668f';
  }
  const upd = f => { if (pick == null) return; f(list()[pick]); touch(); redraw(); };
  $('cdSz').oninput = e => upd(s => { s.s = +e.target.value; });
  $('cdRot').oninput = e => upd(s => { s.r = +e.target.value; });
  $('cdCol').oninput = e => upd(s => { s.c = e.target.value; });
  $('cdFront').onclick = () => { if (pick == null) return; const a = list(); a.push(a.splice(pick, 1)[0]); pick = a.length - 1; touch(); redraw(); };
  $('cdBack').onclick = () => { if (pick == null) return; const a = list(); a.unshift(a.splice(pick, 1)[0]); pick = 0; touch(); redraw(); };
  $('cdDel').onclick = () => { if (pick == null) return; list().splice(pick, 1); pick = null; touch(); redraw(); };

  /* ---------- 🟫 칸 배경 ---------- */
  const PATS = [['', '없음'], ['p-dot', ''], ['p-bigdot', ''], ['p-str', ''], ['p-vstr', ''], ['p-chk', ''], ['p-pkdot', ''], ['p-sky', ''], ['p-cream', '']];
  function drawPats() { $('cdPats').innerHTML = PATS.map(([p, l]) => `<div class="cd-pat ${p} ${p === pat ? 'on' : ''}" data-p="${p}">${l}</div>`).join(''); }
  $('cdPats').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { pat = b.dataset.p; drawPats(); } };
  KC.onCell = k => {
    if (tab !== 'b') return;   // 배경 탭일 때만
    const p = k.split('-'), key = p[0] + '-' + z(+p[1]) + '-' + z(+p[2]);
    if (pat) D.bg[key] = pat; else delete D.bg[key];
    touch(); redraw();
  };

  /* ---------- 🎨 이 달 테마 ---------- */
  const TF = [['on', '선택한 달 탭'], ['onb', '선택한 탭 테두리'], ['hov', 'hover · 위클리·데일리 머리'], ['wd', '요일·MEMO 줄'], ['bgc', '바깥 배경색'],
    ['tx', '날짜·글씨'], ['su', '일요일'], ['tm', '제목의 「月」']];
  const DEF = { bg: 'https://i.postimg.cc/L8D7TG8s/bglovecats.gif', bgc: '#f6f6f6', on: '#fce6f2', onb: '#fcd4ea', hov: '#fef4f9', wd: '#ededed', tx: '#444444', su: '#e0566f', tm: '#222222' };
  const curTheme = () => Object.assign({}, DEF, (KY.CAL_THEME || {})[0] || {}, D.theme[0] || {}, D.theme[mk()] || {});
  function drawTheme() {
    const t = curTheme();
    $('cdTh').innerHTML = TF.map(([k, l]) => `<label><input type="color" data-t="${k}" value="${esc(t[k] || '#ffffff')}">${l}</label>`).join('') +
      `<label class="wide">배경 그림 주소 <input class="tx" data-t="bg" value="${esc(t.bg || '')}" placeholder="비우면 그림 없이 색만"></label>`;
  }
  $('cdTh').addEventListener('input', e => { const k = e.target.dataset.t; if (!k) return;
    (D.theme[mk()] = D.theme[mk()] || {})[k] = e.target.value; touch(); redraw(); });
  $('cdThAll').onclick = () => { D.theme[0] = Object.assign({}, D.theme[0] || {}, D.theme[mk()] || {}); delete D.theme[mk()]; touch(); redraw(); toast('🎨 기본 테마로 했어요'); };
  $('cdThReset').onclick = () => { delete D.theme[mk()]; touch(); drawTheme(); redraw(); toast('이 달 테마를 지웠어요'); };

  /* ---------- 📝 MEMO 칸 ---------- */
  function drawMemo() { $('cdMemo').value = (D.memo[mk()] || []).join('\n'); }
  $('cdMemo').addEventListener('input', e => { const L = e.target.value.split('\n').map(x => x.trim()).filter(Boolean);
    if (L.length) D.memo[mk()] = L; else delete D.memo[mk()]; touch(); redraw(); });

  /* ---------- 💾 저장 ---------- */
  function clean() {   // 빈 칸은 빼고
    const o = { deco: {}, bg: D.bg, theme: {}, memo: D.memo, at: D.at || Date.now() };
    Object.keys(D.deco).forEach(k => { if (D.deco[k].length) o.deco[k] = D.deco[k]; });
    Object.keys(D.theme).forEach(k => { if (Object.keys(D.theme[k] || {}).length) o.theme[k] = D.theme[k]; });
    return o;
  }
  const fileText = () => '/* 🎀 캘린더 다꾸 저장 파일 — 작업대 「🎀 캘린더 다꾸」에서 💾 저장하면 이 파일이 통째로 새로 써져요 (직접 안 고쳐도 돼요) */\n' +
    'window.KY = window.KY || {};\nKY.CAL_DECO_SAVED = ' + JSON.stringify(clean()) + ';\n';
  const enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  async function api(path, opts = {}) {
    const cfg = store.json('vault.cfg', null) || {}, tok = cfg.token;
    const t = (typeof Repo !== 'undefined' && Repo.info()) || (cfg.owner ? { owner: cfg.owner, repo: 'workshop' } : null);
    if (!tok) throw new Error('토큰이 없어요 · 🗂 보관함에서 깃허브 연결을 먼저 해 주세요');
    if (!t) throw new Error('작업대 저장소를 못 찾았어요');
    const res = await fetch(`https://api.github.com/repos/${t.owner}/${t.repo}/contents/${path}`, { ...opts,
      headers: { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
    if (res.status === 401) throw new Error('토큰이 맞지 않거나 만료됐어요');
    if (res.status === 403) throw new Error('권한이 없어요 · 토큰에 작업대 저장소(Contents 읽기·쓰기)가 있는지 확인해 주세요');
    return res;
  }
  $('cdSave').onclick = async () => {
    const b = $('cdSave'); b.disabled = true; status('💾 저장 중…');
    try {
      const got = await api(PATH); let sha;
      if (got.ok) sha = (await got.json()).sha; else if (got.status !== 404) throw new Error(`파일을 못 읽었어요 (${got.status})`);
      const c = KC.cur();
      const put = await api(PATH, { method: 'PUT', body: JSON.stringify({ message: `🎀 캘린더 다꾸: ${c[0]}年 ${c[1]}月`, content: enc(fileText()), ...(sha ? { sha } : {}) }) });
      if (!put.ok) throw new Error(`저장 실패 (${put.status})`);
      dirty = false; store.remove('caldeco.draft'); status(); toast('💾 저장했어요! 1~2분 뒤 블로그에 보여요 ♪');
    } catch (e) { status(); toast('⚠️ ' + e.message); }
    b.disabled = false;
  };
  $('cdCopy').onclick = async () => toast(await copyText(fileText()) ? '📋 kyonya-deco.js 내용을 복사했어요 (파일에 통째로 붙여 넣기)' : '복사 실패…');
  window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- 시작 ---------- */
  buildTray(); drawTray(); drawPats(); redraw(); status();
})();
